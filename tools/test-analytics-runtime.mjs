import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {JSDOM,requestInterceptor,VirtualConsole}=require(process.env.JSDOM_MODULE||'jsdom');
if(!process.env.GTM_SCRIPT||!process.env.GTAG_SCRIPT)throw Error('Set GTM_SCRIPT and GTAG_SCRIPT to private local copies of the compiled draft and Google tag. Never commit preview credentials.');
const gtm=readFileSync(process.env.GTM_SCRIPT,'utf8'),gtag=readFileSync(process.env.GTAG_SCRIPT,'utf8');
const origin='https://seo-moldova.github.io';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function unpack(requests){
  return requests.filter(r=>r.url.includes('/g/collect')).flatMap(r=>(r.body||'').split('\r\n').map(line=>{
    const p=new URLSearchParams(new URL(r.url).search);
    for(const [k,v]of new URLSearchParams(line))p.set(k,v);
    return Object.fromEntries(p);
  }));
}
async function scenario(path,lang,kind){
  const requests=[],errors=[];const vc=new VirtualConsole();
  vc.on('jsdomError',e=>{if(!e.message.includes('Not implemented: navigation')&&!e.message.startsWith('Could not load img:'))errors.push(e.message);});
  let response='success';
  const dom=new JSDOM(readFileSync(new URL('../'+path,import.meta.url),'utf8'),{
    url:origin+'/'+path+'?email=PRIVATE_EMAIL&q=PRIVATE_SEARCH#PRIVATE_HASH',referrer:'https://example.com/PRIVATE_PATH?email=PRIVATE',
    pretendToBeVisual:true,runScripts:'dangerously',virtualConsole:vc,
    resources:{interceptors:[requestInterceptor(req=>{
      let body='';
      if(req.url.includes('/gtm.js'))body=gtm;
      else if(req.url.includes('/gtag/js'))body=gtag;
      else if(req.url===origin+'/js/site.js')body=readFileSync(new URL('../js/site.js',import.meta.url),'utf8');
      return new Response(body,{headers:{'content-type':'application/javascript'}});
    })]},
    beforeParse(w){
      w.localStorage.setItem('analytics-consent','accepted');
      Object.defineProperty(w.navigator,'userAgent',{value:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36'});
      w.navigator.sendBeacon=(url,body)=>{requests.push({url:String(url),body:String(body||'')});return true;};
      w.XMLHttpRequest=class{open(method,url){this.url=url;}setRequestHeader(){}send(body){requests.push({url:this.url,body:String(body||'')});}};
      w.fetch=async(url,opts)=>{
        if(String(url).includes('formsubmit.co'))return {ok:true,json:async()=>({success:response==='success'})};
        requests.push({url:String(url),body:String(opts?.body||'')});return {ok:true,text:async()=>'',json:async()=>({})};
      };
      const OriginalImage=w.Image;w.Image=function(){const image=new OriginalImage();Object.defineProperty(image,'src',{set(url){requests.push({url,body:''});},get(){return '';}});return image;};
    }
  });
  try{
    await sleep(1300);const w=dom.window;
    if(kind==='contact'){
      const form=w.document.querySelector('form.feedback-form');
      form.elements.name.value='PRIVATE_NAME';form.elements.email.value='private@example.invalid';form.elements.message.value='PRIVATE_MESSAGE';form.elements.privacy_consent.checked=true;
      form.elements.name.dispatchEvent(new w.Event('input',{bubbles:true}));
      response='failed';form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await sleep(20);
      response='success';form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
    }
    const link=w.document.querySelector('a[href^="https://t.me/"]')||w.document.querySelector('a[href^="mailto:"]');
    if(link)link.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));
    const faq=w.document.querySelector('.faq-list details');if(faq)faq.open=true;
    if(kind==='cv'){const pdf=w.document.querySelector('.cv-context-nav a[download]');assert.ok(pdf,'CV PDF link');pdf.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));}
    await sleep(6000);
    const collected=unpack(requests);const views=collected.filter(e=>e.en==='page_view');
    assert.equal(views.length,1,'one page_view '+path);
    for(const key of ['page_language','page_type','content_intent'])assert.ok(views[0]['ep.'+key],'page_view parameter '+key+' '+path);
    assert.equal(views[0]['ep.page_language'],lang,'language '+path);
    assert.equal(views[0].dl,origin+'/'+path,'safe location '+path);
    assert.equal(views[0].dr,'https://example.com/','safe referrer '+path);
    if(kind==='contact'){
      assert.equal(collected.filter(e=>e.en==='generate_lead').length,1,'one confirmed lead');
      assert.equal(collected.filter(e=>e.en==='form_error').length,1,'one provider rejection');
    }
    if(kind==='cv'){assert.equal(collected.filter(e=>e.en==='file_download').length,1,'one native PDF event');assert.ok(!collected.some(e=>e.en==='cv_download'),'no duplicate custom PDF');}
    const custom=collected.filter(e=>['generate_lead','form_error','click_email','click_telegram','faq_expand'].includes(e.en));
    assert.ok(!/PRIVATE|private@example/.test(JSON.stringify(custom)),'custom event privacy');
    const beforeRevocation=unpack(requests).length;
    w.localStorage.setItem('analytics-consent','declined');
    w.dispatchEvent(new w.StorageEvent('storage',{key:'analytics-consent',newValue:'declined'}));
    await sleep(800);
    assert.equal(unpack(requests).length,beforeRevocation,'no transport after revocation '+path);
    assert.ok(!/(?:^|; )_ga(?:_|=)/.test(w.document.cookie),'Analytics cookies removed '+path);
    const blockers=[];
    if(collected.some(e=>e['ep.search_term']==='PRIVATE_SEARCH'))blockers.push('automatic_site_search_transmits_query_value');
    if(kind==='contact'&&collected.filter(e=>e.en==='form_start').length>1)blockers.push('automatic_and_custom_form_start_duplicate');
    if(collected.some(e=>e.en==='click'&&e['ep.link_url']))blockers.push('automatic_outbound_click_transmits_raw_link');
    return {path,lang,kind,status:'passed_for_custom_contract',revocation:'no new collect requests; Analytics cookies removed',assets:'image loading intentionally intercepted',pageViewParameters:['page_language','page_type','content_intent'],eventCounts:Object.fromEntries([...new Set(collected.map(e=>e.en))].map(name=>[name,collected.filter(e=>e.en===name).length])),releaseBlockers:blockers,errors};
  }finally{dom.window.close();}
}
const cases=[['contacts.html','ru','contact'],['ro/contacts.html','ro','contact'],['en/contacts.html','en','contact'],['services/ru/seo-audit.html','ru','service'],['services/ro/audit-seo.html','ro','service'],['services/en/technical-seo-audit.html','en','service'],['cv.html','ru','cv'],['cv2.html','ro','cv'],['cv3.html','en','cv']];
const results=[];
for(let i=0;i<cases.length;i+=3)results.push(...await Promise.all(cases.slice(i,i+3).map(args=>scenario(...args))));
const output={date:new Date().toISOString().slice(0,10),environment:'jsdom; Google-compiled preview and Google tag executed; all network intercepted; not a browser or GA4 ingestion test',results,runtimeContractPassed:true,automaticEventBlockersRemaining:results.some(r=>r.releaseBlockers.length),releaseReady:false,remainingAcceptance:['real browser draft network','GA4 ingestion of draft events','explicit publication command']};
mkdirSync('.audit',{recursive:true});writeFileSync('.audit/analytics-runtime.json',JSON.stringify(output,null,2));console.log(JSON.stringify(output,null,2));
