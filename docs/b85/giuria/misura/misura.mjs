import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const PW='/opt/node22/lib/node_modules/playwright'; const { chromium } = createRequire(PW+'/')(PW);
const BASE='/home/user/foro-italico-world/docs/b85/direzioni'; const THREE='/home/user/foro-italico-world/natpf-tennis/node_modules/three';
const tipi={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);const f=u.startsWith('/three/')?path.join(THREE,u.slice(7)):path.join(BASE,u);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':tipi[path.extname(f)]||'application/octet-stream'});r.end(b);});}).listen(4386);
const pages=JSON.parse(process.argv[2]);
const b=await chromium.launch();
for(const [url,w,h] of pages){
  const p=await b.newPage({viewport:{width:w,height:h}});
  await p.goto('http://127.0.0.1:4386/'+url); await p.waitForTimeout(2500);
  const r=await p.evaluate(([w,h])=>{
    const out={small:[],btn:[],sizes:new Set()};
    const lum=c=>{const m=c.match(/[\d.]+/g);if(!m)return null;const [R,G,B]=m.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return {L:.2126*R+.7152*G+.0722*B,a:m[3]!==undefined?+m[3]:1}};
    const bgOf=el=>{while(el){const s=getComputedStyle(el);const l=lum(s.backgroundColor);if(l&&l.a>.5)return l.L;el=el.parentElement;}return null};
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let n;
    while(n=walker.nextNode()){
      const t=n.textContent.trim(); if(!t)continue; const el=n.parentElement; const s=getComputedStyle(el);
      const rect=el.getBoundingClientRect(); if(rect.width===0||s.visibility==='hidden'||s.display==='none')continue;
      if(rect.bottom<0||rect.top>h) continue;
      const fs=parseFloat(s.fontSize); const cqh=fs/h*100; out.sizes.add(Math.round(fs));
      const fg=lum(s.color); const bg=bgOf(el); let cr=null; if(fg&&bg!==null){const a=Math.max(fg.L,bg),c=Math.min(fg.L,bg);cr=(a+.05)/(c+.05);}
      if(cqh<2.6||(cr!==null&&cr<4.5)) out.small.push(`${t.slice(0,50)} | ${fs}px=${cqh.toFixed(2)}cqh | contr ${cr?cr.toFixed(1):'scena?'}`);
    }
    document.querySelectorAll('button,a,[role=button],.tasto,.btn').forEach(e=>{const r=e.getBoundingClientRect();if(r.height>0)out.btn.push(`${e.textContent.trim().slice(0,30)} h=${r.height.toFixed(0)}px=${(r.height/h*100).toFixed(1)}cqh`)});
    out.sizes=[...out.sizes].sort((a,b)=>a-b); return out;
  },[w,h]);
  console.log('\n=== '+url+' '+w+'x'+h+' taglie:',r.sizes.join(','));
  r.small.forEach(x=>console.log('  piccolo/contr:',x)); r.btn.forEach(x=>console.log('  comando:',x));
  await p.close();
}
await b.close(); srv.close();
