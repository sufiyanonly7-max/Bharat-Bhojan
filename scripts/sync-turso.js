/**
 * Bharat Bhojan - Turso Remote Database Sync Utility
 * Initializes schema and populates all seeded dishes, master metadata,
 * and production administrator account on Turso Cloud.
 * Usage: TURSO_DATABASE_URL=... TURSO_AUTH_TOKEN=... node scripts/sync-turso.js
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');

if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) {
    console.error('Error: TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set.');
    process.exit(1);
}

const turso = require('../adapters/tursoDatabase');

function syncAllData() {
    console.log('--- Synchronizing Local Dataset to Turso Cloud ---');

    const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
    turso.execScript(schemaSql);
    turso.execScript(`
        CREATE TABLE IF NOT EXISTS sessions (
            sid TEXT PRIMARY KEY,
            sess TEXT NOT NULL,
            expires INTEGER NOT NULL
        );
    `);
    console.log('✓ Remote schema ensured on Turso.');

    const localDbPath = path.join(__dirname, '..', 'database', 'bharat_bhojan.db');
    const localDb = new DatabaseSync(localDbPath);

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

    turso.transaction(() => {
        turso.execScript(`
            PRAGMA foreign_keys = OFF;
            DELETE FROM food_references;
            DELETE FROM food_seasons;
            DELETE FROM food_ingredients;
            DELETE FROM foods;
            DELETE FROM references_tbl;
            DELETE FROM ingredients;
            DELETE FROM seasons;
            DELETE FROM categories;
            DELETE FROM states;
            DELETE FROM regions;
        `);

        for (const table of tables) {
            const rows = localDb.prepare(`SELECT * FROM ${table}`).all();
            if (rows.length === 0) continue;

            const cols = Object.keys(rows[0]);
            const colList = cols.join(', ');
            const placeholders = cols.map(() => '?').join(', ');
            const insertStmt = turso.getDb().prepare(`INSERT INTO ${table} (${colList}) VALUES (${placeholders})`);

            for (const row of rows) {
                insertStmt.run(...cols.map(c => row[c]));
            }
            console.log(`✓ Synced ${rows.length} rows into "${table}"`);
        }

        turso.execScript('PRAGMA foreign_keys = ON;');
    });

    // Set production admin credentials cleanly from environment or existing admin hash
    const prodUser = process.env.ADMIN_USERNAME || process.env.DEFAULT_ADMIN_USERNAME;
    const prodPass = process.env.ADMIN_PASSWORD || process.env.DEFAULT_ADMIN_PASSWORD;

    if (prodUser && prodPass) {
        const hash = bcrypt.hashSync(prodPass, 10);
        const existing = turso.queryOne('SELECT id FROM admins WHERE username = ?', [prodUser]);
        if (existing) {
            turso.execute('UPDATE admins SET password_hash = ? WHERE id = ?', [hash, existing.id]);
        } else {
            turso.execute('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [prodUser, hash]);
        }
        console.log(`✓ Synced production admin account "${prodUser}"`);
    } else {
        const localAdmins = localDb.prepare('SELECT id, username, password_hash, created_at FROM admins').all();
        for (const a of localAdmins) {
            turso.execute(
                'INSERT OR IGNORE INTO admins (id, username, password_hash, created_at) VALUES (?, ?, ?, ?)',
                [a.id, a.username, a.password_hash, a.created_at]
            );
        }
        console.log('✓ Preserved existing admin record hashes on Turso.');
    }

    localDb.close();
    console.log('--- Turso Cloud Sync Completed Successfully ---');
}

syncAllData();
