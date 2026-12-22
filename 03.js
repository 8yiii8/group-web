/* ===== 秀场系列：错峰入场、3D 倾斜、鼠标高光、进度条 ===== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scope = document.getElementById('shows');
  if (!scope) return;

  var revealItems = scope.querySelectorAll('.reveal');

  Array.prototype.forEach.call(revealItems, function (el, i) {
    el.style.setProperty('--delay', (i * 0.13) + 's');
  });

  function showAll() {
    Array.prototype.forEach.call(revealItems, function (el) {
      el.classList.add('show');
    });
  }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    showAll();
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

    Array.prototype.forEach.call(revealItems, function (el) {
      io.observe(el);
    });
  }

  // 卡片 3D 倾斜与鼠标高光
  var cards = scope.querySelectorAll('[data-tilt]');

  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    Array.prototype.forEach.call(cards, function (card) {
      var raf = null;

      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var px = x / rect.width;
        var py = y / rect.height;

        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');

        if (raf) cancelAnimationFrame(raf);

        raf = requestAnimationFrame(function () {
          var rotateY = (px - 0.5) * 7;
          var rotateX = (0.5 - py) * 7;
          card.style.transform =
            'perspective(900px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-8px)';
        });
      });

      card.addEventListener('mouseleave', function () {
        if (raf) cancelAnimationFrame(raf);
        card.style.transform = '';
      });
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
