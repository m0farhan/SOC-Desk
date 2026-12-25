// Builds the plugin into dist/: main.js, styles.css and manifest.json. Usage: node build.mjs
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

mkdirSync('dist', { recursive: true });
const icons = Object.fromEntries(readdirSync('icons').filter(f => f.endsWith('.svg')).sort().map(f => [f.slice(0, -4), readFileSync(`icons/${f}`, 'utf8').match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1].trim()]));
writeFileSync('src/ui/icons.json', JSON.stringify(icons, null, 1) + '\n');

const common = { bundle: true, logLevel: 'warning', legalComments: 'none' };
await build({ ...common, entryPoints: ['src/main.ts'], outfile: 'dist/main.js', format: 'cjs', target: 'es2022', platform: 'browser', external: ['obsidian', 'electron', '@codemirror/*', '@lezer/*'], banner: { js: '/* SOC Desk. Source: soc-desk project. Includes MIT-licensed code from Responder and icons from Phosphor, see THIRD-PARTY.md */' } });

// Everything is wrapped in the plugin's own class three times over. It cannot reach the rest of Obsidian, and Obsidian's own button and input styles cannot win over it.
const css = readFileSync('src/styles.css', 'utf8'), [scoped, open] = css.split('/* === outside the plugin class === */');
const frames = []; const body = scoped.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, m => (frames.push(m), ''));
await build({ ...common, stdin: { contents: `${frames.join('\n')}\n.socd.socd.socd{\n${body}\n}\n${open || ''}`, loader: 'css' }, outfile: 'dist/styles.css', target: 'chrome110' });
for (const f of ['manifest.json', 'THIRD-PARTY.md']) copyFileSync(f, `dist/${f}`);
