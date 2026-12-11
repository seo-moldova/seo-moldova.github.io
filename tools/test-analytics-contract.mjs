import {readFileSync} from 'node:fs';

async function runAnalyticsContract(source, URLCtor) {
    let tests=0;
    const assert=(ok,label)=>{if(!ok)throw Error(label);tests++;};
    class Target {
        constructor(){this.handlers={};this.children=[];this.dataset={};this.attrs={};this.open=false;}
        addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
        async fire(type,detail={}){for(const fn of this.handlers[type]||[])await fn({type,target:this,preventDefault(){},...detail});}
        dispatchEvent(event){return this.fire(event.type,event);}
        setAttribute(k,v){this.attrs[k]=v;}
        hasAttribute(k){return k in this.attrs;}
        append(...nodes){for(const n of nodes){if(typeof n==='object'){n.parent=this;this.children.push(n);}}}
        appendChild(n){this.append(n);return n;}
        prepend(n){n.parent=this;this.children.unshift(n);}
        remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);}
        querySelector(){return null;}
        querySelectorAll(){return [];}
        closest(){return null;}
        matches(){return false;}
    }
    class TestEvent {constructor(type,options){this.type=type;Object.assign(this,options);}}
    function boot(path,lang,choice,referrer='https://example.com/private?email=secret') {
        let saved=choice, reloads=0, requests=[], response={ok:true,json:async()=>({success:'true'})};
        const location=new URLCtor('https://seo-moldova.github.io'+path);
        location.reload=()=>{reloads++;};
        const storage={getItem:()=>saved,setItem:(_,v)=>{saved=v;}};
        const document=new Target(),window=new Target(),form=new Target(),status=new Target(),submit=new Target(),faq=new Target(),reset=new Target();
        const body=new Target(),head=new Target();
        window.location=location;
        window.fetch=true;
        document.documentElement={lang};
        document.referrer=referrer; document.head=head;document.body=body;
        document.createElement=()=>new Target();
        form.action='https://formsubmit.co/test@example.com';
        form.querySelector=s=>s==='.form-status'?status:submit;
        form.checkValidity=()=>true;form.reset=()=>{};
        document.querySelector=s=>s==='.consent-banner'?body.children.find(n=>n.className==='consent-banner')||null:null;
        document.querySelectorAll=s=>s==='.feedback-form'&&/contacts\.html/.test(path)?[form]:
            s==='.faq-list details'&&/services\//.test(path)?[faq]:
            s==='[data-reset-consent]'?[reset]:[];
        const fetch=async (url,opts)=>{requests.push({url,opts});return response;};
        const fakeFormData=class {constructor(){}};
        new Function('window','document','location','localStorage','CustomEvent','FormData','fetch','URL',source)
            (window,document,location,storage,TestEvent,fakeFormData,fetch,URLCtor);
        const events=()=> (window.dataLayer||[]).filter(x=>x.event);
        const banner=()=>body.children.find(n=>n.className==='consent-banner');
        const choose=async v=>{
            const b=banner();if(!b)throw Error('missing banner');
            await b.children[1].children.find(n=>n.dataset.consent===v).fire('click');
        };
        const click=async (href,{langSwitch=false,cta=false}={})=>{
            const link={href,closest:s=>s==='a[href]'?link:s==='.lang-switcher, .cv-context-nav'&&langSwitch?{}:s==='.lang-switcher'&&langSwitch?{}:null,
                hasAttribute:()=>langSwitch,matches:()=>cta};
            await document.fire('click',{target:link});
        };
        return {window,document,form,faq,reset,head,events,banner,choose,click,requests,
            get saved(){return saved;},get reloads(){return reloads;},setResponse:r=>{response=r;}};
    }
    for(const [lang,path] of [['ru','/'],['ro','/ro/'],['en','/en/']]){
        const a=boot(path,lang,null);
        assert(a.head.children.length===0 && a.events().length===0,'no consent: '+lang);
        await a.choose('declined');
        assert(a.saved==='declined'&&a.head.children.length===0,'decline: '+lang);
        const b=boot(path+'?email=private@example.com',lang,null);
        await b.choose('accepted');
        assert(b.head.children.length===1&&b.head.children[0].src.endsWith('GTM-NVVBKT7P'),'one GTM load: '+lang);
        const ready=b.events().find(e=>e.event==='cv_analytics_ready');
        assert(ready.page_type==='home'&&ready.page_language===lang,'language home: '+lang);
        assert(!ready.safe_page_location.includes('?')&&ready.safe_page_referrer==='https://example.com/','safe URL: '+lang);
        const cmds=b.window.dataLayer.filter(x=>x[0]==='consent');
        assert(cmds[0][1]==='default'&&cmds[0][2].analytics_storage==='denied'&&cmds[1][2].analytics_storage==='granted'&&cmds[1][2].ad_user_data==='denied','consent order: '+lang);
        await b.reset.fire('click');
        await b.choose('declined');
        assert(b.saved==='declined'&&b.reloads===1&&b.window['ga-disable-G-W9MHRR5XNT']===true,'revocation: '+lang);
        const c=boot(path,lang,'declined');
        assert(c.head.children.length===0&&!c.banner(),'decline persistence: '+lang);
    }
    for(const [lang,path] of [['ru','/cv.html'],['ro','/cv2.html'],['en','/cv3.html']]){
        const b=boot(path,lang,'accepted');
        await b.click('mailto:private@example.com');
        await b.click('https://t.me/example');
        await b.click('https://seo-moldova.github.io/cv/ivan-pridorojnov-en.pdf');
        const events=b.events().filter(e=>['click_email','click_telegram'].includes(e.event));
        assert(events.length===2&&events.every(e=>e.page_type==='cv'&&e.content_intent==='career'),'career contacts: '+lang);
        assert(!JSON.stringify(events).includes('private@example.com')&&!JSON.stringify(events).includes('t.me/example'),'no raw contact URLs: '+lang);
        assert(!b.events().some(e=>e.event==='file_download'||e.event==='cv_download'),'no duplicate custom PDF: '+lang);
    }
    for(const [lang,path,service] of [['ru','/services/ru/seo-promotion.html','seo'],['ro','/services/ro/promovare-seo.html','seo'],['en','/services/en/seo-services.html','seo']]){
        const b=boot(path,lang,'accepted');
        b.faq.open=true;await b.faq.fire('toggle');b.faq.open=false;await b.faq.fire('toggle');
        const e=b.events().filter(e=>e.event==='faq_expand');
        assert(e.length===1&&e[0].service_name===service&&e[0].faq_id==='seo-1','FAQ: '+lang);
        await b.click('https://seo-moldova.github.io/en/contacts.html',{cta:true});
        assert(b.events().some(e=>e.event==='cta_click'&&e.content_intent==='commercial'),'CTA: '+lang);
    }
    const lang=boot('/index.html','ru','accepted');
    await lang.click('https://seo-moldova.github.io/ro/index.html',{langSwitch:true});
    assert(lang.events().filter(e=>e.event==='language_switch'&&e.from_language==='ru'&&e.to_language==='ro').length===1,'language switch');
    for(const [locale,path] of [['ru','/contacts.html'],['ro','/ro/contacts.html'],['en','/en/contacts.html']]){
        const b=boot(path,locale,'accepted');
        await b.form.fire('input',{target:{matches:()=>true}});await b.form.fire('change',{target:{matches:()=>true}});
        assert(b.events().filter(e=>e.event==='form_start').length===1,'one form_start '+locale);
        await b.form.fire('submit');
        assert(b.events().filter(e=>e.event==='generate_lead').length===1&&b.requests[0].url.includes('/ajax/'),'confirmed success '+locale);
        b.setResponse({ok:true,json:async()=>({success:'false',message:'private'})});await b.form.fire('submit');
        assert(b.events().filter(e=>e.event==='generate_lead').length===1&&b.events().some(e=>e.event==='form_error'&&e.error_type==='provider'),'HTTP 200 rejection '+locale);
        b.setResponse({ok:false,json:async()=>({})});await b.form.fire('submit');
        assert(b.events().filter(e=>e.event==='generate_lead').length===1&&b.events().some(e=>e.event==='form_error'&&e.error_type==='http'),'HTTP failure '+locale);
        b.setResponse({ok:true,json:async()=>{throw Error('private');}});await b.form.fire('submit');
        assert(b.events().filter(e=>e.event==='generate_lead').length===1&&b.events().some(e=>e.event==='form_error'&&e.error_type==='invalid_response'),'invalid JSON '+locale);
        assert(!JSON.stringify(b.events()).includes('private'),'no error payload '+locale);
        const denied=boot(path,locale,'declined');
        await denied.form.fire('submit');
        assert(denied.requests.length===1&&denied.events().length===0,'form independent of consent '+locale);
    }
    return {assertions:tests,network:'mocked, no real submissions',status:'passed'};
}

const source = readFileSync(new URL('../js/site.js', import.meta.url), 'utf8');
console.log(JSON.stringify(await runAnalyticsContract(source, URL), null, 2));
