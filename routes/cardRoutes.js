const express = require('express');
const router = express.Router();
const cardController = require('../controllers/cardController');

// Generate card token
router.post('/token', cardController.generateToken);

// Get card details (optional - for getting card info)
router.get('/:cardId', cardController.getCard);

// Get vault ID for frontend
router.get('/config/vault', cardController.getVaultConfig);

module.exports = router;
