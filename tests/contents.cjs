const fs=require('fs'),{chromium,section,fixture,PAGE}=require('./pw.cjs');

section('editing and ordering the game list',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.stack));
await p.goto(PAGE);await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
const row=n=>p.locator(`.game[data-id="${n}"]`),st=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__t.S)));
// typing a size then clicking another row's button in one go must do both
await row('avalon').locator('[data-a=a]').fill('21');await row('codenames').locator('[data-a=up]').click();let s=await st();ok('edit then reorder click',s.games[0].a===21&&s.games.findIndex(g=>g.id==='codenames')<s.games.findIndex(g=>g.id==='dixit'));
ok('order shown',(await p.evaluate(()=>[...document.querySelectorAll('.game')].slice(0,5).map(e=>e.dataset.id).join()))==='avalon,sushigo,radlands,codenames,dixit');
await row('dixit').locator('[data-a=a]').fill('28');await p.keyboard.press('Tab');await p.keyboard.type('26');await p.keyboard.press('Tab');s=await st();const d=s.games.find(g=>g.id==='dixit');ok('tab between sizes',d.a===28&&(d.b===26||String(d.b).includes('26')),d.a+' '+d.b);
await row('root-homeland').locator('[data-a=up]').click();s=await st();ok('expansion reorder stays in group',s.games.findIndex(g=>g.id==='root-homeland')<s.games.findIndex(g=>g.id==='root-marauder'));
await p.evaluate(()=>{window.n=0;new MutationObserver(()=>n++).observe(document.getElementById('gameList'),{childList:true,subtree:true})});await p.waitForTimeout(700);ok('list is still when idle',await p.evaluate(()=>n)===0);
await row('zombicide').locator('[data-a=on]').uncheck();ok('untick removes box',await p.evaluate(()=>!__t.packed.boxes.some(b=>b.g.id==='zombicide')));
await p.click('#undo');ok('undo restores tick',await row('zombicide').locator('[data-a=on]').isChecked());
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('Root boxes and packing the games',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.stack));
// a design saved by an older version, with seven Root boxes, drops them and keeps the rest
await p.addInitScript(o=>localStorage.getItem('petiribi-shelf-v1')||localStorage.setItem('petiribi-shelf-v1',JSON.stringify(o)),fixture('saved-v5.json'));
await p.goto(PAGE);await p.waitForTimeout(1500);
const root=await p.evaluate(()=>__t.S.games.filter(g=>/^root/.test(g.id)).map(g=>g.n).join());ok('saved design keeps five Root boxes',root==='Root,Root: Riverfolk,Root: Underworld,Root: Marauder,Root: Homeland'&&await p.evaluate(()=>__t.S.wine.on),root);
await p.evaluate(()=>__t.act(()=>{__t.S.wine.on=false}));
// every arrangement must be physically possible: inside the opening, no overlaps, each box resting on the shelf or fully on another box
const sound=()=>p.evaluate(()=>{const B=__t.packed.boxes,C=__t.cells(),bad=[],e=.02;
 for(const x of B){const c=C.find(c=>x.x0>=c.x0-e&&x.x0+x.w<=c.x1+e&&x.y0>=c.y0-e&&x.y0+x.h<=c.y1+e);if(!c)bad.push('outside '+x.g.n);else if(x.y0>c.y0+e&&!B.some(u=>Math.abs(u.y0+u.h-x.y0)<e&&u.x0<=x.x0+e&&u.x0+u.w>=x.x0+x.w-e))bad.push('floating '+x.g.n)}
 B.forEach((x,i)=>B.slice(i+1).forEach(u=>{if(x.x0<u.x0+u.w-e&&u.x0<x.x0+x.w-e&&x.y0<u.y0+u.h-e&&u.y0<x.y0+x.h-e)bad.push(x.g.n+' overlaps '+u.g.n);if(x.g.id===u.g.id)bad.push('twice '+x.g.n)}));
 return{bad,placed:B.length,on:__t.S.games.filter(g=>g.on).length,miss:__t.packed.left,plain:__t.packOnce({}).miss.size,where:__t.packed.where}});
let r=await sound();ok('starting layout',!r.bad.length&&!r.miss.length,JSON.stringify(r));
const rp=await p.evaluate(()=>{const B=__t.packed.boxes.filter(b=>/^root/.test(b.g.id));return new Set(B.map(b=>b.x0.toFixed(1))).size+' pile, '+Math.max(...B.map(b=>b.y0+b.h-95)).toFixed(1)});ok('Root is one pile',rp.startsWith('1 '),rp);
for(const keys of[['6:1','8:1'],['5:1','8:1'],['5:1','6:1'],['8:1'],['5:2','8:1']]){await p.evaluate(k=>__t.act(()=>{const F=__t.S.fill;for(const c of __t.cells())F[c.key]='m';for(const x of k)F[x]='g'}),keys);r=await sound();ok(keys.join('+'),!r.bad.length&&r.miss.length<=r.plain,`missing boxes standing only: ${r.plain}, now: ${r.on-r.placed} ${r.bad} [${r.miss}]`);
 if(keys.join()==='6:1,8:1'){await p.selectOption('#dims','off');const c=await p.evaluate(()=>__t.at(175,170,27));await p.mouse.move(...c);for(let i=0;i<12;i++){await p.mouse.wheel(0,-200);await p.waitForTimeout(40)}await p.waitForTimeout(300);}}
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('minimum share of books',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.stack));
await p.goto(PAGE);await p.waitForTimeout(1500);
const low=()=>p.evaluate(()=>{let low=1,at='';for(const c of __t.cells()){const B=__t.packed.boxes.filter(x=>x.q.c.key===c.key&&x.y0<c.y0+.05);if(!B.length||!__t.kindsOf(c.key).includes('b'))continue;const k=__t.tally.by[c.key]||0,s=k/(k+B.reduce((n,x)=>n+x.w,0));if(s<low){low=s;at=c.key}}return{low,at,left:__t.packed.left,wh:__t.packed.where}});

for(const v of[0,30,50,70]){await p.fill('#kSN',String(v));await p.press('#kSN','Enter');const r=await low();ok(v+'% kept',r.low>=v/100,`lowest ${(r.low*100).toFixed(0)}% in ${r.at}; missing: ${r.left.join(', ')||'none'}`)}
await p.fill('#kSN','30');await p.press('#kSN','Enter');
const r=await p.evaluate(()=>{const S=__t.S,base=JSON.stringify(S),bad=[];let n=0,min=9;for(let k=0;k<60;k++){Object.assign(S,JSON.parse(base));S.seed=k*7;S.share=[10,30,45,60][k%4];S.scr.on=S.lad.on=false;for(const c of __t.cells())if((k*31+c.y0*7+c.bay*13)%5===0)S.fill[c.key]=['bg','bgpo','bgf','bgm'][k%4===3?0:k%3];__t.act(()=>{});const B=__t.packed.boxes;
  for(const c of __t.cells()){const X=B.filter(x=>x.q.c.key===c.key);if(!X.length||!__t.kindsOf(c.key).includes('b')||__t.kindsOf(c.key).includes('m'))continue;n++;const kk=__t.tally.by[c.key]||0,s=kk/(kk+X.filter(x=>x.y0<c.y0+.05).reduce((n,x)=>n+x.w,0));min=Math.min(min,s-S.share/100);if(s<S.share/100)bad.push([k,c.key,S.fill[c.key],S.share,+(s*100).toFixed(1)].join(' '))}
  B.forEach((x,i)=>{if(x.x0<x.q.c.x0-.05||x.x0+x.w>x.q.c.x1+.05)bad.push('outside '+k);B.slice(i+1).forEach(u=>{if(x.x0<u.x0+u.w-.02&&u.x0<x.x0+x.w-.02&&x.y0<u.y0+u.h-.02&&u.y0<x.y0+x.h-.02)bad.push('overlap '+k)})})}
 Object.assign(S,JSON.parse(base));__t.act(()=>{});return{bad,n,min}});ok('share holds in 60 varied designs',!r.bad.length,`${r.n} shelves, closest margin ${(r.min*100).toFixed(1)} points ${r.bad.slice(0,5).join(' | ')}`);
await p.fill('#kSN','42');await p.press('#kSN','Enter');await p.reload();await p.waitForTimeout(1200);ok('remembered',await p.inputValue('#kSN')==='42');
await p.locator('#kSN').scrollIntoViewIfNeeded();ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('number of books',async()=>{const mine=fixture('mine.json');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.stack));const clip={x:0,y:0,width:1020,height:860};mine.rail=15;
await p.addInitScript(o=>{if(!localStorage.getItem('petiribi-shelf-v1'))localStorage.setItem('petiribi-shelf-v1',JSON.stringify(o))},mine);await p.goto(PAGE);await p.waitForTimeout(1300);
const st=()=>p.evaluate(()=>({n:__t.tally.n,cap:__t.tally.cap,m:__t.tally.books,by:Object.keys(__t.tally.by).length,runs:document.getElementById('runs').innerText,c:__t.checks()}));
let a=await st();ok('fills everything at 0',a.n===a.cap&&a.n>400,JSON.stringify(a));await p.selectOption('#dims','off');
await p.fill('#kNN','200');await p.press('#kNN','Enter');await p.waitForTimeout(300);let r=await st();ok('exactly 200 books',r.n===200&&r.cap===a.cap,JSON.stringify(r));ok('spread over the same openings',r.by===a.by,r.by+' of '+a.by);ok('width shrinks with them',r.m<a.m*.55&&r.m>a.m*.3,(r.m/100).toFixed(2)+' m of '+(a.m/100).toFixed(2));ok('panel says 200',/Libros, 200 en total/.test(r.runs));
await p.reload();await p.waitForTimeout(1200);ok('remembered',(await st()).n===200);
await p.evaluate(()=>__t.act(()=>__t.S.nb=900));ok('warns when they do not fit',(await st()).c.some(t=>/Entran \d+ libros y tenés 900/.test(t)));await p.click('#undo');
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});
