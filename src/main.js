// The smallest application that follows the deployment conventions: no dependencies.
import fs from 'node:fs';
import http from 'node:http';

const PORT = 5030;
const LEVELS = ['debug', 'info', 'warn', 'error'];

function fail(message) {
  console.error(message);
  process.exit(1);
}

// Says which setting is wrong, never its value.
if (!LEVELS.includes(process.env.LOG_LEVEL)) fail(`LOG_LEVEL must be one of ${LEVELS.join(', ')}`);
if (!process.env.INSTANCE_NAME) fail('INSTANCE_NAME is required');

const command = process.argv[2];
if (command === 'check-config') {
  const n = fs.existsSync('/data/starts') ? fs.readFileSync('/data/starts', 'utf8') : '0';
  console.log(`Settings are valid; starts so far: ${n}`);
  process.exit(0);
}
if (command === 'healthcheck') {
  const res = await fetch(`http://127.0.0.1:${PORT}/healthz`).catch(() => null);
  process.exit(res?.ok ? 0 : 1);
}
if (command !== undefined) fail(`Unknown command: ${command}`);

// Kept in the volume: shows that data survives a deploy.
const file = '/data/starts';
const starts = Number(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : 0) + 1;
fs.writeFileSync(file, String(starts));

const server = http.createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'");
  if (req.url === '/healthz') return res.writeHead(200).end('ok');
  if (req.url === '/') return res.writeHead(200).end(`${process.env.INSTANCE_NAME} start ${starts}\n`);
  res.writeHead(404).end('not found\n');
});
server.listen(PORT, () => console.log(`${process.env.INSTANCE_NAME} listens on ${PORT}, start ${starts}`));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
