const fs=require('fs'),{chromium,section,fixture,PAGE}=require('./pw.cjs');

section('cabinets, wine box and pictures',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x);const p=await b.newPage({viewport:{width:1360,height:860}});p.on('pageerror',e=>errs.push(e.stack));p.setDefaultTimeout(8000);
await p.goto(PAGE);await p.waitForTimeout(2500);
const st=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__t.S))),pt=(x,y,z)=>p.evaluate(a=>{const r=__t.at(...a),b=document.getElementById('stage').getBoundingClientRect();return[r[0]+b.left,r[1]+b.top]},[x,y,z]);
await p.click('#vFront');await p.waitForTimeout(300);
// partial cabinet
await p.mouse.click(...await pt(290,232,32));await p.selectOption('#iD','l');await p.fill('#iDwN','60');await p.press('#iDwN','Enter');let s=await st();ok('cabinet 60 from left',JSON.stringify(s.doors['12:2'])==='{"s":"l","w":60}',JSON.stringify(s.doors));
// wine rack
await p.locator('#on-wine').check();await p.waitForTimeout(300);let w=await p.evaluate(()=>{const n=__t.wineAt();return n&&{key:n.key,x:n.x,y:n.y}});ok('wine placed',!!w,JSON.stringify(w));

const a=await pt(w.x+22,w.y+30,32),c=await pt(300,175,32);await p.mouse.move(...a);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:4});await p.mouse.move(...c,{steps:4});await p.mouse.up();await p.waitForTimeout(400);
s=await st();ok('wine dragged to another shelf',s.wine.key!==w.key,JSON.stringify(s.wine));

// make room: move shelf above so opening ≥ 60
await p.evaluate(()=>{const S=__t.S;const k=S.wine.key.split(':')[0];const s=S.sh.find(q=>q.id==k);__t.act(()=>{S.sh=S.sh.filter(q=>!(q.a<=2&&q.b>2&&q.y>s.y&&q.y<s.y+66))})});await p.waitForTimeout(400);

await p.evaluate(()=>{__t.S.scr.on=false;__t.S.lad.on=false;__t.act(()=>{})});await p.click('#vRoom');await p.waitForTimeout(300);
await p.evaluate(()=>{__t.S.lad.on=true;__t.act(()=>{})});await p.waitForTimeout(400);
await p.click('#vFront');await p.waitForTimeout(300);
// games: picture, duplicate, expansion, missing
await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
const row=n=>p.locator(`.game[data-id="${n}"]`);
const [fc]=await Promise.all([p.waitForEvent('filechooser'),row('pandemic').locator('.pic').click()]);await fc.setFiles(__dirname+'/fixtures/cover.png');await p.waitForTimeout(600);
const [fc2]=await Promise.all([p.waitForEvent('filechooser'),row('root').locator('.pic').click()]);await fc2.setFiles(__dirname+'/fixtures/spine.png');await p.waitForTimeout(600);
await p.waitForFunction(()=>['pandemic','root'].every(i=>__t.S.games.find(g=>g.id===i).pic),null,{timeout:8000}).catch(()=>{});s=await st();ok('pictures stored',s.games.find(g=>g.id==='pandemic').pic==='local'&&s.games.find(g=>g.id==='root').pic==='local',await p.textContent('#gameMsg'));
await row('avalon').locator('input[type=text]').fill('Dixit');await row('avalon').locator('input[type=text]').press('Enter');ok('duplicate name refused',(await st()).games[0].n==='Avalon',await p.textContent('#gameMsg'));
await p.selectOption('#addExp','spirit-island');await p.fill('#newName','Branch and Claw');await p.click('#addGame');await p.waitForTimeout(300);s=await st();const e=s.games.at(-1);ok('expansion added',e.of==='spirit-island'&&e.n==='Branch and Claw',e.n);

await p.evaluate(()=>__t.act(()=>{for(const c of __t.cells())if(c.key!=='5:1')__t.S.fill[c.key]='m'}));await p.waitForTimeout(300);
ok('missing marked in list',await p.locator('.game .note',{hasText:'No entra'}).count()>0,await p.locator('.game .note',{hasText:'No entra'}).count());
await row('root').scrollIntoViewIfNeeded();
await p.reload();await p.waitForTimeout(2500);s=await st();ok('kept after reload',s.wine.on&&s.games.find(g=>g.id==='pandemic').pic==='local'&&s.games.at(-1).of==='spirit-island');
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('wine box with nine bottles',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.stack));
await p.goto(PAGE);await p.waitForTimeout(1500);const clip={x:0,y:0,width:1020,height:860};
await p.locator('#on-wine').check();const info=()=>p.evaluate(()=>{const n=__t.wineAt(),b=__t.wineBox(n.c);return{key:n.key,x:n.x,x0:n.c.x0,n:b.n,h:b.h,step:b.step,full:b.full,c:__t.checks().filter(t=>/botellero/i.test(t)),txt:document.getElementById('insp').textContent}});
let r=await info();ok('fits nine in the starting layout',r.n===3);
// geometry, for many heights: nothing crosses a shelf, the box or another bottle
const bad=await p.evaluate(()=>{const out=[],R=3.7,seen={};for(let h=20;h<=90;h+=.5)for(const wood of[15,20,25]){__t.S.wood=wood;const c={open:false,y0:0,y1:h,x0:0,x1:113,bay:0,key:'x'},b=__t.wineBox(c);if(wood===20)seen[b.n]=seen[b.n]??h;if(!b.n)continue;const u=[Math.cos(b.A),Math.sin(b.A)];
  for(let i=0;i<b.n;i++){const ly=b.v+i*b.step;if(ly+b.rise>b.h+1e-6)out.push('shelf '+h);const P=(s,k)=>[s*u[0]-k*u[1],ly+s*u[1]+k*u[0]];
   for(let k=0;k<3;k++){const q=P(R*(1+u[1])/u[0]+k*(2*R+.1),R);if(q[0]-R<-1e-6||q[0]+R>b.w||q[1]+R>b.h+1e-6)out.push("end "+h+" over by "+(q[1]+R-h))}
   if(i&&b.step*u[0]-1.5<2*R+.59)out.push('gap '+h)}}
  __t.S.wood=20;return{out,seen}});ok('bottles and shelves always clear each other',!bad.out.length,JSON.stringify(bad.seen)+' '+bad.out.slice(0,4));
const cam=async(a,c,f)=>{await p.evaluate(([a,c,f])=>{__t.pCam.fov=f;__t.pCam.position.set(...a);__t.pCtl.target.set(...c);__t.pCam.updateProjectionMatrix();__t.pCtl.update()},[a,c,f]);await p.waitForTimeout(500)};
await p.selectOption('#dims','off');await p.evaluate(()=>{__t.act(()=>{__t.S.lad.on=false})});const n=await p.evaluate(()=>{const n=__t.wineAt(),b=__t.wineBox(n.c);return[n.x+15,n.y+b.h/2]});
await p.evaluate(()=>__t.select(null));await cam([n[0]-35,n[1]+15,190],[n[0]+12,n[1],15],34);
await p.evaluate(()=>{const n=__t.wineAt();__t.act(()=>{const S=__t.S;S.eve=true;const id=+n.key.split(':')[0],y=S.sh.find(s=>s.id===id).y,up=S.sh.filter(s=>s.a<=n.c.bay&&s.b>n.c.bay&&s.y>y).sort((a,b)=>a.y-b.y)[0];up.y=y+64})});r=await info();ok('60 tall holds nine',r.n===3,JSON.stringify(r));await cam([n[0]-20,n[1]+12,190],[n[0]+10,n[1]+8,15],34);
await p.evaluate(()=>__t.act(()=>{__t.S.eve=false;__t.S.wine.key='9:0'}));r=await info();
await p.evaluate(()=>__t.act(()=>{__t.S.wine.key='8:0'}));r=await info();ok('says when fewer fit',r.n<3&&/Para las 9 hacen falta/.test(r.c[0]),r.c);
await p.evaluate(()=>__t.act(()=>{__t.S.wine.key='18:1'}));r=await info();ok('on top it is 60 tall with its own lid',r.h===60&&r.n===3,r.c);await p.click('#vFront');await p.waitForTimeout(400);
await p.evaluate(()=>__t.act(()=>{__t.S.wine.key=null}));await p.click('#vPlan');await p.waitForTimeout(400);ok('plan describes it',await p.evaluate(()=>/Botellero de 30 de ancho .* a 20°/.test(document.getElementById('plan').textContent)));
const ir=await p.evaluate(()=>{const n=__t.wineAt(),S=__t.S,t=S.wood/10,r=S.rail/10,s=S.sh.find(s=>Math.abs(s.y-t-r-n.c.y1)<.01&&s.a<=n.c.bay&&s.b>n.c.bay);const l=__t.irons(s,n.c.bay);return{clear:l.every(([a,b])=>b<=n.x+.01||a>=n.x+29.99),l,touch:Math.abs(n.y+__t.wineBox(n.c).h-(s.y-t))}});ok('no iron over the box and its sides reach the wood',ir.clear&&ir.touch<1e-6,JSON.stringify(ir));
await p.click('#vRoom');await p.evaluate(()=>{__t.act(()=>{__t.S.doors['14:0']={s:'l',w:50};__t.S.doors['6:2']={s:'r',w:45}})});await p.evaluate(()=>__t.select({k:'cell',key:'10:0'}));await p.selectOption('#iDo','1');await p.evaluate(()=>__t.select(null));await cam([150,190,330],[95,190,10],40);
await p.evaluate(()=>__t.act(()=>{__t.S.ajar=false}));await p.waitForTimeout(300);await p.click('#vPlan');await p.waitForTimeout(400);
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('projector screen',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.stack));const clip={x:0,y:0,width:1020,height:860};
await p.addInitScript(o=>localStorage.getItem('petiribi-shelf-v1')||localStorage.setItem('petiribi-shelf-v1',JSON.stringify(o)),fixture('saved-v11.json'));
await p.goto(PAGE);await p.waitForTimeout(1200);const s=()=>p.evaluate(()=>({...__t.S.scr,v:__t.S.v,rad:__t.S.rad.x}));let r=await s();ok('saved screen becomes 270 long, same top',r.len===270&&r.y===282&&r.v===4&&r.rad===145,JSON.stringify(r));
await p.evaluate(()=>__t.act(()=>{__t.S.scr.len=300;__t.S.scr.y=250}));await p.reload();await p.waitForTimeout(1200);r=await s();ok('changed length is kept after that',r.len===300&&r.y===250,JSON.stringify(r));
await p.evaluate(()=>__t.act(()=>{__t.S.scr.len=270;__t.S.scr.y=282}));await p.evaluate(()=>__t.look('eye'));await p.selectOption('#dims','off');await p.waitForTimeout(500);
await p.evaluate(()=>{__t.act(()=>__t.S.scr.down=true);__t.look('left')});await p.waitForTimeout(500);
await p.locator('#cItems button',{hasText:'proyector'}).click();await p.click('#vPlan');await p.waitForTimeout(500);
await p.click('#vRoom');ok('black to start with',await p.inputValue('#iSc')==='0');await p.selectOption('#iSc','1');await p.selectOption('#iSd','0');await p.evaluate(()=>{__t.look('eye')});await p.waitForTimeout(500);
await p.reload();await p.waitForTimeout(1200);ok('white is remembered',await p.evaluate(()=>__t.S.scr.white===true));await p.click('#undo',{force:true}).catch(()=>{});
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('brass rail',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),cx=await b.newContext({viewport:{width:1360,height:860}});await cx.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});const p=await cx.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.stack));const clip={x:0,y:0,width:1020,height:860};
await p.goto(PAGE);await p.waitForTimeout(1200);await p.locator('#cItems button',{hasText:'Escalera'}).click();ok('black to start with',await p.inputValue('#iLb')==='0');await p.selectOption('#iLb','1');
await p.evaluate(()=>{navigator.clipboard.writeText=t=>{window.__c=t;return Promise.resolve()}});await p.click('#copyPrompt');ok('render prompt says brass',/enganchada a un riel de bronce pulido dorado, /.test(await p.evaluate(()=>window.__c)));
await p.reload();await p.waitForTimeout(1200);ok('brass is remembered',await p.evaluate(()=>__t.S.lad.brass===true));await p.selectOption('#dims','off');
const cam=async(a,c,f)=>{await p.evaluate(([a,c,f])=>{__t.pCam.fov=f;__t.pCam.position.set(...a);__t.pCtl.target.set(...c);__t.pCam.updateProjectionMatrix();__t.pCtl.update()},[a,c,f]);await p.waitForTimeout(500)};
await cam([215,415,200],[270,385,20],42);await p.evaluate(()=>__t.act(()=>__t.S.eve=true));await p.waitForTimeout(400);
await p.click('#vPlan');await p.waitForTimeout(300);ok('named on the plan',await p.evaluate(()=>/riel de bronce 396/.test(document.getElementById('plan').textContent)));ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('ladder stored upright',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.stack));const clip={x:0,y:0,width:1020,height:860};
await p.goto(PAGE);await p.waitForTimeout(1200);await p.locator('#cItems button',{hasText:'Escalera'}).click();ok('leaning to start with',await p.inputValue('#iLs')==='0');await p.selectOption('#iLs','1');
ok('same ladder, upright',await p.evaluate(()=>{const l=__t.lean();return l.foot===0&&Math.abs(l.top-Math.hypot(400,90))<1e-9}),await p.textContent('#insp p:not([hidden]) + div + p'));ok('foot distance kept for later',await p.evaluate(()=>__t.S.lad.foot===90));
// still draggable where it now stands
await p.evaluate(()=>__t.act(()=>{__t.S.lad.brass=true}));const q=await p.evaluate(()=>[__t.at(316,130,__t.ladZ()+3),__t.at(256,130,__t.ladZ()+3)]);await p.mouse.move(...q[0]);await p.mouse.down();await p.mouse.move((q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2,{steps:4});await p.mouse.move(...q[1],{steps:4});await p.mouse.up();
let x=await p.evaluate(()=>__t.S.lad.x);ok('slides by dragging',Math.abs(x-236)<=2,x);ok('warns that it meets the screen tube',await p.evaluate(()=>__t.checks().some(t=>/escalera choca con el tubo/i.test(t))));await p.click('#undo');
await p.reload();await p.waitForTimeout(1200);ok('remembered',await p.evaluate(()=>__t.S.lad.stored===true));await p.selectOption('#dims','off');await p.evaluate(()=>__t.look('right'));await p.waitForTimeout(500);
const cam=async(a,c,f)=>{await p.evaluate(([a,c,f])=>{__t.pCam.fov=f;__t.pCam.position.set(...a);__t.pCtl.target.set(...c);__t.pCam.updateProjectionMatrix();__t.pCtl.update()},[a,c,f]);await p.waitForTimeout(500)};await cam([420,430,150],[325,392,40],35);
await p.click('#vPlan');await p.waitForTimeout(400);ok('plan shows it upright',await p.evaluate(()=>/escalera 410, parada/.test(document.getElementById('plan').textContent)));
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('light strips switched off',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.stack));const clip={x:0,y:0,width:1020,height:860};
await p.goto(PAGE);await p.waitForTimeout(1200);await p.selectOption('#dims','off');await p.selectOption('#show','bare');
await p.evaluate(()=>{__t.pCam.fov=30;__t.pCam.position.set(60,140,-0+20);__t.pCam.position.set(60,142,12);__t.pCtl.target.set(60,167,29);__t.pCam.updateProjectionMatrix();__t.pCtl.update()});await p.waitForTimeout(400);
const px=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const c=document.querySelector('#stage canvas'),k=c.width/c.clientWidth,z=2.5+__t.S.D-__t.S.rail/10-.75,q=__t.at(60,168-.05,z),d=document.createElement('canvas');d.width=d.height=1;const x=d.getContext('2d');x.drawImage(c,q[0]*k,q[1]*k,1,1,0,0,1,1);r([...x.getImageData(0,0,1,1).data].slice(0,3))}))));
const on=await px();await p.selectOption('#lS','0');const off=await px();
ok('strip visible but not glowing when off',off[0]>60&&off[0]<on[0]-15&&await p.evaluate(()=>__t.led.uN.value===0),on+' on, '+off+' off');await p.click('#vPlan');await p.waitForTimeout(300);ok('plan keeps the slot',await p.evaluate(()=>/ranura LED/.test(document.getElementById('plan').textContent)));
await p.selectOption('#lS','1');ok('lit again',await p.evaluate(()=>__t.led.uN.value>10));ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('iron over the cabinets',async()=>{const mine=fixture('mine.json');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.stack));const clip={x:0,y:0,width:1020,height:860};mine.rail=15;
await p.addInitScript(o=>{if(!localStorage.getItem('petiribi-shelf-v1'))localStorage.setItem('petiribi-shelf-v1',JSON.stringify(o))},mine);await p.goto(PAGE);await p.waitForTimeout(1300);
const r=await p.evaluate(()=>{const S=__t.S,by=k=>__t.cells().find(c=>c.key===k),sh=(y,a)=>S.sh.find(s=>s.y===y&&s.a===a);return{left:__t.irons(sh(79,0),0),mid:__t.irons(sh(79,1),1),wine:__t.irons(sh(143,1),1),full:by('1:0').y1,part:by('10:1').y1,in:__t.insideY(by('1:0')),checks:__t.checks()}});
ok('iron runs over both cabinets',JSON.stringify([r.left,r.mid])==='[[[2.5,132.5]],[[135,265]]]',JSON.stringify([r.left,r.mid]));ok('cabinets end under the iron',Math.abs(r.full-75)<1e-9&&Math.abs(r.part-75)<1e-9);ok('halves inside are equal',Math.abs((r.in-2.5-15)-(75-r.in))<1e-9);ok('still none over the wine box',r.wine.length===1&&r.wine[0][1]===235);ok('no new warnings',!r.checks.length,r.checks.join());
const cam=async(a,c,f)=>{await p.evaluate(([a,c,f])=>{__t.pCam.fov=f;__t.pCam.position.set(...a);__t.pCtl.target.set(...c);__t.pCam.updateProjectionMatrix();__t.pCtl.update()},[a,c,f]);await p.waitForTimeout(500)};
await p.selectOption('#dims','off');await cam([150,75,230],[135,62,20],62);await p.click('#vPlan');await p.waitForTimeout(400);
ok('plan says so',await p.evaluate(()=>{const t=document.getElementById('plan').textContent;return/Sobre el botellero no hay hierro/.test(t)&&!/Sobre los armarios/.test(t)}));
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});
