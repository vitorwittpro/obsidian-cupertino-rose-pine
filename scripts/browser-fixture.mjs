import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fixture, frame, palettes, variants } from './fixture.mjs';
import { extractFile } from '@electron/asar';
const archive='/Applications/Obsidian.app/Contents/Resources/obsidian.asar';
const appCss=process.env.OBSIDIAN_CSS ? readFileSync(process.env.OBSIDIAN_CSS,'utf8') : extractFile(archive,'app.css').toString();
const appVersion=process.env.OBSIDIAN_CSS ? 'external' : JSON.parse(extractFile(archive,'package.json')).version;
const theme=readFileSync('theme.css','utf8'), baseline=readFileSync('work/baseline.css','utf8');
mkdirSync('work/preview',{recursive:true});
const run = function(data) {
  const {theme,baseline,palettes,variants,appVersion}=data;
  const report={appCssVersion:appVersion,browser:navigator.userAgent,cases:[],caveat:'Fixture in a browser, not a running Obsidian instance. CSS 1.8.10 is older than the supported minimum 1.14.0.'};
  const style=document.querySelector('#theme'),probe=document.querySelector('#probe');
  const rgb=hex=>`rgb(${hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')})`;
  const resolved=v=>{probe.style.color=`var(${v})`;return getComputedStyle(probe).color};
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  const geometry=()=>JSON.stringify([...document.querySelectorAll('h1,h2,h3,h4,h5,h6,table,pre,.callout,button')].map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return[e.tagName,r.x,r.y,r.width,r.height,s.fontFamily,s.fontSize,s.fontWeight,s.lineHeight,s.borderRadius,s.padding,s.margin]}));
  try {
    for(const [mode,p] of Object.entries(palettes))for(const [variant,classes] of Object.entries(variants)){
      document.body.className=`obsidian-app theme-${mode} ${classes} reduce-motion`;
      style.textContent=baseline;const before=geometry();style.textContent=theme;
      assert(geometry()===before,`${mode}/${variant}: geometry changed`);
      const expected={'--background-primary':p.surface,'--background-secondary':p.base,'--text-normal':p.text,'--background-modifier-hover':p.overlay,'--table-border-color':p.border,'--color-red':p.love,'--color-blue':p.pine,'--color-cyan':p.foam,'--color-accent':p.pine,'--link-color':p.pine};
      for(const [v,hex] of Object.entries(expected))assert(resolved(v)===rgb(hex),`${mode}/${variant}: ${v}: ${resolved(v)} != ${rgb(hex)}`);
      for(const [i,t]of ['love','gold','rose','iris','pine','foam'].entries())assert(getComputedStyle(document.querySelector(`h${i+1}`)).color===rgb(p[t]),`${mode}/${variant}: h${i+1}`);
      const callout=getComputedStyle(document.querySelector('.callout')).backgroundColor;
      assert(callout!=='rgba(0, 0, 0, 0)',`${mode}/${variant}: invalid callout`);
      assert(/0\.25\)$/.test(resolved('--text-selection')),`${mode}/${variant}: selection alpha`);
      if(variant==='mac')assert(/0\.5\)$/.test(resolved('--blur-background')),`${mode}: glass alpha`);
      assert(resolved('--interactive-accent')!==resolved('--interactive-accent-hover'),`${mode}: button interaction`);
      report.cases.push({mode,variant,colors:'pass',geometry:'unchanged',callout});
    }
    document.body.className='obsidian-app theme-dark '+variants.android+' material-color reduce-motion';
    assert(resolved('--color-base-00')!==rgb(palettes.dark.surface),'Dynamic color option stopped working');
    report.dynamicColor='pass';report.status='PASS';
  }catch(e){report.status='FAIL';report.error=e.message}
  window.validationReport=report;
  document.body.className='obsidian-app theme-dark mod-macos is-focused reduce-motion';style.textContent=theme;
  const variant=new URLSearchParams(location.search).get('variant');
  if(variant && variants[variant]) document.body.className='obsidian-app theme-dark '+variants[variant]+' reduce-motion';
  document.querySelector('#status').textContent=`${report.status}: ${report.cases.length}/20 platform/mode cases; ${innerWidth}px viewport; CSS ${appVersion}`;
  document.querySelector('#result').textContent=JSON.stringify(report,null,2);
  fetch('/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...report,viewport:innerWidth})}).catch(()=>{});
  document.querySelector('#light').onclick=()=>document.body.className=document.body.className.replace('theme-dark','theme-light');
  document.querySelector('#dark').onclick=()=>document.body.className=document.body.className.replace('theme-light','theme-dark');
};
const safe=JSON.stringify({theme,baseline,palettes,variants,appVersion}).replaceAll('<','\\u003c');
writeFileSync('work/preview/check.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cupertino Rosé Pine — Validation</title><style>${appCss}</style><style id="theme">${theme}</style><style>${frame}.validation-controls{position:fixed;bottom:8px;right:8px;z-index:99999;padding:8px;background:var(--background-secondary);color:var(--text-normal);border:1px solid var(--background-modifier-border);border-radius:8px;font-size:12px}#result{white-space:pre-wrap}</style><body class="obsidian-app theme-dark mod-macos is-focused reduce-motion">${fixture}<div class="validation-controls"><span id="status">Running</span> <button id="light">Dawn</button> <button id="dark">Main</button><details><summary>Report</summary><pre id="result"></pre></details></div><script>(${run})(${safe});</script></body>`);
console.log('Created work/preview/check.html; open using a local HTTP server. The in-browser report is the test result.');
