/**
 * Bharat Bhojan - Turso (LibSQL) HTTP Pipeline Worker
 * Runs in a dedicated Node worker thread so main-thread controllers can keep
 * their synchronous SQLite API contract without changing query business logic.
 */

const { workerData } = require('worker_threads');

const baseHttpUrl = workerData.url.replace(/^libsql:\/\//i, 'https://').replace(/\/+$/, '');
const authToken = workerData.authToken;
const port = workerData.port;

let activeBaton = null;
let activeAffinityUrl = null;

function encodeArg(val) {
    if (val === null || val === undefined) return { type: 'null' };
    if (typeof val === 'boolean') return { type: 'integer', value: val ? '1' : '0' };
    if (typeof val === 'number') {
        if (!Number.isFinite(val)) return { type: 'null' };
        return Number.isInteger(val)
            ? { type: 'integer', value: String(val) }
            : { type: 'float', value: val };
    }
    if (typeof val === 'bigint') return { type: 'integer', value: String(val) };
    return { type: 'text', value: String(val) };
}

function decodeCell(cell) {
    if (!cell || cell.type === 'null') return null;
    if (cell.type === 'integer') return Number(cell.value);
    if (cell.type === 'float') return Number(cell.value);
    if (cell.type === 'blob') return Buffer.from(cell.base64, 'base64');
    return cell.value !== undefined ? cell.value : null;
}

function decodeResult(execResult) {
    const cols = (execResult.cols || []).map(c => c.name);
    const rows = (execResult.rows || []).map(row => {
        const obj = {};
        for (let i = 0; i < cols.length; i++) {
            obj[cols[i]] = decodeCell(row[i]);
        }
        return obj;
    });
    return {
        rows,
        changes: execResult.affected_row_count || 0,
        lastInsertRowid: execResult.last_insert_rowid != null ? Number(execResult.last_insert_rowid) : 0
    };
}

async function runPipeline(requests, keepStream = false) {
    const endpoint = `${activeAffinityUrl || baseHttpUrl}/v2/pipeline`;
    const body = {
        requests: keepStream ? requests : [...requests, { type: 'close' }]
    };
    if (activeBaton) body.baton = activeBaton;

    const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });

    if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Turso HTTP ${res.status}: ${txt}`);
    }

    const json = await res.json();
    if (keepStream) {
        activeBaton = json.baton || null;
        if (json.base_url) activeAffinityUrl = json.base_url.replace(/\/+$/, '');
    } else {
        activeBaton = null;
        activeAffinityUrl = null;
    }

    const outputs = [];
    for (const r of json.results || []) {
        if (r.type === 'error') {
            throw new Error(r.error?.message || 'Turso SQL execution failed');
        }
        if (r.response && r.response.type === 'execute') {
            outputs.push(decodeResult(r.response.result));
        }
    }
    return outputs;
}

function splitSqlStatements(script) {
    const stmts = [];
    let current = '';
    let inSingleQuote = false;
    let inLineComment = false;

    for (let i = 0; i < script.length; i++) {
        const ch = script[i];
        const next = script[i + 1];

        if (inLineComment) {
            if (ch === '\n') inLineComment = false;
            continue;
        }
        if (!inSingleQuote && ch === '-' && next === '-') {
            inLineComment = true;
            i++;
            continue;
        }
        if (ch === "'") {
            if (inSingleQuote && next === "'") {
                current += "''";
                i++;
                continue;
            }
            inSingleQuote = !inSingleQuote;
            current += ch;
            continue;
        }
        if (ch === ';' && !inSingleQuote) {
            if (current.trim()) stmts.push(current.trim());
            current = '';
            continue;
        }
        current += ch;
    }
    if (current.trim()) stmts.push(current.trim());
    return stmts;
}

port.on('message', async (msg) => {
    const { op, sql, params, sab } = msg;
    const ctrl = new Int32Array(sab);
    try {
        let data = null;

        if (op === 'begin') {
            await runPipeline([
                { type: 'execute', stmt: { sql: 'PRAGMA foreign_keys = ON' } },
                { type: 'execute', stmt: { sql: 'BEGIN IMMEDIATE' } }
            ], true);
            data = { ok: true };
        } else if (op === 'commit') {
            await runPipeline([{ type: 'execute', stmt: { sql: 'COMMIT' } }], false);
            data = { ok: true };
        } else if (op === 'rollback') {
            try {
                await runPipeline([{ type: 'execute', stmt: { sql: 'ROLLBACK' } }], false);
            } catch {
                activeBaton = null;
                activeAffinityUrl = null;
            }
            data = { ok: true };
        } else if (op === 'execScript') {
            const statements = splitSqlStatements(sql || '');
            const reqs = statements.map(s => ({ type: 'execute', stmt: { sql: s } }));
            if (reqs.length > 0) {
                await runPipeline(reqs, Boolean(activeBaton));
            }
            data = { ok: true };
        } else {
            const stmtReq = {
                type: 'execute',
                stmt: {
                    sql,
                    args: (params || []).map(encodeArg)
                }
            };
            const inTx = Boolean(activeBaton);
            const batch = inTx
                ? [stmtReq]
                : [{ type: 'execute', stmt: { sql: 'PRAGMA foreign_keys = ON' } }, stmtReq];

            const results = await runPipeline(batch, inTx);
            const execRes = inTx ? results[0] : results[1];

            if (op === 'queryAll') {
                data = execRes.rows;
            } else if (op === 'queryOne') {
                data = execRes.rows[0];
            } else if (op === 'execute') {
                data = { changes: execRes.changes, lastInsertRowid: execRes.lastInsertRowid };
            }
        }

        port.postMessage({ ok: true, data });
    } catch (error) {
        port.postMessage({ ok: false, error: error.message || String(error) });
    } finally {
        Atomics.store(ctrl, 0, 1);
        Atomics.notify(ctrl, 0, 1);
    }
});
