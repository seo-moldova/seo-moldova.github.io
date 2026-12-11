import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {JSDOM,VirtualConsole}=require(process.env.JSDOM_MODULE || 'jsdom');
const source=readFileSync(new URL('../js/site.js',import.meta.url),'utf8');
const paths=[...readFileSync(new URL('../sitemap.xml',import.meta.url),'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>new URL(x[1]).pathname);
let checks=0;
const check=(value,label)=>{assert.ok(value,label);checks++;};
const output={date:new Date().toISOString().slice(0,10),mode:'jsdom with actual HTML and site.js; no browser layout or GTM runtime; no external network',pages:[],scenarios:[]};
function boot(path,choice='accepted',options={}) {
  const file=path==='/'?'index.html':path.slice(1);
  const errors=[];
  const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!e.message.includes('Not implemented: navigation'))errors.push(e.message);});
  const dom=new JSDOM(readFileSync(new URL('../'+file,import.meta.url),'utf8'),{url:'https://seo-moldova.github.io'+path+(options.query||''),referrer:'https://example.com/PRIVATE_REFERRER?email=private@example.invalid',runScripts:'outside-only',virtualConsole:vc});
  const w=dom.window;
  if(choice)w.localStorage.setItem('analytics-consent',choice);
  if(options.storageBlocked)Object.defineProperty(w,'localStorage',{get(){throw new Error('blocked storage');}});
  let status='success',deliveries=0,release;
  w.fetch=async()=>{
    deliveries++;
    if(status==='pending')await new Promise(resolve=>{release=resolve;});
    if(status==='network')throw new Error('PRIVATE_ERROR');
    return {ok:status!=='http',json:async()=>{
      if(status==='invalid_response')throw new Error('PRIVATE_ERROR');
      return {success:status==='success'?'true':'false',message:'PRIVATE_PROVIDER'};
    }};
  };
  w.eval(source);
  const events=()=>(w.dataLayer||[]).filter(x=>x.event&&!x.event.startsWith('gtm.'));
  const choose=value=>w.document.querySelector('[data-consent="'+value+'"]').click();
  const click=selector=>w.document.querySelector(selector).dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));
  const form=w.document.querySelector('.feedback-form');
  const submit=async()=>{form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,0));};
  return {w,dom,errors,events,choose,click,form,submit,setStatus:v=>{status=v;},get deliveries(){return deliveries;},release:()=>release?.(),close:()=>w.close()};
}
try {
  for(const path of paths) {
    const t=boot(path);const ready=t.events().filter(e=>e.event==='cv_analytics_ready');
    check(ready.length===1,'one ready '+path);
    check(t.w.document.querySelectorAll('script[data-google-analytics="gtm"]').length===1,'one container '+path);
    check(t.errors.length===0,'script errors '+path+': '+t.errors.join(','));
    check(ready[0].page_type!=='other','page type '+path);
    if(ready[0].page_type==='service')check(ready[0].service_name!=='other','service '+path);
    check(!JSON.stringify(t.events()).includes('PRIVATE'),'safe initial context '+path);
    if(t.w.document.querySelector('a[href^="mailto:"]')){
      t.click('a[href^="mailto:"]');check(t.events().filter(e=>e.event==='click_email').length===1,'one email '+path);
    }
    if(t.w.document.querySelector('a[href^="https://t.me/"]')){
      t.click('a[href^="https://t.me/"]');check(t.events().filter(e=>e.event==='click_telegram').length===1,'one telegram '+path);
    }
    if(t.w.document.querySelector('.lang-switcher a[href],.cv-context-nav a[lang]')){
      const selector='.lang-switcher a[href],.cv-context-nav a[lang]';
      const links=[...t.w.document.querySelectorAll(selector)];
      const before=t.events().filter(e=>e.event==='language_switch').length;
      for(const a of links)a.dispatchEvent(new t.w.MouseEvent('click',{bubbles:true,cancelable:true}));
      check(t.events().filter(e=>e.event==='language_switch').length-before===2,'language links '+path);
    }
    const faq=t.w.document.querySelector('.faq-list details');
    if(faq){faq.open=true;faq.dispatchEvent(new t.w.Event('toggle'));faq.open=false;faq.dispatchEvent(new t.w.Event('toggle'));check(t.events().filter(e=>e.event==='faq_expand').length===1,'faq open only '+path);}
    output.pages.push({path,...ready[0]});t.close();
  }
  for(const [lang,prefix] of [['ru',''],['ro','/ro'],['en','/en']]) {
    const t=boot(prefix+'/privacy.html',null,{query:'?q=PRIVATE_QUERY&email=private@example.invalid#PRIVATE_HASH'});
    check(!t.events().length&&!t.w.document.querySelector('script[data-google-analytics]'),'no consent '+lang);
    t.choose('accepted');
    check(!JSON.stringify(t.events()).includes('PRIVATE'),'query redaction '+lang);
    const cmds=t.w.dataLayer.filter(x=>x[0]==='consent');
    check(cmds[0][2].analytics_storage==='denied'&&cmds[1][2].analytics_storage==='granted','consent order '+lang);
    t.w.document.cookie='_ga=123; path=/';t.w.document.cookie='_ga_W9MHRR5XNT=456; path=/';t.w.document.cookie='unrelated=keep; path=/';
    t.click('[data-reset-consent]');t.choose('declined');
    check(t.w['ga-disable-G-W9MHRR5XNT']===true,'GA disabled '+lang);
    check(t.w.dataLayer.filter(x=>x[0]==='consent').at(-1)[2].analytics_storage==='denied','revocation update '+lang);
    check(!t.w.document.cookie.includes('_ga')&&t.w.document.cookie.includes('unrelated=keep'),'only analytics cookies removed '+lang);
    const count=t.events().length;t.click('a[href^="mailto:"]');check(t.events().length===count,'no actions after revoke '+lang);t.close();
    for(const key of ['analytics-consent',null]){
      const s=boot(prefix+'/index.html');s.w.localStorage.clear();
      s.w.dispatchEvent(new s.w.StorageEvent('storage',{key,newValue:null}));
      check(s.w['ga-disable-G-W9MHRR5XNT']===true,'cross-tab clear '+lang+' '+key);s.close();
    }
    const denied=boot(prefix+'/contacts.html','declined');
    denied.form.elements.name.value='PRIVATE_NAME';denied.form.elements.email.value='private@example.invalid';
    denied.form.elements.message.value='PRIVATE_MESSAGE';denied.form.elements.privacy_consent.checked=true;
    await denied.submit();check(denied.deliveries===1&&denied.events().length===0,'form independent of consent '+lang);denied.close();
    const f=boot(prefix+'/contacts.html');await f.submit();check(f.deliveries===0,'invalid form blocked '+lang);
    f.form.elements.name.value='PRIVATE_NAME';f.form.elements.email.value='private@example.invalid';
    f.form.elements.message.value='PRIVATE_MESSAGE';f.form.elements.privacy_consent.checked=true;
    for(const type of ['input','change'])f.form.elements.name.dispatchEvent(new f.w.Event(type,{bubbles:true}));
    check(f.events().filter(e=>e.event==='form_start').length===1,'one start '+lang);
    for(const state of ['provider','http','invalid_response','network','success']){
      f.setStatus(state);await f.submit();
      check(f.events().filter(e=>e.event==='generate_lead').length===(state==='success'?1:0),'no false lead '+lang+' '+state);
    }
    check(f.events().filter(e=>e.event==='form_error').length===4,'four errors '+lang);
    check(!/PRIVATE|private@example/.test(JSON.stringify(f.events())),'no form PII '+lang);f.close();
    const blocked=boot(prefix+'/index.html',null,{storageBlocked:true});blocked.choose('accepted');check(blocked.events().length===1,'blocked storage accept '+lang);blocked.close();
    output.scenarios.push({lang,status:'passed'});
  }
  // A pending request must not create a lead after consent is revoked or be sent twice.
  const t=boot('/contacts.html');t.form.elements.name.value='Test';t.form.elements.email.value='test@example.invalid';t.form.elements.message.value='Test';t.form.elements.privacy_consent.checked=true;
  t.setStatus('pending');await t.submit();await t.submit();check(t.deliveries===1,'double submit locked');
  t.w.localStorage.setItem('analytics-consent','declined');t.setStatus('success');t.release();await new Promise(r=>setTimeout(r,0));
  check(!t.events().some(e=>e.event==='generate_lead'),'no lead after revoked pending request');t.close();
  output.status='passed';
}catch(e){output.status='failed';output.error=e.stack;process.exitCode=1;}
output.assertions=checks;mkdirSync('.audit',{recursive:true});writeFileSync('.audit/analytics-dom.json',JSON.stringify(output,null,2));console.log(JSON.stringify({status:output.status,pages:output.pages.length,assertions:checks,scenarios:output.scenarios,error:output.error},null,2));
