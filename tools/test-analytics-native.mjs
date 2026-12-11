import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Execute public Google scripts unchanged. Capture collect locally: no synthetic leads
// or contact actions are delivered to the production GA4 property by this test.
const base=process.env.BASE_URL||'http://127.0.0.1:8765';
const browser=await chromium.launch({headless:true});
const results={startedAt:new Date().toISOString(),mode:'Chromium; native published Google scripts; collect intercepted; forms mocked',scenarios:[]};
const unpack=rows=>rows.flatMap(r=>(r.body||'').split(/\r?\n/).map(line=>Object.fromEntries([...new URLSearchParams(new URL(r.url).search),...new URLSearchParams(line)])));
try {
 for(const [lang,prefix,cv] of [['ru','','/cv.html'],['ro','/ro','/cv2.html'],['en','/en','/cv3.html']]) {
  const c=await browser.newContext({acceptDownloads:true});const p=await c.newPage();const rows=[];let deliveries=0;
  await c.route('**/*',async route=>{
   const r=route.request(),u=new URL(r.url());
   if(u.pathname.endsWith('/g/collect')){rows.push({url:r.url(),body:r.postData()});return route.fulfill({status:204,headers:{'access-control-allow-origin':'*'}});}
   if(u.hostname==='formsubmit.co'){deliveries++;return route.fulfill({status:200,contentType:'application/json',body:'{"success":"true"}'});}
   if(u.origin===base||u.hostname==='www.googletagmanager.com')return route.continue();
   return route.abort();
  });
  await p.goto(base+prefix+'/contacts.html?email=PRIVATE_SENTINEL&q=PRIVATE_SEARCH#PRIVATE_HASH');
  assert.equal(rows.length,0,'no analytics before consent');
  await p.locator('[data-consent="accepted"]').click();
  await p.waitForFunction(()=>Boolean(window.google_tag_manager?.['GTM-NVVBKT7P']),null,{timeout:30000});
  await p.waitForTimeout(6500);
  let e=unpack(rows);assert.equal(e.filter(x=>x.en==='page_view').length,1,'one native page_view');
  const view=e.find(x=>x.en==='page_view');assert.equal(view['ep.page_language'],lang);assert.equal(view['ep.page_type'],'contact');assert.equal(view.tid,'G-W9MHRR5XNT');
  assert.ok(!/PRIVATE_/.test(JSON.stringify(e)),'safe native URLs');
  await p.locator('#name').fill('PRIVATE_NAME');await p.locator('#email').fill('private@example.invalid');await p.locator('#message').fill('PRIVATE_MESSAGE');await p.locator('[name="privacy_consent"]').check();
  await p.locator('[type="submit"]').click();await p.locator('.form-status.is-success').waitFor();await p.waitForTimeout(6500);
  e=unpack(rows);assert.equal(deliveries,1);assert.equal(e.filter(x=>x.en==='form_start').length,1);assert.equal(e.filter(x=>x.en==='generate_lead').length,1);assert.ok(!/PRIVATE_|private@example/.test(JSON.stringify(e)),'no form PII');
  const contactCounts=Object.fromEntries([...new Set(e.map(x=>x.en))].map(n=>[n,e.filter(x=>x.en===n).length]));
  await p.goto(base+cv);await p.waitForTimeout(6500);let before=unpack(rows).filter(x=>x.en==='file_download').length;
  const download=p.waitForEvent('download');await p.locator('.cv-context-nav a[download]').click();await download;await p.waitForTimeout(6500);
  assert.equal(unpack(rows).filter(x=>x.en==='file_download').length-before,1,'one native PDF event');
  await p.goto(base+prefix+'/privacy.html');await p.waitForTimeout(6500);await p.locator('[data-reset-consent]').click();
  await Promise.all([p.waitForEvent('load'),p.locator('[data-consent="declined"]').click()]);const count=rows.length;await p.waitForTimeout(1000);
  assert.equal(rows.length,count,'no collect after withdrawal');assert.equal(await p.locator('script[data-google-analytics]').count(),0);assert.ok(!(await c.cookies()).some(x=>/^_ga(?:_|$)/.test(x.name)));
  results.scenarios.push({lang,status:'passed',contactCounts,pdf:'one file_download',withdrawal:'no Google script or cookies after reload',formDeliveries:'mock only'});await c.close();
 }
 results.status='passed';
}catch(e){results.status='failed';results.error=e.stack;process.exitCode=1;}
finally{await browser.close();results.finishedAt=new Date().toISOString();mkdirSync('.audit',{recursive:true});writeFileSync('.audit/analytics-native.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));}
