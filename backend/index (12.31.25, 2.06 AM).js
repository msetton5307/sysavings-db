const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const cron = require("node-cron");
const bodyParser = require('body-parser');

const app = express();
app.use(cors({ origin: '*' }));
app.use(bodyParser.urlencoded({ extended: false }));

// Directories used for merging
const directoryPaths = [
    './dealsdata/Amazon',
    './dealsdata/BestBuy',
    '/var/www/backend/dealsdata/AmazonOffers-TelegramBot/Amazon/',
    './dealsdata/Woot',
    '/var/www/communitydeals/admin/Amazon',
    '/var/www/communitydeals/walmart/Amazon',
    '/var/www/communitydeals/general/Amazon/'
];

// Helper function — loads & merges ALL JSON files
async function loadMergedData() {
    let mergedData = [];

    const tasks = directoryPaths.map(directoryPath => {
        return new Promise((resolve) => {
            fs.readdir(directoryPath, (err, files) => {
                if (err) {
                    console.error(`Error reading directory ${directoryPath}:`, err);
                    return resolve();
                }

                files.forEach(file => {
                    if (path.extname(file) === '.json') {
                        const filePath = path.join(directoryPath, file);

                        try {
                            let data = fs.readFileSync(filePath, 'utf8');
                            if (data) {
                                const json = JSON.parse(data);
                                mergedData = [...mergedData, ...json];
                            }
                        } catch (fileErr) {
                            console.error(`Error reading file ${filePath}:`, fileErr);
                        }
                    }
                });

                resolve();
            });
        });
    });

    await Promise.all(tasks);

    // Admin/general sorting
    const priorityCompanies = ["Admin", "General"];

    mergedData.sort((a, b) => {
        const aPriority = priorityCompanies.includes(a.Company) ? 0 : 1;
        const bPriority = priorityCompanies.includes(b.Company) ? 0 : 1;

        if (aPriority !== bPriority) return aPriority - bPriority;

        return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return mergedData;
}

/* -----------------------------------------------------------
   ORIGINAL ENDPOINT (kept for compatibility with website)
------------------------------------------------------------ */
app.get('/api/mergeJSON', async (req, res) => {
    console.log("Received request to /api/mergeJSON");

    try {
        const mergedData = await loadMergedData();
        res.send(mergedData);
    } catch (error) {
        console.error('Error merging JSON:', error);
        res.status(500).send('Error merging JSON');
    }
});

/* -----------------------------------------------------------
   NEW PAGINATED ENDPOINT — RETURNS ONLY THE ITEMS ARRAY
------------------------------------------------------------ */
app.get('/api/mergeJSON/paginated', async (req, res) => {
    console.log("Received request to /api/mergeJSON/paginated");

    const page = parseInt(req.query.page, 10) || 1;
    const pageSize = parseInt(req.query.pageSize, 10) || 50;

    if (page < 1 || pageSize < 1) {
        return res.status(400).json({ error: 'page and pageSize must be positive integers' });
    }

    try {
        const mergedData = await loadMergedData();

        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;

        const items = mergedData.slice(startIndex, endIndex);

        // Return ONLY the array, no metadata
        res.json(items);

    } catch (error) {
        console.error('Error merging JSON (paginated):', error);
        res.status(500).send('Error merging JSON (paginated)');
    }
});

/* -----------------------------------------------------------
   SERVER LISTENER
------------------------------------------------------------ */
app.listen(3001, () => {
    console.log('Server is running on port 3001');
});