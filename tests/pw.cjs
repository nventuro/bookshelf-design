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
module.exports={chromium,section,fixture,PAGE};
