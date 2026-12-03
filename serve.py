#!/usr/bin/env python3
"""Serve the static, offline demo on loopback. No signing or POST endpoints."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import mimetypes
ROOT=Path(__file__).resolve().parent
FILES={'/':'demo/index.html','/demo/':'demo/index.html','/demo/index.html':'demo/index.html','/demo/style.css':'demo/style.css','/demo/app.mjs':'demo/app.mjs','/assets/banner.svg':'assets/banner.svg','/assets/mark.svg':'assets/mark.svg', **{'/src/'+x:'src/'+x for x in ['curve.mjs','threshold.mjs','pool.mjs','demo.mjs']},**{'/data/'+x:'data/'+x for x in ['status.json','status.csv','metrics.csv','pool-transitions.csv','split-transitions.csv','reference-vectors.json']}}
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  p=urlsplit(self.path); f=FILES.get(p.path) if not p.query and not p.fragment else None
  if self.headers.get('Host')!=f'127.0.0.1:{self.server.server_port}': self.send_error(403);return
  if not f:self.send_error(404);return
  data=(ROOT/f).read_bytes();kind='text/javascript' if f.endswith('.mjs') else (mimetypes.guess_type(f)[0] or 'application/octet-stream')
  self.send_response(200);self.send_header('Content-Type',kind);self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');self.send_header('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");self.end_headers();self.wfile.write(data)
 def do_POST(self):self.send_error(405,'Simulation is read-only HTTP; no transaction submission')
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',8765),Handler) as server:
  print('GHOST offline preview: http://127.0.0.1:8765/ (Ctrl+C to stop)',flush=True)
  try:server.serve_forever()
  except KeyboardInterrupt:pass
