/* ===== 关于页：滚动入场、进度条、回到顶部 ===== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scope = document.getElementById('about');
  var items = scope ? scope.querySelectorAll('.reveal') : [];

  if (reduceMotion || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(items, function (el) {
      el.classList.add('show');
    });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          io.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.16,
      rootMargin: '0px 0px -60px 0px'
    });

    Array.prototype.forEach.call(items, function (el) {
      io.observe(el);
    });
  }

  var progress = document.querySelector('.scroll-progress');
  var backTop = document.querySelector('.back-top');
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
})();
