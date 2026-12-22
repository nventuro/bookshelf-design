// Playwright's Chromium for the tests, plus PAGE: index.html with a window.__t handle added, because the planner keeps
// its state and helpers inside its script's block, out of reach from the page's global scope.
const fs=require('fs'),os=require('os'),path=require('path'),{chromium}=require('playwright');
const names='S checks cells picture fit look at wineAt wineBox irons insideY rail lean ladZ doorOf spans act select clean packOnce pCam pCtl oCam frameZ kindsOf plan pv ends under aim led crosspieces tally packed'.split(' ');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),end='window.claude?.hot?.snapshot?.(()=>({S}));';
if(src.split(end).length!==2)throw new Error('index.html: expected exactly one "'+end+'" to put the test handle before');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bookshelf-tests-')),PAGE='file://'+path.join(dir,'page.html');
fs.writeFileSync(path.join(dir,'page.html'),src.replace(end,`window.__t={${names.map(n=>`get ${n}(){return ${n}}`).join(',')}};\n${end}`));
process.on('exit',()=>fs.rmSync(dir,{recursive:true,force:true}));
// Each test file registers sections, which run one after another once the file has loaded. A section that stops on an
// error is reported and the rest still run; browsers it left open are closed. `node plan.cjs feet` runs only matching sections.
const sections=[],open=[],launch=chromium.launch.bind(chromium);
chromium.launch=async o=>{const b=await launch(o);open.push(b);return b};
const section=(name,fn)=>sections.push([name,fn]);
setImmediate(async()=>{const only=process.argv[2];
  for(const[name,fn]of sections){if(only&&!name.includes(only))continue;console.log('## '+name);
    try{await fn()}catch(e){console.log('FAIL',name,'stopped:',String(e.message||e).split('\n')[0]);process.exitCode=1}
    for(const b of open.splice(0))await b.close().catch(()=>{})}});
const fixture=n=>JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures',n),'utf8'));
// Serves the page over HTTP, as the site does, for tests that need it to fetch the designs next to it.
let base;
const serve=()=>base??=new Promise(done=>{const srv=require('http').createServer((q,r)=>{const u=path.posix.normalize(decodeURIComponent(new URL(q.url,'http://x').pathname));
  const f=u==='/page.html'?path.join(dir,'page.html'):u.startsWith('/designs/')?path.join(__dirname,'..',u):null;
  if(!f||!fs.existsSync(f)){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.json')?'application/json':'text/html'});fs.createReadStream(f).pipe(r)});
  srv.listen(0,'127.0.0.1',()=>{srv.unref();done(`http://127.0.0.1:${srv.address().port}`)})});
// Puts a saved design in place, then loads the page with it. Done once, rather than with an init script, which runs again
// on every reload and, if storage looks empty at that moment, writes the starting design back over the test's changes.
const seed=async(p,o)=>{await p.goto(PAGE);await p.evaluate(o=>localStorage.setItem('petiribi-shelf-v1',JSON.stringify(o)),o);await p.reload();await p.waitForFunction(()=>window.__t)};
module.exports={chromium,section,fixture,seed,PAGE,serve};
