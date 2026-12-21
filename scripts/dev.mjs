// Chạy đồng thời giao diện (Vite, cổng 5173) và máy chủ lưu tiến độ (cổng 3001).
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = (name, args) => {
  const p = spawn(process.execPath, args, { cwd: root, stdio: 'inherit' });
  p.on('exit', (code) => {
    if (!stopping) {
      console.log(`[${name}] đã dừng (mã ${code}).`);
      stop();
    }
  });
  return p;
};

let stopping = false;
const kids = [];
function stop() {
  if (stopping) return;
  stopping = true;
  for (const k of kids) k.kill();
  setTimeout(() => process.exit(0), 300);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

kids.push(run('api', [join(root, 'server', 'index.mjs')]));
kids.push(run('web', [join(root, 'node_modules', 'vite', 'bin', 'vite.js')]));
