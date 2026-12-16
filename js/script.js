/* ============================================================
   DUCKGRAM — скрипты
   ============================================================ */

(function() {
    // Если какая-то картинка не загрузилась, onerror сработает и покажет placeholder.
    // Но если изображение уже загружено, всё ок.
    // Также можно принудительно проверить все img после загрузки страницы.
    document.addEventListener('DOMContentLoaded', function() {
        const imgs = document.querySelectorAll('img');
        function hideBroken(img) {
            if (img.complete && img.naturalWidth > 0) return;
            img.style.display = 'none';
            const placeholder = img.nextElementSibling;
            if (placeholder && placeholder.classList.contains('img-placeholder')) {
                placeholder.style.display = 'flex';
            }
        }
        imgs.forEach(img => {
            if (img.complete) {
                if (img.naturalWidth === 0) hideBroken(img);
            } else {
                img.addEventListener('error', function() { hideBroken(img); });
            }
        });

        // Фоновая анимация — плавающие частицы
        initBackgroundAnimation();

        // Аккордеоны: FAQ + карточки «Наши особенности»
        initAccordions();

        // Лайтбокс: увеличение изображений по клику
        initLightbox();

        // Видео на странице расширения: кнопка «На весь экран»
        initExtVideo();

        // Плавное появление блоков при прокрутке
        initReveal();
    });
})();

/* Плавное появление блоков при прокрутке (IntersectionObserver) */
function initReveal() {
    if (!('IntersectionObserver' in window)) {
        // старые браузеры — контент просто показывается как есть
        return;
    }
    const targets = document.querySelectorAll(
        '.content-block, .block-title.centered, .download-sub, .dl-card, .privacy-card, .faq-item, .achievement-item'
    );
    targets.forEach(function(el) {
        el.classList.add('reveal');
        const group = el.closest('.download-grid, .achievement-grid, .privacy-page, .faq-list');
        if (group && group.classList.contains('download-grid')) {
            const idx = Array.prototype.indexOf.call(group.children, el);
            el.style.transitionDelay = ((idx % 5) * 0.07).toFixed(2) + 's';
        }
    });
    const io = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function(el) {
        io.observe(el);
    });
}

/* Тема (тёмная/светлая) вынесена в отдельный файл: js/theme.js */

/* Лайтбокс (увеличение изображений класса .zoomable) */
function initLightbox() {
    const zooms = document.querySelectorAll('.zoomable');
    if (!zooms.length || document.getElementById('dg-lightbox')) return;

    const box = document.createElement('div');
    box.className = 'lightbox';
    box.id = 'dg-lightbox';

    const img = document.createElement('img');
    img.alt = '';

    const close = document.createElement('button');
    close.className = 'lightbox-close';
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    close.innerHTML = '&times;';

    const controls = document.createElement('div');
    controls.className = 'lightbox-zoom';

    const zoomOut = document.createElement('button');
    zoomOut.type = 'button';
    zoomOut.className = 'lightbox-zoom-btn';
    zoomOut.setAttribute('aria-label', 'Уменьшить');
    zoomOut.innerHTML = '&minus;';

    const zoomReset = document.createElement('button');
    zoomReset.type = 'button';
    zoomReset.className = 'lightbox-zoom-btn lightbox-zoom-reset';
    zoomReset.setAttribute('aria-label', 'Сбросить масштаб');
    zoomReset.innerHTML = '1:1';

    const zoomIn = document.createElement('button');
    zoomIn.type = 'button';
    zoomIn.className = 'lightbox-zoom-btn';
    zoomIn.setAttribute('aria-label', 'Увеличить');
    zoomIn.innerHTML = '+';

    controls.appendChild(zoomOut);
    controls.appendChild(zoomReset);
    controls.appendChild(zoomIn);

    box.appendChild(img);
    box.appendChild(controls);
    box.appendChild(close);
    document.body.appendChild(box);

    let scale = 1;
    const MIN_SCALE = 0.5;
    const MAX_SCALE = 5;
    const STEP = 0.25;

    function applyScale() {
        img.style.transform = 'scale(' + scale + ')';
    }

    function setScale(value) {
        scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));
        applyScale();
    }

    function open(src) {
        img.src = src;
        scale = 1;
        applyScale();
        box.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeBox() {
        box.classList.remove('open');
        document.body.style.overflow = '';
        scale = 1;
        applyScale();
    }

    zooms.forEach(z => z.addEventListener('click', function () {
        open(z.src);
    }));

    zoomIn.addEventListener('click', function (e) {
        e.stopPropagation();
        setScale(scale + STEP);
    });

    zoomOut.addEventListener('click', function (e) {
        e.stopPropagation();
        setScale(scale - STEP);
    });

    zoomReset.addEventListener('click', function (e) {
        e.stopPropagation();
        setScale(1);
    });

    box.addEventListener('wheel', function (e) {
        e.preventDefault();
        setScale(scale + (e.deltaY < 0 ? STEP : -STEP));
    }, { passive: false });

    close.addEventListener('click', closeBox);
    box.addEventListener('click', function (e) {
        if (e.target === box) closeBox();
    });
    document.addEventListener('keydown', function (e) {
        if (!box.classList.contains('open')) return;
        if (e.key === 'Escape') closeBox();
        if (e.key === '+' || e.key === '=') setScale(scale + STEP);
        if (e.key === '-') setScale(scale - STEP);
        if (e.key === '0') setScale(1);
    });
}

/* Полноэкранный режим для видео расширения */
function initExtVideo() {
    const video = document.getElementById('ext-video');
    const btn = document.getElementById('ext-video-fs');
    if (!video || !btn) return;

    if (!btn.dataset.titleSet) {
        btn.dataset.titleSet = '1';
    }

    function requestFull(target) {
        const fn = target.requestFullscreen || target.webkitRequestFullscreen;
        if (!fn) return Promise.reject();
        return Promise.resolve(fn.call(target));
    }

    function syncState() {
        const active = !!(document.fullscreenElement || document.webkitFullscreenElement);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    btn.addEventListener('click', function () {
        const current = document.fullscreenElement || document.webkitFullscreenElement;
        if (current) {
            const exit = document.exitFullscreen || document.webkitExitFullscreen;
            if (exit) exit.call(document);
            return;
        }
        const wrap = video.closest('.ext-video-wrap') || video;
        requestFull(wrap).catch(function () {
            if (video.webkitEnterFullscreen) {
                video.webkitEnterFullscreen();
            } else if (video !== wrap) {
                requestFull(video).catch(function () {});
            }
        });
    });

    document.addEventListener('fullscreenchange', syncState);
    document.addEventListener('webkitfullscreenchange', syncState);
}

/* Аккордеоны (сворачиваемые блоки) */
function initAccordions() {
    // FAQ — клик по вопросу раскрывает ответ (+ стрелка)
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const q = item.querySelector('.faq-q');
        if (!q) return;
        q.addEventListener('click', function() {
            item.classList.toggle('open');
        });
    });

    // Карточки «Наши особенности» — клик по кнопке «Подробнее» раскрывает текст
    const toggles = document.querySelectorAll('.achievement-toggle');
    toggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            const card = toggle.closest('.achievement-item');
            if (!card) return;
            card.classList.toggle('open');
            card.querySelectorAll('.accordion-body').forEach(body => {
                body.classList.toggle('open');
            });
        });
    });
}

/* Создаёт анимированные частицы на фоне */
function initBackgroundAnimation() {
    const container = document.getElementById('bg-animation');
    if (!container) return;

    const count = window.innerWidth < 768 ? 18 : 35;

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';

        const size = 2 + Math.random() * 5;
        const duration = 12 + Math.random() * 18;
        const delay = -Math.random() * duration;
        const left = Math.random() * 100;
        const drift = (Math.random() - 0.5) * 60;

        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = left + '%';
        particle.style.animationDuration = duration + 's';
        particle.style.animationDelay = delay + 's';
        particle.style.setProperty('--drift', drift + 'px');

        container.appendChild(particle);
    }
}



  (async () => {
    const url = 'https://tallywire.cronpulse.workers.dev/hit/my-awesome-site/visits';
    try {
      const res = await fetch(url);
      const data = await res.json();
      document.getElementById('visitor-counter').textContent =
        `Вы посетитель №${data.value}`;
    } catch (e) {
      document.getElementById('visitor-counter').textContent = 'Счётчик недоступен';
    }
  })();
