// Makes the pictures listed in images.config.mjs: node scripts/images.mjs [text|svg|photo]
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import config from '../images.config.mjs';

const allKinds = Object.keys(config);
const requested = process.argv.slice(2);
const unknown = requested.find((kind) => !allKinds.includes(kind));
if (unknown) throw new Error(`No "${unknown}" in images.config.mjs, only: ${allKinds.join(', ')}`);

const cwd = fileURLToPath(new URL('..', import.meta.url));
for (const kind of requested.length ? requested : allKinds) {
  for (const args of config[kind]) {
    const { status } = spawnSync(process.execPath, [`scripts/${kind}.mjs`, ...args], { cwd, stdio: 'inherit' });
    if (status !== 0) process.exit(status ?? 1);
  }
}
