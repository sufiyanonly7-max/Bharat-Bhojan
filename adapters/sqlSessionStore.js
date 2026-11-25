/**
 * Bharat Bhojan - SQL-Backed Express Session Store Adapter
 * Persists administrator login sessions inside the configured SQL database (SQLite or Turso)
 * so sessions survive across stateless Vercel serverless function instances.
 */

const { queryOne, execute } = require('../config/database');

module.exports = function createSqlSessionStore(session) {
    const Store = session.Store;

    class SqlSessionStore extends Store {
        constructor() {
            super();
            this.initialized = false;
        }

        _ensureTable() {
            if (this.initialized) return;
            execute(`
                CREATE TABLE IF NOT EXISTS sessions (
                    sid TEXT PRIMARY KEY,
                    sess TEXT NOT NULL,
                    expires INTEGER NOT NULL
                )
            `);
            this.initialized = true;
        }

        get(sid, callback) {
            try {
                this._ensureTable();
                const row = queryOne('SELECT sess, expires FROM sessions WHERE sid = ?', [sid]);
                if (!row) return callback(null, null);

                if (row.expires && Date.now() > Number(row.expires)) {
                    execute('DELETE FROM sessions WHERE sid = ?', [sid]);
                    return callback(null, null);
                }

                const parsed = JSON.parse(row.sess);
                return callback(null, parsed);
            } catch (err) {
                return callback(err);
            }
        }

        set(sid, sess, callback) {
            try {
                this._ensureTable();
                const maxAge = (sess && sess.cookie && sess.cookie.maxAge) ? sess.cookie.maxAge : 86400000;
                const expires = Date.now() + maxAge;
                execute(
                    'INSERT OR REPLACE INTO sessions (sid, sess, expires) VALUES (?, ?, ?)',
                    [sid, JSON.stringify(sess), expires]
                );
                if (callback) callback(null);
            } catch (err) {
                if (callback) callback(err);
            }
        }

        destroy(sid, callback) {
            try {
                this._ensureTable();
                execute('DELETE FROM sessions WHERE sid = ?', [sid]);
                if (callback) callback(null);
            } catch (err) {
                if (callback) callback(err);
            }
        }

        touch(sid, sess, callback) {
            try {
                this._ensureTable();
                const maxAge = (sess && sess.cookie && sess.cookie.maxAge) ? sess.cookie.maxAge : 86400000;
                const expires = Date.now() + maxAge;
                execute('UPDATE sessions SET expires = ? WHERE sid = ?', [expires, sid]);
                if (callback) callback(null);
            } catch (err) {
                if (callback) callback(err);
            }
        }
    }

    return new SqlSessionStore();
};
