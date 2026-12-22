const fs=require('fs'),{chromium,section,fixture,PAGE}=require('./pw.cjs');

section('no sideways scroll',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x);
const open=async(o)=>{const p=await b.newPage(o);p.on('pageerror',e=>errs.push(e.stack));await p.goto(PAGE);await p.waitForTimeout(3000);return p};
const m=await open({viewport:{width:400,height:820},colorScheme:'dark',hasTouch:true,isMobile:true});ok('no sideways scroll',await m.evaluate(()=>document.documentElement.scrollWidth<=400));
const q=await open({viewport:{width:720,height:900}});await q.click('#vFront');await q.waitForTimeout(400);
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

// The same sweep in each language: everything the page can show, checked for words of the other language.
const sweep=async en=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(30000);p.on('pageerror',e=>errs.push(e.stack));
if(en)await p.addInitScript(()=>localStorage.setItem('petiribi-lang','en'));await p.goto(PAGE);await p.waitForTimeout(1200);
const seen=new Set(),grab=async()=>(await p.evaluate(()=>{const o=[document.title];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(!/SCRIPT|STYLE/.test(n.parentElement.tagName)&&n.data.trim())o.push(n.data.trim());for(const e of document.querySelectorAll('[aria-label],[placeholder],[alt],[title]'))for(const a of['aria-label','placeholder','alt','title'])if(e.getAttribute(a))o.push(e.getAttribute(a));return o.concat(__t.checks())})).forEach(t=>seen.add(t));
ok('no explanatory text in the manga and games section',await p.evaluate(()=>{const s=document.getElementById('gameNote').closest('section');return[...s.querySelectorAll('p')].every(e=>e.hidden||!e.textContent)}));
await grab();await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
for(const k of['rad','lad','wine','scr','man']){await p.locator('#on-'+k).check();await p.evaluate(k=>__t.select({k}),k);await grab()}
await p.selectOption('#dims','floor');for(const n of[{k:'up',i:1},{k:'shelf',id:3},{k:'cell',key:'8:1'},{k:'cell',key:'2:2'}]){await p.evaluate(n=>__t.select(n),n);await p.waitForTimeout(250);await grab()}
ok('number fields work in either language',await p.evaluate(()=>{__t.act(()=>__t.S.up[1].x=100.5);__t.select({k:'up',i:1});return document.getElementById('iXN').value==='100.5'}));await grab();
await p.click('#vPlan');await p.waitForTimeout(300);const nums=await p.evaluate(()=>[...document.querySelectorAll('#plan text')].map(t=>t.textContent).join(' '));await p.click('#vRoom');
ok(en?'plan decimals use a dot':'plan decimals use a comma',en?/\d\.\d/.test(nums)&&!/\d,\d/.test(nums):/\d,\d/.test(nums)&&!/\d\.\d/.test(nums));await p.click('#undo');
const bad=[()=>{S.H=530;S.lad.stored=true;S.lad.x=230;S.scr.down=true;S.scr.y=140;S.scr.x=-40},()=>{S.H=430;S.sh.push({id:900,a:0,b:3,y:20},{id:901,a:0,b:3,y:18},{id:902,a:1,b:2,y:84},{id:903,a:0,b:1,y:320},{id:904,a:0,b:3,y:3});S.up[2].bot=60},()=>{S.rad.x=100;S.rad.y=20;S.doors={'1:0':1,'1:1':1};S.tall=40},()=>{S.lad.h=330;S.lad.x=-50;S.lad.stored=false;S.lad.off=3;S.wine.key='10:0';S.doors={'10:0':1}},()=>{S.up[1].top=S.up[2].top=S.up[3].top=200},()=>{S.fill={}},()=>{S.fill={'5:1':'g'}},()=>{S.sh=[]}];
for(const f of bad){await p.evaluate(f=>__t.act(()=>{const S=__t.S;eval('('+f+')()')}),f.toString());await p.waitForTimeout(120);await grab();await p.click('#vPlan');await p.waitForTimeout(150);await grab();await p.click('#vRoom')}
for(let i=0;i<bad.length;i++)await p.click('#undo');
await p.click('#addBtn');await grab();await p.keyboard.press('Escape');await p.click('#addGame');await grab();await p.fill('#newName','Azul');await p.press('#newName','Enter');await grab();await p.fill('#newName','Azul');await p.press('#newName','Enter');await grab();await p.click('#undo');
await p.fill('#json','x');await p.click('#loadJson');await grab();await p.evaluate(()=>{navigator.clipboard.writeText=async t=>{window.__c=t}});await p.click('#copyPrompt');await p.waitForTimeout(100);await grab();const prompt=await p.evaluate(()=>window.__c);seen.add(prompt);await p.click('#copyJson');await p.waitForTimeout(100);await grab();await p.click('#reset');await grab();
const games=await p.evaluate(()=>__t.S.games.map(g=>g.n).sort((a,b)=>b.length-a.length)),strip=t=>games.reduce((s,g)=>s.split(g).join(''),t).replace(/^\{.*\}$/,'').replace(/petiribí/gi,'');
const EN=/\b(the|and|of|is|are|at|to|with|for|from|on|off|in|not|your|shelf|shelves|wood|iron|ladder|rail|screen|radiator|height|width|depth|books?|games?|box|add|remove|open|closed|name|size|picture|image|upright|wine|room|left|right|above|below|copy|save|load|cabinet|clear|front|side|plan|undo|redo|show|hide|none|starts|ends|up)\b/i;
const ES=/[áéíóúñ¿¡]|\b(de|del|la|las|los|el|que|con|sin|para|por|una?|desde|hasta|estantes?|huecos?|altura|ancho|alto|puertas?|libros|juegos|madera|hierro|parantes?|escalera|pantalla|radiador|botellero|armarios?|travesaños?|izquierd[oa]|derech[oa]|arriba|abajo|piso|pared|techo|hay|acá)\b/i;
const left=[...seen].filter(t=>(en?ES:EN).test(strip(t)));ok(en?'no Spanish left':'no English left',!left.length,left.slice(0,8).join(' | '));ok('no broken text',![...seen].some(t=>/undefined|NaN|\$\{|\[object/.test(t)));

await p.evaluate(()=>{document.querySelectorAll('details').forEach(d=>d.open=false);__t.select(null)});await p.setViewportSize({width:1360,height:2000});await p.waitForTimeout(700);await p.setViewportSize({width:1360,height:860});await p.waitForTimeout(500);await p.click('#vPlan');await p.waitForTimeout(500);await p.click('#vRoom');
await p.setViewportSize({width:390,height:800});await p.waitForTimeout(500);
ok('no page errors',!errs.length,errs.join('\n'));await b.close()};
section('Spanish text',()=>sweep(false));
section('English text',()=>sweep(true));

section('toolbar on one row',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(30000);p.on('pageerror',e=>errs.push(e.stack));
await p.goto(PAGE);await p.waitForTimeout(1200);
ok('toolbar on one row',await p.evaluate(()=>document.querySelector('.bar').offsetHeight<60),await p.evaluate(()=>document.querySelector('.bar').offsetHeight));
const cut=()=>p.evaluate(()=>{const c=document.createElement('canvas').getContext('2d');return[...document.querySelectorAll('aside select:not(#addExp)')].filter(e=>e.offsetWidth).flatMap(e=>{c.font=getComputedStyle(e).font;const w=Math.max(...[...e.options].map(o=>c.measureText(o.text).width));return w+28+16>e.offsetWidth+2?[e.id+' '+Math.round(w)+' in '+e.offsetWidth]:[]})});
const out=new Set(await cut());for(const n of[{k:'lad'},{k:'scr'},{k:'shelf',id:3},{k:'cell',key:'2:2'}]){await p.evaluate(n=>__t.select(n),n);await p.waitForTimeout(150);(await cut()).forEach(x=>out.add(x));}
ok('no menu cut off',!out.size,[...out].join(', '));await p.evaluate(()=>__t.select(null));ok('no page errors',!errs.length,errs.join('\n'));await b.close()});

section('switching language',async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const errs=[],ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),p=await b.newPage({viewport:{width:1360,height:860}});p.setDefaultTimeout(30000);p.on('pageerror',e=>errs.push(e.stack));
const st=()=>p.evaluate(()=>({lang:document.documentElement.lang,on:document.querySelector('#lang [aria-pressed=true]')?.dataset.lang,room:document.getElementById('vRoom').textContent,H:__t.S.H,bar:document.querySelector('.bar').offsetHeight}));
await p.goto(PAGE);await p.waitForTimeout(1200);let r=await st();ok('Spanish to start with',r.lang==='es-AR'&&r.on==='es'&&r.room==='Ambiente',JSON.stringify(r));
await p.evaluate(()=>__t.act(()=>__t.S.H=400));await p.click('#lang [data-lang=en]');await p.waitForFunction(()=>document.documentElement.lang==='en'&&window.__t);await p.waitForTimeout(800);r=await st();
ok('English after the switch, same design',r.on==='en'&&r.room==='Room'&&r.H===400,JSON.stringify(r));ok('English toolbar on one row',r.bar<60,r.bar);
await p.reload();await p.waitForFunction(()=>window.__t);await p.waitForTimeout(1200);ok('English remembered',(await st()).room==='Room');
await p.click('#lang [data-lang=es]');await p.waitForFunction(()=>document.documentElement.lang==='es-AR'&&window.__t);await p.waitForTimeout(800);r=await st();ok('back to Spanish',r.on==='es'&&r.room==='Ambiente'&&r.H===400,JSON.stringify(r));
ok('no page errors',!errs.length,errs.join('\n'));await b.close()});
