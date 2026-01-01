const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Middleware setup
app.use(cors({ origin: '*' }));
app.use(bodyParser.urlencoded({ extended: false }));

// Root route
app.get('/', (req, res) => {
    res.send('Welcome to the server! Use /api/igposts to fetch Instagram posts.');
});

// IGposts route
app.get('/api/igposts', async (req, res) => {
    console.log("Received request to /api/igposts");

    // Directory path containing the JSON file
    const filePath = '/var/www/backend/dealsdata/Instagram/instagram.json';

    try {
        console.log(`Reading file: ${filePath}`);
        
        // Read and parse the JSON file
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const fileData = JSON.parse(fileContent);

        console.log("Successfully read Instagram data");
        res.send(fileData);
    } catch (error) {
        console.error(`Error reading file ${filePath}:`, error);
        res.status(500).send('Error reading Instagram data');
    }
});

// Start the server
const PORT = 3001; // You can change the port if needed
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});