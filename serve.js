var http = require('http');
var fs = require('fs');
var path = require('path');
var PORT = 8080;
var MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
http.createServer(function (req, res) {
  var p = req.url === '/' ? '/index.html' : req.url;
  var fp = path.join(__dirname, p);
  var ext = path.extname(fp);
  fs.readFile(fp, function (err, data) {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, function () { console.log('Serving on http://localhost:' + PORT); });
