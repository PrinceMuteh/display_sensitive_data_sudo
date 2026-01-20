const axios = require('axios');
const config = require('../config/config');

const sudoApi = axios.create({
    baseURL: config.sudo.baseUrl,
    headers: {
        'Authorization': `Bearer ${config.sudo.apiKey}`,
        'Content-Type': 'application/json'
    }
});

const sudoService = {
    /**
     * Generate card token
     * @param {string} cardId - The card ID
     * @returns {Promise<Object>} Token response
     */
    generateCardToken: async (cardId) => {
        try {
            const response = await sudoApi.get(`/cards/${cardId}/token`);
            return response.data;
        } catch (error) {
            console.error('Error generating card token:', error.response?.data || error.message);
            throw new Error(error.response?.data?.message || 'Failed to generate card token');
        }
    },

    /**
     * Get card details
     * @param {string} cardId - The card ID
     * @returns {Promise<Object>} Card details
     */
    getCard: async (cardId) => {
        try {
            const response = await sudoApi.get(`/cards/${cardId}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching card:', error.response?.data || error.message);
            throw new Error(error.response?.data?.message || 'Failed to fetch card');
        }
    },

    /**
     * List all cards (optional utility)
     * @returns {Promise<Object>} List of cards
     */
    listCards: async () => {
        try {
            const response = await sudoApi.get('/cards');
            return response.data;
        } catch (error) {
            console.error('Error listing cards:', error.response?.data || error.message);
            throw new Error(error.response?.data?.message || 'Failed to list cards');
        }
    }
};

module.exports = sudoService;
