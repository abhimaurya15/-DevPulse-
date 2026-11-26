// server/controllers/githubController.js
const githubService = require('../services/githubService');

async function analyze(req, res, next) {
  try {
    const { username } = req.params;
    const result = await githubService.analyzeUser(username);
    await githubService.saveHistory(username, result);

    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error); 
  }
}

async function compare(req, res, next) {
  try {
    const { u1, u2 } = req.query;
    if (!u1 || !u2) throw new Error('Please provide two usernames (u1 and u2)');

    const [user1, user2] = await Promise.all([
      githubService.analyzeUser(u1),
      githubService.analyzeUser(u2)
    ]);

    res.json({
      success: true,
      user1: { username: u1, ...user1 },
      user2: { username: u2, ...user2 },
      winner: user1.total > user2.total ? u1 : (user2.total > user1.total ? u2 : 'Tie')
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { analyze, compare };