// Builds docs/demo.svg: a looping terminal animation of a real `jet install` run while the
// configured registry is unreachable (set to a dead address, http://127.0.0.1:9, to simulate a block).
// Lines are copied from the real output; the two longest lines are trimmed (marked with …).
// Usage: node scripts/demo-svg.mjs docs/demo.svg
import { writeFileSync } from 'node:fs';

const out = process.argv[2];
const R = 'r', G = 'g', D = 'd', B = 'b', Y = 'y';
// [delay after previous line in seconds, [[text, class], ...]]
const lines = [
  [0.4, [['◆ Install — dayjs@latest', B]]],
  [0.2, [['  → Resolving dependencies...', D]]],
  [0.9, [['  → ', D], ['Registry http://127.0.0.1:9 is not responding', R], [' (curl: (7) Failed to connect …)', D]]],
  [0.3, [['  → Looking for a working mirror (checking all, picking the fastest)...', '']]],
  [0.7, [['  → Trying mirror: ', ''], ['Tencent Alternative', Y], [' (http://mirrors.tencent.com/npm) — 183 ms', D]]],
  [0.2, [['  → Resolving dependencies...', D]]],
  [0.3, [['  → Downloading and unpacking...', D]]],
  [0.3, [['  → Switched to mirror: ', G], ['Tencent Alternative (http://mirrors.tencent.com/npm)', '']]],
  [0.15, [['  → Warning: http://mirrors.tencent.com/npm works over HTTP only — the connection is unencrypted …', Y]]],
  [0.0, [['    Tarball integrity is still checked against the sha512 from the packument.', D]]],
  [0.15, [['  → In package.json: "dayjs": "^1.11.23"', '']]],
  [0.25, []],
  [0.3, [['✓ Done', G]]],
  [0.12, [['  installed  1', '']]],
  [0.12, [['  tarballs   downloaded 1, from cache 0', '']]],
];

const command = 'jet install dayjs';
const DUR = 14;           // whole loop, seconds
const TYPE_START = 0.8, CHAR = 0.07;
const LINE_H = 20, TOP = 62, LEFT = 20, W_ = 860;
const H = TOP + (lines.length + 2) * LINE_H + 10;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const kt = (t) => (t / DUR).toFixed(4);
const appear = (t) => `<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;${kt(t)};${kt(t + 0.01)};${kt(DUR - 0.6)};1" dur="${DUR}s" repeatCount="indefinite"/>`;

const typeEnd = TYPE_START + command.length * CHAR;
const widths = [0], times = [0];
for (let i = 0; i <= command.length; i++) { widths.push(i * 8.15); times.push(TYPE_START + i * CHAR); }
widths.push(0); times.push(DUR - 0.6);
const typing = `<animate attributeName="width" calcMode="discrete" values="${widths.join(';')};0" keyTimes="${times.map(kt).join(';')};1" dur="${DUR}s" repeatCount="indefinite"/>`;

let t = typeEnd + 0.2;
const body = [];
lines.forEach(([delay, spans], i) => {
  t += delay;
  if (!spans.length) return;
  const y = TOP + (i + 2) * LINE_H;
  const tspans = spans.map(([text, cls]) => `<tspan${cls ? ` class="${cls}"` : ''}>${esc(text)}</tspan>`).join('');
  body.push(`<text x="${LEFT}" y="${y}" opacity="0">${tspans}${appear(t)}</text>`);
});
if (t > DUR - 4) throw new Error(`animation too long: ${t}s`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W_} ${H}" width="${W_}" height="${H}" role="img" aria-label="jet install dayjs while the configured npm registry is unreachable: jet detects the failure, checks the mirrors, switches to the fastest working one and finishes the install, verifying the tarball against its sha512.">
<style>
text{font:13.5px ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;fill:#c9d1d9;white-space:pre}
.r{fill:#ff7b72}.g{fill:#3fb950}.d{fill:#8b949e}.b{fill:#e6edf3;font-weight:700}.y{fill:#e3b341}
</style>
<rect width="${W_}" height="${H}" rx="10" fill="#0d1117"/>
<rect width="${W_}" height="34" rx="10" fill="#161b22"/><rect y="24" width="${W_}" height="10" fill="#161b22"/>
<circle cx="22" cy="17" r="6" fill="#ff5f57"/><circle cx="42" cy="17" r="6" fill="#febc2e"/><circle cx="62" cy="17" r="6" fill="#28c840"/>
<text x="${W_ / 2}" y="22" text-anchor="middle" class="d" style="font-size:12px">~/my-app — registry unreachable</text>
<clipPath id="type"><rect x="${LEFT + 16.8}" y="${TOP - 16}" height="22" width="0">${typing}</rect></clipPath>
<text x="${LEFT}" y="${TOP}"><tspan class="g">$ </tspan></text>
<text x="${LEFT + 16.8}" y="${TOP}" clip-path="url(#type)">${esc(command)}</text>
${body.join('\n')}
</svg>
`;
writeFileSync(out, svg);
console.log(`ok: ${lines.length} lines, last at ${t.toFixed(1)}s of ${DUR}s, ${svg.length} bytes`);
