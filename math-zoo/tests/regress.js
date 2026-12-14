const {chromium}=require('playwright');
const OUT=require('path').resolve(__dirname,'out')+'/';require('fs').mkdirSync(OUT,{recursive:true});
const URL='file://'+require('path').resolve(__dirname,'../index.html');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:420,height:900}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(URL);await sleep(600);
await p.screenshot({path:OUT+'u1.png'});
// static validation of generators
const v=await p.evaluate(()=>{const bad=[];for(const L of LEVELS)for(let r=0;r<4;r++)for(let i=0;i<5;i++)for(let k=0;k<40;k++){let q;try{q=L.gen(i,r)}catch(e){bad.push(L.id+' throw '+e.message);continue}
 for(const pt of q.parts){
  if(pt.type==='fill'){if(pt.ans.some(x=>!Number.isInteger(x)||x<0))bad.push(L.id+' fill ans '+pt.ans+' '+pt.q);if((pt.q.match(/\{\d\}/g)||[]).length!==pt.ans.length)bad.push(L.id+' slots');}
  if(pt.type==='choice'){if(pt.a<0||new Set(pt.opts).size!==pt.opts.length)bad.push(L.id+' choice '+pt.opts.join('|'))}
  if(pt.type==='vsub'){const res=pt.a-pt.b;if(!(pt.b>0&&res>0&&String(res).length===String(pt.a).length))bad.push(L.id+` vsub ${pt.a}-${pt.b}`)}
  if(pt.type==='ldiv'){if(!(pt.a>=10&&pt.d>=2&&pt.a<1000))bad.push(L.id+` ldiv ${pt.a}:${pt.d}`)}
  if(pt.type==='blocks'){if(!(pt.a%10<pt.b%10&&pt.b<pt.a))bad.push(L.id+' blocks')}
  if(pt.type==='deal'){if(!(pt.n>=pt.k))bad.push(L.id+' deal')}
  if(pt.type==='dots'){if(!(pt.a<=20&&pt.b<pt.a))bad.push(L.id+' dots')}
  if(pt.type==='color'){if(!(pt.n<pt.d))bad.push(L.id+' color')}
 }}return [...new Set(bad)].slice(0,20)});
console.log('static bad',v);
await p.fill('#nm','נועה');await p.click('.bp[data-b=fox]');await p.click('#startb');await sleep(400);
await p.screenshot({path:OUT+'u2.png',fullPage:true});
// solver
async function solvePart(mistake){
 const info=await p.evaluate(()=>{const pt=RT.q.parts[RT.pi];return JSON.parse(JSON.stringify(pt))});
 const T=info.type;
 const type=async s=>{for(const ch of String(s))await p.evaluate(k=>padKey(k),ch)};
 const ok=async()=>p.evaluate(()=>padKey('ok'));
 if(T==='fill'){ if(mistake){await type(info.ans[0]+1);if(info.ans.length>1){await ok();await type(info.ans[1]);}await ok();await sleep(900);}
   for(let k=0;k<info.ans.length;k++){ const empty=await p.evaluate(k=>{const s=[...document.querySelectorAll('.part:last-child .slot')].sort((a,b)=>a.dataset.k-b.dataset.k)[k];return s&&!s.classList.contains('lock')},k); if(empty){await p.evaluate(k=>{IN.i=k;paintSlots()},k);await type(info.ans[k]);} }
   await ok(); return; }
 if(T==='choice'){ if(mistake){const w=(info.a+1)%info.opts.length;await p.click(`.part:last-child .ch[data-i="${w}"]`);} await p.click(`.part:last-child .ch[data-i="${info.a}"]`);return;}
 if(T==='dots'){for(let i=0;i<info.b;i++)await p.click(`.part:last-child .dot[data-i="${i}"]`);return;}
 if(T==='deal'){while(await p.$('#dealbtn'))await p.click('#dealbtn');return;}
 if(T==='color'){ if(mistake){await p.click('#cdone');} for(let i=0;i<info.n;i++)await p.click(`.part:last-child .part[data-p="${i}"]`);await p.click('#cdone');return;}
 if(T==='blocks'){const au=info.a%10,bu=info.b%10,bt=Math.floor(info.b/10);
   if(au<bu)await p.click('.part:last-child .stick:not(.gone)');
   for(let i=0;i<bu;i++)await p.click('.part:last-child .cube:not(.gone)');
   for(let i=0;i<bt;i++)await p.click('.part:last-child .stick:not(.gone)');return;}
 if(T==='vsub'){ const A=[...String(info.a)].reverse().map(Number),B=[...String(info.b)].reverse().map(Number),top=[...A];
   for(let j=0;j<A.length;j++){ const bj=B[j]??0, need=B[j]!=null&&top[j]<bj;
     if(await p.$('#acts [data-y]')){ if(mistake&&j===0) await p.click(`#acts [data-y="${need?1:0}"]`); else await p.click(`#acts [data-y="${need?0:1}"]`);}
     if(need&&info.mode==='full'){ let k=j+1;while(top[k]===0)k++; for(let c=k;c>j;c--){await p.click(`.part:last-child .vt[data-c="${c}"]`,{force:true});} }
     if(need){let k=j+1;while(top[k]===0)k++;for(let c=k;c>j;c--){top[c]--;top[c-1]+=10;}}
     if(mistake&&j===0&&need&&info.mode!=='full'&&(bj-(top[j]-10))!==(top[j]-bj)){await type(bj-(top[j]-10));await sleep(60);}
     await type(top[j]-bj); await sleep(30);
   }
   if(info.check){await sleep(400);await type(info.a);await ok();}
   return;}
 if(T==='ldiv'){ const D=[...String(info.a)].map(Number),d=info.d; let i=0,cur=D[0];while(cur<d&&i<D.length-1){i++;cur=cur*10+D[i]}
   while(true){const q=Math.floor(cur/d),m=q*d,s=cur-m;
     if(mistake&&i<2){await type(q+1);await ok();}
     await type(q);await ok();await type(m);await ok();await type(s);await ok();
     if(i===D.length-1)break; await p.click('#bd'); i++; cur=s*10+D[i]; }
   return;}
 throw new Error('unknown '+T);
}
const levels=await p.evaluate(()=>LEVELS.map(l=>l.id));
let shots=0;
for(const id of levels){
  await p.evaluate(id=>{P.seen[id]=1;startRound(id)},id);await sleep(150);
  let qn=0;
  while(qn++<8 && await p.evaluate(()=>document.body.dataset.screen)==='play'){
    let guard=0;
    while(guard++<8){ const w=await p.evaluate(()=>!!RT.waitNext); if(w)break; await solvePart(Math.random()<.4); await sleep(480); }
    const w=await p.evaluate(()=>!!RT.waitNext); if(!w){errs.push(`stuck ${id} q${qn}`);await p.screenshot({path:OUT+`stuck5_${id}.png`,fullPage:true});break;}
    await p.evaluate(()=>RT.waitNext());await sleep(120);
  }
  const scr=await p.evaluate(()=>document.body.dataset.screen); if(scr!=='done')errs.push('not done '+id+' '+scr);
  console.log(id, await p.evaluate(()=>RT.results.map(x=>x?1:0).join('')));
}
await p.screenshot({path:OUT+'done5.png',fullPage:true});
console.log('stars',await p.evaluate(()=>JSON.stringify(P.stars)),'coins',await p.evaluate(()=>P.coins));
console.log('errors',errs.slice(0,30));
await b.close();})();
