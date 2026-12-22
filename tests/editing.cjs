const fs=require('fs'),{chromium,section,fixture,seed,PAGE}=require('./pw.cjs');

section('dragging in the room view',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x);
const open=async(o)=>{const p=await b.newPage(o);p.on('pageerror',e=>errs.push(e.stack));await p.goto(PAGE);await p.waitForTimeout(3000);return p};
const p=await open({viewport:{width:1360,height:860}});

const pt=(x,y,z)=>p.evaluate(a=>{const r=__t.at(...a),b=document.getElementById('stage').getBoundingClientRect();return[r[0]+b.left,r[1]+b.top]},[x,y,z]);
const dragTo=async(a,c)=>{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(...c,{steps:4});await p.mouse.up();await p.waitForTimeout(400)};
const st=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__t.S)));
for(const v of['#vRoom']){await p.click(v);await p.waitForTimeout(400);
 let s0=await st();const y0=s0.sh.find(s=>s.id===6).y;await dragTo(await pt(60,y0-1,32.5),await pt(60,y0+13,32.5));let s=await st();ok(v+' shelf drag snaps',s.sh.find(q=>q.id===6).y===y0+14,s.sh.find(q=>q.id===6).y);
 await p.click('#undo');await p.waitForTimeout(200);ok(v+' undo',(await st()).sh.find(q=>q.id===6).y===y0);
 await dragTo(await pt(174,45,13),await pt(194,45,13));s=await st();ok(v+' radiator drag',Math.abs(s.rad.x-165)<=1,s.rad.x);await p.click('#undo');
 await dragTo(await pt(1.2,304,35),await pt(1.2,354,35));s=await st();ok(v+' upright top drag',s.up[0].top===350,s.up[0].top);await p.click('#undo');
 await dragTo(await pt(117,240,35),await pt(127,240,35));s=await st();ok(v+' upright move',Math.abs(s.up[1].x-125.8)<1,s.up[1].x);await p.click('#undo');
 await dragTo(await pt(316,200,79),await pt(296,200,79));s=await st();ok(v+' ladder drag',s.lad.x<285,s.lad.x);await p.click('#undo');
 await dragTo(await pt(80,286,43.5),await pt(80,276,43.5));s=await st();ok(v+' screen drag',s.scr.y===272,s.scr.y);await p.click('#undo');}
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('dragging in the front view',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x);
const open=async(o)=>{const p=await b.newPage(o);p.on('pageerror',e=>errs.push(e.stack));await p.goto(PAGE);await p.waitForTimeout(3000);return p};
const p=await open({viewport:{width:1360,height:860}});

const pt=(x,y,z)=>p.evaluate(a=>{const r=__t.at(...a),b=document.getElementById('stage').getBoundingClientRect();return[r[0]+b.left,r[1]+b.top]},[x,y,z]);
const dragTo=async(a,c)=>{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(...c,{steps:4});await p.mouse.up();await p.waitForTimeout(400)};
const st=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__t.S)));
for(const v of['#vFront']){await p.click(v);await p.waitForTimeout(400);
 let s0=await st();const y0=s0.sh.find(s=>s.id===6).y;await dragTo(await pt(60,y0-1,32.5),await pt(60,y0+13,32.5));let s=await st();ok(v+' shelf drag snaps',s.sh.find(q=>q.id===6).y===y0+14,s.sh.find(q=>q.id===6).y);
 await p.click('#undo');await p.waitForTimeout(200);ok(v+' undo',(await st()).sh.find(q=>q.id===6).y===y0);
 await dragTo(await pt(174,45,13),await pt(194,45,13));s=await st();ok(v+' radiator drag',Math.abs(s.rad.x-165)<=1,s.rad.x);await p.click('#undo');
 await dragTo(await pt(1.2,304,35),await pt(1.2,354,35));s=await st();ok(v+' upright top drag',s.up[0].top===350,s.up[0].top);await p.click('#undo');
 await dragTo(await pt(117,240,35),await pt(127,240,35));s=await st();ok(v+' upright move',Math.abs(s.up[1].x-125.8)<1,s.up[1].x);await p.click('#undo');
 await dragTo(await pt(316,200,79),await pt(296,200,79));s=await st();ok(v+' ladder drag',s.lad.x<285,s.lad.x);await p.click('#undo');
 await dragTo(await pt(80,286,43.5),await pt(80,276,43.5));s=await st();ok(v+' screen drag',s.scr.y===272,s.scr.y);await p.click('#undo');}
// door on an opening
const c=await pt(170,232,32.5);await p.mouse.click(...c);await p.waitForTimeout(300);ok('opening selected',await p.locator('#iD').count()===1);
await p.selectOption('#iD','1');let s=await st();ok('door added',Object.keys(s.doors).length===5,JSON.stringify(s.doors));
// add shelf
await p.click('#addBtn');const n=s.sh.length;await p.mouse.move(...await pt(160,41,35));await p.waitForTimeout(200);await p.mouse.click(...await pt(160,41,35));await p.waitForTimeout(300);s=await st();ok('shelf added at 41',s.sh.length===n+1&&s.sh.at(-1).y===41,s.sh.at(-1).y);
await p.keyboard.press('Delete');await p.waitForTimeout(200);ok('shelf deleted',(await st()).sh.length===n);

// thickness, iron, lowered screen
await p.fill('#fTN','25');await p.press('#fTN','Enter');await p.selectOption('#fR','0');s=await st();ok('wood 25, no iron',s.wood===25&&s.rail===0);

await p.selectOption('#fR','20');await p.selectOption('#fP','back');await p.evaluate(()=>0);
await p.locator('#cItems button',{hasText:'proyector'}).click();await p.selectOption('#iSd','1');await p.click('#vRoom');await p.selectOption('#dims','off');await p.waitForTimeout(500);
await p.selectOption('#dims','open');const len=await p.evaluate(async()=>(await __t.picture()).size);ok('image export',len>50000,len);
await p.reload();await p.waitForFunction(()=>window.__t);await p.waitForTimeout(2500);s=await st();ok('remembered after reload',s.rail===20&&s.posts==='back'&&s.scr.down);
// load/copy round trip and bad input
await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
await p.fill('#json','{"sh":[{"y":"x","a":9,"b":1},{"id":3,"y":102,"a":0,"b":3}],"W":1e9,"doors":{"3:1":1,"<img>":1}}');await p.click('#loadJson');s=await st();ok('bad design cleaned',s.W===600&&s.sh.some(q=>q.y===102),JSON.stringify([s.W,s.sh,s.doors]));
await p.click('#reset');await p.waitForTimeout(300);ok('reset',(await st()).sh.length===18);

ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('snapping to whole centimetres',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(30000);p.on('pageerror',e=>errs.push(e.stack));
await p.goto(PAGE);await p.waitForTimeout(1500);const st=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__t.S))),sel=o=>p.evaluate(o=>__t.select(o),o),put=async(id,v)=>{await p.fill('#'+id+'N',String(v));await p.press('#'+id+'N','Enter')};
await sel({k:'shelf',id:6});await put('iY',133);await p.locator('#vRoom').focus();await p.keyboard.press('ArrowUp');let s=await st();ok('shelf 133, arrow to 134',s.sh.find(q=>q.id===6).y===134,s.sh.find(q=>q.id===6).y);
await sel({k:'up',i:0});await put('iT',317);await sel({k:'up',i:1});await put('iX',121);await sel({k:'lad'});await put('iLf',87);await put('iLh',403);await put('fH',433);await put('fW',357);await put('fD',37);await put('rC',523);await put('rW',507);
await sel({k:'cell',key:'12:2'});await p.selectOption('#iD','r');await put('iDw',47);s=await st();
ok('all take single centimetres',s.up[0].top===317&&s.lad.foot===87&&s.lad.h===403&&s.H===433&&s.W===357&&s.D===37&&s.ceil===523&&s.wall===507&&s.doors['12:2'].w===47,JSON.stringify([s.up,s.lad,s.doors['12:2']]));
await p.reload();await p.waitForFunction(()=>window.__t);await p.waitForTimeout(1500);const r=await st();ok('same after reload',r.sh.find(q=>q.id===6).y===134&&r.H===433&&r.doors['12:2'].w===47&&r.up[0].top===317);
await p.evaluate(()=>{__t.act(()=>{__t.S.sh.find(q=>q.id===1).y=5})});await sel({k:'shelf',id:1});await p.locator('#vRoom').focus();await p.keyboard.press('ArrowDown');ok('lowest shelf stays at 5',(await st()).sh.find(q=>q.id===1).y===5);
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('camera, touch and phone width',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(30000);p.on('pageerror',e=>errs.push(e.stack));
await p.goto(PAGE);await p.waitForTimeout(1500);
const pov=async v=>{await p.selectOption('#pov',v);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))))};
const c=()=>p.evaluate(()=>({p:__t.pCam.position.toArray().map(Math.round),t:__t.pCtl.target.toArray().map(Math.round),a:+__t.pCtl.getPolarAngle().toFixed(2),s:JSON.stringify(__t.S)}));
const drag=async(x0,y0,x1,y1,o={})=>{if(o.key)await p.keyboard.down(o.key);await p.mouse.move(x0,y0);await p.mouse.down({button:o.button||'left'});await p.mouse.move((x0+x1)/2,(y0+y1)/2,{steps:3});await p.mouse.move(x1,y1,{steps:3});await p.mouse.up({button:o.button||'left'});if(o.key)await p.keyboard.up(o.key);await p.waitForTimeout(150)};
let a=await c();await drag(80,600,80,200);let d=await c();ok('drag turns to below the shelf',d.p[1]<0&&d.a>1.7,d.p+' angle '+d.a);
await drag(80,600,700,600);await drag(80,600,700,600);const back=await c();ok('turns to any side',Math.abs(back.p[0]-d.p[0])>400||back.p[2]<0,''+back.p);
await pov('room');const h=await c();ok('whole room resets',''+h.p===''+a.p);
const q=await p.evaluate(()=>{const r=__t.at(60,129,32.5);return r});
await drag(q[0],q[1],q[0]+90,q[1]-60,{button:'right'});d=await c();ok('right-drag slides, no edit',''+d.t!==''+h.t&&d.s===h.s,''+d.t);
await pov('room');await drag(q[0],q[1],q[0]+90,q[1]-60,{key:'Shift'});d=await c();ok('shift-drag slides, no edit',''+d.t!==''+h.t&&d.s===h.s,''+d.t);
await pov('room');await p.click('#pan');await drag(q[0],q[1],q[0]+90,q[1]-60);d=await c();ok('Pan button slides over a shelf, no edit',''+d.t!==''+h.t&&d.s===h.s,''+d.t);
await p.click('#pan');await pov('room');await drag(q[0],q[1],q[0],q[1]-25);d=await c();ok('editing works again with Pan off',d.s!==h.s&&''+d.t===''+h.t);await p.click('#undo');
await pov('eye');const e1=await c();await p.setViewportSize({width:1200,height:800});await p.waitForTimeout(400);const e2=await c();ok('resize keeps the view',''+e1.p===''+e2.p);await p.setViewportSize({width:1360,height:860});await p.waitForTimeout(300);
for(const v of['eye','floor','under','left','right','above','ladder']){await pov(v);await p.waitForTimeout(350);ok(v+' labels on screen',await p.evaluate(()=>![...document.querySelectorAll('#over *')].some(e=>/NaN|Infinity/.test(e.outerHTML))))}
await pov('floor');await p.waitForTimeout(400);const f0=await c(),sh=await p.evaluate(()=>{const r=__t.at(250,253.5,32.5);return r});await drag(sh[0],sh[1],sh[0],sh[1]-20);const f1=await c();ok('a shelf can be dragged while looking up',f1.s!==f0.s&&''+f1.p===''+f0.p);
await p.click('#vFront');await p.waitForTimeout(200);await pov('left');ok('choosing a viewpoint leaves Front',await p.getAttribute('#vRoom','aria-pressed')==='true');
ok('no page errors',!errs.length,errs.join('\n'));
const m=await b.newPage({viewport:{width:400,height:820},hasTouch:true,isMobile:true});await m.goto(PAGE);await m.waitForTimeout(1500);ok('phone width',await m.evaluate(()=>document.documentElement.scrollWidth<=400));await b.close()});

section('uprights at 430 and the height handle',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(30000);p.on('pageerror',e=>errs.push(e.stack));const K='petiribi-shelf-v1';
const st=()=>p.evaluate(()=>({H:__t.S.H,t:__t.S.up.map(u=>u.top)})),set=(H,t)=>p.evaluate(([K,H,t])=>{const o=JSON.parse(localStorage.getItem(K));o.H=H;o.v=3;o.up.forEach((u,i)=>u.top=t[i]);localStorage.setItem(K,JSON.stringify(o))},[K,H,t]);
await seed(p,(o=>{o.H=430;o.v=3;o.up.forEach((u,i)=>u.top=[300,429,429,null][i]);return o})(fixture('saved-v21.json')));await p.waitForTimeout(1000);let r=await st();ok('nudged uprights are 430 again, short one untouched',r.H===430&&JSON.stringify(r.t)==='[300,null,null,null]',JSON.stringify(r));
await set(429,[300,null,429,null]);await p.reload();await p.waitForFunction(()=>window.__t);await p.waitForTimeout(1000);r=await st();ok('frame height 429 becomes 430',r.H===430&&JSON.stringify(r.t)==='[300,null,null,null]',JSON.stringify(r));
await p.click('#vFront');await p.waitForTimeout(400);const drag=async(i,dy)=>{const q=await p.evaluate(([i,dy])=>{const u=__t.S.up[i],t=u.top??__t.S.H,z=__t.frameZ();return[__t.at(u.x+1.25,t+4,z),__t.at(u.x+1.25,t+4+dy,z)]},[i,dy]);await p.mouse.move(...q[0]);await p.mouse.down();await p.mouse.move((q[0][0]+q[1][0])/2,q[0][1]+6);await p.mouse.move(...q[1],{steps:3});await p.mouse.up()};
await drag(1,-1.5);r=await st();ok('a small slip of the handle stays at full height',r.t[1]===null,JSON.stringify(r));await drag(1,-40);r=await st();ok('a real drag still shortens it',Math.abs(r.t[1]-390)<=1,JSON.stringify(r));
await p.evaluate(()=>{__t.act(()=>{__t.S.up[1].top=429})});await p.reload();await p.waitForFunction(()=>window.__t);await p.waitForTimeout(1000);r=await st();ok('typing 429 on purpose is kept',r.t[1]===429,JSON.stringify(r));
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});
