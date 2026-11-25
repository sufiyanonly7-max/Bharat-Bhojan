/**
 * Bharat Bhojan - Isolated Vercel Production Bootstrap Adapter
 * 1. If Turso Cloud (TURSO_DATABASE_URL + TURSO_AUTH_TOKEN) is configured on Vercel and
 *    its remote schema is empty, bootstraps schema & seeds the 37 baseline food records once.
 * 2. Prevents default local demo password ("admin123") from working on public production
 *    deployments unless ADMIN_USERNAME and ADMIN_PASSWORD are explicitly provided via env vars.
 */

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { DatabaseSync } = require('node:sqlite');

let initialized = false;

function ensureRemoteTursoSeeded(dbAdapter) {
    const tableCheck = dbAdapter.queryOne(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'foods'"
    );

    if (!tableCheck) {
        const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
        dbAdapter.execScript(schemaSql);
    }

    dbAdapter.execScript(`
        CREATE TABLE IF NOT EXISTS sessions (
            sid TEXT PRIMARY KEY,
            sess TEXT NOT NULL,
            expires INTEGER NOT NULL
        );
    `);

    const countRow = dbAdapter.queryOne('SELECT COUNT(*) AS c FROM foods');
    if (countRow && countRow.c === 0) {
        const bundledDbPath = path.join(__dirname, '..', 'database', 'bharat_bhojan.db');
        if (fs.existsSync(bundledDbPath)) {
            const localDb = new DatabaseSync(bundledDbPath, { readOnly: true });
            const tables = [
                'regions',
                'states',
                'categories',
                'seasons',
                'ingredients',
                'references_tbl',
                'foods',
                'food_ingredients',
                'food_seasons',
                'food_references'
            ];

            dbAdapter.transaction(() => {
                for (const table of tables) {
                    const rows = localDb.prepare(`SELECT * FROM ${table}`).all();
                    if (rows.length === 0) continue;
                    const cols = Object.keys(rows[0]);
                    const stmt = dbAdapter.getDb().prepare(
                        `INSERT OR IGNORE INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`
                    );
                    for (const row of rows) {
                        stmt.run(...cols.map(c => row[c]));
                    }
                }
            });
            localDb.close();
        }
    }
}

function ensureProductionAdmin(dbAdapter) {
    const prodUser = (process.env.ADMIN_USERNAME || '').trim();
    const prodPass = process.env.ADMIN_PASSWORD || '';

    if (!prodUser || !prodPass) {
        return;
    }

    const existing = dbAdapter.queryOne('SELECT id, password_hash FROM admins WHERE username = ?', [prodUser]);
    if (!existing) {
        const hash = bcrypt.hashSync(prodPass, 10);
        dbAdapter.execute('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [prodUser, hash]);
    } else if (!bcrypt.compareSync(prodPass, existing.password_hash)) {
        const hash = bcrypt.hashSync(prodPass, 10);
        dbAdapter.execute('UPDATE admins SET password_hash = ? WHERE id = ?', [hash, existing.id]);
    }
}

function initializeVercelEnvironment() {
    if (initialized) return;
    initialized = true;

    const dbAdapter = require('../config/database');
    if (process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
        ensureRemoteTursoSeeded(dbAdapter);
    }
    ensureProductionAdmin(dbAdapter);
}

/**
 * Blocks demo login attempts on public Vercel instances when ADMIN_USERNAME / ADMIN_PASSWORD
 * are not configured in Vercel Environment Variables.
 */
function productionAdminEnvGuard(req, res, next) {
    if (req.path === '/api/admin/login' && req.method === 'POST') {
        const hasProdCreds = Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);
        const hasSessionSecret = Boolean(process.env.SESSION_SECRET);
        if (!hasProdCreds || !hasSessionSecret) {
            return res.status(503).json({
                success: false,
                message: 'Production administrator login is disabled until ADMIN_USERNAME, ADMIN_PASSWORD, and SESSION_SECRET are configured in Vercel Environment Variables.'
            });
        }
    }
    next();
}

module.exports = {
    initializeVercelEnvironment,
    productionAdminEnvGuard
};
