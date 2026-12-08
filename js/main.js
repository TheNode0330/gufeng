/* =========================================================
   游境 · 交互脚本
   1. 光标（墨点 + 环 + 晕，三段缓动）
   2. 滚动出场（上下滚动均可反复触发）
   3. 图片视差
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('has-js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 1. 光标 ---------- */
  var dot = $('#curDot'), ring = $('#curRing'), halo = $('#curHalo');
  var canHover = matchMedia('(hover:hover)').matches;
  var isTouch = matchMedia('(hover:none) and (pointer:coarse)').matches;
  if (dot && ring && halo && !reduce && canHover) {
    var dx = innerWidth / 2, dy = innerHeight / 2;
    var rx = dx, ry = dy, hx = dx, hy = dy;
    document.addEventListener('mousemove', function (e) {
      dx = e.clientX; dy = e.clientY;
    }, { passive: true });
    (function loop() {
      rx += (dx - rx) * 0.16;
      ry += (dy - ry) * 0.16;
      hx += (dx - hx) * 0.05;
      hy += (dy - hy) * 0.05;
      dot.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      halo.style.transform = 'translate3d(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();

    var links = 'a, button, .duo, .seal, .tags li';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(links)) root.classList.add('on-link');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(links)) root.classList.remove('on-link');
    });
  }

  /* ---------- 1.5 移动端点按切换主图 / 细节图 ---------- */
  if (isTouch) {
    $$('.duo').forEach(function (d) {
      d.addEventListener('click', function () { d.classList.toggle('is-flipped'); });
    });
  }

  /* ---------- 2. 滚动出场（可反复触发） ---------- */
  var revs = $$('.rev');
  function updateReveals() {
    var vh = innerHeight;
    for (var i = 0; i < revs.length; i++) {
      var r = revs[i].getBoundingClientRect();
      var inView = r.top < vh * 0.88 && r.bottom > vh * 0.06;
      revs[i].classList.toggle('is-in', inView);
    }
  }
  updateReveals();

  /* ---------- 3. 视差 ---------- */
  var paras = $$('[data-parallax]');
  var ticking = false;
  function frame() {
    ticking = false;
    updateReveals();
    if (!reduce && !isTouch) {
      var vh = innerHeight;
      for (var i = 0; i < paras.length; i++) {
        var el = paras[i], r = el.getBoundingClientRect();
        if (r.bottom > -200 && r.top < vh + 200) {
          var off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax || 0.1);
          el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
        }
      }
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 4. 回卷顶部 ---------- */
  var toTop = $('.to-top');
  if (toTop) {
    toTop.addEventListener('click', function (e) {
      e.preventDefault();
      scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
})();
