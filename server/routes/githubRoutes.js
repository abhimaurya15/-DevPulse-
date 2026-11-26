// server/routes/githubRoutes.js
const express = require('express');
const router = express.Router();
const githubController = require('../controllers/githubController');

router.get('/analyze/:username', githubController.analyze);
router.get('/compare', githubController.compare);

module.exports = router;