const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const b=await chromium.launch();const A='/home/user/OBRAWEB/naturvia-tancat/assets/';
for(const f of fs.readdirSync(A).filter(f=>f.endsWith('.svg'))){
 const s=fs.readFileSync(A+f,'utf8');const vb=s.match(/viewBox="([^"]*)"/)[1].split(/\s+/).map(Number);
 const W=1600, H=Math.round(1600*vb[3]/vb[2]);
 const p=await b.newPage({viewport:{width:W,height:H}});
 fs.writeFileSync('tmp.html',`<html><body style="margin:0;background:transparent"><img src="file://${A}${f}" style="width:${W}px;height:${H}px;display:block"></body></html>`);
 await p.goto('file://'+path.resolve('tmp.html'));await p.waitForTimeout(300);
 await p.screenshot({path:'png/'+f.replace('.svg','.png'),omitBackground:true});await p.close();console.log(f,W,H);}
await b.close();})();
