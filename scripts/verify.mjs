import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {root} from './site.mjs';
const hash=data=>createHash('sha256').update(data).digest('hex');
const records=(await readFile(join(root,'SHA256SUMS'),'utf8')).trimEnd().split('\n');
const seen=new Set();
for(const row of records) {
  const match=/^([a-f0-9]{64})  ([A-Za-z0-9_.\/-]+)$/.exec(row);
  if(!match || match[2].startsWith('/') || match[2].split('/').some(part=>['','.','..'].includes(part)) || seen.has(match[2])) throw new Error('Invalid checksum record: '+row);
  const [,expected,file]=match; seen.add(file);
  if(hash(await readFile(join(root,file)))!==expected) throw new Error('Checksum mismatch: '+file);
}
console.log(`Verified ${seen.size} release file checksums`);
