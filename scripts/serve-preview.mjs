import {createServer} from 'node:http';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
createServer((req,res)=>{
  if(req.url==='/report' && req.method==='POST') {
    let body='';req.on('data',part=>body+=part);req.on('end',()=>{const report=JSON.parse(body);writeFileSync(`work/preview/report-${report.viewport}.json`,JSON.stringify(report,null,2)+'\n');res.end('saved')});return;
  }
  if(req.url.split('?')[0]!=='/check.html'){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type','text/html; charset=utf-8');res.end(readFileSync(join('work/preview','check.html')));
}).listen(8766,'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:8766/check.html'));
