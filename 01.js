/* ===== 首屏交互：视差、滚动进度、入场动画、回到顶部 ===== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 首屏文字依次入场
  var heroItems = document.querySelectorAll('.hero-content .reveal');
  Array.prototype.forEach.call(heroItems, function (el, i) {
    el.style.setProperty('--delay', (0.12 + i * 0.14) + 's');
  });

  function showAll() {
    Array.prototype.forEach.call(heroItems, function (el) {
      el.classList.add('show');
    });
  }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var heroIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          heroIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    Array.prototype.forEach.call(heroItems, function (el) {
      heroIO.observe(el);
    });
  }

  var progress = document.querySelector('.scroll-progress');
  var backTop = document.querySelector('.back-top');
  var heroImage = document.querySelector('[data-parallax]');
  var ticking = false;

  function updateScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;

    if (progress) {
      progress.style.transform = 'scaleX(' + ratio + ')';
    }

    if (backTop) {
      backTop.classList.toggle('visible', window.scrollY > 520);
    }

    if (heroImage && !reduceMotion && window.scrollY < window.innerHeight * 1.4) {
      var y = window.scrollY * 0.16;
      heroImage.style.transform = 'translate3d(0,' + y + 'px,0)';
    }

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(updateScroll);
      ticking = true;
    }
  }, { passive: true });

  updateScroll();

  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    });
  }

  // 锚点平滑滚动
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (!id || id === '#') return;

      var target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    });
  });
})();
