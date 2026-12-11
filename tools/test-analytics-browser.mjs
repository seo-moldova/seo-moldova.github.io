import { createRequire } from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';

// Local draft only. External scripts and form deliveries are intercepted.
const base = process.env.BASE_URL || 'http://127.0.0.1:8765';
const browser = await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
const results = {date:new Date().toISOString().slice(0,10),mode:'real Chromium DOM; GTM blocked; FormSubmit mocked',pages:[],scenarios:[],errors:[]};
let checks=0;
const check=(ok,label)=>{assert.ok(ok,label);checks++;};
const events=page=>page.evaluate(()=>(window.dataLayer||[]).filter(x=>x.event && !x.event.startsWith('gtm.')));
async function context(choice,viewport={width:1366,height:900}) {
  const c=await browser.newContext({viewport});
  if(choice) await c.addInitScript(value=>localStorage.setItem('analytics-consent',value),choice);
  await c.route('**/*',async route=>{
    if(new URL(route.request().url()).origin===base) return route.continue();
    return route.abort();
  });
  return c;
}
const urls=[...readFileSync(new URL('../sitemap.xml',import.meta.url),'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>new URL(x[1]).pathname);
try {
  for(const width of [1366,390]) {
    const c=await context('accepted',{width,height:900}); const p=await c.newPage();
    for(const path of urls) {
      const errors=[]; const handler=e=>errors.push(e.message);p.on('pageerror',handler);
      await p.goto(base+path,{waitUntil:'load'});
      const e=await events(p); const ready=e.filter(x=>x.event==='cv_analytics_ready');
      check(ready.length===1,'ready once '+path);
      check(await p.locator('script[data-google-analytics="gtm"]').count()===1,'one script '+path);
      check(!errors.length,'JS errors '+path+': '+errors.join(','));
      check(!['other',undefined].includes(ready[0].page_type),'page type '+path);
      if(ready[0].page_type==='service')check(ready[0].service_name!=='other','service mapping '+path);
      results.pages.push({path,width,language:ready[0].page_language,type:ready[0].page_type,service:ready[0].service_name});
      p.off('pageerror',handler);
    }
    await c.close();
  }
  for(const width of [1366,390]) for(const [lang,prefix] of [['ru',''],['ro','/ro'],['en','/en']]) {
    const c=await context(undefined,{width,height:900}); const p=await c.newPage();const requests=[];
    p.on('request',r=>{if(/google-analytics|googletagmanager/.test(r.url()))requests.push(r.url());});
    await p.goto(base+prefix+'/index.html?email=PRIVATE_SENTINEL#PRIVATE_FRAGMENT');
    check(requests.length===0,'no analytics before choice '+lang);
    await p.locator('[data-consent="declined"]').click();await p.reload();
    check(requests.length===0 && (await events(p)).length===0,'persistent decline '+lang);
    const nextPrefix={ru:'/ro',ro:'/en',en:''}[lang];
    await p.goto(base+nextPrefix+'/index.html');
    check(requests.length===0 && (await events(p)).length===0,'decline across languages '+lang);
    await p.goto(base+prefix+'/privacy.html');await p.locator('[data-reset-consent]').click();
    await p.locator('[data-consent="accepted"]').click();
    check(requests.length===1,'one GTM request after consent '+lang);
    const cmds=await p.evaluate(()=>(window.dataLayer||[]).filter(x=>x[0]==='consent').map(x=>Array.from(x)));
    check(cmds[0][2].analytics_storage==='denied'&&cmds[1][2].analytics_storage==='granted','consent sequence '+lang);
    const second=await c.newPage();await second.goto(base+prefix+'/index.html');
    check((await events(second)).filter(e=>e.event==='cv_analytics_ready').length===1,'consent in second tab '+lang);
    await c.addCookies([{name:'_ga',value:'GA1.1.123.456',url:base}]);
    await p.locator('[data-reset-consent]').click();
    await Promise.all([p.waitForEvent('load'),second.waitForEvent('load'),p.locator('[data-consent="declined"]').click()]);
    check((await p.evaluate(()=>localStorage.getItem('analytics-consent')))==='declined','revoked persisted '+lang);
    check(await p.locator('script[data-google-analytics]').count()===0,'no GTM after revoke '+lang);
    check(await second.locator('script[data-google-analytics]').count()===0,'second tab revoked '+lang);
    check(!(await c.cookies()).some(x=>x.name==='_ga'),'analytics cookie removed '+lang);
    results.scenarios.push({lang,width,consent:'passed'});
    await c.close();
    const fctx=await context('accepted',{width,height:900}); const f=await fctx.newPage();let response='success',deliveries=0;
    await fctx.route('https://formsubmit.co/**',async route=>{
      deliveries++;
      if(response==='network')return route.abort();
      await route.fulfill({status:response==='http'?500:200,contentType:'application/json',body:response==='invalid'?'invalid':JSON.stringify({success:response==='success'?'true':'false',message:'PRIVATE_PROVIDER_SENTINEL'})});
    });
    await f.goto(base+prefix+'/contacts.html');
    await f.locator('[type="submit"]').click();check(deliveries===0,'invalid form not submitted '+lang);
    await f.locator('#name').fill('PRIVATE_NAME_SENTINEL');await f.locator('#email').fill('private@example.invalid');
    await f.locator('#message').fill('PRIVATE_MESSAGE_SENTINEL');await f.locator('[name="privacy_consent"]').check();
    check((await events(f)).filter(e=>e.event==='form_start').length===1,'one form start '+lang);
    for(const state of ['provider','http','invalid','network','success']) {
      response=state;await f.locator('[type="submit"]').click();
      await f.waitForFunction(()=>!document.querySelector('[type="submit"]').disabled);
      await f.locator('.form-status.is-'+(state==='success'?'success':'error')).waitFor();
      check((await events(f)).filter(e=>e.event==='generate_lead').length===(state==='success'?1:0),'lead only success '+lang+' '+state);
    }
    const all=await events(f);check(!/PRIVATE_|private@example/.test(JSON.stringify(all)),'no field or provider PII '+lang);
    check(all.filter(e=>e.event==='form_error').length===4,'all error categories '+lang);
    results.scenarios.push({lang,width,forms:'passed',interceptedDeliveries:deliveries});await fctx.close();
  }
  results.status='passed';
} catch(error) {results.status='failed';results.errors.push(error.stack);process.exitCode=1;}
finally {await browser.close();results.assertions=checks;mkdirSync('.audit',{recursive:true});writeFileSync('.audit/analytics-browser.json',JSON.stringify(results,null,2));console.log(JSON.stringify({status:results.status,pages:results.pages.length,assertions:checks,scenarios:results.scenarios,errors:results.errors},null,2));}
