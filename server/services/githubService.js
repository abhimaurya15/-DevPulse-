// server/services/githubService.js
const axios = require('axios');
const db = require('../config/db');
const scoreService = require('./scoreService');

// GitHub API Headers (Token ke saath)
const githubHeaders = {
  headers: {
    Authorization: `token ${process.env.GITHUB_TOKEN}`,
    Accept: 'application/vnd.github.v3+json'
  }
};

async function analyzeUser(username) {
  try {
    // 1. CACHE CHECK: Kya data 6 ghante se kam purana hai?
    const [cachedRows] = await db.query(
      'SELECT * FROM cached_profiles WHERE username = ? AND cached_at > NOW() - INTERVAL 6 HOUR',
      [username]
    );

    if (cachedRows.length > 0) {
      console.log(`📦 Cache hit for ${username}`);
      const cached = cachedRows[0];
      const scoreData = scoreService.calculateScore(
        cached.profile_data, 
        cached.repos_data, 
        cached.events_data
      );
      return {
        profile: cached.profile_data,
        ...scoreData,
        source: 'cache'
      };
    }

    console.log(`🌐 Fetching from GitHub API for ${username}`);
    // 2. GITHUB API SE DATA LAO (Parallel mein)
    const [profileRes, reposRes, eventsRes] = await Promise.all([
      axios.get(`https://api.github.com/users/${username}`, githubHeaders),
      axios.get(`https://api.github.com/users/${username}/repos?per_page=100`, githubHeaders),
      axios.get(`https://api.github.com/users/${username}/events?per_page=100`, githubHeaders)
    ]);

    const profile = profileRes.data;
    const repos = reposRes.data;
    const events = eventsRes.data;

    // 3. SCORE CALCULATE KARO
    const scoreData = scoreService.calculateScore(profile, repos, events);

    // 4. CACHE MEIN SAVE KARO
    await db.query(
      `INSERT INTO cached_profiles (username, profile_data, repos_data, events_data) 
       VALUES (?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE profile_data = VALUES(profile_data), repos_data = VALUES(repos_data), events_data = VALUES(events_data), cached_at = NOW()`,
      [username, JSON.stringify(profile), JSON.stringify(repos), JSON.stringify(events)]
    );

    return {
      profile,
      ...scoreData,
      source: 'api'
    };

  } catch (error) {
    if (error.response && error.response.status === 404) {
      throw new Error('GitHub user not found');
    }
    throw new Error(error.message || 'Error fetching GitHub data');
  }
}

async function saveHistory(username, scoreData) {
  // History save karo
  const [historyResult] = await db.query(
    'INSERT INTO search_history (username, score) VALUES (?, ?)',
    [username, scoreData.total]
  );
  const historyId = historyResult.insertId;

  // Breakdown save karo
  const b = scoreData.breakdownMap; 
  await db.query(
    `INSERT INTO score_breakdown 
    (history_id, repos_score, stars_score, activity_score, diversity_score, readme_score, profile_score, followers_score, age_score, total_score) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [historyId, b.repos, b.stars, b.activity, b.diversity, b.readme, b.profile, b.followers, b.age, scoreData.total]
  );
}

module.exports = { analyzeUser, saveHistory };