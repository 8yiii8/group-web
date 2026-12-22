/* ===== 数据统计、联系方式复制、滚动进度与回到顶部 ===== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealScope(id) {
    var scope = document.getElementById(id);
    if (!scope) return;

    var items = scope.querySelectorAll('.reveal');

    if (reduceMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) {
        el.classList.add('show');
      });
      return;
    }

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

  revealScope('stats');
  revealScope('contact');

  // 数字滚动
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var duration = 1400;
    var start = null;

    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }

    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));

      if (p < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  var statsScope = document.getElementById('stats');
  if (statsScope) {
    var nums = statsScope.querySelectorAll('.stat-number');

    if (reduceMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(nums, countUp);
    } else {
      var numIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            countUp(entry.target);
            numIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });

      Array.prototype.forEach.call(nums, function (n) {
        numIO.observe(n);
      });
    }
  }

  // 复制联系方式
  var toast = document.querySelector('.toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 1800);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('已复制：' + text);
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();

    try {
      document.execCommand('copy');
      showToast('已复制：' + text);
    } catch (err) {
      showToast('复制失败，请手动选择文本');
    }

    document.body.removeChild(textarea);
  }

  var contactItems = document.querySelectorAll('.contact-item');
  Array.prototype.forEach.call(contactItems, function (item) {
    function handleCopy() {
      var text = item.getAttribute('data-copy') || '';
      if (text) copyText(text);
    }

    item.addEventListener('click', handleCopy);
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCopy();
      }
    });
  });

  // 滚动进度与回到顶部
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
