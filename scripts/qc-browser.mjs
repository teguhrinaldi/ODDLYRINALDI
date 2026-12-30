import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const artifacts=resolve('out','__qc-visual');
await mkdir(artifacts,{recursive:true});
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const root=resolve('out');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.txt':'text/plain','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.ttf':'font/ttf','.mp4':'video/mp4','.ico':'image/x-icon'};
const server=createServer(async(req,res)=>{
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const target=resolve(root,'.'+path);
  if(target!==root&&!target.startsWith(root+sep)){res.writeHead(403).end();return;}
  for(const file of [target,target+'.html',resolve(target,'index.html')]){
    try{if(!(await stat(file)).isFile())continue;res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(await readFile(file));return;}catch{}
  }
  res.writeHead(404).end('Not found');
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
let browser;
const failures=[];
async function walk(dir){const entries=await readdir(dir,{withFileTypes:true});return (await Promise.all(entries.map(e=>e.isDirectory()?walk(resolve(dir,e.name)):[resolve(dir,e.name)]))).flat();}
try{
 if(process.env.QC_BROWSER_ROOT){
   const requireTool=createRequire(resolve(process.env.QC_BROWSER_ROOT,'package.json'));
   const imported=await import(pathToFileURL(requireTool.resolve('@sparticuz/chromium')).href);
   const binary=imported.default?.default || imported.default || imported;
   browser=await chromium.launch({headless:true,executablePath:await binary.executablePath(),args:binary.args});
 }else browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});

 const page=await context.newPage();
 page.on('pageerror',e=>failures.push('Page error at '+page.url()+': '+e.message));
 page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failures.push(r.status()+' '+r.url());});
 const visited=new Set();
 let firstVisit=true;
 async function visit(route){
   const res=await page.goto(base+route,{waitUntil:'domcontentloaded'});assert.equal(res.status(),200,route);assert.ok((await page.title()).length,route+' title');visited.add(route);await page.locator('header nav').waitFor();
   const intro=page.locator('.intro-curtain');
   if(firstVisit){
     await intro.waitFor({state:'visible',timeout:10000});
     await intro.locator('button').first().click();
     await intro.waitFor({state:'hidden',timeout:12000});
     console.log('PASS first-visit intro and language selection');firstVisit=false;
   }else await intro.waitFor({state:'hidden',timeout:12000});
   await page.evaluate(()=>document.fonts.ready);
 }
 for(const language of ['EN','ID']){
  for(const [width,height] of [[320,568],[375,667],[390,844],[667,375],[768,1024],[993,800],[1024,768],[1280,800],[1320,800],[1440,900],[1920,1080]]){
   await page.setViewportSize({width,height});await visit('/');
   const lang=page.locator('header button').filter({hasText:new RegExp('^'+language+'$')});await lang.click();
   await page.waitForTimeout(300);
   assert.equal(await lang.getAttribute('aria-pressed'),'true','language selection');
   await page.locator('#top').getByText(language==='ID'?/selalu penuh kejutan[.]/i:/refuse to sit still[.]/i).first().waitFor({state:'visible',timeout:10000});
   const boxes=await page.locator('header nav').evaluate(nav=>Array.from(nav.children).filter(e=>e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width};}));
   assert.ok(boxes.every(b=>b.left>=-1&&b.right<=width+1),JSON.stringify({width,language,boxes}));
   for(let i=1;i<boxes.length;i++)assert.ok(boxes[i-1].right<=boxes[i].left+1,JSON.stringify({width,language,boxes}));
   const menu=page.getByRole('button',{name:'Open menu'});await menu.click();await page.locator('#site-menu').waitFor();
   await page.locator('#site-menu a').last().scrollIntoViewIfNeeded();await page.keyboard.press('Escape');await page.locator('#site-menu').waitFor({state:'detached'});
   if([320,993,1440].includes(width))await page.screenshot({path:resolve(artifacts,'home-'+width+'-'+language+'.png')});
   console.log('PASS responsive header/menu',width,height,language);
  }
 }
 await page.setViewportSize({width:1440,height:900});await visit('/');
 await page.getByRole('button',{name:'Open menu'}).click();await page.locator('#site-menu a[href="/templates"]').first().click();await page.waitForURL('**/templates');await page.locator('#site-menu').waitFor({state:'detached'});
 await visit('/templates');
 await page.locator('header button').filter({hasText:/^EN$/}).click();await page.waitForTimeout(300);
 await page.screenshot({path:resolve(artifacts,'catalog.png')});
 const templateRoutes=await page.locator('a[href^="/templates/"]').evaluateAll(as=>[...new Set(as.map(a=>a.getAttribute('href')))]);
 assert.equal(templateRoutes.length,14,'catalog product count');
 for(const route of templateRoutes){
  await visit(route);
  const button=page.locator('button[aria-haspopup="dialog"]');await button.click();
  const dialog=page.locator('dialog[open]');await dialog.waitFor();
  const urls=await dialog.locator('a').evaluateAll(as=>as.map(a=>a.href));
  if(/waymark|formant/.test(route))await page.screenshot({path:resolve(artifacts,route.split('/').pop()+'-purchase.png')});
  assert.ok(urls.some(u=>/getly[.]store/.test(u)),route+' Getly');
  assert.ok(urls.some(u=>/wa[.]me|api[.]whatsapp[.]com/.test(u)),route+' WhatsApp');
  await page.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
  console.log('PASS product, purchase dialog, links:',route,urls.join(' | '));
 }
 await visit('/journal');await page.screenshot({path:resolve(artifacts,'journal.png')});
 const journalRoutes=await page.locator('a[href^="/journal/"]').evaluateAll(as=>[...new Set(as.map(a=>a.getAttribute('href')))]);
 assert.ok(journalRoutes.length>=14,'journal entries');
 for(const route of journalRoutes){await visit(route);console.log('PASS journal',route);}
 const routes=(await walk(root)).filter(f=>f.endsWith('.html')&&!f.includes(sep+'_next'+sep)&&!['404.html','500.html','_not-found.html'].includes(f.split(sep).pop())).map(f=>'/'+f.slice(root.length+1).split(sep).join('/').replace(/(?:^|\/)index\.html$/,'').replace(/\.html$/,''));
 for(const route of routes){if(!visited.has(route))await visit(route);assert.ok(route.length,route+' path');console.log('PASS static route',route);}
 await visit('/contact');
 const contact=page.locator('form').first();
 if(await contact.count()){await contact.locator('button[type="submit"]').click();assert.ok(await contact.locator('[aria-invalid="true"]').count()>0,'contact validation');console.log('PASS contact validation');}
 assert.deepEqual([...new Set(failures)],[],'browser errors or missing local resources');
 const normal=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 const normalPage=await normal.newPage();const normalErrors=[];
 normalPage.on('pageerror',e=>normalErrors.push(e.message));await normalPage.goto(base+'/',{waitUntil:'domcontentloaded'});
 const normalIntro=normalPage.locator('.intro-curtain');await normalIntro.locator('button').first().click();await normalIntro.waitFor({state:'hidden'});
 await normalPage.locator('#collection').scrollIntoViewIfNeeded();await normalPage.locator('#collection a').first().hover();await normalPage.waitForTimeout(400);
 assert.deepEqual(normalErrors,[],'normal-motion home browser errors');await normal.close();
 console.log('PASS normal-motion home and hover');
 console.log('QC PASSED:',routes.length,'static routes,',templateRoutes.length,'products,',journalRoutes.length,'journal entries, 22 viewport/language cases');
}finally{await browser?.close();server.close();}
