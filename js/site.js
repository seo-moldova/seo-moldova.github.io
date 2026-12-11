(function () {
    'use strict';

    const language = (document.documentElement.lang || 'ru').toLowerCase().split('-')[0];

    function setupNavigation() {
        const header = document.querySelector('header');
        const nav = header?.querySelector('nav');
        const container = header?.querySelector('.header-container');

        if (!nav || !container || container.querySelector('.menu-toggle')) {
            return;
        }

        if (!nav.id) {
            nav.id = 'site-navigation';
        }

        const labels = {
            ru: ['Открыть меню', 'Закрыть меню'],
            ro: ['Deschide meniul', 'Închide meniul'],
            en: ['Open menu', 'Close menu']
        };
        const currentLabels = labels[language] || labels.en;
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'menu-toggle';
        toggle.setAttribute('aria-controls', nav.id);
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', currentLabels[0]);
        toggle.innerHTML = '<span class="menu-toggle-lines" aria-hidden="true"></span>';
        container.insertBefore(toggle, nav);

        const closeMenu = () => {
            nav.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', currentLabels[0]);
        };

        toggle.addEventListener('click', () => {
            const isOpen = toggle.getAttribute('aria-expanded') === 'true';
            nav.classList.toggle('is-open', !isOpen);
            toggle.setAttribute('aria-expanded', String(!isOpen));
            toggle.setAttribute('aria-label', isOpen ? currentLabels[0] : currentLabels[1]);
        });

        document.addEventListener('click', event => {
            if (!header.contains(event.target)) closeMenu();
        });

        nav.addEventListener('click', event => {
            if (event.target.closest('a')) {
                closeMenu();
            }
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && nav.classList.contains('is-open')) {
                closeMenu();
                toggle.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 960) {
                closeMenu();
            }
        });
    }

    function markCurrentNavigation() {
        const currentPath = window.location.pathname.replace(/\/index\.html$/, '/');

        document.querySelectorAll('header nav a[href]').forEach(link => {
            const linkPath = new URL(link.href, window.location.origin).pathname.replace(/\/index\.html$/, '/');
            if (!link.hash && linkPath === currentPath) {
                link.setAttribute('aria-current', 'page');
            } else if (link.classList.contains('active')) {
                link.setAttribute('aria-current', 'location');
            }
        });
    }

    function setupContactForms() {
        const messages = {
            ru: {
                sending: 'Отправляем сообщение...',
                success: 'Сообщение отправлено. Я отвечу в течение 24 часов.',
                error: 'Не удалось отправить сообщение. Напишите мне на ipridorojnov@gmail.com.'
            },
            ro: {
                sending: 'Mesajul se trimite...',
                success: 'Mesajul a fost trimis. Voi răspunde în 24 de ore.',
                error: 'Mesajul nu a putut fi trimis. Scrieți la ipridorojnov@gmail.com.'
            },
            en: {
                sending: 'Sending your message...',
                success: 'Your message was sent. I will reply within 24 hours.',
                error: 'The message could not be sent. Email me at ipridorojnov@gmail.com.'
            }
        };
        const copy = messages[language] || messages.en;

        document.querySelectorAll('.feedback-form').forEach(form => {
            const status = form.querySelector('.form-status');
            const submit = form.querySelector('[type="submit"]');
            if (!status || !submit || !window.fetch) {
                return;
            }

            let submitting = false;
            form.addEventListener('submit', async event => {
                event.preventDefault();
                if (submitting || !form.checkValidity()) return;
                submitting = true;
                submit.disabled = true;
                status.hidden = false;
                status.className = 'form-status is-pending';
                status.textContent = copy.sending;

                try {
                    const endpoint = new URL(form.action);
                    if (endpoint.origin !== 'https://formsubmit.co') throw new Error('provider');
                    if (!endpoint.pathname.startsWith('/ajax/')) endpoint.pathname = '/ajax' + endpoint.pathname;
                    const response = await fetch(endpoint.href, {
                        method: 'POST',
                        body: new FormData(form),
                        headers: { Accept: 'application/json' }
                    });
                    if (!response.ok) throw new Error('http');
                    let result;
                    try { result = await response.json(); }
                    catch (_) { throw new Error('invalid_response'); }
                    if (result?.success !== true && result?.success !== 'true') throw new Error('provider');
                    form.reset();
                    status.className = 'form-status is-success';
                    status.textContent = copy.success;
                    form.dispatchEvent(new CustomEvent('contact:submitted', { bubbles: true }));
                } catch (error) {
                    status.className = 'form-status is-error';
                    status.textContent = copy.error;
                    const category = ['http','provider','invalid_response'].includes(error.message) ? error.message : 'network';
                    form.dispatchEvent(new CustomEvent('contact:error', {detail:category, bubbles:true}));
                } finally {
                    submitting = false;
                    submit.disabled = false;
                }
            });
        });
    }

    function enhanceProjectCards() {
        const metrics = {
            vinrecords: ['73.2K', '+54%'],
            tvn: ['+60%', '+30%'],
            'bursa-muncii': ['+250%', '+300%'],
            cetarom: ['10×', '6×'],
            strand: ['+230%', '+400%'],
            andiva: ['+150%', '+300%'],
            loremaesthetic: ['+300%', '+250%'],
            taxonest: ['+1200%', '+900%'],
            lista: ['+350%', '1,500+'],
            mobilestyles: ['+230%', '6,900+'],
            uls: ['+650%', 'TOP 10'],
            exportportal: ['+400%', '3,100+']
        };
        const labels = {
            ru: {
                vinrecords: ['показов', 'ключевых слов'],
                tvn: ['кликов', 'показов'],
                'bursa-muncii': ['трафика', 'показов'],
                cetarom: ['видимость', 'нижний порог'],
                strand: ['трафика', 'видимости'],
                andiva: ['средний трафик', 'пиковый трафик'],
                loremaesthetic: ['показов', 'кликов'],
                taxonest: ['показов', 'кликов'],
                lista: ['трафика', 'ключевых слов'],
                mobilestyles: ['трафика', 'ключевых слов'],
                uls: ['трафика', 'позиции'],
                exportportal: ['трафика', 'ключевых слов']
            },
            ro: {
                vinrecords: ['afișări', 'cuvinte cheie'], tvn: ['clicuri', 'afișări'],
                'bursa-muncii': ['trafic', 'afișări'], cetarom: ['vizibilitate', 'nivel minim'],
                strand: ['trafic', 'vizibilitate'], andiva: ['trafic mediu', 'trafic maxim'],
                loremaesthetic: ['afișări', 'clicuri'], taxonest: ['afișări', 'clicuri'],
                lista: ['trafic', 'cuvinte cheie'], mobilestyles: ['trafic', 'cuvinte cheie'],
                uls: ['trafic', 'poziții'], exportportal: ['trafic', 'cuvinte cheie']
            },
            en: {
                vinrecords: ['impressions', 'keywords'], tvn: ['clicks', 'impressions'],
                'bursa-muncii': ['traffic', 'impressions'], cetarom: ['visibility', 'baseline traffic'],
                strand: ['traffic', 'visibility'], andiva: ['average traffic', 'peak traffic'],
                loremaesthetic: ['impressions', 'clicks'], taxonest: ['impressions', 'clicks'],
                lista: ['traffic', 'keywords'], mobilestyles: ['traffic', 'keywords'],
                uls: ['traffic', 'rankings'], exportportal: ['traffic', 'keywords']
            }
        };

        document.querySelectorAll('.project-card').forEach(card => {
            if (card.querySelector('.project-card-metrics')) {
                return;
            }

            const slug = new URL(card.href, window.location.origin).pathname.split('/').pop().replace('.html', '');
            if (!metrics[slug]) {
                return;
            }

            const metricLabels = (labels[language] || labels.en)[slug];
            const container = document.createElement('div');
            container.className = 'project-card-metrics';
            container.setAttribute('aria-label', language === 'ru' ? 'Ключевые результаты' : language === 'ro' ? 'Rezultate cheie' : 'Key results');
            metrics[slug].forEach((value, index) => {
                const item = document.createElement('span');
                item.textContent = `${value} ${metricLabels[index]}`;
                container.appendChild(item);
            });
            card.querySelector('.project-card-info')?.appendChild(container);
        });
    }

    // Analytics is intentionally loaded only after explicit consent.
    // GTM workspace must be verified and published separately before this branch is released.
    const analyticsStorage = 'analytics-consent';
    let analyticsActive = false;
    let analyticsChoice = null;
    let analyticsStorageFailed = false;
    const path = location.pathname;
    const parts = path.split('/').filter(Boolean);
    const leaf = path.endsWith('/') ? 'index.html' : (parts.at(-1) || 'index.html');
    const slug = leaf.replace(/\.html$/, '');
    const pageType = /^cv[23]?\.html$/.test(leaf) ? 'cv'
        : parts[0] === 'services' ? 'service'
        : parts[0] === 'projects' ? 'project'
        : ({index:'home', contacts:'contact', projects:'projects', experience:'experience',
            about:'about', privacy:'privacy'}[slug] || 'other');
    const context = {
        page_language: ['ru','ro','en'].includes(language) ? language : 'ru',
        page_type: pageType,
        service_name: pageType === 'service' ? ({
            'seo-promotion':'seo', 'promovare-seo':'seo', 'seo-services':'seo',
            'seo-audit':'seo-audit', 'audit-seo':'seo-audit', 'technical-seo-audit':'seo-audit',
            'site-structure':'site-architecture', 'structura-site':'site-architecture',
            'site-architecture':'site-architecture', 'seo-local':'local-seo', 'local-seo':'local-seo',
            'google-ads':'google-ads', geo:'geo'
        }[slug] || 'other') : undefined,
        project_name: pageType === 'project' ? slug : undefined,
        content_intent: ['cv','experience'].includes(pageType) ? 'career'
            : ['service','contact','project','projects'].includes(pageType) ? 'commercial' : 'neutral'
    };
    const getChoice = () => {
        if (analyticsStorageFailed) return analyticsChoice;
        try { return localStorage.getItem(analyticsStorage); }
        catch (_) { analyticsStorageFailed = true; return analyticsChoice; }
    };
    const setChoice = value => {
        analyticsChoice = value;
        try { localStorage.setItem(analyticsStorage, value); }
        catch (_) { analyticsStorageFailed = true; }
    };
    const accepted = () => analyticsActive && getChoice() === 'accepted';
    function track(event, params = {}) {
        if (!accepted()) return;
        // Reset event-specific values so a previous dataLayer event cannot leak into this one.
        window.dataLayer.push({event, ...context, cta_location: undefined, contact_method: undefined,
            from_language: undefined, to_language: undefined, faq_id: undefined, error_type: undefined,
            ...params});
    }
    function loadAnalytics() {
        if (analyticsActive || getChoice() !== 'accepted') return;
        analyticsActive = true;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        const denied = {analytics_storage:'denied', ad_storage:'denied',
            ad_user_data:'denied', ad_personalization:'denied'};
        window.gtag('consent', 'default', denied);
        window.gtag('consent', 'update', {...denied, analytics_storage:'granted'});
        // Exclude URL query/fragment and external referrer path, which can contain private data.
        let referrer = '';
        try {
            if (document.referrer) {
                const ref = new URL(document.referrer);
                referrer = ref.origin === location.origin ? ref.origin + ref.pathname : ref.origin + '/';
            }
        } catch (_) {}
        window.gtag('set', {page_location: location.origin + location.pathname, page_referrer: referrer,
            ...Object.fromEntries(Object.entries(context).filter(([,v]) => v !== undefined)),
            allow_google_signals:false, allow_ad_personalization_signals:false});
        window.dataLayer.push({'gtm.start': Date.now(), event:'gtm.js'});
        window.dataLayer.push({event:'cv_analytics_ready', ...context,
            safe_page_location: location.origin + location.pathname, safe_page_referrer: referrer});
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NVVBKT7P';
        script.dataset.googleAnalytics = 'gtm';
        document.head.appendChild(script);
    }
    function stopAnalytics() {
        analyticsActive = false;
        window['ga-disable-G-W9MHRR5XNT'] = true;
        // Update the loaded tag before leaving the page; never load it for a refusal.
        if (window.gtag) window.gtag('consent', 'update', {analytics_storage:'denied',
            ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
        // Remove only this integration's first-party Analytics cookies.
        for (const pair of (document.cookie || '').split(';')) {
            const name = pair.trim().split('=')[0];
            if (name !== '_ga' && name !== '_ga_W9MHRR5XNT') continue;
            const expiry = name + '=; Max-Age=0; path=/; SameSite=Lax';
            document.cookie = expiry;
            document.cookie = expiry + '; domain=' + location.hostname;
        }
    }
    function revokeAnalytics() {
        stopAnalytics();
        setChoice('declined');
        // Reload without the container, rather than leaving loaded tags active.
        location.reload();
    }
    function setupAnalyticsConsent() {
        const copy = {
            ru: {title:'Настройки аналитики', text:'С вашего согласия сайт использует Google Analytics для оценки посещаемости и улучшения страниц.',
                accept:'Разрешить аналитику', reject:'Отказаться', privacy:'Политика конфиденциальности', privacyUrl:'/privacy.html'},
            ro: {title:'Setări de analiză', text:'Cu acordul dvs., site-ul folosește Google Analytics pentru a evalua traficul și a îmbunătăți paginile.',
                accept:'Accept analiza', reject:'Refuz', privacy:'Politica de confidențialitate', privacyUrl:'/ro/privacy.html'},
            en: {title:'Analytics settings', text:'With your consent, this site uses Google Analytics to measure visits and improve its pages.',
                accept:'Allow analytics', reject:'Decline', privacy:'Privacy policy', privacyUrl:'/en/privacy.html'}
        };
        const current = copy[language] || copy.en;
        function showBanner() {
            if (document.querySelector('.consent-banner')) return;
            const banner = document.createElement('aside');
            banner.className = 'consent-banner';
            banner.setAttribute('aria-label', current.title);
            const content = document.createElement('div');
            const title = document.createElement('strong');
            title.textContent = current.title;
            const text = document.createElement('p');
            text.append(current.text + ' ');
            const privacy = document.createElement('a');
            privacy.href = current.privacyUrl;
            privacy.textContent = current.privacy;
            text.append(privacy, '.');
            content.append(title, text);
            const actions = document.createElement('div');
            actions.className = 'consent-actions';
            for (const [choice,label,style] of [['declined',current.reject,'btn-outline'],['accepted',current.accept,'btn-primary']]) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'btn ' + style;
                button.dataset.consent = choice;
                button.textContent = label;
                button.addEventListener('click', () => {
                    if (choice === 'declined' && analyticsActive) { revokeAnalytics(); return; }
                    setChoice(choice);
                    banner.remove();
                    if (choice === 'accepted') loadAnalytics();
                });
                actions.append(button);
            }
            banner.append(content, actions);
            document.body.append(banner);
        }
        if (getChoice() === 'accepted') loadAnalytics();
        else if (getChoice() !== 'declined') showBanner();
        document.querySelectorAll('[data-reset-consent]').forEach(button => {
            button.addEventListener('click', showBanner);
        });
        window.addEventListener('storage', event => {
            if ((event.key === analyticsStorage || event.key === null) && analyticsActive && getChoice() !== 'accepted') {
                stopAnalytics();
                location.reload();
            }
        });
        window.addEventListener('pageshow', event => {
            if (event.persisted && analyticsActive && getChoice() !== 'accepted') {
                stopAnalytics();
                location.reload();
            }
        });
    }
    function setupAnalytics() {
        const locationOf = link => link.closest('footer') ? 'footer'
            : link.closest('header, .cv-context-nav') ? 'navigation'
            : link.closest('.hero, .hero-section, .service-hero') ? 'hero'
            : link.closest('.cta-section, .case-cta, .cta-card') ? 'cta' : 'content';
        function destinationLanguage(url) {
            if (url.pathname === '/cv2.html') return 'ro';
            if (url.pathname === '/cv3.html') return 'en';
            const segments = url.pathname.split('/').filter(Boolean);
            return ['ro','en','ru'].includes(segments[0]) ? segments[0]
                : ['projects','services'].includes(segments[0]) && ['ro','en','ru'].includes(segments[1])
                ? segments[1] : 'ru';
        }
        document.addEventListener('click', event => {
            const link = event.target.closest('a[href]');
            if (!link || !accepted()) return;
            let url;
            try { url = new URL(link.href, location.href); } catch (_) { return; }
            const placement = locationOf(link);
            const common = {cta_location:placement};
            if (url.origin === location.origin && link.closest('.lang-switcher, .cv-context-nav')) {
                const to = destinationLanguage(url);
                if (to !== language && (link.closest('.lang-switcher') || link.hasAttribute('lang'))) {
                    track('language_switch', {...common, from_language:language, to_language:to});
                    return;
                }
            }
            if (url.protocol === 'mailto:') {
                track('click_email', {...common, contact_method:'email',
                    content_intent: context.content_intent === 'career' ? 'career' : 'commercial'});
            } else if (url.hostname === 't.me' || url.hostname === 'telegram.me') {
                track('click_telegram', {...common, contact_method:'telegram',
                    content_intent: context.content_intent === 'career' ? 'career' : 'commercial'});
            } else if (url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com')) {
                track('social_click', {...common, contact_method:'linkedin'});
            } else if (url.origin === location.origin && /\.pdf$/i.test(url.pathname)) {
                // The existing GA4 enhanced measurement file_download is the sole CV download event.
                return;
            } else if (link.matches('.btn, .btn-cv, .project-card, .ppc-home-link') &&
                       url.origin === location.origin) {
                const career = /^\/cv[23]?\.html$/.test(url.pathname) || /\/experience\.html$/.test(url.pathname);
                track('cta_click', {...common, content_intent:career ? 'career'
                    : /\/contacts\.html$/.test(url.pathname) ? 'commercial' : context.content_intent});
            }
        });
        const started = new WeakSet();
        document.querySelectorAll('.feedback-form').forEach(form => {
            const start = event => {
                if (!accepted() || started.has(form) || !event.target.matches('input:not([type=hidden]),textarea,select')) return;
                started.add(form);
                track('form_start', {contact_method:'contact_form', content_intent:'commercial'});
            };
            form.addEventListener('input', start);
            form.addEventListener('change', start);
            form.addEventListener('contact:submitted', () => {
                track('generate_lead', {contact_method:'contact_form', content_intent:'commercial'});
            });
            form.addEventListener('contact:error', event => {
                track('form_error', {contact_method:'contact_form', content_intent:'commercial',
                    error_type:['http','provider','network','invalid_response'].includes(event.detail) ? event.detail : 'network'});
            });
        });
        document.querySelectorAll('.faq-list details').forEach((item,index) => {
            item.addEventListener('toggle', () => {
                if (item.open) track('faq_expand', {faq_id:(context.service_name || 'other') + '-' + (index + 1)});
            });
        });
    }

    const main = document.querySelector('main');
    if (main) {
        if (!main.id) main.id = 'main-content';
        const skip = document.createElement('a');
        skip.className = 'skip-link';
        skip.href = '#' + main.id;
        skip.textContent = {ru:'Перейти к содержанию',ro:'Salt la conținut',en:'Skip to content'}[language] || 'Skip to content';
        document.body.prepend(skip);
    }
    setupNavigation();
    markCurrentNavigation();
    enhanceProjectCards();
    setupContactForms();
    setupAnalyticsConsent();
    setupAnalytics();
})();
