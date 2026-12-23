// Runs tests.html in a headless browser and fails if any test fails.
// Used by the GitHub Actions workflow; needs no packages.
// CHROME can point to another Chromium browser, such as Microsoft Edge.

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';

const root = process.cwd();
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = createServer(async (request, response) => {
  try {
    const path = normalize(join(root, new URL(request.url, 'http://localhost').pathname));
    if (!path.startsWith(root)) throw new Error('outside the project');
    const body = await readFile(path);
    response.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

// Prints the page as it looks after the tests have run.
const profile = await mkdtemp(join(tmpdir(), 'homefix-tests-'));
const browser = spawn(process.env.CHROME ?? 'google-chrome', [
  '--headless=new',
  '--disable-gpu',
  `--user-data-dir=${profile}`,
  '--virtual-time-budget=20000',
  '--dump-dom',
  `http://127.0.0.1:${server.address().port}/tests.html`,
]);
let page = '';
browser.stdout.on('data', (chunk) => (page += chunk));
const timer = setTimeout(() => browser.kill(), 60000);
await new Promise((resolve) => {
  browser.on('close', resolve);
  browser.on('error', (error) => {
    console.error(error.message);
    resolve();
  });
});
clearTimeout(timer);
server.close();

const summary = page.match(/id="summary"[^>]*>([^<]*)</)?.[1] ?? 'The test page did not load.';
for (const [, failure] of page.matchAll(/class="(?:[^"]* )?fail(?: [^"]*)?"[^>]*>([^<]*)</g)) {
  console.log(failure);
}
console.log(summary);

// Passing means: the tests ran, at least one passed and none failed.
process.exit(/^[1-9]\d* passed, 0 failed$/.test(summary) ? 0 : 1);
