/* ============================================================
   Временное экстренное оповещение на всём сайте.
   Полностью автономный файл: стили, настройки и тексты внутри.

   Как убрать оповещение, когда проблема решится:
     — удалить этот файл (js/notice.js) ИЛИ
     — поставить enabled: false в CONFIG ниже.
   Никакие другие файлы править не нужно.
   ============================================================ */
(function () {
    'use strict';

    var CONFIG = {
        enabled: true,
        id: 'infra-outage-resolved',
        updated: '2026-12-17'
    };

    var TEXT = {
        ru: {
            title: 'Внимание!',
            text: 'Мы столкнулись с проблемами. Значительная часть нашей инфраструктуры разрушена. Мы знаем о проблеме: временно наш сервис может быть недоступен, как и клиент. Мы стараемся починить всё в ближайшее время. Спасибо за ожидание.',
            updateTitle: 'Обновление!',
            updateText: 'Мы всё починили! Возможны временные трудности, но стабильную сборку уже можно скачать на странице <a href="download.html">«Скачать»</a>. Старые сборки постепенно перестанут работать, и их обслуживание будет прекращено.',
            collapse: 'Свернуть',
            expand: 'Показать оповещение'
        },
        en: {
            title: 'Attention!',
            text: 'We are experiencing problems. A significant part of our infrastructure has been destroyed. We are aware of the issue: our service and the client may be temporarily unavailable. We are doing our best to fix everything as soon as possible. Thank you for your patience.',
            updateTitle: 'Update!',
            updateText: 'We have fixed everything! There may be temporary difficulties, but the stable build is already available on the <a href="download.html">Download</a> page. Old builds will gradually stop working and being maintained.',
            collapse: 'Collapse',
            expand: 'Show notice'
        }
    };

    if (!CONFIG.enabled) return;

    var CSS = [
        '.dg-notice{position:fixed;right:18px;top:50%;transform:translateY(-50%);z-index:9990;width:300px;max-width:calc(100vw - 36px);font-family:"Roboto","Segoe UI",system-ui,-apple-system,sans-serif;font-size:13px;line-height:1.5;color:#fff;pointer-events:none}',
        '.dg-notice *{box-sizing:border-box}',
        '.dg-notice-card{pointer-events:auto;position:relative;padding:14px 34px 14px 16px;border-radius:14px;background:rgba(18,12,12,.86);border:1px solid rgba(255,92,92,.55);border-left:4px solid #ff5c5c;box-shadow:0 12px 40px rgba(0,0,0,.55),0 0 24px rgba(255,92,92,.18);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}',
        '.dg-notice-head{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:13.5px;font-weight:700;letter-spacing:.02em;color:#ff8686}',
        '.dg-notice-dot{width:8px;height:8px;border-radius:50%;background:#ff5c5c;flex:0 0 auto;animation:dg-notice-pulse 1.8s infinite}',
        '@keyframes dg-notice-pulse{0%{box-shadow:0 0 0 0 rgba(255,92,92,.55)}70%{box-shadow:0 0 0 8px rgba(255,92,92,0)}100%{box-shadow:0 0 0 0 rgba(255,92,92,0)}}',
        '.dg-notice-text{margin:0;color:rgba(255,255,255,.82);font-size:12.5px;line-height:1.55}',
        '.dg-notice-text a{color:#ffb3b3;text-decoration:underline}',
        '.dg-notice-update{margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,.14)}',
        '.dg-notice-update-title{margin:0 0 4px;font-size:12.5px;font-weight:700;color:#9ee6a8}',
        '.dg-notice-toggle{position:absolute;top:8px;right:8px;width:24px;height:24px;display:grid;place-items:center;border:0;border-radius:8px;background:rgba(255,255,255,.06);color:rgba(255,255,255,.7);font-family:inherit;font-size:16px;line-height:1;cursor:pointer;padding:0;transition:background .2s ease,color .2s ease}',
        '.dg-notice-toggle:hover{background:rgba(255,255,255,.16);color:#fff}',
        '.dg-notice-img{display:block;width:64px;height:64px;object-fit:cover;border-radius:10px;margin:2px 0 10px;background:#111}',
        '.dg-notice.is-collapsed{width:auto}',
        '.dg-notice.is-collapsed .dg-notice-card{display:none}',
        '.dg-notice-tab{display:none;pointer-events:auto;width:40px;height:40px;border-radius:12px 0 0 12px;border:1px solid rgba(255,92,92,.55);border-right:0;background:rgba(18,12,12,.9);color:#ff8686;font-size:17px;font-weight:700;cursor:pointer;box-shadow:0 8px 26px rgba(0,0,0,.45)}',
        '.dg-notice.is-collapsed .dg-notice-tab{display:grid;place-items:center}',
        '@media (max-width:640px){.dg-notice{top:auto;bottom:16px;right:12px;transform:none;width:min(300px,calc(100vw - 24px))}}',
        '@media (prefers-reduced-motion:reduce){.dg-notice-dot{animation:none}}'
    ].join('');

    function currentLang() {
        try {
            if (window.DuckGramI18n && window.DuckGramI18n.getLang) {
                return window.DuckGramI18n.getLang() === 'en' ? 'en' : 'ru';
            }
            return localStorage.getItem('duckgram-lang') === 'en' ? 'en' : 'ru';
        } catch (e) {
            return 'ru';
        }
    }

    function injectCss() {
        if (document.getElementById('dg-notice-css')) return;
        var style = document.createElement('style');
        style.id = 'dg-notice-css';
        style.textContent = CSS;
        document.head.appendChild(style);
    }

    function storageKey() {
        return 'dg-notice-collapsed:' + CONFIG.id;
    }

    function build() {
        if (document.getElementById('dg-notice')) return;

        var root = document.createElement('aside');
        root.className = 'dg-notice';
        root.id = 'dg-notice';
        root.setAttribute('role', 'alert');
        root.setAttribute('aria-live', 'polite');

        root.innerHTML =
            '<button class="dg-notice-tab" type="button">!</button>' +
            '<div class="dg-notice-card">' +
                '<button class="dg-notice-toggle" type="button">–</button>' +
                '<img class="dg-notice-img" alt="">' +
                '<div class="dg-notice-head"><span class="dg-notice-dot"></span><span data-dg="title"></span></div>' +
                '<p class="dg-notice-text" data-dg="text"></p>' +
                '<div class="dg-notice-update">' +
                    '<p class="dg-notice-update-title" data-dg="updateTitle"></p>' +
                    '<p class="dg-notice-text" data-dg="updateText"></p>' +
                '</div>' +
            '</div>';

        document.body.appendChild(root);

        var noticeImg = root.querySelector('.dg-notice-img');
        if (noticeImg) {
            noticeImg.onload = function () { noticeImg.style.display = ''; };
            noticeImg.onerror = function () { noticeImg.style.display = 'none'; };
            noticeImg.src = 'img/3.webp';
        }

        var collapsed = false;
        try { collapsed = localStorage.getItem(storageKey()) === '1'; } catch (e) { /* ignore */ }
        root.classList.toggle('is-collapsed', collapsed);

        var titleEl = root.querySelector('[data-dg="title"]');
        var textEl = root.querySelector('[data-dg="text"]');
        var updateTitleEl = root.querySelector('[data-dg="updateTitle"]');
        var updateTextEl = root.querySelector('[data-dg="updateText"]');
        var tab = root.querySelector('.dg-notice-tab');
        var btn = root.querySelector('.dg-notice-toggle');

        function applyText() {
            var dict = TEXT[currentLang()] || TEXT.ru;
            titleEl.textContent = dict.title;
            textEl.innerHTML = dict.text;
            updateTitleEl.textContent = dict.updateTitle;
            updateTextEl.innerHTML = dict.updateText;
            tab.setAttribute('aria-label', dict.expand);
            tab.setAttribute('title', dict.expand);
            btn.setAttribute('aria-label', dict.collapse);
            btn.setAttribute('title', dict.collapse);
        }

        function setCollapsed(value) {
            root.classList.toggle('is-collapsed', value);
            try { localStorage.setItem(storageKey(), value ? '1' : '0'); } catch (e) { /* ignore */ }
        }

        btn.addEventListener('click', function (e) { e.preventDefault(); setCollapsed(true); });
        tab.addEventListener('click', function (e) { e.preventDefault(); setCollapsed(false); });

        applyText();

        // обновляем текст при переключении языка сайта
        var attrObserver = new MutationObserver(function () {
            setTimeout(applyText, 0);
        });
        attrObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

        document.addEventListener('click', function (e) {
            if (e.target && e.target.id === 'lang-toggle') setTimeout(applyText, 0);
        });
    }

    function boot() {
        if (document.readyState === 'loading' || !document.body) {
            document.addEventListener('DOMContentLoaded', function () {
                injectCss();
                build();
            });
            return;
        }
        injectCss();
        build();
    }

    boot();
})();
