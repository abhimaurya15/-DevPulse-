// server/services/scoreService.js
function calculateScore(profile, repos, events) {
  // 1. Repos (Max 15)
  const reposScore = Math.min((repos.length / 10) * 15, 15);

  // 2. Stars (Max 20)
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const starsScore = Math.min((totalStars / 100) * 20, 20);

  // 3. Recent Activity (Max 20)
  const recentEvents = events.filter(e => {
    const eventDate = new Date(e.created_at);
    const diffDays = (new Date() - eventDate) / (1000 * 60 * 60 * 24);
    return diffDays <= 90;
  });
  const activityScore = Math.min((recentEvents.length / 50) * 20, 20);

  // 4. Language Diversity (Max 10)
  const languages = new Set(repos.map(r => r.language).filter(Boolean));
  const diversityScore = Math.min((languages.size / 5) * 10, 10);

  // 5. README Quality (Max 10)
  const reposWithDesc = repos.filter(r => r.description && r.description.length > 10);
  const readmeScore = repos.length > 0 ? (reposWithDesc.length / repos.length) * 10 : 0;

  // 6. Profile Completeness (Max 10)
  let profilePoints = 0;
  if (profile.bio) profilePoints += 2.5;
  if (profile.blog) profilePoints += 2.5;
  if (profile.location) profilePoints += 2.5;
  if (profile.company) profilePoints += 2.5;
  const profileScore = Math.min(profilePoints, 10);

  // 7. Followers (Max 10)
  const followersScore = Math.min((profile.followers / 50) * 10, 10);

  // 8. Account Age (Max 5)
  const accountAgeYears = (new Date() - new Date(profile.created_at)) / (1000 * 60 * 60 * 24 * 365);
  const ageScore = Math.min(accountAgeYears, 5);

  const total = Math.round(reposScore + starsScore + activityScore + diversityScore + readmeScore + profileScore + followersScore + ageScore);

  const suggestions = [];
  if (reposScore < 8) suggestions.push('Create more public repositories.');
  if (starsScore < 10) suggestions.push('Try to build projects that get more stars.');
  if (activityScore < 10) suggestions.push('Commit more regularly. Your recent activity is low.');
  if (readmeScore < 5) suggestions.push('Add descriptions/READMEs to your repositories.');
  if (profileScore < 8) suggestions.push('Complete your GitHub profile (bio, location, blog, etc).');

  return {
    total,
    breakdown: [
      { metric: 'Repositories', score: Math.round(reposScore), max: 15 },
      { metric: 'Stars', score: Math.round(starsScore), max: 20 },
      { metric: 'Recent Activity', score: Math.round(activityScore), max: 20 },
      { metric: 'Languages', score: Math.round(diversityScore), max: 10 },
      { metric: 'READMEs', score: Math.round(readmeScore), max: 10 },
      { metric: 'Profile Info', score: Math.round(profileScore), max: 10 },
      { metric: 'Followers', score: Math.round(followersScore), max: 10 },
      { metric: 'Account Age', score: Math.round(ageScore), max: 5 },
    ],
    breakdownMap: {
      repos: Math.round(reposScore), stars: Math.round(starsScore), activity: Math.round(activityScore),
      diversity: Math.round(diversityScore), readme: Math.round(readmeScore), profile: Math.round(profileScore),
      followers: Math.round(followersScore), age: Math.round(ageScore)
    },
    suggestions: suggestions.length > 0 ? suggestions : ['Great profile! Keep up the good work.']
  };
}

module.exports = { calculateScore };