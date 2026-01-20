require('dotenv').config();

module.exports = {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    sudo: {
        apiKey: process.env.SUDO_API_KEY,
        baseUrl: process.env.SUDO_BASE_URL,
        vaultId: process.env.VAULT_ID
    }
};
