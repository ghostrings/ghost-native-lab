import {mkdir, writeFile, copyFile, rm} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {files, page, root} from './site.mjs';
export async function build(destination = join(root, 'dist')) {
  await mkdir(destination, {recursive:true});
  await writeFile(join(destination,'index.html'), await page());
  for (const file of files) {
    const output = join(destination,file);
    await mkdir(dirname(output),{recursive:true});
    await copyFile(join(root,file),output);
  }
  await writeFile(join(destination,'.nojekyll'),'');
  return files.length + 2;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await rm(join(root,'dist'),{recursive:true,force:true});
  console.log(`Static preview built: ${await build()} files in dist/`);
}
