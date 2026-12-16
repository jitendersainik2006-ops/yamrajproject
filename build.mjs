import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const output = join(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(join(root, 'public'), output, { recursive: true });
await writeFile(join(output, 'runtime-config.js'), `window.AAVYA_API_BASE=${JSON.stringify(process.env.AAVYA_API_BASE || '')};\n`);
console.log('Static frontend built into dist/. The SQLite API remains served by server.js.');
