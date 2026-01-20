const sudoService = require('../services/sudoService');
const config = require('../config/config');

const cardController = {
    /**
     * Generate card token
     * POST /api/cards/token
     */
    generateToken: async (req, res, next) => {
        try {
            const { cardId } = req.body;

            if (!cardId) {
                return res.status(400).json({
                    success: false,
                    message: 'Card ID is required'
                });
            }

            const tokenData = await sudoService.generateCardToken(cardId);

            res.json({
                success: true,
                message: 'Token generated successfully',
                data: {
                    token: tokenData.data.token,
                    cardId: cardId
                }
            });

        } catch (error) {
            next(error);
        }
    },

    /**
     * Get card details
     * GET /api/cards/:cardId
     */
    getCard: async (req, res, next) => {
        try {
            const { cardId } = req.params;

            const cardData = await sudoService.getCard(cardId);

            res.json({
                success: true,
                data: cardData.data
            });

        } catch (error) {
            next(error);
        }
    },

    /**
     * Get vault configuration for frontend
     * GET /api/cards/config/vault
     */
    getVaultConfig: async (req, res, next) => {
        try {
            res.json({
                success: true,
                data: {
                    vaultId: config.sudo.vaultId
                }
            });
        } catch (error) {
            next(error);
        }
    }
};

module.exports = cardController;
