/**
 * Bharat Bhojan - Isolated Production Turso (LibSQL) Database Adapter
 * Mirrors the exact synchronous query/transaction/prepare API of config/database.js
 * when TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are configured.
 */

const { Worker, MessageChannel, receiveMessageOnPort } = require('worker_threads');
const path = require('path');

const tursoUrl = process.env.TURSO_DATABASE_URL;
const tursoToken = process.env.TURSO_AUTH_TOKEN;

if (!tursoUrl || !tursoToken) {
    throw new Error('TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are required for Turso adapter.');
}

const channel = new MessageChannel();
const workerPath = require.resolve('./tursoWorker.js');
const worker = new Worker(workerPath, {
    workerData: {
        url: tursoUrl,
        authToken: tursoToken,
        port: channel.port2
    },
    transferList: [channel.port2]
});

// Keep worker from blocking clean script exit when idle
worker.unref();

const sab = new SharedArrayBuffer(4);
const ctrl = new Int32Array(sab);

function callWorker(op, sql = '', params = []) {
    Atomics.store(ctrl, 0, 0);
    worker.postMessage({ op, sql, params, sab });

    const status = Atomics.wait(ctrl, 0, 0, 30000);
    if (status === 'timed-out') {
        throw new Error(`Turso database request timed out during "${op}".`);
    }

    const received = receiveMessageOnPort(channel.port1);
    if (!received || !received.message) {
        throw new Error('No response payload received from Turso worker.');
    }

    const payload = received.message;
    if (!payload.ok) {
        const err = new Error(payload.error || 'Turso database error');
        console.error(`Database ${op} error:`, err.message, sql ? `SQL: ${sql}` : '');
        throw err;
    }

    return payload.data;
}

function queryAll(sql, params = []) {
    return callWorker('queryAll', sql, params);
}

function queryOne(sql, params = []) {
    return callWorker('queryOne', sql, params);
}

function execute(sql, params = []) {
    return callWorker('execute', sql, params);
}

function execScript(sqlScript) {
    return callWorker('execScript', sqlScript, []);
}

function transaction(callback) {
    callWorker('begin');
    try {
        const result = callback();
        callWorker('commit');
        return result;
    } catch (error) {
        try {
            callWorker('rollback');
        } catch (rbErr) {
            console.error('Turso rollback warning:', rbErr.message);
        }
        throw error;
    }
}

// Synchronous PreparedStatement-compatible facade used by adminController & seeders
const dbFacade = {
    exec: (sqlScript) => execScript(sqlScript),
    prepare: (sql) => ({
        all: (...params) => queryAll(sql, params),
        get: (...params) => queryOne(sql, params),
        run: (...params) => execute(sql, params)
    })
};

module.exports = {
    db: dbFacade,
    queryAll,
    queryOne,
    execute,
    execScript,
    transaction,
    getDb: () => dbFacade
};
