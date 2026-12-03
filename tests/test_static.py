import csv,importlib.util,json,threading,unittest,urllib.request,urllib.error
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('ghostserve',ROOT/'serve.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
class StaticTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.server=mod.ThreadingHTTPServer(('127.0.0.1',0),mod.Handler);cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True);cls.thread.start();cls.url='http://127.0.0.1:'+str(cls.server.server_port)
 @classmethod
 def tearDownClass(cls):cls.server.shutdown();cls.server.server_close();cls.thread.join()
 def test_html(self):
  with urllib.request.urlopen(self.url+'/') as r:self.assertIn(b'Offline simulation',r.read());self.assertIn("default-src 'none'",r.headers['Content-Security-Policy'])
 def test_js(self):
  with urllib.request.urlopen(self.url+'/src/demo.mjs') as r:self.assertEqual(r.headers['Content-Type'],'text/javascript');self.assertIn(b'Offline simulation',r.read())
 def test_no_private_file(self):
  with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(self.url+'/../../.git/config')
  self.assertEqual(e.exception.code,404)
 def test_no_post(self):
  with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(urllib.request.Request(self.url+'/create/start',data=b'{}'))
  self.assertEqual(e.exception.code,405)
 def test_wrong_host(self):
  with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(urllib.request.Request(self.url+'/',headers={'Host':'example.invalid'}))
  self.assertEqual(e.exception.code,403)
 def test_data_status_is_not_release(self):
  d=json.loads((ROOT/'data/status.json').read_text());self.assertEqual(d['production'],'BLOCKED');self.assertEqual(d['metadataArtifact'],'BUILT_REVIEW_PENDING')
 def test_csv_rows_and_exact_values(self):
  with (ROOT/'data/pool-transitions.csv').open(newline='') as f:r=list(csv.DictReader(f));self.assertEqual(len(r),6);self.assertEqual(r[-1]['principal_lamports'],'88576623265')
if __name__=='__main__':unittest.main()
