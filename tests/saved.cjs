const fs=require('fs'),{chromium,section,fixture,PAGE,serve}=require('./pw.cjs');

section('older saved designs and the chest',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.on('pageerror',e=>errs.push(e.stack));
// a design saved by an older version, before the chest, keeps its layout and gets the chest
await p.addInitScript(o=>localStorage.getItem('petiribi-shelf-v1')||localStorage.setItem('petiribi-shelf-v1',JSON.stringify(o)),fixture('saved-v3.json'));
await p.goto(PAGE);await p.waitForTimeout(2000);
const g=await p.evaluate(()=>({t:__t.S.games.filter(g=>/bones/i.test(g.n)),n:__t.S.games.length,w:__t.S.wine.on}));ok('saved design upgraded',g.t.length===1&&g.t[0].c===39&&g.t[0].fix&&g.w&&g.n===25,JSON.stringify(g));
const old=await p.evaluate(()=>__t.clean({sh:[{id:1,y:95,a:0,b:3}],games:[{n:'Too Many Bones',a:36.8,b:36.8,c:9.5,on:false},{n:'Mine',a:10,b:10,c:3}]}).games.filter(g=>/bones|mine/i.test(g.n)));ok('oldest format upgraded',old.length===2&&old[0].c===39&&old[0].on===false,JSON.stringify(old));
const bx=()=>p.evaluate(()=>{const b=__t.packed.boxes.find(b=>b.g.fix);return b&&[b.w,b.h,b.d]});ok('chest 33 wide, 33 tall, 39 deep',''+await bx()==='33,33,39');

for(const D of[37,43,44]){await p.evaluate(D=>__t.act(()=>{__t.S.D=D;__t.S.wine.on=false}),D);}
await p.evaluate(()=>__t.act(()=>{__t.S.D=30;__t.S.fill['8:1']='gf'}));ok('same way up when lying flat',''+await bx()==='33,33,39');
await p.evaluate(()=>__t.act(()=>{__t.S.fill['8:1']='bg'}));
await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.locator('.game[data-id="too-many-bones"]').scrollIntoViewIfNeeded();await p.selectOption('#dims','off');
const c=await p.evaluate(()=>__t.at(175,170,27));await p.mouse.move(...c);for(let i=0;i<12;i++){await p.mouse.wheel(0,-200);await p.waitForTimeout(50)}await p.waitForTimeout(400);
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('older saved designs: game shelves and radiator',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.stack));
// a design saved by an older version, with an accidental "New game" and every game shelf too low for the chest
await p.addInitScript(o=>localStorage.getItem('petiribi-shelf-v1')||localStorage.setItem('petiribi-shelf-v1',JSON.stringify(o)),fixture('saved-v7.json'));
await p.goto(PAGE);await p.waitForTimeout(1800);
let r=await p.evaluate(()=>({n:__t.S.games.filter(g=>/^new game/i.test(g.n)).length,f:__t.S.fill,rx:__t.S.rad.x,len:__t.S.scr.len,D:__t.S.D,chest:__t.packed.boxes.filter(b=>b.g.fix).map(b=>b.q.c.key),sp:__t.packed.spilled,note:document.getElementById('gameNote').textContent}));
ok('New game is gone',r.n===0);ok('old contents carried over',r.f['5:1']==='bg'&&r.f['3:0']==='m'&&r.f['4:2']===''&&r.f['12:2']==='po',JSON.stringify(r.f));ok('radiator keeps its middle, 60 wide',r.rx===144,r.rx);
ok('chest shows even though game shelves are too low',r.chest.length===1&&r.sp.some(n=>/Trove/.test(n)),r.chest+' | '+r.note);
r=await p.evaluate(()=>{const top=__t.S.sh;__t.act(()=>{__t.S.sh=[];let y=15,i=1;for(;y<400;y+=33)__t.S.sh.push({id:i++,a:0,b:3,y});__t.S.fill={'3:1':'bg'}});return{l:__t.packed.left,low:__t.packed.low,c:__t.checks()}});ok('says how tall the chest needs',/al menos 33,5/.test(r.low),r.low);await p.click('#undo');
// board depth and mix in one opening
r=await p.evaluate(()=>{const S=__t.S;__t.act(()=>{S.fill={'8:1':'bg','6:1':'bg','5:1':'bg','13:0':'bp'}});const by=__t.tally.by,g=__t.packed.boxes.filter(b=>b.q.c.key==='8:1').reduce((n,b)=>Math.max(n,b.w),0),c=__t.cells().find(c=>c.key==='8:1');return{by:by['8:1'],g,w:c.x1-c.x0,sum:Object.values(by).reduce((a,b)=>a+b,0),tot:__t.tally.books,D:__t.frameZ(),ch:__t.checks(),n:__t.tally.n}});
ok('books share the chest shelf and only their width counts',r.by>40&&r.by+r.g<=r.w,`${r.by.toFixed(1)} books + ${r.g} chest of ${r.w.toFixed(1)}`);ok('total adds up',Math.abs(r.sum-r.tot)<.01,(r.tot/100).toFixed(2)+' m, '+r.n);ok('wood 30 deep, 35 overall',r.D===35);ok('no sticking-out warning',!r.ch.some(t=>/Sticking/.test(t)));ok('chest blocks the screen is reported',r.ch.some(t=>/bajar la pantalla/.test(t)),r.ch.join(' | '));
// toggles
await p.evaluate(()=>__t.select({k:'cell',key:'13:0'}));await p.locator('#insp button[data-k=b]').click();ok('books off, plants stay',await p.evaluate(()=>__t.S.fill['13:0']==='p'&&!__t.tally.by['13:0']));await p.locator('#insp button[data-k=g]').click();ok('games choice appears',await p.locator('#iG').isVisible());
// tall books
r=await p.evaluate(()=>{const f=n=>{__t.act(()=>__t.S.tall=n);return __t.tally.n};const a=f(0),b=f(5);const w=f(40);return{a,b,left:__t.tally.left,w}});ok('tall books placed',r.left===0,JSON.stringify(r));await p.evaluate(()=>__t.act(()=>__t.S.tall=5));
// games: add, remove
await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.click('#addGame');ok('a game needs a name',await p.evaluate(()=>!__t.S.games.some(g=>/new/i.test(g.n))),await p.textContent('#gameMsg'));
await p.fill('#newName','Azul');await p.press('#newName','Enter');ok('game added',await p.evaluate(()=>__t.S.games.at(-1).n==='Azul'));await p.locator('.game',{hasText:'Quitar juego'}).locator('[data-a=del]').click();ok('game removed',await p.evaluate(()=>!__t.S.games.some(g=>g.n==='Azul')));
// light: evening brighter with strips than without, inside an opening
const px=async()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const c=document.querySelector('#stage canvas'),k=c.width/c.clientWidth,q=__t.at(60,82,0),d=document.createElement('canvas');d.width=d.height=1;const x=d.getContext('2d');x.drawImage(c,q[0]*k,q[1]*k,1,1,0,0,1,1);r([...x.getImageData(0,0,1,1).data].slice(0,3))}))));
await p.evaluate(()=>__t.act(()=>{__t.S.eve=true;__t.S.fill['3:0']='';}));const on=await px();await p.selectOption('#lS','0');const off=await px();ok('strips light the opening, warm',on[0]>off[0]+40&&on[0]>on[2]+15,on+' vs '+off);await p.selectOption('#lS','1');
await p.reload();await p.waitForTimeout(1500);r=await p.evaluate(()=>({e:__t.S.eve,l:__t.S.led,x:__t.S.rad.x,f:__t.S.fill['3:0'],v:__t.S.v}));ok('kept after reload, radiator not moved twice',r.e&&r.l&&r.x===144&&r.f===''&&r.v===4,JSON.stringify(r));
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('pictures added back to back',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.stack));
await p.goto(PAGE);await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));const row=n=>p.locator(`.game[data-id="${n}"]`);
const pick=async(n,f)=>{const[fc]=await Promise.all([p.waitForEvent('filechooser'),row(n).locator('.pic').click()]);await fc.setFiles(f)};
let lost=0;const done=()=>p.waitForFunction(()=>['pandemic','root'].every(i=>__t.S.games.find(g=>g.id===i).pic==='local'),null,{timeout:4000}).then(()=>0,()=>1);
for(let k=0;k<6;k++){await p.evaluate(()=>{localStorage.removeItem('petiribi-shelf-pics');__t.act(()=>__t.S.games.forEach(g=>delete g.pic))});await pick('pandemic',__dirname+'/fixtures/cover.png');await pick('root',__dirname+'/fixtures/spine.png');lost+=await done()}
ok('two pictures added back to back both stay',!lost,lost+' of 6 lost one');ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('designs in the repo',async()=>{const base=await serve(),room=JSON.parse(fs.readFileSync(__dirname+'/../designs/living-room.json','utf8'));
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.stack));
const st=()=>p.evaluate(o=>({room:JSON.stringify(__t.S)===JSON.stringify(__t.clean(o)),H:__t.S.H,undo:!document.getElementById('undo').disabled,q:location.search,msg:document.getElementById('msg').textContent}),room);
await p.goto(base+'/page.html');await p.waitForFunction(o=>window.__t&&JSON.stringify(__t.S)===JSON.stringify(__t.clean(o)),room);let r=await st();
ok('first visit opens living-room, with nothing to undo',r.room&&!r.undo,JSON.stringify(r));
await p.evaluate(()=>__t.act(()=>__t.S.H=400));await p.reload();await p.waitForTimeout(2500);r=await st();ok('a changed design stays on the next visit',r.H===400,JSON.stringify(r));
await p.goto(base+'/page.html?d=living-room');await p.waitForFunction(()=>document.getElementById('msg').textContent);r=await st();
ok('?d= opens it over your own, and the address drops it',r.room&&r.undo&&r.q===''&&/Deshacer/.test(r.msg),JSON.stringify(r));
await p.click('#undo');ok('undo brings yours back',(await st()).H===400);
await p.goto(base+'/page.html?d=nope');await p.waitForFunction(()=>document.getElementById('msg').textContent);r=await st();
ok('a missing design says so and changes nothing',r.H===400&&r.q===''&&/No encontré el diseño "nope"/.test(r.msg),JSON.stringify(r));
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});
