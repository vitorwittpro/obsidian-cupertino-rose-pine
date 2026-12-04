import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { compile } from 'sass';
import postcss from 'postcss';

const css = readFileSync('theme.css', 'utf8');
assert.equal(css, compile('src/theme.scss', { style: 'expanded', charset: true, sourceMap: false }).css, 'Run npm run build: theme.css is stale');
const manifest = JSON.parse(readFileSync('manifest.json'));
assert.equal(manifest.name, 'Cupertino Rosé Pine');
assert.equal(JSON.parse(readFileSync('versions.json'))[manifest.version], manifest.minAppVersion);
assert.equal(JSON.parse(readFileSync('package.json')).version, manifest.version);
for (const file of ['LICENSE.txt', 'LICENSE-Rose-Pine.txt']) assert.match(readFileSync(file, 'utf8'), /MIT License/);

// Compare against the exact Cupertino source revision this fork was based on.
const base = '263d8f7cc9fac1e47b6d6e07261f9669c612eb0b';
const files = execFileSync('git', ['ls-tree', '-r', '--name-only', base, 'src'], { encoding: 'utf8' }).trim().split('\n');
for (const file of files) {
  mkdirSync(`work/upstream/${file.slice(0, file.lastIndexOf('/'))}`, { recursive: true });
  writeFileSync(`work/upstream/${file}`, execFileSync('git', ['show', `${base}:${file}`]));
}
const baseline = compile('work/upstream/src/theme.scss', { style: 'expanded', silenceDeprecations: ['function-units'] }).css;
writeFileSync('work/baseline.css', baseline);
const color = /color|background|shadow|^fill$|^stroke$|^--(?:rp-|code-|text-|link-|interactive-|mono-|accent-|callout-(?:default|info|todo|tip|success|question|warning|fail|error|bug|example|quote|summary))/;
function structure(input) {
  const result = [];
  postcss.parse(input).walkDecls(d => {
    if (color.test(d.prop)) return;
    const parents = []; for (let p = d.parent; p?.type !== 'root'; p = p.parent) parents.unshift(p.selector ?? `@${p.name} ${p.params}`);
    result.push([parents, d.prop, d.value.replace('hsl(from var(--rp-shadow) h s l/0.075)', 'hsla(0, 0%, 0%, 0.075)'), Boolean(d.important)]);
  });
  return result;
}
assert.deepEqual(structure(css), structure(baseline), 'Non-color declarations or their selectors changed');
function importantCount(input) { let n = 0; postcss.parse(input).walkDecls(d => { if (d.important) n++; }); return n; }
assert.ok(importantCount(css) <= importantCount(baseline), 'Added !important declarations');
assert.match(css, /name: Cupertino Rosé Pine/);
assert.match(css, /Copyright \(c\) 2026 Oliver T\. Edwards/);
console.log(`PASS: reproducible build, metadata, both MIT notices; ${structure(css).length} non-color declarations unchanged; !important ${importantCount(baseline)} → ${importantCount(css)}`);
