# Реестр источников проекта CV

Проверка доступности: 11.12.2026. Реестр публичный: закрытые идентификаторы, учётные данные и ссылки на приватные выгрузки здесь не публикуются.

## Основные материалы

| Источник | Назначение | Состояние |
| --- | --- | --- |
| [GitHub](https://github.com/seo-moldova/seo-moldova.github.io) | Исходники, документация, история, коммиты | Чтение и права записи подтверждены |
| [GitHub Pages](https://seo-moldova.github.io/) | Опубликованный сайт | Главная доступна при веб-проверке; свежий полный обход не выполнялся |
| [Actions](https://github.com/seo-moldova/seo-moldova.github.io/actions) | Сборки и публикация | Исторический успешный релиз в reports/COMPLETION.md; проверять актуальный запуск после изменений |
| [Семантика](research/seo/README.md) / [карта](research/seo/keyword-map.csv) / [исходник](research/seo/keyword-source.json) | Google Keyword Planner, спрос Молдовы, интент, URL | Сохранённое исследование 17.11.2026; 105 строк; не свежий замер |
| Исследование конкурентов и сайта от 17.11.2026 | Первоначальное обоснование плана | Файл Ivan_SEO_GEO_GoogleAds_2026-11-17.html найден в личной библиотеке ChatGPT; ссылка уже указана в ACTION_PLAN.md; полный повторный анализ не проводился |
| [AI-протокол](research/ai/BASELINE.md) / [вопросы](research/ai/prompts.csv) | 16 RU/RO вопросов, повторяемый замер AI-видимости | Методика доступна; исходного замера нет |
| [Кейсы](projects/) / [проверка](reports/CASE_REVIEW.md) | Опубликованные доказательства и показатели | Доступны в репозитории; закрытая аналитика клиентов не перепроверена |
| [Изображения кейсов](images/projects/) | Исходные опубликованные графики и скриншоты | Доступны; не считать заменой выгрузке первичной аналитики |
| [CV](cv/) / [HTML CV](cv.html) / [RO](cv2.html) / [EN](cv3.html) | Биография, опыт, профессиональные сведения | Файлы в репозитории; при изменении сверять версии |
| [Отчёты](reports/) / [QA-данные](reports/quality/2026-11-18/) | Доказательства технических и редакционных проверок | Исторические данные 17–18.11.2026 |

## Аналитика и исследовательские инструменты

| Источник | Назначение | Состояние на 11.12.2026 |
| --- | --- | --- |
| AllMetrics, подключение в ChatGPT | GSC, GA4, Keyword Planner, SERP и аудит сайта | Авторизация подтверждена; список источников доступен |
| [Google Search Console](https://search.google.com/search-console/) | Индексация, клики, показы, позиции, запросы, страницы | URL-prefix подтверждён, siteOwner; Search Analytics totals/page за ноябрь успешно получены. Page indexing прочитан (данные 07.12). Sitemap подан, Couldn't fetch; live HTTP 200, XML/robots сверены; GSC Live Test sitemap успешен; обработка в Sitemaps и URL Inspection HTML ещё не подтверждены (11.12.2026) |
| [Google Analytics](https://analytics.google.com/) | Сессии, события, конверсии и источники | Веб-поток подтверждён, 0 custom dimensions, только default purchase. Повторный отчёт по событиям за ноябрь успешно получен, прежний сбор подтверждён. GA4 Admin AllMetrics read-only (11.12.2026) |
| [Google Tag Manager](https://tagmanager.google.com/) | Управление тегами | Личный веб-контейнер seo-moldova.github.io создан владельцем; обнаружен в AllMetrics. Live v1 Empty Container подтверждён до и после. Запись через AllMetrics подтверждена, отдельная workspace с 2 тегами, 2 триггерами, 13 DLV и Quick Preview. Публикации не было; main сохраняет прямой gtag.js; черновой PR #1. Браузерный runtime waiting_for_worker. |
| Google Keyword Planner через AllMetrics | Частотность и новые исследования | Список ресурсов доступен; конкретный рекламный ресурс для нового исследования выбирать по действующему разрешению, не по чужому клиентскому аккаунту |
| [Ubersuggest](https://neilpatel.com/ubersuggest/) | Спрос, конкуренты, ссылки, AI-видимость | Список проектов возвращается; проекта для seo-moldova.github.io не обнаружено. AI-ответы не запрашивались; не считать L03 закрытым |
| [PageSpeed Insights](https://pagespeed.web.dev/) | Лабораторные показатели и доступные полевые CWV | Предназначенный источник; замер не выполнялся |
| [Perplexity](https://www.perplexity.ai/), ChatGPT, Google AI Overviews | Реальные ответы и цитирования | Использовать по AI-протоколу; прошлое ограничение входа Perplexity задокументировано; свежий запуск не выполнялся |

Доступность ресурса в списке не гарантирует полноту данных или успешный запрос. Перед анализом проверять соответствие ресурса домену, доступ, период, часовой пояс и определения показателей. Не переносить закрытые идентификаторы или данные в публичный репозиторий.

## Методологические источники

- [Google Search Central](https://developers.google.com/search/docs) — SEO, индексация и актуальные требования.
- [Локализованные версии](https://developers.google.com/search/docs/specialty/international/localized-versions), [структурированные данные](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), [полезный контент](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).
- [AI-функции Google Search](https://developers.google.com/search/docs/appearance/ai-features), [OpenAI Crawlers](https://developers.openai.com/api/docs/bots) — технические условия доступности и различие назначений роботов.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) — доступность.
- [NNG: чтение в интернете](https://www.nngroup.com/articles/how-users-read-on-the-web/), [Mailchimp: стиль](https://styleguide.mailchimp.com/writing-principles/), [голос и тон](https://styleguide.mailchimp.com/voice-and-tone/) — редакционные подходы из CONTENT_STYLE.md.

Эти ссылки — реестр уже использованных или назначенных источников, не результат повторной проверки всех внешних страниц 11.12.2026. При новом исследовании сверять актуальную первичную документацию и фиксировать дату.

## Обновление реестра

Добавлять новый источник с назначением, датой проверки, статусом доступа и ограничениями. Исторические исследования сохранять отдельно, не заменять исходные данные новыми. Частные материалы хранить только в разрешённом закрытом пространстве; в ChatGPT-проекте не дублировать публичную документацию без необходимости.

Подробности новых проверок и ограничения: [AN — исполнение и приёмка](reports/ANALYTICS_IMPLEMENTATION.md).

11.12.2026: связь GA4–GSC подтверждена в интерфейсе GA4 и сверена с существующим потоком через AllMetrics (AN08). Связанные отчёты ещё не проверены.
