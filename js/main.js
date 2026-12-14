/* Vesti — ЛР10. Ініціалізація плагінів, підключених через CDN: Swiper (відгуки), Fancybox (галерея), Typed.js (hero).
   Скрипт підключено після CDN-бібліотек; усе запускається після побудови DOM (DOMContentLoaded). */
document.addEventListener('DOMContentLoaded', function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Swiper: слайдер відгуків ---------- */
  if (typeof Swiper !== 'undefined' && document.querySelector('.reviews-swiper')) {
    const reviewsSwiper = new Swiper('.reviews-swiper', {
      loop: true,                      // нескінченна прокрутка
      spaceBetween: 30,                // відстань між слайдами, px
      slidesPerView: 1,                // mobile-first: 1 слайд
      speed: 600,                      // тривалість анімації переходу, мс
      grabCursor: true,                // курсор-«рука» при наведенні
      autoplay: reduceMotion ? false : {
        delay: 3500,                   // пауза між автоперемиканнями, мс
        disableOnInteraction: false,   // після ручного перемикання автоплей триває
        pauseOnMouseEnter: true        // пауза при наведенні миші
      },
      pagination: { el: '.reviews-controls .swiper-pagination', clickable: true },
      navigation: { nextEl: '.reviews-controls .swiper-button-next', prevEl: '.reviews-controls .swiper-button-prev' },
      keyboard: { enabled: true, onlyInViewport: true },
      a11y: {
        prevSlideMessage: 'Попередній відгук',
        nextSlideMessage: 'Наступний відгук',
        firstSlideMessage: 'Це перший відгук',
        lastSlideMessage: 'Це останній відгук',
        paginationBulletMessage: 'Перейти до відгуку {{index}}'
      },
      breakpoints: {                   // адаптивність: кількість слайдів залежить від ширини екрана
        320: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 }
      }
    });

    /* Кнопка «Пауза/Відтворити»: автоперемикання довше за 5 с має зупинятися (WCAG 2.2.2) */
    const toggle = document.querySelector('.reviews-toggle');
    if (toggle) {
      if (reduceMotion) { toggle.hidden = true; }
      toggle.addEventListener('click', function () {
        const paused = toggle.getAttribute('aria-pressed') === 'true';
        if (paused) { reviewsSwiper.autoplay.start(); } else { reviewsSwiper.autoplay.stop(); }
        toggle.setAttribute('aria-pressed', String(!paused));
        toggle.textContent = paused ? 'Пауза' : 'Відтворити';
        toggle.setAttribute('aria-label', paused ? 'Призупинити автоперемикання' : 'Відновити автоперемикання');
      });
    }
  }

  /* ---------- Fancybox v5: галерея ---------- */
  if (typeof Fancybox !== 'undefined') {
    Fancybox.bind("[data-fancybox='vesti-gallery']", {
      Carousel: { transition: 'fade' },          // плавне згасання між зображеннями
      Images: { zoom: true, Panzoom: { maxScale: 3 } },  // зум та максимальне збільшення ×3
      Thumbs: { type: 'classic' },               // мініатюри внизу
      Toolbar: { display: { left: ['infobar'], middle: [], right: ['zoomIn', 'zoomOut', 'slideshow', 'fullscreen', 'close'] } },
      l10n: {                                    // українські підписи кнопок
        CLOSE: 'Закрити', NEXT: 'Далі', PREV: 'Назад',
        ZOOMIN: 'Збільшити', ZOOMOUT: 'Зменшити', ERROR: 'Не вдалося завантажити зображення', TOGGLE_FULLSCREEN: 'На весь екран',
        TOGGLE_SLIDESHOW: 'Слайд-шоу', TOGGLE_THUMBS: 'Мініатюри', DOWNLOAD: 'Завантажити'
      }
    });
  }

  /* ---------- Typed.js: ефект друку в hero ---------- */
  const typedEl = document.getElementById('typed-text');
  if (typedEl && typeof Typed !== 'undefined' && !reduceMotion) {
    new Typed('#typed-text', {
      strings: ['Гардероб під контролем', 'Образи за секунди', 'Знижки без пошуку'],
      typeSpeed: 50,                  // швидкість набору, мс/символ
      backSpeed: 30,                  // швидкість стирання
      backDelay: 1500,                // пауза перед стиранням
      loop: true
    });
  }
  /* Якщо Typed.js не завантажився або користувач вимкнув анімацію — лишається статичний перший слоган з HTML. */
});
