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
