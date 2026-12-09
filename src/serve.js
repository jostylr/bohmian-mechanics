#!/usr/bin/env node
// Tiny local preview server for docs/.  `npm run serve`, then open http://localhost:8080
const http = require('http'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'docs'), PORT = process.env.PORT || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  let file = path.normalize(path.join(DIR, decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(DIR)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, () => console.log(`Serving docs/ at http://localhost:${PORT}`));
