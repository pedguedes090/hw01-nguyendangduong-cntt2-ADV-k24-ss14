// Dựng máy chủ thật của app trên một tệp CSDL tạm để test không đụng shop.db.
import {spawn} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectRoot = fileURLToPath(new URL('../..', import.meta.url));

const freePort = () => new Promise((resolve, reject) => {
  const probe = createServer();
  probe.on('error', reject);
  probe.listen(0, '127.0.0.1', () => {
    const {port} = probe.address();
    probe.close(() => resolve(port));
  });
});

export async function startServer() {
  const dir = mkdtempSync(join(tmpdir(), 'laundry-test-'));
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['server.js'], {
    cwd: projectRoot,
    env: {...process.env, PORT: String(port), DB_PATH: join(dir, 'shop.db')},
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });

  const deadline = Date.now() + 15000;
  while (true) {
    try {
      if ((await fetch(`${base}/api/orders`)).ok) break;
    } catch {
      // chờ máy chủ lên
    }
    if (child.exitCode !== null) throw new Error(`máy chủ thoát sớm: ${stderr}`);
    if (Date.now() > deadline) throw new Error('máy chủ không lên trong 15 giây');
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  const api = async (path, method = 'GET', payload) => {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: {'content-type': 'application/json'},
      body: payload === undefined ? undefined : JSON.stringify(payload),
    });
    return {status: response.status, body: await response.json()};
  };

  const createOrder = (overrides = {}) => api('/api/orders', 'POST', {
    customer: 'Khách thử', phone: '0901000999', service: 'wash_dry', weight: 1, ...overrides,
  });

  const stop = async () => {
    if (child.exitCode === null) {
      await new Promise((resolve) => {
        child.once('exit', resolve);
        child.kill();
      });
    }
    rmSync(dir, {recursive: true, force: true});
  };

  return {api, createOrder, stop};
}
