import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname, join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {contentTypes, files, page, policy, root} from './site.mjs';
const routes = new Set(files.map(file => '/' + file));
export function createPreviewServer() {
  return createServer(async (req,res) => {
    const headers = {'Cache-Control':'no-store','Content-Security-Policy':policy,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
    function send(code, body, type='text/plain; charset=utf-8', extra={}) {
      const data = Buffer.isBuffer(body) ? body : Buffer.from(body);
      res.writeHead(code,{...headers,'Content-Type':type,'Content-Length':data.length,...extra});
      res.end(req.method === 'HEAD' ? undefined : data);
    }
    if (req.headers.host !== `127.0.0.1:${res.socket.localPort}`) return send(403,'Loopback host required');
    if (!['GET','HEAD'].includes(req.method)) return send(405,'Read-only preview',undefined,{Allow:'GET, HEAD'});
    if (['/demo/','/demo/index.html'].includes(req.url)) return send(302,'Preview moved',undefined,{Location:'/'});
    try {
      if (['/','/index.html'].includes(req.url)) return send(200,await page(),contentTypes.html);
      if (!routes.has(req.url)) return send(404,'Not found');
      const file = req.url.slice(1);
      return send(200,await readFile(join(root,file)),contentTypes[extname(file).slice(1)]);
    } catch { return send(500,'Unable to read preview asset'); }
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT ?? '8765');
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer from 1 to 65535');
  const server = createPreviewServer();
  server.on('error',error => { console.error(`Preview server: ${error.message}`); process.exitCode = 1; });
  server.listen(port,'127.0.0.1',() => console.log(`GHOST Native Lab: http://127.0.0.1:${port}/ (Ctrl+C to stop)`));
}
