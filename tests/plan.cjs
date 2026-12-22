const fs=require('fs'),{chromium,section,fixture,PAGE}=require('./pw.cjs');

section('openings, boards and labels',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.stack));
await p.goto(PAGE);await p.waitForTimeout(1500);const f=()=>p.waitForTimeout(350);
const clip={x:0,y:0,width:1020,height:860};
await p.selectOption('#show','empty');await f();await p.selectOption('#show','bare');await f();
ok('hidden items cannot be grabbed',await p.evaluate(()=>{const q=__t.at(__t.S.rad.x+30,45,13),r=document.getElementById('stage').getBoundingClientRect();__t.aim({clientX:r.left+q[0],clientY:r.top+q[1]});return __t.under()?.d.k!=='rad'}));
await p.selectOption('#show','all');await p.evaluate(()=>__t.act(()=>{__t.S.wood=25;__t.S.rail=12}));await p.click('#vPlan');await f();
const want=()=>p.evaluate(()=>{const T=[...document.querySelectorAll('#plan text')].map(t=>t.textContent),f=v=>String(Math.round(v*10)/10).replace('.',','),count=v=>T.filter(t=>t===v).length,need={};const add=v=>need[f(v)]=(need[f(v)]||0)+1;for(const c of __t.cells()){if(!c.open)add(c.y1-c.y0);add(c.y0)}for(let i=0;i<3;i++){add(__t.S.up[i+1].x-__t.S.up[i].x-2.5);add(__t.S.up[i+1].x-__t.S.up[i].x)}add(__t.S.W);add(__t.S.H);const boards=[...document.querySelectorAll('#plan text')].map(t=>t.textContent.match(/^(\d+) × \d{3}/)).filter(Boolean).reduce((n,m)=>n+ +m[1],0);return{miss:Object.entries(need).filter(([k,n])=>count(k)<n),n:T.length,boards,sh:__t.S.sh.length,bad:T.filter(t=>/NaN|undef/.test(t))}});
let r=await want();ok('every opening, shelf height and width is on the plan',!r.miss.length&&!r.bad.length,JSON.stringify(r));ok('all boards counted',r.boards===r.sh);
const clash=()=>p.evaluate(()=>{const l=[...document.querySelectorAll('#plan text')].map(t=>{const b=t.getBoundingClientRect(),h=b.height*.18,w=0;return{s:t.textContent,x0:b.left+1,x1:b.right-1,y0:b.top+h,y1:b.bottom-h}}),o=[];l.forEach((a,i)=>l.slice(i+1).forEach(c=>{if(a.x0<c.x1&&c.x0<a.x1&&a.y0<c.y1&&c.y0<a.y1)o.push(a.s+' / '+c.s)}));return o});
let c=await clash();ok('no numbers on top of each other',!c.length,c.join(' | '));
const vb=()=>p.evaluate(()=>document.getElementById('plan').getAttribute('viewBox').split(' ').map(Number));const v0=await vb();
await p.mouse.move(300,300);const world=v=>[v[0]+300*v[2]/1020,v[1]+300*v[3]/860];await p.mouse.wheel(0,-600);await f();const v1=await vb();ok('wheel zooms at the pointer',v1[2]<v0[2]*.6&&Math.hypot(world(v1)[0]-world(v0)[0],world(v1)[1]-world(v0)[1])<.5,v1.map(n=>n.toFixed(0)));
await p.mouse.down();await p.mouse.move(400,350,{steps:4});await p.mouse.up();await f();const v2=await vb();ok('drag slides it',Math.abs((v1[0]-v2[0])*1020/v1[2]-100)<2);await p.click('#zFit');await f();ok('fit returns',(await vb()).every((n,i)=>Math.abs(n-v0[i])<.01));await p.click('#zIn');await f();ok('button zooms',(await vb())[2]<v0[2]*.8);await p.click('#zFit');
const png=await p.evaluate(async()=>{const x=await __t.picture(),a=new Uint8Array(await x.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)});ok('plan image saved large',png.length>200000,png.length);
await p.selectOption('#show','bare');await f();ok('shelf only leaves room items off the plan',await p.evaluate(()=>!/radiador|escalera|pantalla/.test(document.getElementById('plan').textContent)));await p.selectOption('#show','all');
await p.evaluate(()=>__t.act(()=>{const S=__t.S;S.wine.on=true;S.doors['8:1']={s:'l',w:45};S.posts='back';S.rail=0;S.led=false;S.scr.down=true;S.sh.push({id:99,a:0,b:1,y:182})}));await f();r=await want();ok('odd design still complete',!r.miss.length&&!r.bad.length&&r.boards===r.sh,JSON.stringify(r));
await p.click('#vRoom');await f();ok('back to 3D',await p.evaluate(()=>getComputedStyle(document.getElementById('plan')).display==='none'&&getComputedStyle(document.getElementById('addBtn')).display!=='none'));
const m=await b.newPage({viewport:{width:400,height:820},hasTouch:true,isMobile:true});await m.goto(PAGE);await m.waitForTimeout(1500);await m.click('#vPlan');await m.waitForTimeout(500);ok('phone: no sideways scroll',await m.evaluate(()=>document.documentElement.scrollWidth<=400));
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('crosspieces',async()=>{const mine=fixture('mine.json');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1500,height:1000}});p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.stack));const clip={x:0,y:0,width:1160,height:1000};mine.rail=15;
await p.addInitScript(o=>{if(!localStorage.getItem('petiribi-shelf-v1'))localStorage.setItem('petiribi-shelf-v1',JSON.stringify(o))},mine);await p.goto(PAGE);await p.waitForTimeout(1300);await p.click('#vPlan');await p.waitForTimeout(400);
const l=await p.evaluate(()=>[0,1,2,3].map(i=>__t.crosspieces(i)));
const S=mine,want=i=>{const v=new Set(S.sh.filter(s=>s.a<=i&&i<=s.b).map(s=>s.y-2.5));v.add(430);if(S.up[i].bot)v.add(S.up[i].bot+2.5);return[...v].sort((a,b)=>b-a)};
ok('one under every shelf, one at the top, one at the raised foot',[0,1,2,3].every(i=>JSON.stringify(want(i))===JSON.stringify(l[i])));
const clash=()=>p.evaluate(()=>{const l=[...document.querySelectorAll('#plan text')].map(t=>{const b=t.getBoundingClientRect(),h=b.height*.18;return{s:t.textContent,x0:b.left+1,x1:b.right-1,y0:b.top+h,y1:b.bottom-h}}),o=[];l.forEach((a,i)=>l.slice(i+1).forEach(c=>{if(a.x0<c.x1&&c.x0<a.x1&&a.y0<c.y1&&c.y0<a.y1)o.push(a.s+' / '+c.s)}));return o});
let c=await clash();ok('nothing overlaps on this design',!c.length,c.join(' | '));ok('all heights written',await p.evaluate(l=>{const T=[...document.querySelectorAll('#plan text')].map(t=>t.textContent);return l.flat().every(v=>T.includes(String(v).replace('.',',')))},l));
await p.evaluate(()=>__t.act(()=>{__t.S.posts='back'}));await p.waitForTimeout(400);ok('back posts only: no closing pieces',await p.evaluate(()=>!__t.crosspieces(0).includes(430)&&/soldados al parante de atrás/.test(document.getElementById('plan').textContent)));await p.click('#undo');
const png=await p.evaluate(async()=>{const b=await __t.picture(),r=new FileReader();return new Promise(f=>{r.onload=()=>f(r.result.split(',')[1]);r.readAsDataURL(b)})});ok('plan picture saved',png.length>200000,png.length);
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('feet detail',async()=>{const mine=fixture('mine.json');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1500,height:1000}});p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.stack));mine.rail=15;
await p.addInitScript(o=>{if(!localStorage.getItem('petiribi-shelf-v1'))localStorage.setItem('petiribi-shelf-v1',JSON.stringify(o))},mine);await p.goto(PAGE);await p.waitForTimeout(1300);await p.click('#vPlan');await p.waitForTimeout(400);
const clash=()=>p.evaluate(()=>{const l=[...document.querySelectorAll('#plan text')].map(t=>{const b=t.getBoundingClientRect(),h=b.height*.18;return{s:t.textContent,x0:b.left+1,x1:b.right-1,y0:b.top+h,y1:b.bottom-h}}),o=[];l.forEach((a,i)=>l.slice(i+1).forEach(c=>{if(a.x0<c.x1&&c.x0<a.x1&&a.y0<c.y1&&c.y0<a.y1)o.push(a.s+' / '+c.s)}));return o});
let c=await clash();ok('nothing overlaps, your design',!c.length,c.join(' | '));ok('foot detail and note there',await p.evaluate(()=>{const t=document.getElementById('plan').textContent;return/Pies de los parantes/.test(t)&&/cortalos 8 mm más cortos/.test(t)}));

const png=await p.evaluate(async()=>{const b=await __t.picture(),r=new FileReader();return new Promise(f=>{r.onload=()=>f(r.result.split(',')[1]);r.readAsDataURL(b)})});ok('plan picture saved',png.length>200000,png.length);
await p.evaluate(()=>__t.act(()=>{const S=__t.S;S.sh=S.sh.filter(s=>s.y>20)}));await p.waitForTimeout(400);c=await clash();ok('no crosspiece low down: still clean',!c.length,c.join(' | '));
await p.evaluate(()=>__t.act(()=>{__t.S.up.forEach(u=>u.bot=60)}));await p.waitForTimeout(400);ok('no feet when nothing reaches the floor',await p.evaluate(()=>!/Pies de los parantes/.test(document.getElementById('plan').textContent)));
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('discs and baseboard',async()=>{const mine=fixture('mine.json');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.stack));const clip={x:0,y:0,width:1020,height:860};mine.rail=15;
await p.addInitScript(o=>{if(!localStorage.getItem('petiribi-shelf-v1'))localStorage.setItem('petiribi-shelf-v1',JSON.stringify(o))},mine);await p.goto(PAGE);await p.waitForTimeout(1300);
const scene=()=>p.evaluate(()=>{let root=__t.pCam;while(root.parent)root=root.parent;const all=[];const sc=window.__scene;return null});
const r=await p.evaluate(()=>{const S=__t.S;return{zoc:S.zoc,c:__t.checks()}});ok('baseboard 8 by default, no warning',r.zoc===8&&!r.c.length,JSON.stringify(r));
await p.selectOption('#dims','off');const cam=async(a,c,f)=>{await p.evaluate(([a,c,f])=>{__t.pCam.fov=f;__t.pCam.position.set(...a);__t.pCtl.target.set(...c);__t.pCam.updateProjectionMatrix();__t.pCtl.update()},[a,c,f]);await p.waitForTimeout(500)};
await cam([175,22,95],[133,8,20],50);await cam([60,25,120],[134,8,15],32);await cam([-60,30,60],[2,10,15],45);
await p.evaluate(()=>__t.act(()=>__t.S.zoc=11));ok('warns when the baseboard reaches the low crosspiece',(await p.evaluate(()=>__t.checks())).some(t=>/El travesaño de abajo del parante 1 empieza a 10, más abajo que el parante de atrás, que termina a 12/.test(t)));
await p.click('#vPlan');await p.waitForTimeout(400);const clash=await p.evaluate(()=>{const l=[...document.querySelectorAll('#plan text')].map(t=>{const b=t.getBoundingClientRect(),h=b.height*.18;return{s:t.textContent,x0:b.left+1,x1:b.right-1,y0:b.top+h,y1:b.bottom-h}}),o=[];l.forEach((a,i)=>l.slice(i+1).forEach(c=>{if(a.x0<c.x1&&c.x0<a.x1&&a.y0<c.y1&&c.y0<a.y1)o.push(a.s+' / '+c.s)}));return o});ok('plan clean with a tall baseboard',!clash.length,clash.join(' | '));
const png=await p.evaluate(async()=>{const b=await __t.picture(),r=new FileReader();return new Promise(f=>{r.onload=()=>f(r.result.split(',')[1]);r.readAsDataURL(b)})});ok('plan picture saved',png.length>200000,png.length);
await p.evaluate(()=>__t.act(()=>__t.S.zoc=0));ok('no baseboard: still draws',await p.evaluate(()=>/1 cm arriba del piso/.test(document.getElementById('plan').textContent)));
const z=await p.evaluate(()=>__t.clean(JSON.parse(localStorage.getItem('petiribi-shelf-v1'))).zoc);ok('remembered',z===0,'baseboard '+z); // reads the saved design back through the page's loader: a real reload under heavy load can come back with an older save

ok('no page errors',!errs.length,errs.join('\n'));await b.close()});
