/* Pravadh Labs: one-time "new logo" ribbon-cutting reveal (Dec 2026).
   Plays once per browser. Replay with ?reveal=1. Skips for reduced-motion users and ?noreveal. */
(function () {
  var KEY = 'pv-logo-reveal-2026-12';
  var q = location.search;
  var force = /[?&]reveal=1/.test(q);
  try {
    if (!force) {
      if (/[?&]noreveal/.test(q)) return;
      if (localStorage.getItem(KEY)) return;
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { localStorage.setItem(KEY, '1'); return; }
    }
  } catch (e) { if (!force) return; }
  if (/bot|crawl|spider|lighthouse/i.test(navigator.userAgent)) return;

  var NEW_SVG = "<svg class=\"pv\" viewBox=\"0 18 447.2 110\" role=\"img\" aria-label=\"Pravadh\"><style>\n.pv{--pv-amber:#FD9E01}\n.pv .pv-l{opacity:0;transform:translateY(10px);transform-box:fill-box;animation:pvIn .55s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i)*70ms)}\n.pv .pv-tick{opacity:0;stroke-dasharray:92.0;stroke-dashoffset:92.0;animation:pvDraw .5s cubic-bezier(.65,0,.35,1) .62s forwards}\n.pv .pv-dot{transform:scale(0);transform-box:fill-box;transform-origin:center;animation:pvPop .5s cubic-bezier(.3,1.6,.5,1) 1.12s forwards}\n@keyframes pvIn{to{opacity:1;transform:none}}\n@keyframes pvDraw{from{opacity:1}to{opacity:1;stroke-dashoffset:0}}\n@keyframes pvPop{to{transform:scale(1)}}\n@media (prefers-reduced-motion:reduce){.pv .pv-l,.pv .pv-tick,.pv .pv-dot{animation:none;opacity:1;transform:none;stroke-dashoffset:0;opacity:1}}</style><g fill=\"currentColor\"><g class=\"pv-l\" style=\"--i:0\"><path transform=\"translate(10.00 100) scale(0.04883 -0.04883)\" d=\"M128 -418H428V179H437C479 89 571 -19 754 -19C1012 -19 1209 185 1209 557C1209 939 1004 1132 756 1132C566 1132 478 1019 437 930H423V1118H128ZM662 222C509 222 421 356 421 558C421 761 508 892 662 892C819 892 902 754 902 558C902 361 818 222 662 222Z\"/></g><g class=\"pv-l\" style=\"--i:1\"><path transform=\"translate(73.04 100) scale(0.04883 -0.04883)\" d=\"M128 0H428V636C428 775 529 870 667 870C711 870 770 863 797 855V1123C770 1129 731 1133 700 1133C574 1133 471 1061 430 923H418V1118H128Z\"/></g><g class=\"pv-l\" style=\"--i:2\"><path transform=\"translate(113.76 100) scale(0.04883 -0.04883)\" d=\"M440 -22C605 -22 713 51 767 155H777V0H1061V753C1061 1024 827 1132 587 1132C337 1132 157 1021 100 827L375 781C399 853 470 910 586 910C698 910 761 856 761 761V756C761 683 682 675 490 656C270 635 68 563 68 313C68 92 227 -22 440 -22ZM525 189C426 189 356 234 356 321C356 411 430 454 541 470C607 479 726 495 763 521V400C763 282 665 189 525 189Z\"/></g><g class=\"pv-l\" style=\"--i:3\"><path transform=\"translate(236.78 100) scale(0.04883 -0.04883)\" d=\"M440 -22C605 -22 713 51 767 155H777V0H1061V753C1061 1024 827 1132 587 1132C337 1132 157 1021 100 827L375 781C399 853 470 910 586 910C698 910 761 856 761 761V756C761 683 682 675 490 656C270 635 68 563 68 313C68 92 227 -22 440 -22ZM525 189C426 189 356 234 356 321C356 411 430 454 541 470C607 479 726 495 763 521V400C763 282 665 189 525 189Z\"/></g><g class=\"pv-l\" style=\"--i:4\"><path transform=\"translate(294.83 100) scale(0.04883 -0.04883)\" d=\"M537 -19C719 -19 812 89 853 179H868V0H1163V1490H863V930H853C813 1019 725 1132 535 1132C287 1132 81 939 81 557C81 185 279 -19 537 -19ZM629 222C473 222 389 361 389 558C389 754 471 892 629 892C783 892 869 761 869 558C869 356 782 222 629 222Z\"/></g><g class=\"pv-l\" style=\"--i:5\"><path transform=\"translate(357.87 100) scale(0.04883 -0.04883)\" d=\"M428 647C428 795 517 881 645 881C771 881 847 798 847 659V0H1148V711C1148 973 995 1132 763 1132C597 1132 487 1050 422 904V1490H128V0H428Z\"/></g></g><polyline class=\"pv-tick\" points=\"177.85,77.07 198.00,98.00 232.63,45.41\" fill=\"none\" stroke=\"#FD9E01\" stroke-width=\"12.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle class=\"pv-dot\" cx=\"429.50\" cy=\"92.25\" r=\"7.75\" fill=\"#FD9E01\"/></svg>";
  var OLD_SVG = "<svg viewBox=\"0 0 224 52\" aria-label=\"Old Pravadh Labs logo\"><rect x=\"2\" y=\"6\" width=\"42\" height=\"42\" rx=\"11\" fill=\"#2563eb\"/><text x=\"23\" y=\"37\" text-anchor=\"middle\" font-family=\"Georgia, 'Times New Roman', serif\" font-weight=\"700\" font-size=\"27\" fill=\"#FFFFFF\">P</text><rect x=\"30\" y=\"0\" width=\"34\" height=\"15\" rx=\"7.5\" fill=\"#FD9E01\"/><text x=\"47\" y=\"10.5\" text-anchor=\"middle\" font-family=\"Poppins, 'Segoe UI', sans-serif\" font-weight=\"700\" font-size=\"7.5\" letter-spacing=\"0.5\" fill=\"#1A1200\">LABS</text><text x=\"56\" y=\"35\" font-family=\"Georgia, 'Times New Roman', serif\" font-weight=\"400\" font-size=\"26\" fill=\"#FFFFFF\">Pravadh<tspan font-size=\"10\" dy=\"-11\">&#174;</tspan></text></svg>";
  var SCISSORS = "<svg class=\"pvr-sc\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><g class=\"b1\"><path d=\"M32 32 L62 26\" stroke=\"#E5E7EB\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"12\" cy=\"40\" r=\"8\" fill=\"none\" stroke=\"#FD9E01\" stroke-width=\"4\"/><path d=\"M18 36 L32 32\" stroke=\"#FD9E01\" stroke-width=\"4\" stroke-linecap=\"round\"/></g><g class=\"b2\"><path d=\"M32 32 L62 38\" stroke=\"#F3F4F6\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"12\" cy=\"24\" r=\"8\" fill=\"none\" stroke=\"#FD9E01\" stroke-width=\"4\"/><path d=\"M18 28 L32 32\" stroke=\"#FD9E01\" stroke-width=\"4\" stroke-linecap=\"round\"/></g><circle cx=\"32\" cy=\"32\" r=\"2.5\" fill=\"#071430\"/></svg>";

  var root = document.documentElement;
  root.classList.add('pv-revealing');

  var ov = document.createElement('div');
  ov.className = 'pvr';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-label', 'Pravadh Labs has a new logo');
  var bits = '';
  var cols = ['#FD9E01', '#2563eb', '#FFFFFF', '#16a34a', '#ffb733'];
  for (var i = 0; i < 28; i++) {
    var a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 160;
    bits += '<i style="background:' + cols[i % cols.length] + ';--x:' + Math.round(Math.cos(a) * d) + 'px;--y:' +
      Math.round(Math.sin(a) * d - 40) + 'px;--r:' + Math.round(Math.random() * 720 - 360) + 'deg"></i>';
  }
  ov.innerHTML =
    '<div class="pvr-cap">A new look for Pravadh</div>' +
    '<div class="pvr-stage">' +
      '<div class="pvr-old">' + OLD_SVG + '</div>' +
      '<div class="pvr-ribbon"><div class="pvr-half l"></div><div class="pvr-half r"></div></div>' +
      SCISSORS +
      '<div class="pvr-bits">' + bits + '</div>' +
      '<div class="pvr-new"></div>' +
    '</div>' +
    '<button type="button" class="pvr-skip">Skip</button>';
  root.appendChild(ov);

  var cap = ov.querySelector('.pvr-cap');
  var timers = [];
  var done = false;
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function finish() {
    if (done) return; done = true;
    timers.forEach(clearTimeout);
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    root.classList.remove('pv-revealing');
    ov.classList.add('is-out');
    setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 500);
  }
  ov.querySelector('.pvr-skip').addEventListener('click', finish);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') finish(); });

  function place() {
    var svg = ov.querySelector('.pvr-new svg');
    var target = document.querySelector('.site-header .logo .pv-logo');
    if (!svg || !target) { finish(); return; }
    var t = target.getBoundingClientRect();
    if (!t.width || t.bottom < 0) { finish(); return; }
    var s = svg.getBoundingClientRect();
    var k = t.width / s.width;
    svg.style.transition = 'transform .85s cubic-bezier(.65,0,.25,1), color .85s ease';
    svg.style.transform = 'translate(' + (t.left - s.left) + 'px,' + (t.top - s.top) + 'px) scale(' + k + ')';
    svg.style.color = getComputedStyle(target).color;
    cap.style.opacity = 0;
    ov.classList.add('is-placing');
    at(900, finish);
  }

  requestAnimationFrame(function () { ov.classList.add('is-in'); });
  at(700, function () { ov.classList.add('is-scissors'); });
  at(1550, function () { ov.classList.add('is-snip'); });
  at(1720, function () { ov.classList.add('is-cut'); cap.style.opacity = 0; });
  at(2500, function () {
    ov.querySelector('.pvr-new').innerHTML = NEW_SVG;
    cap.textContent = 'Meet the new Pravadh';
    cap.style.opacity = 1;
  });
  at(4700, function () {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place);
    else place();
  });
  at(9000, finish); // safety net
})();

/* Replay the header logo animation every 7 seconds (header only; footer stays static). */
(function () {
  try { if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
  setInterval(function () {
    if (document.hidden) return;
    if (document.documentElement.classList.contains('pv-revealing')) return;
    var s = document.querySelector('.site-header .logo .pv-logo');
    if (!s || !s.parentNode) return;
    s.parentNode.replaceChild(s.cloneNode(true), s);
  }, 7000);
})();
