import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {request} from 'node:http';
import {spawnSync} from 'node:child_process';
import {createPreviewServer} from '../scripts/serve.mjs';
import {build} from '../scripts/build.mjs';
import {files,root} from '../scripts/site.mjs';
import {runScenario} from '../src/demo.mjs';

const read=path=>readFile(join(root,path),'utf8');
for(const scenario of ['pool','split']) test(`${scenario}: all published CSV columns match simulation`,async()=>{
  const [header,...lines]=(await read(`data/${scenario}-transitions.csv`)).trim().split(/\r?\n/);
  const columns=header.split(',');
  const steps=runScenario(scenario).history;
  assert.equal(lines.length,steps.length);
  for(const [index,line] of lines.entries()) {
    const t=steps[index],s=t.state,r=t.receipt,a=t.action;
    const unit=a.operation==='graduate'?'none':['sell','split'].includes(a.operation)?'token_raw':'lamports';
    const expected=[t.step,a.operation,s.phase,s.version,a.amount,unit,...r.slice(0,7),s.quote,s.base,s.creatorDue,s.platformDue,s.creatorPaid,s.platformPaid,t.traderLamports,t.traderTokens].map(String);
    assert.equal(columns.length,expected.length);
    assert.deepEqual(line.split(','),expected);
  }
});
test('release status retains production block and pending metadata',async()=>{
  const data=JSON.parse(await read('data/status.json'));
  assert.equal(data.production,'BLOCKED');assert.equal(data.release,'BLOCKED');
  assert.equal(data.permanentLiquidityLock,'NOT_ESTABLISHED');assert.equal(data.liveMetadata,'NOT_EXERCISED');
  assert.equal(data.liveEmberRoutes,'NOT_EXERCISED');
});
test('static build emits relative asset links and exactly the allowlisted public files',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'ghost-build-'));
  try {
    assert.equal(await build(dir),files.length+2);
    const actual=(await readdir(dir,{recursive:true,withFileTypes:true})).filter(x=>x.isFile()).map(x=>join(x.parentPath??x.path,x.name).slice(dir.length+1).replaceAll('\\','/')).sort();
    assert.deepEqual(actual,[...files,'index.html','.nojekyll'].sort());
    const html=await readFile(join(dir,'index.html'),'utf8');
    const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(x=>x[1]);
    assert.ok(refs.length>=8);
    for(const ref of refs) {assert.ok(ref.startsWith('./'));assert.ok(files.includes(ref.slice(2)),ref);}
    for(const file of files) assert.deepEqual(await readFile(join(dir,file)),await readFile(join(root,file)));
  } finally {await rm(dir,{recursive:true,force:true});}
});
test('CLI returns both fixed scenarios as parseable JSON',()=>{
  const result=spawnSync(process.execPath,['scripts/simulate.mjs','all','--json'],{cwd:root,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);const output=JSON.parse(result.stdout);
  assert.equal(output.production,'BLOCKED');assert.deepEqual(output.results.pool,runScenario('pool'));assert.deepEqual(output.results.split,runScenario('split'));
});
test('CLI rejects unknown scenarios',()=>{
  const result=spawnSync(process.execPath,['scripts/simulate.mjs','invalid'],{cwd:root,encoding:'utf8'});assert.notEqual(result.status,0);assert.match(result.stderr,/Usage:/);
});
async function usingServer(fn) {
  const server=createPreviewServer();await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
  const port=server.address().port;
  const get=(path,options={})=>new Promise((ok,fail)=>{
    const req=request({hostname:'127.0.0.1',port,path,...options},res=>{const chunks=[];res.on('data',x=>chunks.push(x));res.on('end',()=>ok({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks).toString()}));});req.on('error',fail);req.end();
  });
  try {await fn(get);} finally {server.closeAllConnections();await new Promise(ok=>server.close(ok));}
}
test('loopback preview serves the entry, modules and data with expected MIME types',async()=>usingServer(async get=>{
  const home=await get('/');assert.equal(home.status,200);assert.match(home.body,/Offline simulation/);assert.match(home.headers['content-security-policy'],/default-src 'none'/);
  assert.match((await get('/demo/app.mjs')).headers['content-type'],/^text\/javascript/);
  for(const file of files) assert.equal((await get('/'+file)).status,200,file);
  const head=await get('/data/status.json',{method:'HEAD'});assert.equal(head.status,200);assert.equal(head.body,'');
}));
test('preview rejects writes, non-loopback hosts and non-public file requests',async()=>usingServer(async get=>{
  assert.equal((await get('/',{headers:{host:'example.invalid'}})).status,403);
  assert.equal((await get('/',{method:'POST'})).status,405);
  for(const path of ['/README.md','/package.json','/.git/config','/private/file','/src/../README.md','/src/%2e%2e/README.md','/data/status.json?x=1'])assert.equal((await get(path)).status,404,path);
  const redirect=await get('/demo/');assert.equal(redirect.status,302);assert.equal(redirect.headers.location,'/');
}));
