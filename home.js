// 슬라이더를 밀면 제각각이던 화살표가 한 방향으로 맞춰진다
(function () {
  var field = document.querySelector('.field'), range = document.querySelector('.main input'), arrows = [];
  for (var i = 0; i < 40; i++) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#arr'); s.appendChild(u); field.appendChild(s);
    // 자리마다 고정된 시작 각도와 맞춰지는 순서
    arrows.push({ el: s, from: (i * 137) % 300 - 150 + (i % 3) * 20, at: ((i * 29) % 40) / 40 * .55 });
  }
  function draw() {
    var p = range.value / 100;
    arrows.forEach(function (a) {
      var t = Math.min(1, Math.max(0, (p - a.at) / .4)); t = t * t * (3 - 2 * t);
      a.el.style.transform = 'rotate(' + (a.from + (-45 - a.from) * t) + 'deg)';
      a.el.style.opacity = .22 + .78 * t;
    });
    range.style.setProperty('--tr', 6 + 16 * p + 'px');
  }
  var auto = !matchMedia('(prefers-reduced-motion: reduce)').matches, seen = true;
  ['pointerdown', 'keydown'].forEach(function (e) { range.addEventListener(e, function () { auto = false; }); });
  range.addEventListener('input', draw);
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(range);
  range.step = 'any';
  if (!auto) range.value = 100;
  draw();
  var t0 = performance.now();
  (function tick(now) {
    if (!auto) return;
    if (seen) {
      // 8초 주기: 맞추기 3초, 멈춤 2.5초, 흩어지기 1.5초, 쉬기 1초
      var t = ((now - t0) / 1000) % 8, v = t < 3 ? t / 3 : t < 5.5 ? 1 : t < 7 ? 1 - (t - 5.5) / 1.5 : 0;
      range.value = 100 * v * v * (3 - 2 * v); draw();
    }
    requestAnimationFrame(tick);
  })(t0);
})();
