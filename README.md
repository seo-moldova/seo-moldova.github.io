# Ivan Pridorojnov SEO Portfolio

Static multilingual portfolio and service website published with GitHub Pages.

## Project entry point / Документация проекта

Before starting work, read [AGENTS.md](AGENTS.md) and [PROJECT_INSTRUCTIONS.md](PROJECT_INSTRUCTIONS.md). The project context is in [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md); the source registry and access limitations are in [SOURCES.md](SOURCES.md). Use [CONTENT_STYLE.md](CONTENT_STYLE.md) for all public copy, [ACTION_PLAN.md](ACTION_PLAN.md) for approved scope, and [WORK_LOG.md](WORK_LOG.md) for evidence and task history. Current repository files take precedence over outdated chat copies.

## Local preview

```powershell
python -m http.server 8765
```

Open `http://127.0.0.1:8765/`.

## Structure

- Root pages: Russian version
- `ro/`: Romanian version
- `en/`: English version
- `projects/{lang}/`: localized case studies
- `services/{lang}/`: localized SEO service landing pages
- `css/style.css`: legacy shared component styles
- `css/portfolio.css`: current portfolio, service and responsive UI layer
- `js/site.js`: navigation, forms, analytics consent, project metrics and events
- `js/seo-schema.js`: legacy compatibility stub; structured data is generated statically by `tools/structured-data.mjs`
- `images/og/projects/`: project-specific social preview images

## Service pages

Service pages are generated from localized data in `tools/generate-services.mjs` and `tools/service-expansion.mjs`:

```powershell
node tools/generate-services.mjs
```

After changing service data, regenerate the pages then run `node tools/structured-data.mjs` and update `sitemap.xml` if URLs change.

Privacy pages and localized legal/footer copy are synchronized with:

```powershell
node tools/update-privacy.mjs
```

Project Open Graph images are regenerated from the current project screenshots with:

```powershell
node tools/generate-project-og.mjs
```

## Validation

With the local server running:

```powershell
node tools/audit-site.mjs
```

The audit requires Playwright and a Chromium-based browser. It checks every sitemap URL at desktop and mobile widths, including navigation, filters, forms, consent and FAQ interactions, then writes screenshots plus a report to `.audit/`.

## Approved work and reporting

- `ACTION_PLAN.md`: selected scope and task completion. Only selected IDs may be implemented.
- `WORK_LOG.md`: per-task results, evidence and unresolved blockers.
- `research/seo/`: Moldova Keyword Planner data and keyword-to-URL map.
- `research/ai/`: questions, baseline protocol and access limitations.
- `reports/`: case review, static checks and responsive QA scope.

Run `python tools/verify-static.py` for local links, anchors, canonical/hreflang, JSON-LD and release checks. Use `python tools/record-progress.py TASK_ID done|blocked|deferred RESULT VERIFICATION` to record a selected task. The existing Playwright audit remains available for environments with a supported browser.

### Проверка качества

Результаты проверки интерфейса, ссылок, SEO и GEO: [QUALITY_REVIEW](reports/QUALITY_REVIEW.md).

После изменений услуг выполните `node tools/generate-services.mjs`, затем `node tools/structured-data.mjs`. Проверки: `python tools/verify-static.py` и `python tools/verify-quality.py`. Структурированные данные формируются в HTML; старый runtime-файл не должен менять их в браузере.

### Аналитика

[ANALYTICS_PLAN.md](ANALYTICS_PLAN.md) — согласованный этап; [результаты и приёмка](reports/ANALYTICS_IMPLEMENTATION.md), [методика ежемесячного отчёта](reports/ANALYTICS_MONTHLY_METHOD.md). Main сохраняет действующую аналитику; переход на GTM подготовлен в отдельном [черновом PR #1](https://github.com/seo-moldova/seo-moldova.github.io/pull/1). Не сливать до выполнения условий приёмки и отдельного разрешения на выпуск GTM.

Предпубликационная проверка аналитики 11.12.2026: [результаты и ограничения](reports/ANALYTICS_PREFLIGHT_2026-12-11.md). Для автоматических проверок нужен Node 24+: `npm ci`, затем `npm run test:analytics`. Это контрактные и jsdom-тесты без реальных заявок. `npm run test:analytics:browser` требует работающего локального HTTP-сервера и Chromium (`npx playwright install chromium` либо `CHROMIUM_PATH`). Локальный запуск ограничен средой; [GitHub Actions успешно выполнил Chromium-тест](reports/ANALYTICS_BROWSER_CI_2026-12-11.md): 774 проверки, 78 URL на двух ширинах. Внешние запросы блокируются, формы подменяются; нативная Google-цепочка в настоящем браузере остаётся открытой. `npm run test:analytics:runtime` требует частных локальных файлов GTM_SCRIPT/GTAG_SCRIPT; credentials и скомпилированные скрипты не коммитить. Первый результат runtime обнаружил конфликты Enhanced Measurement; вечерний повтор после настройки GA4 проходит без них. Полная браузерная и послепубликационная приёмка остаётся открытой.

[Вечернее продолжение 11.12.2026](reports/ANALYTICS_FOLLOWUP_2026-12-11.md): AN06 выполнен, Enhanced Measurement настроен и проверен.
