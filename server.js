const http = require('http');
const fs = require('fs');
const path = require('path');

// Parse port from CLI argument (--port 3000 or -p 3000) or environment variable PORT, default 8080
function getPort() {
    const args = process.argv.slice(2);
    for (let i = 0; i < args.length; i++) {
        if ((args[i] === '--port' || args[i] === '-p') && args[i + 1]) {
            const p = parseInt(args[i + 1], 10);
            if (!isNaN(p)) return p;
        }
    }
    if (process.env.PORT) {
        const p = parseInt(process.env.PORT, 10);
        if (!isNaN(p)) return p;
    }
    return 8080;
}

const PORT = getPort();
const BASE_DIR = process.cwd();

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
};

const server = http.createServer((req, res) => {
    // Prevent directory traversal
    const safeUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname;
    let decodedPath = decodeURIComponent(safeUrl);
    if (decodedPath === '/' || decodedPath === '') {
        decodedPath = '/index.html';
    }

    const filePath = path.normalize(path.join(BASE_DIR, decodedPath));

    if (!filePath.startsWith(BASE_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('403 Forbidden');
        return;
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end(`404 Not Found: ${decodedPath}`);
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        // Dev mode: avoid stale caches
        res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Access-Control-Allow-Origin': '*'
        });

        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`===============================================`);
    console.log(`🚀 cnh4ocr Development Server running!`);
    console.log(`🔗 Local URL: http://localhost:${PORT}`);
    console.log(`📁 Serving directory: ${BASE_DIR}`);
    console.log(`⚙️  Configurable port via: PORT=${PORT} or --port ${PORT}`);
    console.log(`===============================================`);
});
