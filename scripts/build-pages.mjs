import {cp, mkdir, readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
execFileSync(process.execPath, ['frontend/scripts/build.mjs'], {cwd:root, stdio:'inherit'});
const output = resolve(root, '.pages-site');
await mkdir(output, {recursive:true});
await cp(resolve(root, 'week9-evidence'), output, {recursive:true});
await cp(resolve(root, 'frontend/dist'), resolve(output, 'app'), {recursive:true});
const html = await readFile(resolve(output, 'app/index.html'), 'utf8');
await writeFile(resolve(output, 'app/index.html'), html.replaceAll('href="/', 'href="./').replaceAll('src="/', 'src="./'));
await writeFile(resolve(output, '.nojekyll'), '');
console.log('Pages: / retains Week 9 evidence; /app/ serves the frontend.');
