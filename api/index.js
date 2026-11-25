/**
 * Vercel Serverless Function Entry Point for Bharat Bhojan
 */
const { app } = require('../server');
const { initializeVercelEnvironment } = require('../adapters/vercelBootstrap');

module.exports = (req, res) => {
    // Vercel rewrites change req.url to /api/index.js; preserve both original path and query string
    const originalPath = req.headers['x-matched-path'] || req.headers['x-invoke-path'];
    if (originalPath) {
        const qIndex = req.url.indexOf('?');
        const queryString = qIndex !== -1 && !originalPath.includes('?') ? req.url.slice(qIndex) : '';
        req.url = originalPath + queryString;
    }

    try {
        initializeVercelEnvironment();
    } catch (err) {
        console.error('Vercel bootstrap warning:', err.message);
    }

    // Never allow default local demo passwords on public production instances
    if (req.url.startsWith('/api/admin/login') && req.method === 'POST') {
        const hasProdCreds = Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);
        const hasSessionSecret = Boolean(process.env.SESSION_SECRET);
        if (!hasProdCreds || !hasSessionSecret) {
            res.statusCode = 503;
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify({
                success: false,
                message: 'Production administrator login is disabled until ADMIN_USERNAME, ADMIN_PASSWORD, and SESSION_SECRET are configured in Vercel Environment Variables.'
            }));
        }
    }

    return app(req, res);
};
