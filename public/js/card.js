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

        console.log('Card Number Iframe:', cardNumberIframe);
        console.log('Card Token:', cardToken);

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
