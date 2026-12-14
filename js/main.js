var EMAIL = 'wayadigitalsolutions@gmail.com';
document.querySelectorAll('[data-email]').forEach(function (a) { a.href = 'mailto:' + EMAIL; a.textContent = EMAIL; });

var burger = document.getElementById('burger'), links = document.getElementById('links');
if (burger && links) {
  burger.addEventListener('click', function () {
    var o = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', o);
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  });
}

var tg = document.getElementById('tg'), root = document.documentElement;
if (tg) {
  var syncTg = function () { tg.setAttribute('aria-label', root.getAttribute('data-theme') === 'light' ? 'Switch to dark mode' : 'Switch to light mode'); };
  syncTg();
  tg.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('waya-theme', next); } catch (e) {}
    syncTg();
  });
}

if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });
} else {
  document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
}

var panels = [].slice.call(document.querySelectorAll('.pn'));
function openPanel(p) { panels.forEach(function (x) { var on = x === p; x.classList.toggle('on', on); x.setAttribute('aria-expanded', on); }); }
panels.forEach(function (p) {
  p.addEventListener('click', function () { openPanel(p); });
  p.addEventListener('focus', function () { openPanel(p); });
  p.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover) and (min-width:761px)').matches) openPanel(p); });
  p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPanel(p); } });
});

var hw = document.getElementById('heroW'), stage = document.getElementById('heroStage');
if (hw && window.matchMedia('(hover:hover)').matches) {
  window.addEventListener('mousemove', function (e) {
    if (stage && stage.classList.contains('live')) return;
    var x = (e.clientX / window.innerWidth - 0.5) * 10, y = (e.clientY / window.innerHeight - 0.5) * 8;
    hw.style.transform = 'rotate(' + x * 0.4 + 'deg) translate(' + x + 'px,' + y + 'px)';
  });
}

var quote = document.getElementById('quote');
if (quote) {
  quote.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, body = 'Name: ' + f.name.value + '\nContact: ' + f.contact.value + '\nNeed: ' + f.need.value + '\n\n' + f.msg.value;
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Quote request: ' + f.need.value) + '&body=' + encodeURIComponent(body);
  });
}
