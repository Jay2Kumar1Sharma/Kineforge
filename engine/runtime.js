// Runs in the page: fits text, builds the one timeline, registers it last.
(async () => {
  const { scenes: SC, brand, look, bpm, total } = window.AD, B = 60 / bpm;
  await document.fonts.ready; await Promise.all([...document.fonts].map(f => f.load().catch(() => 0)));
  const tl = gsap.timeline({ paused: true });
  document.querySelectorAll('[data-fit]').forEach(e => {           // shrink headlines that are too wide
    let g = 0; const max = e.parentElement.clientWidth;
    while (g++ < 60 && [...e.querySelectorAll('.ln')].some(l => l.scrollWidth > max + 1 || l.offsetWidth > max + 1)) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * .97 + 'px';
  });
  // where the words and cards sit, measured before anything moves; the 3D world keeps clear of them
  const vals = [...document.querySelectorAll('.val')].map(v => [v, v.textContent]); vals.forEach(([v]) => v.textContent = v.dataset.full);
  const root = document.getElementById('main').getBoundingClientRect(), box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left - root.left, y: r.top - root.top, w: r.width, h: r.height }; };
  SC.forEach(s => { const el = document.getElementById('s-' + s.id); s.box = { slot: box(el.querySelector('.slot')), count: box(el.querySelector('.count')), card: box(el.querySelector('.card')), mark: box(el.querySelector('.mark')), wm: box(el.querySelector('.wm')), note: box(el.querySelector('.note')) }; });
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
      tl.fromTo(els, { yPercent: 118 }, { yPercent: 0, duration: .55, ease: 'expo.out', stagger: .07 }, t); },
    up(e, t) { if (e) tl.fromTo(e, { y: 140, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, ease: 'expo.out' }, t); },
    pop(e, t) { if (e) tl.fromTo(e, { scale: .6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .4, ease: 'back.out(1.6)' }, t); },
    soft(e, t) { if (e) tl.fromTo(e, { autoAlpha: 0, filter: 'blur(10px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: .3, ease: 'power2.out' }, t); },
    stepGap: window.STEPGAP,
  };
  SC.forEach((s, i) => {
    const el = document.getElementById('s-' + s.id), inner = el.querySelector('.inner'), first = i === 0, last = i === SC.length - 1;
    window.PLAY[s.type](s, el, tl, s.t0, { B, d: s.d, first, look }, H);
    if (look === '3d') { if (!last) tl.fromTo(inner, { opacity: 1, filter: 'blur(0px)', scale: 1 }, { opacity: 0, filter: 'blur(14px)', scale: 1.16, duration: .22, ease: 'power3.in', immediateRender: false }, s.t0 + s.d - .24); return; }
    if (first) return;
    const a = s.t0 - .2, kind = s.enter || ['wipe', 'iris', 'push', 'grow'][(i - 1) % 4], v = { duration: .5, ease: 'power3.inOut' };
    if (kind === 'wipe') tl.fromTo(inner, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ...v }, a);
    else if (kind === 'iris') tl.fromTo(inner, { clipPath: 'circle(0% at 50% 62%)' }, { clipPath: 'circle(125% at 50% 62%)', ...v }, a);
    else if (kind === 'grow') tl.fromTo(inner, { clipPath: 'inset(48% 40% 48% 40% round 80px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ...v }, a);
    else { tl.fromTo(inner, { yPercent: 100 }, { yPercent: 0, ...v }, a);
      tl.to(document.querySelector('#s-' + SC[i - 1].id + ' .inner'), { yPercent: -30, ...v }, a); }
  });
  document.querySelectorAll('.decor').forEach(d => tl.fromTo(d, { rotation: -8, xPercent: -4 }, { rotation: 8, xPercent: 4, duration: total, ease: 'none' }, 0));
  if (window.WORLD) await window.WORLD(window.AD);
  tl.set({}, {}, total);
  window.__timelines = window.__timelines || {}; window.__timelines.main = tl; tl.seek(0);
})();
