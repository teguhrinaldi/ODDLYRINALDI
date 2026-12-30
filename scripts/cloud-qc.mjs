import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const run=(args,opts={})=>spawnSync('npm',args,{encoding:'utf8',maxBuffer:32*1024*1024,...opts});
const audit=()=>{const a=run(['audit','--json']);try{const j=JSON.parse(a.stdout);return {metadata:j.metadata, vulnerabilities:Object.fromEntries(Object.entries(j.vulnerabilities||{}).map(([name,v])=>[name,{severity:v.severity,fixAvailable:v.fixAvailable,range:v.range,via:v.via.map(x=>typeof x==='string'?x:x.title)}]))};}catch{return {error:a.stderr||a.stdout};}};
const before=audit();
const after=audit();
const report={before,after};
console.log('QC audit',JSON.stringify(after.metadata));
if(after.metadata?.vulnerabilities?.total!==0)throw new Error('Audit gate failed');
const build=run(['exec','--','next','build'],{stdio:'inherit'});if(build.status!==0)process.exit(build.status||1);
const lint=run(['run','lint']);report.lint={status:lint.status,output:lint.stdout+lint.stderr};
const tsc=run(['exec','--','tsc','--noEmit']);report.typecheck={status:tsc.status,output:tsc.stdout+tsc.stderr};
const tooling=mkdtempSync(join(tmpdir(),'oddly-qc-'));
const install=run(['install','--prefix',tooling,'--no-audit','--no-fund','playwright','@sparticuz/chromium']);
console.log('QC browser installation',install.status,install.stdout,install.stderr);
if(install.status===0){
  const browser=spawnSync(process.execPath,['scripts/qc-browser.mjs'],{encoding:'utf8',maxBuffer:32*1024*1024,timeout:240000,env:{...process.env,QC_BROWSER_ROOT:tooling,PLAYWRIGHT_MODULE:join(tooling,'node_modules','playwright','index.mjs')}});
  report.browser={status:browser.status,output:browser.stdout+browser.stderr,error:browser.error?.message};
}else report.browser={status:install.status,output:install.stdout+install.stderr};
console.log('QC browser',report.browser.status,report.browser.output);
const summary={before:before.metadata,after:after.metadata,remaining:after.vulnerabilities,lint:report.lint,typecheck:report.typecheck,browser:report.browser,dependencies:read('package.json')};
writeFileSync('out/__qc-audit-20261230.txt',JSON.stringify(summary,null,1));


console.log('QC lint',lint.status,'typecheck',tsc.status);
