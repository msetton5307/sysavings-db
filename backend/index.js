const express = require('express');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors({ origin: '*' }));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.json({ limit: '2mb' })); // IMPORTANT for JSON POST bodies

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

/** -----------------------------
 *  Deal id helpers
 * ------------------------------*/
function getDealId(deal) {
  return (
    deal?.id ??
    deal?.ID ??
    deal?.Id ??
    deal?.dealId ??
    deal?.DealID ??
    deal?.DealId ??
    null
  );
}

function nowISO() {
  return new Date().toISOString();
}

function ensureMeta(deal) {
  if (!deal.meta || typeof deal.meta !== 'object') deal.meta = {};
  if (!deal.meta.stats || typeof deal.meta.stats !== 'object') deal.meta.stats = {};
  if (!deal.meta.userActions || typeof deal.meta.userActions !== 'object') deal.meta.userActions = {};

  const s = deal.meta.stats;
  s.likes = Number.isFinite(s.likes) ? s.likes : 0;
  s.favorites = Number.isFinite(s.favorites) ? s.favorites : 0;
  s.views = Number.isFinite(s.views) ? s.views : 0;
  s.ctaClicks = Number.isFinite(s.ctaClicks) ? s.ctaClicks : 0;
  s.expiredReports = Number.isFinite(s.expiredReports) ? s.expiredReports : 0;

  const ua = deal.meta.userActions;

  // store per-user state as maps (better than growing arrays forever)
  if (!ua.likes || typeof ua.likes !== 'object') ua.likes = {}; // { [userId]: ts }
  if (!ua.favorites || typeof ua.favorites !== 'object') ua.favorites = {};
  if (!ua.views || typeof ua.views !== 'object') ua.views = {}; // unique views per user
  if (!ua.ctaClicks || typeof ua.ctaClicks !== 'object') ua.ctaClicks = {}; // { [userId]: { count, lastTs, lastUrl } }
  if (!ua.expiredReports || typeof ua.expiredReports !== 'object') ua.expiredReports = {}; // { [userId]: { count, lastTs, lastReason } }

  return deal;
}

/** -----------------------------
 *  Simple in-process file lock
 *  (prevents two writes to same file at same time)
 * ------------------------------*/
const fileLocks = new Map();
async function withFileLock(filePath, fn) {
  const prev = fileLocks.get(filePath) || Promise.resolve();
  let release;
  const next = new Promise((r) => (release = r));
  fileLocks.set(filePath, prev.then(() => next));

  await prev;
  try {
    return await fn();
  } finally {
    release();
    // clean up if nobody else chained
    if (fileLocks.get(filePath) === next) fileLocks.delete(filePath);
  }
}

/** -----------------------------
 *  Load + merge ALL JSON files
 *  (kept, but also used for read endpoints)
 * ------------------------------*/
async function loadMergedData() {
  let mergedData = [];

  const tasks = directoryPaths.map((directoryPath) => {
    return new Promise((resolve) => {
      fs.readdir(directoryPath, (err, files) => {
        if (err) {
          console.error(`Error reading directory ${directoryPath}:`, err);
          return resolve();
        }

        files.forEach((file) => {
          if (path.extname(file) === '.json') {
            const filePath = path.join(directoryPath, file);

            try {
              let data = fs.readFileSync(filePath, 'utf8');
              if (data) {
                const json = JSON.parse(data);
                if (Array.isArray(json)) mergedData = [...mergedData, ...json];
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

/** -----------------------------
 *  Find & update a deal in-place
 *  in whichever JSON file contains it
 * ------------------------------*/
async function findDealFileAndUpdate(dealId, updateFn) {
  if (!dealId) throw new Error('dealId is required');

  // search directories in order (your priority order)
  for (const dir of directoryPaths) {
    let files;
    try {
      files = await fsp.readdir(dir);
    } catch (e) {
      // directory missing / permissions
      continue;
    }

    const jsonFiles = files.filter((f) => path.extname(f) === '.json');

    for (const file of jsonFiles) {
      const filePath = path.join(dir, file);

      const result = await withFileLock(filePath, async () => {
        let raw;
        try {
          raw = await fsp.readFile(filePath, 'utf8');
        } catch (e) {
          return null;
        }

        let arr;
        try {
          arr = JSON.parse(raw);
        } catch (e) {
          console.error('Bad JSON in', filePath);
          return null;
        }

        if (!Array.isArray(arr) || arr.length === 0) return null;

        const idx = arr.findIndex((d) => String(getDealId(d)) === String(dealId));
        if (idx === -1) return null;

        const deal = ensureMeta(arr[idx]);
        const updatedDeal = await updateFn(deal);

        // allow updateFn to mutate or return a new object
        arr[idx] = updatedDeal || deal;

        // write atomically
        const tmp = `${filePath}.tmp`;
        await fsp.writeFile(tmp, JSON.stringify(arr, null, 2), 'utf8');
        await fsp.rename(tmp, filePath);

        return { filePath, deal: arr[idx] };
      });

      if (result) return result;
    }
  }

  return null;
}

/** -----------------------------
 *  Validation
 * ------------------------------*/
function requireUser(req, res) {
  const userId = req.body?.userId || req.query?.userId;
  if (!userId || typeof userId !== 'string' || userId.trim().length < 2) {
    res.status(400).json({ error: 'userId is required (string)' });
    return null;
  }
  return userId.trim();
}

function requireDealId(req, res) {
  const dealId = req.body?.dealId || req.query?.dealId;
  if (!dealId || (typeof dealId !== 'string' && typeof dealId !== 'number')) {
    res.status(400).json({ error: 'dealId is required' });
    return null;
  }
  return String(dealId);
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
    res.json(items);
  } catch (error) {
    console.error('Error merging JSON (paginated):', error);
    res.status(500).send('Error merging JSON (paginated)');
  }
});

/* -----------------------------------------------------------
   ACTION ENDPOINTS
------------------------------------------------------------ */

// Like / Unlike (toggle)
app.post('/api/deal/like', async (req, res) => {
  const dealId = requireDealId(req, res); if (!dealId) return;
  const userId = requireUser(req, res); if (!userId) return;

  try {
    const updated = await findDealFileAndUpdate(dealId, (deal) => {
      ensureMeta(deal);

      const likesMap = deal.meta.userActions.likes;
      const hasLiked = !!likesMap[userId];

      if (hasLiked) {
        delete likesMap[userId];
        deal.meta.stats.likes = Math.max(0, deal.meta.stats.likes - 1);
      } else {
        likesMap[userId] = nowISO();
        deal.meta.stats.likes += 1;
      }

      deal.meta.lastUpdatedAt = nowISO();
      return deal;
    });

    if (!updated) return res.status(404).json({ error: 'Deal not found in JSON files' });

    res.json({
      ok: true,
      dealId,
      liked: !!updated.deal.meta.userActions.likes[userId],
      likes: updated.deal.meta.stats.likes
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update like' });
  }
});

// Favorite / Unfavorite (toggle)
app.post('/api/deal/favorite', async (req, res) => {
  const dealId = requireDealId(req, res); if (!dealId) return;
  const userId = requireUser(req, res); if (!userId) return;

  try {
    const updated = await findDealFileAndUpdate(dealId, (deal) => {
      ensureMeta(deal);

      const favMap = deal.meta.userActions.favorites;
      const hasFav = !!favMap[userId];

      if (hasFav) {
        delete favMap[userId];
        deal.meta.stats.favorites = Math.max(0, deal.meta.stats.favorites - 1);
      } else {
        favMap[userId] = nowISO();
        deal.meta.stats.favorites += 1;
      }

      deal.meta.lastUpdatedAt = nowISO();
      return deal;
    });

    if (!updated) return res.status(404).json({ error: 'Deal not found in JSON files' });

    res.json({
      ok: true,
      dealId,
      favorited: !!updated.deal.meta.userActions.favorites[userId],
      favorites: updated.deal.meta.stats.favorites
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update favorite' });
  }
});

// Favorite list for a user
app.get('/api/deal/favorite/list', async (req, res) => {
  const userId = requireUser(req, res); if (!userId) return;

  try {
    const merged = await loadMergedData();
    const favorites = merged.filter((d) => {
      ensureMeta(d);
      return !!d.meta?.userActions?.favorites?.[userId];
    });

    res.json(favorites);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load favorites list' });
  }
});

// View tracking (unique per user)
app.post('/api/deal/view', async (req, res) => {
  const dealId = requireDealId(req, res); if (!dealId) return;
  const userId = requireUser(req, res); if (!userId) return;

  try {
    const updated = await findDealFileAndUpdate(dealId, (deal) => {
      ensureMeta(deal);

      const viewsMap = deal.meta.userActions.views;
      const hasViewed = !!viewsMap[userId];

      if (!hasViewed) {
        viewsMap[userId] = nowISO();
        deal.meta.stats.views += 1;
      }

      deal.meta.lastUpdatedAt = nowISO();
      return deal;
    });

    if (!updated) return res.status(404).json({ error: 'Deal not found in JSON files' });

    res.json({
      ok: true,
      dealId,
      uniqueViewed: true,
      views: updated.deal.meta.stats.views
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to track view' });
  }
});

// CTA click (outbound click tracking)
app.post('/api/deal/cta-click', async (req, res) => {
  const dealId = requireDealId(req, res); if (!dealId) return;
  const userId = requireUser(req, res); if (!userId) return;

  const url = typeof req.body?.url === 'string' ? req.body.url.slice(0, 2000) : null;

  try {
    const updated = await findDealFileAndUpdate(dealId, (deal) => {
      ensureMeta(deal);

      deal.meta.stats.ctaClicks += 1;

      const clicks = deal.meta.userActions.ctaClicks;
      if (!clicks[userId]) clicks[userId] = { count: 0, lastTs: null, lastUrl: null };
      clicks[userId].count += 1;
      clicks[userId].lastTs = nowISO();
      clicks[userId].lastUrl = url;

      deal.meta.lastUpdatedAt = nowISO();
      return deal;
    });

    if (!updated) return res.status(404).json({ error: 'Deal not found in JSON files' });

    res.json({
      ok: true,
      dealId,
      ctaClicks: updated.deal.meta.stats.ctaClicks
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to track cta click' });
  }
});

// Report expired
app.post('/api/deal/report-expired', async (req, res) => {
  const dealId = requireDealId(req, res); if (!dealId) return;
  const userId = requireUser(req, res); if (!userId) return;

  const reason = typeof req.body?.reason === 'string' ? req.body.reason.slice(0, 500) : null;

  try {
    const updated = await findDealFileAndUpdate(dealId, (deal) => {
      ensureMeta(deal);

      deal.meta.stats.expiredReports += 1;

      const reports = deal.meta.userActions.expiredReports;
      if (!reports[userId]) reports[userId] = { count: 0, lastTs: null, lastReason: null };
      reports[userId].count += 1;
      reports[userId].lastTs = nowISO();
      reports[userId].lastReason = reason;

      deal.meta.lastUpdatedAt = nowISO();
      return deal;
    });

    if (!updated) return res.status(404).json({ error: 'Deal not found in JSON files' });

    res.json({
      ok: true,
      dealId,
      expiredReports: updated.deal.meta.stats.expiredReports
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to report expired' });
  }
});

/* -----------------------------------------------------------
   SERVER LISTENER
------------------------------------------------------------ */
app.listen(3001, () => {
  console.log('Server is running on port 3001');
});