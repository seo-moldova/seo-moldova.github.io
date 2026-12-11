# AN — самостоятельное завершение доступных настроек

11.12.2026, вечерний проход после предпубликационной проверки. [План](../ANALYTICS_PLAN.md) · [Текущая приёмка](ANALYTICS_IMPLEMENTATION.md) · [PR #1](https://github.com/seo-moldova/seo-moldova.github.io/pull/1).

**GA4 настроен; GTM и сайт не опубликованы. AN06 выполнен. Полная приёмка AN09 остаётся открытой.**

## Фактические изменения GA4

В подключённом браузере открыт существующий поток сайта, сверен домен и Measurement ID. По поручению владельца выполнены доступные настройки интерфейса. AllMetrics GA4 settings остаётся read-only; упомянутого поддержкой source_write в каталоге инструментов этого прохода нет. Наличие записи через браузер позволило выполнить настройку без ручного участия владельца.

| Enhanced Measurement | Было | Стало |
| --- | --- | --- |
| Page loads | Включено | Включено |
| Browser history page changes | Включено | Выключено |
| Scrolls | Включено | Включено |
| Outbound clicks | Включено | Выключено |
| Site search | Включено | Выключено |
| Form interactions | Включено | Выключено |
| Video engagement | Включено | Включено |
| File downloads | Включено | Включено |

Состояние прочитано повторным открытием редактора и независимым запросом GA4 Admin через AllMetrics. В protobuf JSON false-поля могут отсутствовать; фактическое отключение также проверено исполнением свежего Google tag. Email redaction уже был включён; его не меняли. Ключевые события AN07 не менялись.

Настройки потока действуют сразу, включая прежний live gtag.js. С этого прохода автоматические form_start/outbound click/site search/history-view больше не являются сопоставимым рядом. Старый contact_intent сохраняется. Собственный form_start начнёт реальный сбор только после отдельного выпуска черновика; это временное ограничение измерения, а не потеря истории GA4.

## AN06 — измерения зарегистрированы и проверены

Созданы ровно 11 event-scoped измерений: page_language, page_type, service_name, project_name, cta_location, contact_method, from_language, to_language, faq_id, error_type, content_intent. Имена параметров совпадают с кодом и GTM. Повторное чтение Admin подтвердило 11 уникальных параметров со scope EVENT, без ошибок и неполученных страниц. Каталог GA4 Data API уже содержит все 11 customEvent: полей.

Лимиты и кардинальность проверены: используется 11 из стандартных 50 event-scoped измерений. Параметры ограничены языками/типами страниц, шестью услугами, публичными slug кейсов, местами CTA, контактными методами и безопасными категориями ошибок; нет user/session ID, timestamps, полей формы или сырых URL. safe_page_location/referrer не зарегистрированы. Появление заполненных срезов после реальных событий и обработки не выдаётся за выполненный этап приёмки — новая схема ещё не опубликована.

Доказательства без закрытых идентификаторов: [ga4-admin-accepted.json](analytics/2026-12-11/ga4-admin-accepted.json).

## Повторное исполнение GTM / GA4

Получены актуальные Google tag и скомпилированный Quick Preview. В jsdom повторены девять сценариев: контакты, SEO-аудит, CV на RU/RO/EN. Все запросы перехвачены, FormSubmit имитирован, данные в GA4 и реальные заявки не отправлялись.

- На каждой странице один page_view с правильным контекстом и безопасными page_location/referrer.
- На контактах один собственный form_start; успех даёт один generate_lead, отказ провайдера — form_error.
- Автоматические view_search_results и outbound click отсутствуют; тестовое значение q не уходит в search_term.
- У каждой языковой версии CV один штатный file_download; параллельного cv_download нет.
- После отзыва нет новых collect-запросов, cookies потока удалены.

[Результат после настройки](analytics/2026-12-11/runtime-after-ga4-settings.json). Предыдущий runtime.json сохранён как историческое доказательство найденных конфликтов. Тест теперь отличает успешный runtime-контракт от разрешения на выпуск: releaseReady остаётся false до полной браузерной приёмки и отдельной команды.

Настоящий Chromium повторно запущен в новой среде штатным способом: останавливается на socket(): Operation not permitted. Настройки защиты не менялись. Связка тестового черновика с настоящим браузером/Tag Assistant и получение его событий в GA4 остаются неподтверждёнными. Успех jsdom не заменяет их.

## AN01 — фактическая проверка Google Search Console

Открыт правильный URL-prefix в подключённом браузере. Sitemaps по-прежнему показывает /sitemap.xml, Couldn't fetch / Sitemap could not be read, 0 discovered, последнее чтение 11.12.2026. В сведениях об индексируемых главных — Temporary processing error в разделе Sitemaps. Причина ошибки обработки не установлена. Повторная подача, изменение XML/robots и запросы индексации не выполнялись.

| Проверенный URL | Результат URL Inspection |
| --- | --- |
| / | Page is indexed; canonical совпадает с проверенным URL |
| /ro/index.html | Page is indexed; canonical совпадает с проверенным URL |
| /en/index.html | Page is indexed; canonical совпадает с проверенным URL |
| /services/ru/seo-audit.html | URL is unknown to Google |
| /services/ro/audit-seo.html | URL is unknown to Google |
| /services/en/technical-seo-audit.html | URL is unknown to Google |
| /projects/ru/vinrecords.html | URL is unknown to Google |
| /contacts.html | URL is unknown to Google |
| /cv.html | URL is unknown to Google |

Это выборка девяти URL, не полный охват 78 страниц. У root и RO дата последнего индексного обхода предшествует ноябрьским изменениям; старую индексную запись не считать подтверждением обработки последнего кода.

Live Test /services/ru/seo-audit.html, 11.12.2026 20:56 Europe/Chisinau: URL is available to Google, Page can be indexed, Crawl allowed Yes, Page fetch Successful, Indexing allowed Yes, canonical совпадает с URL; Breadcrumbs — 1 valid item. Это доступность текущей HTML-страницы, не обещание индексации и не подтверждение чтения sitemap. AN01 остаётся открыт по обработке карты.

## Что остаётся

- AN03–AN05/AN09: полная браузерная цепочка черновика, Tag Assistant, получение событий GA4, затем согласованный выпуск и пострелизная приёмка. Конфликты авто-событий и отсутствие измерений уже сняты.
- AN01: добиться подтверждения обработки sitemap; фактическая выборочная индексация теперь проверена.
- AN07: остаётся отложенным.
- AN10/AN11: предварительный отчёт и документация доступны; окончательное закрытие после выпуска и появления сопоставимых данных.

AN02/AN08 не переоткрывались. GTM live повторно прочитан: v1 Empty Container без тегов. Main, URL, контент, sitemap, robots и клиентские аккаунты не изменялись. Документация и тесты обновлены только в существующем черновом PR.

Официальные справки, прочитаны 11.12.2026: [custom dimensions, лимиты и задержка обработки](https://support.google.com/analytics/answer/14240153), [лимиты GA4](https://support.google.com/analytics/answer/11202874).

## Уточнение после отдельного запуска CI

Описанный выше локальный блокер сохранён, но frontend черновика теперь проверен настоящим Chromium на GitHub runner. [774 успешные проверки и точные границы результата](ANALYTICS_BROWSER_CI_2026-12-11.md). Исполнение нативного Google-контейнера в Chrome и приём GA4 по-прежнему не подтверждены.
