import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { extractFile } from '@electron/asar';
import { chromium } from 'playwright';

mkdirSync('work/preview', { recursive: true });
let appCss, appVersion;
if (process.env.OBSIDIAN_CSS) {
  appCss = readFileSync(process.env.OBSIDIAN_CSS, 'utf8'); appVersion = 'external CSS (OBSIDIAN_CSS)';
} else {
  const archive = '/Applications/Obsidian.app/Contents/Resources/obsidian.asar';
  if (!existsSync(archive)) throw Error('Set OBSIDIAN_CSS to an Obsidian app.css. No vault is required.');
  appCss = extractFile(archive, 'app.css').toString();
  appVersion = JSON.parse(extractFile(archive, 'package.json')).version;
}
const executablePath = process.env.CHROME_PATH ?? (existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined);
const browser = await chromium.launch({ executablePath, headless: true });
const theme = readFileSync('theme.css', 'utf8');
const baseline = readFileSync('work/baseline.css', 'utf8');
import { fixture, frame, palettes, variants } from './fixture.mjs';
const report = { browser: browser.version(), appCssVersion: appVersion, caveat:'Browser fixture only; does not run Obsidian. Installed CSS is older than minAppVersion 1.14.0.', cases:[] };
const page = await browser.newPage();
async function load(mode, classes, css, osMode) {
  await page.emulateMedia({colorScheme:osMode, reducedMotion:'reduce'});
  await page.setViewportSize({width: classes.includes('is-phone') ? 390 : 1440, height:1100});
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>${appCss}</style><style id="theme">${css}</style><style>${frame}</style><body class="obsidian-app theme-${mode} ${classes} reduce-motion">${fixture}</body>`);
}
const rgb = hex => `rgb(${hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')})`;
async function resolved(variable) { return page.evaluate(v=>{ const probe=document.querySelector('#probe');probe.style.color=`var(${v})`;return getComputedStyle(probe).color; }, variable); }
async function geometry() { return page.evaluate(()=>[...document.querySelectorAll('h1,h2,h3,h4,h5,h6,table,pre,.callout,button')].map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return [e.tagName,r.x,r.y,r.width,r.height,s.fontFamily,s.fontSize,s.fontWeight,s.lineHeight,s.borderRadius,s.padding,s.margin] })); }
try {
  for (const [mode,p] of Object.entries(palettes)) for (const [variant,classes] of Object.entries(variants)) for (const osMode of ['light','dark']) {
    await load(mode, classes, baseline, osMode); const before=await geometry();
    await page.locator('#theme').evaluate((e,css)=>e.textContent=css,theme);
    assert.deepEqual(await geometry(),before,`${mode}/${variant}/${osMode}: component geometry changed`);
    const expected = {'--background-primary':p.surface,'--background-secondary':p.base,'--text-normal':p.text,'--background-modifier-hover':p.overlay,'--table-border-color':p.border,'--color-red':p.love,'--color-blue':p.pine,'--color-cyan':p.foam,'--color-accent':p.pine};
    for (const [v,hex] of Object.entries(expected)) assert.equal(await resolved(v),rgb(hex),`${mode}/${variant}/${osMode}: ${v}`);
    for (const [i,token] of ['love','gold','rose','iris','pine','foam'].entries()) assert.equal(await page.locator(`h${i+1}`).evaluate(e=>getComputedStyle(e).color),rgb(p[token]),`${mode}/${variant}: h${i+1}`);
    const callout = await page.locator('.callout').first().evaluate(e=>({background:getComputedStyle(e).backgroundColor,color:getComputedStyle(e).getPropertyValue('--callout-color').trim()}));
    assert.notEqual(callout.background,'rgba(0, 0, 0, 0)',`${mode}/${variant}: callout has invalid background`);
    const selection = await resolved('--text-selection'); assert.match(selection,/0\.25\)$/);
    const button = page.locator('main button.mod-cta'); const normal = await button.evaluate(e=>getComputedStyle(e).backgroundColor); await button.hover(); const hover=await button.evaluate(e=>getComputedStyle(e).backgroundColor); assert.notEqual(normal,hover,'Accent button hover must change');
    if (variant==='mac' && osMode===mode) {
      const glass=await resolved('--blur-background'); assert.match(glass,/0\.5\)$/,'Tinted glass retains 50% alpha');
      await page.screenshot({path:`work/preview/desktop-${mode}.png`,fullPage:true});
      writeFileSync(`work/preview/${mode}.html`,`<!doctype html><meta charset="utf-8"><style>${appCss}</style><style>${theme}</style><style>${frame}</style><body class="obsidian-app theme-${mode} mod-macos is-focused reduce-motion">${fixture}</body>`);
    }
    if (variant==='ios' && osMode===mode) await page.screenshot({path:`work/preview/mobile-${mode}.png`,fullPage:true});
    report.cases.push({mode,variant,osMode,geometry:'unchanged',colors:'pass',selection,callout});
  }
  // Upstream opt-in Android dynamic palette remains available.
  await load('dark',variants.android+' material-color',theme,'dark');
  assert.notEqual(await resolved('--color-base-00'),rgb(palettes.dark.surface));
  report.dynamicColor='explicit opt-in still changes the background palette';
  writeFileSync('work/preview/report.json',JSON.stringify(report,null,2)+'\n');
  console.log(`PASS: ${report.cases.length} mode/platform/OS combinations, palette, H1–H6, selection, callouts, button hover, glass alpha, component geometry. Browser ${report.browser}; Obsidian CSS ${appVersion}.`);
} finally { await browser.close(); }
