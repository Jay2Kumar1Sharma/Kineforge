// Runs in the page: fits text, builds the one timeline, registers it last.
(async () => {
  const { scenes: SC, brand, look, bpm, total, loop } = window.AD, B = 60 / bpm;
  await document.fonts.ready; await Promise.all([...document.fonts].map(f => f.load().catch(() => 0)));
  window.CAPFIT?.();
  const tl = Motion.timeline();
  document.querySelectorAll('[data-fit]').forEach(e => {           // shrink headlines that are too wide
    let g = 0; const max = e.parentElement.clientWidth;
    while (g++ < 60 && [...e.querySelectorAll('.ln')].some(l => l.scrollWidth > max + 1 || l.offsetWidth > max + 1)) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * .97 + 'px';
  });
  document.querySelectorAll('.huge').forEach(e => { const r = e.parentElement.clientWidth / e.scrollWidth; if (r < 1) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * r + 'px'; });
  // phrases that should fill the width: grown or shrunk to fit, but never taller than their share of the frame
  // A long phrase breaks into the fewest lines that keep it large. The width leaves room for the slow zoom while it is held
  document.querySelectorAll('.kin').forEach(k => { const st = k.classList.contains('k-stack'), T = [...k.querySelectorAll('.kt')], maxW = k.clientWidth * (st ? .95 : .925), maxH = k.parentElement.clientHeight * (st ? .94 / T.length : .62), big = k.clientWidth * .2;
    T.forEach(e => { const f = parseFloat(getComputedStyle(e).fontSize), ln = e.querySelector('.ln'), words = [...ln.querySelectorAll('.w')], x = words.map(w => w.offsetLeft), end = words.map((w, i) => x[i] + w.offsetWidth), h = e.offsetHeight, n = words.length; let best = null;
      for (let L = 1; L <= Math.min(n, 5); L++) { let lo = 0, hi = end[n - 1] - x[0], cut = []; // narrowest width that fits the phrase into L lines
        for (let q = 0; q < 24; q++) { const m = (lo + hi) / 2, c = []; let s = 0, ok = true; for (let i = 0; i < n; i++) { if (end[i] - x[s] > m) { c.push(s = i); if (end[i] - x[i] > m) ok = false; } } if (ok && c.length < L) { hi = m; cut = c; } else lo = m; }
        const size = f * Math.min(maxW / hi, maxH / (h * L)); if (!best || size > best.size * 1.05) best = { size, cut }; if (best.size >= big) break; }
      best.cut.forEach(i => words[i].before(document.createElement('br'))); e.style.fontSize = best.size + 'px'; }); });
  // where the words and cards sit, measured before anything moves; the 3D world keeps clear of them
  const vals = [...document.querySelectorAll('.val')].map(v => [v, v.textContent]); vals.forEach(([v]) => v.textContent = v.dataset.full);
  const root = document.getElementById('main').getBoundingClientRect(), box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left - root.left, y: r.top - root.top, w: r.width, h: r.height }; };
  SC.forEach(s => { const el = document.getElementById('s-' + s.id); s.box = { slot: box(el.querySelector('.slot')), count: box(el.querySelector('.count')), card: box(el.querySelector('.card')), mark: box(el.querySelector('.mark')), wm: box(el.querySelector('.wm')), note: box(el.querySelector('.note')), text: box(el.querySelector('.f-card .mtext')) }; });
  // everything a viewer reads: loose background pieces are kept out of this part of the frame
  SC.forEach(s => { const L = [...document.querySelectorAll(`#s-${s.id} .safe *`)].filter(e => e.offsetHeight && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())).map(box).concat([s.box.card, s.box.slot, s.box.mark, s.box.count].filter(Boolean)); if (L.length) s.box.read = { y: Math.min(...L.map(b => b.y)), y2: Math.max(...L.map(b => b.y + b.h)) }; });
  vals.forEach(([v, x]) => v.textContent = x);
  // liquid glass: a displacement map the size of each panel, strongest along its edge
  if (look === '3d') document.querySelectorAll('.finish-glass .card, .finish-glass .q').forEach((e, n) => {
    const w = e.offsetWidth, h = e.offsetHeight, rad = parseFloat(getComputedStyle(e).borderTopLeftRadius) || 20, rim = 46, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const qx = Math.abs(x - w / 2) - (w / 2 - rad), qy = Math.abs(y - h / 2) - (h / 2 - rad), mx = Math.max(qx, 0), my = Math.max(qy, 0), len = Math.hypot(mx, my), d = -(len + Math.min(Math.max(qx, qy), 0) - rad); let nx = 0, ny = 0; if (len > 0) { nx = mx / len; ny = my / len; } else if (qx > qy) nx = 1; else ny = 1;
      const k = d >= rim ? 0 : Math.pow(1 - d / rim, 2), i = (y * w + x) * 4; im.data[i] = 128 - Math.sign(x - w / 2) * nx * k * 127; im.data[i + 1] = 128 - Math.sign(y - h / 2) * ny * k * 127; im.data[i + 2] = 128; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); const id = 'lens' + n, svg = document.createElement('div'); svg.innerHTML = `<svg width="0" height="0" style="position:absolute" data-layout-ignore><filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${cv.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feDisplacementMap in="b" in2="m" scale="110" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
    document.getElementById('main').appendChild(svg.firstChild); e.style.backdropFilter = `url(#${id}) saturate(1.25)`;
  });
  const H = {
    words(els, t, c) { if (!els.length) return; if (c.first && t <= 0) return;
      const W = { rise: [{ yPercent: 132 }, { yPercent: 0, duration: .62, ease: 'spring(.16)', stagger: .07, blur: .7 }], drop: [{ yPercent: -132 }, { yPercent: 0, duration: .62, ease: 'spring(.3)', stagger: .06, blur: .7 }], soft: [{ autoAlpha: 0, filter: 'blur(18px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: .55, ease: 'power2.out', stagger: .07 }],
        pop: [{ scale: .3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .5, ease: 'spring(.4)', stagger: .06 }], slide: [{ xPercent: 60, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: .55, ease: 'power4.out', stagger: .06, blur: .7 }], swing: [{ rotation: 14, yPercent: 120, transformOrigin: '0% 100%' }, { rotation: 0, yPercent: 0, duration: .66, ease: 'spring(.24)', stagger: .07 }] }[window.AD.words] || null; if (W) tl.fromTo(els, ...W, t); },
    up(e, t) { if (e) tl.fromTo(e, { y: 140, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .7, ease: 'spring(.2)' }, t); },
    pop(e, t) { if (e) tl.fromTo(e, { scale: .6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .55, ease: 'spring(.36)' }, t); },
    soft(e, t) { if (e) tl.fromTo(e, { autoAlpha: 0, filter: 'blur(10px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: .3, ease: 'power2.out' }, t); },
    stepGap: window.STEPGAP,
  };
  SC.forEach((s, i) => {
    const el = document.getElementById('s-' + s.id), inner = el.querySelector('.inner'), first = i === 0, last = i === SC.length - 1;
    window.PLAY[s.type](s, el, tl, s.t0, { B, d: s.d, first, look }, H);
    if (s.accent) { // the words and cards kick on every beat, a little harder on the first beat of a bar
      const safe = el.querySelector('.safe'); for (let b = 2; b * B < s.d - .3; b++) { const at = s.t0 + b * B; tl.to(safe, { scale: Math.round(at / B) % 4 ? 1.022 : 1.034, duration: .05, ease: 'power2.out' }, at - .05); tl.to(safe, { scale: 1, duration: B * .75, ease: 'power3.out' }, at); } }
    if (s.fx) Motion.fx.scene(el, tl, s.t0, s.fx, { B, d: s.d, colors: brand.colors });
    if (look === '3d') { if (!last) tl.fromTo(inner, { opacity: 1, filter: 'blur(0px)', scale: 1, xPercent: 0, yPercent: 0 }, { opacity: 0, filter: 'blur(14px)', ...{ slide: { xPercent: -22 }, rise: { yPercent: 14 } }[window.AD.travel] || { scale: 1.16 }, duration: .22, ease: 'power3.in', immediateRender: false }, s.t0 + s.d - .24); return; }
    if (first) return;
    const a = s.t0 - .2, kind = s.enter || window.AD.enters[(i - 1) % window.AD.enters.length], v = { duration: .5, ease: 'power3.inOut' };
    if (kind === 'wipe') tl.fromTo(inner, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ...v }, a);
    else if (kind === 'iris') tl.fromTo(inner, { clipPath: 'circle(0% at 50% 62%)' }, { clipPath: 'circle(125% at 50% 62%)', ...v }, a);
    else if (kind === 'grow') tl.fromTo(inner, { clipPath: 'inset(48% 40% 48% 40% round 80px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ...v }, a);
    else { tl.fromTo(inner, { yPercent: 100 }, { yPercent: 0, ...v }, a);
      tl.to(document.querySelector('#s-' + SC[i - 1].id + ' .inner'), { yPercent: -30, ...v }, a); }
  });
  document.querySelectorAll('.decor.idea').forEach(d => { const s = SC.find(q => d.closest('#s-' + q.id)); d.querySelectorAll('.pc').forEach((e, i) => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 100%'; tl.fromTo(e, { scale: 0 }, { scale: 1, duration: .5, ease: 'spring(.35)' }, s.t0 + .1 + (i % 12) * .05); for (let b = 2 + i % 2; b * B < s.d - .4; b += 2) { tl.to(e, { y: -26, duration: B * .45, ease: 'power2.out' }, s.t0 + b * B); tl.to(e, { y: 0, duration: B * .5, ease: 'power2.in' }, s.t0 + b * B + B * .45); } }); });
  document.querySelectorAll('.decor:not(.idea)').forEach(d => tl.fromTo(d, { rotation: -8, xPercent: -4 }, { rotation: 8, xPercent: 4, duration: total, ease: 'none' }, 0));
  if (window.WORLD) { await window.WORLD(window.AD).catch(e => { window.KF_FAIL = String(e?.stack || e); throw e; }); window.KF_WORLD = true; }
  if (loop) { // the last half second turns into a still of the very first frame, so the film can start again without a jump
    tl.seek(0); const from = document.getElementById('s-' + SC[0].id), copy = from.cloneNode(true), layer = document.createElement('div'), world = document.getElementById('world'); layer.className = 'loopback'; layer.setAttribute('data-layout-ignore', '');
    if (world) { const c = document.createElement('canvas'); c.width = world.width; c.height = world.height; window.dispatchEvent(new CustomEvent('hf-seek', { detail: { time: 0 } })); c.getContext('2d').drawImage(world, 0, 0); layer.append(c); }
    copy.classList.remove('clip'); for (const e of [copy, ...copy.querySelectorAll('*')]) { e.removeAttribute('id'); for (const a of [...e.attributes]) if (/^data-(start|duration|track-index|media-start)$/.test(a.name)) e.removeAttribute(a.name); }
    copy.querySelectorAll('video').forEach(v => { const m = new Image(); m.className = v.className; m.src = `assets/${SC[0].id}-first.png`; v.replaceWith(m); }); layer.append(copy); document.getElementById('main').append(layer); await Promise.all([...layer.querySelectorAll('img')].map(m => m.decode().catch(() => 0)));
    tl.set(layer, { autoAlpha: 0 }, 0); tl.set(layer, { autoAlpha: 1 }, total - .5); if (world) tl.fromTo(layer, { opacity: 0 }, { opacity: 1, duration: .45, ease: 'power2.inOut', immediateRender: false }, total - .5); else tl.fromTo(layer, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .5, ease: 'power3.inOut' }, total - .5); }
  window.CAPTIONS?.(document.getElementById('captions'), tl);
  tl.set({}, {}, total);
  window.__timelines = window.__timelines || {}; window.__timelines.main = tl; tl.seek(0);
})();
