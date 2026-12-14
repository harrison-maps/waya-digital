(function () {
  var stage = document.getElementById('heroStage');
  if (!stage) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {};
  var weak = conn.saveData || window.innerWidth < 700 ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  if (weak) return; // phones and weak devices keep the light SVG version

  function start() {
    if (!window.THREE) return;
    var T = THREE, renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) { return; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    stage.appendChild(renderer.domElement);

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(35, 1.5, 0.1, 100);
    camera.position.set(0, 0.1, 8.6);

    scene.add(new T.AmbientLight(0xffffff, 0.75));
    var sun = new T.DirectionalLight(0xffffff, 0.9);
    sun.position.set(3, 5, 6);
    scene.add(sun);
    var glow = new T.PointLight(0xF25C05, 0.9, 22);
    glow.position.set(-5, 2, 4);
    scene.add(glow);

    var group = new T.Group();
    scene.add(group);

    // The W, same shape as the logo: five points, rounded joins
    var P = [[-2, 1.4], [-1, -1.4], [0, 0.5], [1, -1.4], [2, 1.4]]
      .map(function (p) { return new T.Vector3(p[0], p[1], 0); });
    var wMat = new T.MeshStandardMaterial({ color: 0xFAEFDD, roughness: 0.45, metalness: 0.05 });
    var R = 0.3;
    for (var i = 0; i < P.length - 1; i++) {
      var seg = new T.LineCurve3(P[i], P[i + 1]);
      group.add(new T.Mesh(new T.TubeGeometry(seg, 8, R, 20, false), wMat));
    }
    P.slice(1, 4).forEach(function (p) {
      var j = new T.Mesh(new T.SphereGeometry(R, 24, 24), wMat);
      j.position.copy(p);
      group.add(j);
    });

    function setTheme() {
      var light = document.documentElement.getAttribute('data-theme') === 'light';
      wMat.color.set(light ? 0x141414 : 0xFAEFDD);
    }
    setTheme();
    new MutationObserver(setTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // Orange and yellow tips
    function tip(x, color) {
      var m = new T.Mesh(
        new T.SphereGeometry(0.46, 32, 32),
        new T.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.22, roughness: 0.35 })
      );
      m.position.set(x, 1.4, 0);
      group.add(m);
      return m;
    }
    var tipL = tip(-2, 0xF25C05), tipR = tip(2, 0xF5A800);

    // Wires that draw themselves in
    function wire(sign, color) {
      var pts = [[2, 1.4, 0], [2.7, 2.15, 0.4], [3.1, 1.5, -0.3], [3.8, 2.35, 0.1]]
        .map(function (p) { return new T.Vector3(p[0] * sign, p[1], p[2]); });
      var geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, 0.07, 10, false);
      var mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.3 }));
      mesh.userData.count = geo.index.count;
      group.add(mesh);
      return mesh;
    }
    var wl = wire(-1, 0xF25C05), wr = wire(1, 0xF5A800);
    function drawWire(m, p) {
      p = Math.max(0, Math.min(1, p));
      m.geometry.setDrawRange(0, Math.floor(m.userData.count * p / 3) * 3);
    }

    // Floating signal dots
    function dots(color, n) {
      var arr = new Float32Array(n * 3);
      for (var k = 0; k < n; k++) {
        var a = Math.random() * Math.PI * 2, r = 3.4 + Math.random() * 1.6;
        arr[k * 3] = Math.cos(a) * r * 1.15;
        arr[k * 3 + 1] = (Math.random() - 0.5) * 5;
        arr[k * 3 + 2] = Math.sin(a) * r * 0.6 - 1;
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(arr, 3));
      var pts = new T.Points(g, new T.PointsMaterial({ color: color, size: 0.09, transparent: true, opacity: 0.85 }));
      scene.add(pts);
      return pts;
    }
    var d1 = dots(0xF25C05, 28), d2 = dots(0xF5A800, 28);

    // Pointer parallax
    var mx = 0, my = 0, tx = 0, ty = 0;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);

    var visible = true;
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);
    }

    var t0 = performance.now(), shown = false;
    function frame(now) {
      var t = (now - t0) / 1000;
      if (visible) {
        tx += (mx - tx) * 0.05;
        ty += (my - ty) * 0.05;
        group.rotation.y = Math.sin(t * 0.6) * 0.32 + tx * 0.7;
        group.rotation.x = ty * 0.4;
        group.position.y = Math.sin(t * 1.1) * 0.12;
        var pulse = 1 + Math.sin(t * 2.4) * 0.07;
        tipL.scale.setScalar(pulse);
        tipR.scale.setScalar(1 + Math.sin(t * 2.4 + 1.3) * 0.07);
        drawWire(wl, (t - 0.3) / 2);
        drawWire(wr, (t - 0.7) / 2);
        d1.rotation.y = t * 0.08;
        d2.rotation.y = -t * 0.06;
        renderer.render(scene, camera);
        if (!shown) { shown = true; stage.classList.add('live'); }
      }
      if (!reduce) requestAnimationFrame(frame);
    }

    if (reduce) {
      drawWire(wl, 1); drawWire(wr, 1);
      renderer.render(scene, camera);
      stage.classList.add('live');
    } else {
      requestAnimationFrame(frame);
    }
  }

  function load() {
    var s = document.createElement('script');
    s.src = 'js/three.min.js';
    s.onload = start;
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') load();
  else window.addEventListener('load', load);
})();
