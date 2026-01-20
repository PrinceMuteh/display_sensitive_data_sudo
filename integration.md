# Complete Node.js Solution for Sudo Cards Secure Data

## Folder Structure

```
sudo-cards-app/
├── node_modules/
├── public/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       └── card.js
├── views/
│   └── index.html
├── routes/
│   └── cardRoutes.js
├── controllers/
│   └── cardController.js
├── services/
│   └── sudoService.js
├── middleware/
│   └── errorHandler.js
├── config/
│   └── config.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── server.js
```

## File Contents

### 1. `package.json`

```json
{
  "name": "sudo-cards-app",
  "version": "1.0.0",
  "description": "Sudo Cards Secure Data Display",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "axios": "^1.6.0",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

### 2. `.env`

```env
PORT=3000
NODE_ENV=development
SUDO_API_KEY=your_sudo_api_key_here
SUDO_BASE_URL=https://api.sandbox.sudo.cards
VAULT_ID=we0dsa28s
```

### 3. `.env.example`

```env
PORT=3000
NODE_ENV=development
SUDO_API_KEY=your_sudo_api_key_here
SUDO_BASE_URL=https://api.sandbox.sudo.cards
VAULT_ID=your_vault_id_here
```

### 4. `.gitignore`

```gitignore
node_modules/
.env
.DS_Store
*.log
```

### 5. `config/config.js`

```javascript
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
```

### 6. `server.js`

```javascript
const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config/config');
const cardRoutes = require('./routes/cardRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// View engine setup (serving HTML)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// API Routes
app.use('/api/cards', cardRoutes);

// Error handling middleware
app.use(errorHandler);

// Start server
app.listen(config.port, () => {
    console.log(`Server running on http://localhost:${config.port}`);
    console.log(`Environment: ${config.nodeEnv}`);
});

module.exports = app;
```

### 7. `routes/cardRoutes.js`

```javascript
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
```

### 8. `controllers/cardController.js`

```javascript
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
```

### 9. `services/sudoService.js`

```javascript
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
```

### 10. `middleware/errorHandler.js`

```javascript
const config = require('../config/config');

const errorHandler = (err, req, res, next) => {
    console.error('Error:', err.message);
    console.error('Stack:', err.stack);

    const statusCode = err.statusCode || 500;
    
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(config.nodeEnv === 'development' && { stack: err.stack })
    });
};

module.exports = errorHandler;
```

### 11. `views/index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sudo Card - Secure Data</title>
    <link rel="stylesheet" href="/css/styles.css">
</head>
<body>
    <div class="container">
        <h1>Card Secure Data</h1>
        
        <!-- Card ID Input -->
        <div class="input-group">
            <label for="cardIdInput">Card ID:</label>
            <input 
                type="text" 
                id="cardIdInput" 
                placeholder="Enter Card ID"
                value="695e2d6a67fe11d2dc629a1a"
            >
            <button id="loadCardBtn" onclick="loadCardData()">Load Card Data</button>
        </div>

        <!-- Status Messages -->
        <div id="status" class="status hidden"></div>
        <div id="error" class="error hidden"></div>

        <!-- Card Display -->
        <div id="cardContainer" class="card-container hidden">
            <div class="card">
                <div class="card-header">
                    <span class="card-type">VIRTUAL CARD</span>
                    <span class="card-brand">VISA</span>
                </div>
                
                <div class="card-body">
                    <div class="card-field">
                        <label>Card Number</label>
                        <div id="cardNumber" class="secure-field"></div>
                    </div>
                    
                    <div class="card-row">
                        <div class="card-field">
                            <label>CVV</label>
                            <div id="cvv2" class="secure-field"></div>
                        </div>
                        
                        <div class="card-field">
                            <label>Default PIN</label>
                            <div id="pin" class="secure-field"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Refresh Button -->
        <div id="refreshContainer" class="hidden">
            <button id="refreshBtn" onclick="loadCardData()">Refresh Card Data</button>
        </div>
    </div>

    <!-- Sudo SecureProxy Script -->
    <script src="https://js.securepro.xyz/sudo-show/1.1/ACiWvWF9tYAez4M498DHs.min.js"></script>
    
    <!-- Card JS -->
    <script src="/js/card.js"></script>
</body>
</html>
```

### 12. `public/css/styles.css`

```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
}

.container {
    width: 100%;
    max-width: 500px;
}

h1 {
    color: #fff;
    text-align: center;
    margin-bottom: 30px;
    font-size: 28px;
}

/* Input Group */
.input-group {
    background: #fff;
    padding: 20px;
    border-radius: 12px;
    margin-bottom: 20px;
}

.input-group label {
    display: block;
    margin-bottom: 8px;
    font-weight: 600;
    color: #333;
}

.input-group input {
    width: 100%;
    padding: 12px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 14px;
    margin-bottom: 15px;
    transition: border-color 0.3s;
}

.input-group input:focus {
    outline: none;
    border-color: #667eea;
}

.input-group button {
    width: 100%;
    padding: 14px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
}

.input-group button:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
}

.input-group button:disabled {
    background: #ccc;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
}

/* Status Messages */
.status {
    background: #e3f2fd;
    color: #1565c0;
    padding: 15px;
    border-radius: 8px;
    text-align: center;
    margin-bottom: 20px;
}

.error {
    background: #ffebee;
    color: #c62828;
    padding: 15px;
    border-radius: 8px;
    text-align: center;
    margin-bottom: 20px;
}

.hidden {
    display: none;
}

/* Card Container */
.card-container {
    perspective: 1000px;
}

.card {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 16px;
    padding: 25px;
    color: #fff;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    min-height: 220px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
}

.card-type {
    font-size: 12px;
    letter-spacing: 2px;
    opacity: 0.8;
}

.card-brand {
    font-size: 24px;
    font-weight: 700;
}

.card-body {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.card-field label {
    display: block;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 1px;
    opacity: 0.7;
    margin-bottom: 5px;
}

.secure-field {
    min-height: 25px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 4px;
    padding: 5px 10px;
}

.secure-field iframe {
    height: 20px !important;
    width: 100% !important;
}

.card-row {
    display: flex;
    gap: 20px;
}

.card-row .card-field {
    flex: 1;
}

/* Refresh Button */
#refreshContainer {
    margin-top: 20px;
    text-align: center;
}

#refreshBtn {
    padding: 12px 30px;
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 8px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.3s;
}

#refreshBtn:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.5);
}

/* Loading Animation */
.loading {
    position: relative;
}

.loading::after {
    content: '';
    position: absolute;
    width: 20px;
    height: 20px;
    border: 2px solid #fff;
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    right: 15px;
    top: 50%;
    transform: translateY(-50%);
}

@keyframes spin {
    to {
        transform: translateY(-50%) rotate(360deg);
    }
}

/* Responsive */
@media (max-width: 480px) {
    .card-row {
        flex-direction: column;
        gap: 15px;
    }
    
    h1 {
        font-size: 22px;
    }
}
```

### 13. `public/js/card.js`

```javascript
// Configuration
let vaultId = null;

/**
 * Initialize the application
 */
async function init() {
    try {
        // Fetch vault configuration from backend
        const response = await fetch('/api/cards/config/vault');
        const data = await response.json();
        
        if (data.success) {
            vaultId = data.data.vaultId;
            console.log('Vault ID loaded successfully');
        } else {
            throw new Error('Failed to load vault configuration');
        }
    } catch (error) {
        console.error('Initialization error:', error);
        showError('Failed to initialize. Please refresh the page.');
    }
}

/**
 * Show status message
 */
function showStatus(message) {
    const statusEl = document.getElementById('status');
    const errorEl = document.getElementById('error');
    
    statusEl.textContent = message;
    statusEl.classList.remove('hidden');
    errorEl.classList.add('hidden');
}

/**
 * Show error message
 */
function showError(message) {
    const statusEl = document.getElementById('status');
    const errorEl = document.getElementById('error');
    
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
    statusEl.classList.add('hidden');
}

/**
 * Hide all messages
 */
function hideMessages() {
    document.getElementById('status').classList.add('hidden');
    document.getElementById('error').classList.add('hidden');
}

/**
 * Clear previous iframes
 */
function clearSecureFields() {
    document.getElementById('cardNumber').innerHTML = '';
    document.getElementById('cvv2').innerHTML = '';
    document.getElementById('pin').innerHTML = '';
}

/**
 * Load and display card data
 */
async function loadCardData() {
    const cardIdInput = document.getElementById('cardIdInput');
    const loadBtn = document.getElementById('loadCardBtn');
    const cardContainer = document.getElementById('cardContainer');
    const refreshContainer = document.getElementById('refreshContainer');
    
    const cardId = cardIdInput.value.trim();
    
    if (!cardId) {
        showError('Please enter a Card ID');
        return;
    }

    if (!vaultId) {
        showError('Vault not initialized. Please refresh the page.');
        return;
    }

    try {
        // Disable button and show loading
        loadBtn.disabled = true;
        loadBtn.textContent = 'Loading...';
        loadBtn.classList.add('loading');
        
        showStatus('Generating secure token...');
        
        // Clear previous data
        clearSecureFields();

        // Step 1: Generate token from backend
        const tokenResponse = await fetch('/api/cards/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ cardId })
        });

        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || !tokenData.success) {
            throw new Error(tokenData.message || 'Failed to generate token');
        }

        const cardToken = tokenData.data.token;
        
        showStatus('Loading secure card data...');

        // Step 2: Create SecureProxy instances
        const numberSecret = SecureProxy.create(vaultId);
        const cvv2Secret = SecureProxy.create(vaultId);
        const pinSecret = SecureProxy.create(vaultId);

        // Step 3: Render all data within the 3-second window
        // Card Number
        const cardNumberIframe = numberSecret.request({
            name: 'pan-text',
            method: 'GET',
            path: '/cards/' + cardId + '/secure-data/number',
            headers: {
                "Authorization": "Bearer " + cardToken
            },
            htmlWrapper: 'text',
            jsonPathSelector: 'data.number',
            serializers: [
                numberSecret.SERIALIZERS.replace(
                    '(\\d{4})(\\d{4})(\\d{4})(\\d{4})',
                    '$1 $2 $3 $4'
                ),
            ]
        });
        cardNumberIframe.render('#cardNumber');

        // CVV2
        const cvv2Iframe = cvv2Secret.request({
            name: 'cvv-text',
            method: 'GET',
            path: '/cards/' + cardId + '/secure-data/cvv2',
            headers: {
                "Authorization": "Bearer " + cardToken
            },
            htmlWrapper: 'text',
            jsonPathSelector: 'data.cvv2',
            serializers: []
        });
        cvv2Iframe.render('#cvv2');

        // PIN
        const pinIframe = pinSecret.request({
            name: 'pin-text',
            method: 'GET',
            path: '/cards/' + cardId + '/secure-data/defaultPin',
            headers: {
                "Authorization": "Bearer " + cardToken
            },
            htmlWrapper: 'text',
            jsonPathSelector: 'data.defaultPin',
            serializers: []
        });
        pinIframe.render('#pin');

        // Show card and refresh button
        hideMessages();
        cardContainer.classList.remove('hidden');
        refreshContainer.classList.remove('hidden');

    } catch (error) {
        console.error('Error loading card data:', error);
        showError(error.message || 'Failed to load card data');
        cardContainer.classList.add('hidden');
    } finally {
        // Reset button
        loadBtn.disabled = false;
        loadBtn.textContent = 'Load Card Data';
        loadBtn.classList.remove('loading');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);

// Allow Enter key to submit
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.target.id === 'cardIdInput') {
        loadCardData();
    }
});
```

---

## How to Run

### 1. Setup

```bash
# Create project directory
mkdir sudo-cards-app
cd sudo-cards-app

# Initialize npm
npm init -y

# Install dependencies
npm install express axios cors dotenv

# Install dev dependencies
npm install -D nodemon
```

### 2. Create Files

Create all the files as shown above in the folder structure.

### 3. Configure Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your actual credentials
nano .env
```

### 4. Run the Application

```bash
# Development mode (with auto-reload)
npm run dev

# OR Production mode
npm start
```

### 5. Access the Application

Open your browser and go to:
```
http://localhost:3000
```

---

## Flow Diagram

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Browser   │     │  Node.js    │     │  Sudo API   │
│  (Frontend) │     │  (Backend)  │     │             │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                   │
       │  1. Click Load    │                   │
       │──────────────────>│                   │
       │                   │                   │
       │                   │ 2. POST /token    │
       │                   │──────────────────>│
       │                   │                   │
       │                   │ 3. Return Token   │
       │                   │<──────────────────│
       │                   │                   │
       │ 4. Return Token   │                   │
       │<──────────────────│                   │
       │                   │                   │
       │ 5. SecureProxy renders iframes        │
       │   (within 3 seconds!)                 │
       │──────────────────────────────────────>│
       │                   │                   │
       │ 6. Secure data displayed in iframes   │
       │<──────────────────────────────────────│
       │                   │                   │
```

This solution ensures the token is generated fresh from your backend and immediately used within the 3-second window!