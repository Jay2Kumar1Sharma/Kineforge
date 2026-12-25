// Every scene type in one place. For each type:
//   html(s, c)  -> markup, made in Node
//   play(...)   -> animation, runs in the browser (so it may only use its arguments)
//   cues(s, c)  -> sound effects, in seconds from the scene start
// c = { B: seconds per beat, d: scene length in seconds, first, look, brand }
export const esc = (s = '') => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
// "*word*" marks the highlighted part. A highlight may span several words.
export const line = (text) => {
  let hi = false;
  return `<span class="ln">` + text.split(' ').map(w => {
    if (w.startsWith('*')) { hi = true; w = w.slice(1); }
    const end = w.endsWith('*'); if (end) w = w.slice(0, -1);
    const h = `<span class="w"><span class="wi${hi ? ' hi' : ''}">${esc(w)}</span></span>`;
    if (end) hi = false;
    return h;
  }).join(' ') + `</span>`;
};
export const lines = (a = [], cls = 'head') => a.length ? `<h2 class="${cls}">${a.map(line).join('')}</h2>` : '';
// letters for typing effects. Hindi and other scripts join letters, so they are split where a reader would, never inside a joined sign
const letters = t => [...new Intl.Segmenter('hi', { granularity: 'grapheme' }).segment(String(t))].map(x => x.segment);
// a safe name for a copied file. Names that had to change (spaces, Hindi, folders) get a short code, so two different files never end up as one
export const web = f => { const s = String(f).replace(/^(\.?[\\/])+/, ''), n = s.replace(/[^\w.-]+/g, '_'); let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return n === s && !/^logo\.|\.\./i.test(n) ? n : h.toString(36) + '_' + n.slice(-40); };
// the few words the templates add themselves, in the language of the scene
const own = (s, w) => /[\u0900-\u097F]/.test(JSON.stringify(s)) ? { Status: 'स्थिति', Example: 'उदाहरण' }[w] : w;
const isClip = f => /\.(mp4|mov|webm|mkv|m4v|avi)$/i.test(f || '');
const cursor = `<svg class="cursor" viewBox="0 0 40 48"><path d="M4 2l30 26-14 2 8 14-7 3-7-14-10 9z" fill="var(--accent)" stroke="var(--dark)" stroke-width="2.5" stroke-linejoin="round"/></svg>`;

// the picture inside a "media" scene; the renderer needs a clip's start and length, which build.mjs fills in
const tag = s => isClip(s.file) ? `<video class="mm" id="v-${s.id}" src="assets/${s.id}.mp4" muted playsinline data-media-start="0" data-clip></video>` : `<img class="mm" src="assets/${web(s.file)}" alt="" style="object-position:${(s.focus || [.5, .5]).map(x => x * 100 + '%').join(' ')}">`;

export const scenes = {
  headline: {
    html: s => `${lines(s.lines, 'head big')}${s.sub ? `<p class="sub">${esc(s.sub)}</p>` : ''}`,
    play(s, el, tl, t, c, H) { H.words(el.querySelectorAll('.head .wi'), t, c); H.soft(el.querySelector('.sub'), t + c.B * 1.5); },
    cues: (s, c) => c.first ? [] : [{ at: 0, s: 'hit' }],
  },
  chat: {
    html: s => `${lines(s.lines)}<div class="card chat"><div class="bar"><i></i><i></i><i></i><span>${esc(s.window)}</span></div>
      <div class="bubble me"><span class="ghost">${esc(s.message)}</span><span class="typed">${letters(s.message).map(ch => `<b>${esc(ch)}</b>`).join('')}</span></div>
      <div class="bubble it"><img src="assets/logo" alt=""><span>${esc(s.reply)}</span><em class="dots">${'<u></u>'.repeat(s.dots || 6)}</em></div></div>`,
    play(s, el, tl, t, c, H) {
      const ch = el.querySelectorAll('.typed b'), n = ch.length, skip = c.first ? Math.floor(n * .3) : 0;
      if (!c.first) { H.words(el.querySelectorAll('.head .wi'), t, c); H.up(el.querySelector('.card'), t + c.B * .5); }
      tl.set([...ch].slice(skip), { opacity: 0 }, 0);
      tl.to([...ch].slice(skip), { opacity: 1, duration: .01, stagger: (c.B * 2.4) / (n - skip) }, t + c.B * .4);
      const it = el.querySelector('.it');
      tl.fromTo(it, { autoAlpha: 0, scale: .8 }, { autoAlpha: 1, scale: 1, duration: .4, ease: 'back.out(1.5)' }, t + c.B * 3);
      tl.fromTo(el.querySelectorAll('.dots u'), { scale: 0 }, { scale: 1, duration: .25, stagger: c.B / 4, ease: 'back.out(2)' }, t + c.B * 3.5);
    },
    cues: (s, c) => [{ at: c.B * .4, s: 'type', len: c.B * 2.4 }, { at: c.B * 3, s: 'pop' }],
  },
  steps: {
    html: (s, c) => `${lines(s.lines)}` + (c.look === '3d' ? '<div class="slot"></div>' : `<ol class="steps n${s.items.length}">${s.items.map((x, i) =>
      `<li><span class="num">${String(i + 1).padStart(2, '0')}</span><span>${esc(x)}</span><svg class="tick" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></li>`).join('')}</ol>`),
    play(s, el, tl, t, c, H) {
      H.words(el.querySelectorAll('.head .wi'), t, c);
      el.querySelectorAll('li').forEach((li, i) => {
        const a = t + c.B * (1 + i * H.stepGap(s, c));
        tl.fromTo(li, { x: 220, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .45, ease: 'expo.out' }, a);
        tl.fromTo(li.querySelector('.tick path'), { strokeDashoffset: 30 }, { strokeDashoffset: 0, duration: .25, ease: 'power2.out' }, a + .3);
      });
    },
    cues: (s, c) => s.items.map((x, i) => ({ at: c.B * (1 + i * stepGap(s, c)), s: 'tick', p: i })),
  },
  counter: {
    html: s => `<div class="count" style="--cs:${Math.min(30, 118 / ((s.prefix || '') + s.to.toLocaleString('en-US') + (s.suffix || '')).length).toFixed(1)}">${s.lead ? `<p class="lead">${esc(s.lead)}</p>` : ''}<div class="num"><span class="val" data-full="${esc((s.prefix || '') + s.to.toLocaleString('en-US') + (s.suffix || ''))}">${s.from || 0}</span><span class="unit">${esc(s.unit)}</span></div></div>${lines(s.lines, 'head small')}`,
    play(s, el, tl, t, c, H) {
      const v = el.querySelector('.val'), o = { n: s.from || 0 };
      H.soft(el.querySelector('.lead'), t); H.pop(el.querySelector('.num'), t);
      tl.fromTo(o, { n: s.from || 0 }, { n: s.to, duration: c.B * 2, ease: 'power2.out', immediateRender: false, onUpdate() { v.textContent = (s.prefix || '') + Math.round(o.n).toLocaleString('en-US') + (s.suffix || ''); } }, t);
      H.words(el.querySelectorAll('.head .wi'), t + c.B * 1.5, c);
    },
    cues: (s, c) => [{ at: 0, s: 'riser', len: c.B * 2 }, { at: c.B * 2, s: 'hit' }],
  },
  approve: {
    html: (s, c) => `${lines(s.lines)}<div class="card appr"><div class="top"><b>${esc(s.card.title)}</b><span class="tag">${esc(s.card.tag)}</span></div>
      ${s.card.rows.map(r => `<div class="row"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}
      <div class="row"><span>${esc(s.card.status || own(s, 'Status'))}</span><span class="state"><b class="s0">${esc(s.card.before)}</b><b class="s1">${esc(s.card.after)}</b></span></div>
      <div class="btn"><i></i><span>${esc(s.card.button)}</span></div>${cursor}</div>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}${c.look === '3d' ? '<div class="slot"></div>' : ''}`,
    play(s, el, tl, t, c, H) {
      H.words(el.querySelectorAll('.head .wi'), t, c); H.up(el.querySelector('.card'), t + c.B * .5); H.soft(el.querySelector('.note'), t + c.B * 1.2);
      const k = t + c.B * 3, cur = el.querySelector('.cursor'), btn = el.querySelector('.btn');
      tl.fromTo(cur, { x: 260, y: 300, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: c.B * 1.1, ease: 'power3.inOut' }, k - c.B * 1.3);
      tl.to(cur, { scale: .82, duration: .07 }, k - .07).to(cur, { scale: 1, duration: .2 }, k);
      tl.to(btn, { scale: .96, duration: .07 }, k - .07).to(btn, { scale: 1, duration: .4, ease: 'back.out(3)' }, k);
      tl.fromTo(btn.querySelector('i'), { scale: 0 }, { scale: 1, duration: .45, ease: 'power3.out' }, k);
      tl.fromTo(el.querySelector('.s0'), { yPercent: 0 }, { yPercent: -110, duration: .3, ease: 'power3.inOut' }, k + .08);
      tl.fromTo(el.querySelector('.s1'), { yPercent: 110 }, { yPercent: 0, duration: .3, ease: 'power3.inOut' }, k + .08);
    },
    cues: (s, c) => [{ at: c.B * 3, s: 'click' }, { at: c.B * 3 + .05, s: 'chime' }],
  },
  app: {
    html: (s, c) => `${lines(s.lines)}<div class="stage"><div class="card appw"><div class="bar"><i></i><i></i><i></i><span>${esc(s.window)}</span></div>
      <h3>${esc(s.heading)}</h3><div class="chips">${(s.chips || []).map(x => `<span>${esc(x)}</span>`).join('')}</div>
      <div class="ask"><div class="txt"><span class="ghost">${esc(s.message)}</span><span class="typed">${letters(s.message).map(ch => `<b>${esc(ch)}</b>`).join('')}</span></div><div class="send"><i></i><svg viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg></div></div>
      <div class="flow">${(s.stages || []).map(x => `<div><i></i><span>${esc(x)}</span></div>`).join('')}</div></div></div>`,
    play(s, el, tl, t, c, H) {
      const B = c.B, w = el.querySelector('.appw'), ask = el.querySelector('.ask'), ch = [...el.querySelectorAll('.typed b')], st = el.querySelectorAll('.flow div'), send = el.querySelector('.send'), k = t + c.d - B * 3;
      const a = w.getBoundingClientRect(), q = ask.getBoundingClientRect(); w.style.transformOrigin = `50% ${(q.top + q.height / 2 - a.top) / a.height * 100}%`;
      H.words(el.querySelectorAll('.head .wi'), t, c);
      // flies in tilted; when it opens the film it is already on its way, so the first frame shows the product
      tl.fromTo(w, { rotationX: c.first ? 34 : 62, rotationY: c.first ? -26 : -44, rotationZ: c.first ? 7 : 14, z: c.first ? -260 : -1500, y: c.first ? 120 : 900, autoAlpha: 1 }, { rotationX: 0, rotationY: 0, rotationZ: 0, z: 0, y: 0, duration: B * 3.2, ease: 'expo.out' }, t);
      tl.fromTo(el.querySelectorAll('.chips span'), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, stagger: .07, ease: 'back.out(1.8)' }, t + B * .8);
      tl.to(w, { scale: 1.2, duration: B * 1.2, ease: 'power3.inOut' }, t + B * 2.6);
      const hd = el.querySelector('.head'); if (hd && c.look) { tl.to(hd, { opacity: 0, y: -40, duration: .35, ease: 'power2.in' }, t + B * 2.6); tl.to(hd, { opacity: 1, y: 0, duration: .45, ease: 'expo.out' }, k + B * .7); }
      tl.set(ch, { opacity: 0 }, 0); tl.to(ch, { opacity: 1, duration: .01, stagger: (k - t - B * 3.7) / ch.length }, t + B * 3.4);
      tl.to(send, { scale: .8, duration: .07 }, k - .07).to(send, { scale: 1, duration: .4, ease: 'back.out(3)' }, k);
      tl.fromTo(send.querySelector('i'), { scale: 0, opacity: .9 }, { scale: 9, opacity: 0, duration: .7, ease: 'power2.out' }, k);
      tl.to(w, { scale: 1, duration: B, ease: 'power3.inOut' }, k + .05);
      st.forEach((d, i) => { const at = k + B * .45 + i * (B * 1.7 / st.length); tl.fromTo(d.querySelector('i'), { scaleX: 0 }, { scaleX: 1, duration: .25, ease: 'power2.out' }, at); tl.fromTo(d.querySelector('span'), { opacity: .4 }, { opacity: 1, duration: .2 }, at); });
    },
    cues: (s, c) => [{ at: .05, s: 'whoosh' }, { at: c.B * 2.7, s: 'whoosh' }, { at: c.B * 3.4, s: 'type', len: c.d - c.B * 6.8 }, { at: c.d - c.B * 3, s: 'click' }, { at: c.d - c.B * 3 + .05, s: 'chime' }],
  },
  orbit: {
    html: (s, c) => `${lines(s.lines)}${c.look === '3d' ? '<div class="slot"></div>' : `<div class="cloud"><img src="assets/logo" alt="">${s.items.map(x => `<span>${esc(x)}</span>`).join('')}</div>`}`,
    play(s, el, tl, t, c, H) { H.words(el.querySelectorAll('.head .wi'), t, c); el.querySelectorAll('.cloud > *').forEach((q, i) => H.pop(q, t + c.B * (.8 + i * .4))); },
    cues: (s, c) => s.items.map((x, i) => ({ at: c.B * (1 + i * .5), s: 'tick', p: i })),
  },
  chart: {
    html: (s, c) => { const top = Math.max(...s.bars.map(b => b[1])); return `${lines(s.lines)}${s.ask ? `<div class="bubble me q">${esc(s.ask)}</div>` : ''}${c.look === '3d' ? '<div class="slot"></div>' : `<div class="bars">${s.bars.map(b => `<div><b>${esc((s.prefix || '') + b[1] + (s.suffix || ''))}</b><i style="height:${b[1] / top * 42 + 3}%"></i><span>${esc(b[0])}</span></div>`).join('')}</div>`}${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}`; },
    play(s, el, tl, t, c, H) { H.words(el.querySelectorAll('.head .wi'), t, c); H.pop(el.querySelector('.q'), t + c.B * .8); H.soft(el.querySelector('.note'), t + c.B * 3);
      el.querySelectorAll('.bars div').forEach((d, i) => { const a = t + c.B * (2 + i * .5); tl.fromTo(d.querySelector('i'), { scaleY: 0 }, { scaleY: 1, duration: .6, ease: 'expo.out' }, a); H.soft(d.querySelector('b'), a + .3); H.soft(d.querySelector('span'), a); }); },
    cues: (s, c) => [{ at: c.B * .8, s: 'pop' }, ...s.bars.map((b, i) => ({ at: c.B * (2 + i * .5), s: 'tick', p: 3 - i })), { at: c.B * 4, s: 'hit' }],
  },
  big3d: {
    html: (s, c) => `${c.look === '3d' ? '<div class="slot"></div>' : `<div class="huge">${esc(s.text)}</div>`}${lines(s.lines)}${s.sub ? `<p class="sub">${esc(s.sub)}</p>` : ''}`,
    play(s, el, tl, t, c, H) { H.pop(el.querySelector('.huge'), t); H.words(el.querySelectorAll('.head .wi'), t + c.B, c); H.soft(el.querySelector('.sub'), t + c.B * 2.4); },
    cues: (s, c) => [{ at: c.B * .5, s: 'impact' }],
  },
  layers: {
    html: (s, c) => `${lines(s.lines)}${c.look === '3d' ? '<div class="slot"></div>' : `<div class="stack">${s.items.map(x => `<span>${esc(x)}</span>`).join('')}</div>`}`,
    play(s, el, tl, t, c, H) { H.words(el.querySelectorAll('.head .wi'), t, c); tl.fromTo(el.querySelectorAll('.stack span'), { y: 300, autoAlpha: 0, rotation: 6 }, { y: 0, autoAlpha: 1, rotation: 0, duration: .5, stagger: c.B / 2, ease: 'expo.out' }, t + c.B); },
    cues: (s, c) => [...s.items.map((x, i) => ({ at: c.B * (1 + i * .5), s: 'tick', p: i })), { at: c.d - c.B * 2, s: 'whoosh' }],
  },
  feed: {
    html: (s, c) => `${lines(s.lines)}<div class="stage"><div class="phone"><div class="scr"><div class="ph"><img src="assets/logo" alt=""><span>${esc(s.tag || own(s, 'Example'))}</span></div><h3>${esc(s.heading)}</h3>
      ${s.cards.map((x, i) => `<div class="job"><div class="r1"><div class="score"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25"/><circle class="arc" cx="30" cy="30" r="25" pathLength="100" style="stroke-dasharray:${x.score / 5 * 100} 200"/></svg><b>${esc(x.score)}</b></div><div><strong>${esc(x.title)}</strong><p>${esc(x.meta)}</p></div></div>
        <div class="r2"><span class="flag">${esc(x.flag)}</span><div class="go">${i ? '' : `<i></i>`}<em class="g0">${esc(s.button)}</em>${i ? '' : `<em class="g1">${esc(s.done)}</em>`}</div></div>${i ? '' : `<div class="flow">${s.stages.map(q => `<div><i></i><span>${esc(q)}</span></div>`).join('')}</div>`}</div>`).join('')}</div>${cursor}</div></div>`,
    play(s, el, tl, t, c, H) {
      const B = c.B, p = el.querySelector('.phone'), jobs = el.querySelectorAll('.job'), go = jobs[0].querySelector('.go'), cur = el.querySelector('.cursor'), hd = el.querySelector('.head'), k = t + B * 5.5;
      const a = p.getBoundingClientRect(), j = jobs[0].getBoundingClientRect(), g = go.getBoundingClientRect(); p.style.transformOrigin = `50% ${(j.top + j.height * .5 - a.top) / a.height * 100}%`;
      H.words(el.querySelectorAll('.head .wi'), t, c);
      tl.fromTo(p, { rotationX: 30, rotationY: c.first ? -34 : -60, rotationZ: 9, y: c.first ? 170 : 1300, z: -300 }, { rotationX: 0, rotationY: 0, rotationZ: 0, y: 0, z: 0, duration: B * 3.2, ease: 'expo.out' }, t);
      jobs.forEach((q, i) => tl.fromTo(q, { y: 190, opacity: c.first && !i ? 1 : 0 }, { y: 0, opacity: 1, duration: .6, ease: 'expo.out' }, t + B * (.3 + i * .8)));
      el.querySelectorAll('.arc').forEach((q, i) => tl.fromTo(q, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: .9, ease: 'power3.out' }, t + B * (1 + i * .8)));
      tl.to(hd, { opacity: 0, y: -40, duration: .35, ease: 'power2.in' }, t + B * 3.6); tl.to(p, { scale: 1.17, duration: B * 1.2, ease: 'power3.inOut' }, t + B * 3.6);
      cur.style.left = g.left - a.left + g.width * .55 + 'px'; cur.style.top = g.top - a.top + g.height * .5 + 'px';
      tl.fromTo(cur, { x: 260, y: 420, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: B * 1.1, ease: 'power3.inOut' }, k - B * 1.2); tl.to(cur, { scale: .82, duration: .07 }, k - .07).to(cur, { scale: 1, duration: .2 }, k); tl.to(cur, { autoAlpha: 0, x: 200, y: 260, duration: .4, ease: 'power2.in' }, k + B);
      tl.to(go, { scale: .92, duration: .07 }, k - .07).to(go, { scale: 1, duration: .4, ease: 'back.out(3)' }, k);
      const st = el.querySelectorAll('.flow div'); st.forEach((d, i) => { const at = k + B * (.4 + i * .8); tl.fromTo(d.querySelector('i'), { scaleX: 0 }, { scaleX: 1, duration: B * .7, ease: 'power1.inOut' }, at); tl.fromTo(d.querySelector('span'), { opacity: .45 }, { opacity: 1, duration: .2 }, at); });
      const f = k + B * (.5 + st.length * .8); tl.fromTo(go.querySelector('i'), { scale: 0 }, { scale: 1, duration: .45, ease: 'power3.out' }, f); tl.fromTo(go.querySelector('.g0'), { yPercent: 0, opacity: 1 }, { yPercent: -120, opacity: 0, duration: .3, ease: 'power3.inOut' }, f); tl.fromTo(go.querySelector('.g1'), { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .3, ease: 'power3.inOut' }, f);
      tl.to(p, { scale: 1, duration: B, ease: 'power3.inOut' }, f + B * .4); tl.to(hd, { opacity: 1, y: 0, duration: .4, ease: 'expo.out' }, f + B * .9);
    },
    cues: (s, c) => [{ at: .05, s: 'whoosh' }, { at: c.B * 3.8, s: 'whoosh' }, { at: c.B * 5.5, s: 'click' }, ...s.stages.map((x, i) => ({ at: c.B * (5.9 + i * .8), s: 'tick', p: i })), { at: c.B * (6 + s.stages.length * .8), s: 'chime' }],
  },
  doc: {
    html: s => `${lines(s.lines)}${s.sub ? `<p class="sub">${esc(s.sub)}</p>` : ''}<div class="stage"><div class="card paper"><div class="top"><b>${esc(s.heading)}</b><span class="tag">${esc(s.tag || own(s, 'Example'))}</span></div>${s.rows.map(r => `<div class="dl ${r[0] === '+' ? 'add' : r[0] === '-' ? 'cut' : ''}"><u>${r[0] === ' ' ? '' : r[0] === '-' ? '−' : '+'}</u><span><s>${esc(r[1])}</s></span></div>`).join('')}${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}</div></div>`,
    play(s, el, tl, t, c, H) {
      const B = c.B; H.words(el.querySelectorAll('.head .wi'), t, c); H.soft(el.querySelector('.sub'), t + B);
      tl.fromTo(el.querySelector('.paper'), { rotationX: -72, rotationZ: -10, y: 700, z: -500, autoAlpha: 0 }, { rotationX: 0, rotationZ: 0, y: 0, z: 0, autoAlpha: 1, duration: B * 2.4, ease: 'expo.out' }, t + B * .3);
      let n = 0; const m = el.querySelectorAll('.add,.cut').length, gap = Math.max(.8, (c.d / B - 5) / m);
      el.querySelectorAll('.cut').forEach(d => { const at = t + B * (2.6 + n++ * gap); tl.fromTo(d.querySelector('s'), { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: .5, ease: 'power2.inOut' }, at); tl.fromTo(d, { opacity: 1 }, { opacity: .6, duration: .3 }, at + .3); });
      el.querySelectorAll('.add').forEach(d => { const at = t + B * (2.6 + n++ * gap); tl.fromTo(d, { x: 160, opacity: 0 }, { x: 0, opacity: 1, duration: .5, ease: 'expo.out' }, at); });
      H.soft(el.querySelector('.paper .note'), t + B * (2.6 + n * gap));
    },
    cues: (s, c) => { const m = s.rows.filter(r => r[0] !== ' ').length, gap = Math.max(.8, (c.d / c.B - 5) / m); return [{ at: c.B * .4, s: 'whoosh' }, ...Array.from({ length: m }, (_, i) => ({ at: c.B * (2.6 + i * gap), s: 'tick', p: i }))]; },
  },
  details: {
    html: s => `${lines(s.lines)}<div class="card det">${s.day ? `<div class="cal"><i>${esc(s.month)}</i><b>${esc(s.day)}</b></div>` : ''}<div class="rows">${(s.rows || []).map(r => `<div class="dr"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}</div></div>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}`,
    play(s, el, tl, t, c, H) {
      const cal = el.querySelector('.cal'), at = c.first ? 0 : c.B * .5; H.words(el.querySelectorAll('.head .wi'), t, c); if (!c.first) H.up(el.querySelector('.card'), t + at);
      if (cal) { tl.fromTo(cal, { rotationX: -80, transformPerspective: 900 }, { rotationX: 0, transformPerspective: 900, duration: .7, ease: 'back.out(1.6)' }, t + at + c.B * .5); H.soft(cal.querySelector('b'), t + at + c.B); }
      el.querySelectorAll('.dr').forEach((r, i) => tl.fromTo(r, { x: 90, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .5, ease: 'expo.out' }, t + at + c.B * (1.2 + i * .6))); H.soft(el.querySelector('.note'), t + at + c.B * (1.6 + (s.rows || []).length * .6));
    },
    cues: (s, c) => [{ at: c.B, s: 'hit' }, ...(s.rows || []).map((r, i) => ({ at: c.B * (1.7 + i * .6), s: 'tick', p: i }))],
  },
  quote: {
    html: s => `${lines(s.lines)}<div class="card quo"><svg class="qm" viewBox="0 0 60 44"><path d="M0 44V26C0 10 9 2 24 0l3 7C18 10 14 15 14 21h12v23zM33 44V26C33 10 42 2 57 0l3 7c-9 3-13 8-13 14h12v23z"/></svg><p class="say">${String(s.quote).split(' ').map(w => `<span>${esc(w)}</span>`).join(' ')}</p><div class="by">${s.image ? `<img src="assets/${web(s.image)}" alt="">` : ''}<div><b>${esc(s.who)}</b>${s.role ? `<span>${esc(s.role)}</span>` : ''}</div></div></div>`,
    play(s, el, tl, t, c, H) {
      const w = el.querySelectorAll('.say span'), gap = Math.min(.16, (c.d - c.B * 4) / w.length); H.words(el.querySelectorAll('.head .wi'), t, c); if (!c.first) H.up(el.querySelector('.card'), t + c.B * .3);
      tl.fromTo(el.querySelector('.qm'), { scale: 0, rotation: -20 }, { scale: 1, rotation: 0, duration: .5, ease: 'back.out(2)' }, t + c.B * .5);
      tl.fromTo(w, { opacity: .16 }, { opacity: 1, duration: .25, stagger: gap }, t + c.B * .8); H.soft(el.querySelector('.by'), t + c.B * .8 + gap * w.length + .1);
    },
    cues: (s, c) => [{ at: c.B * .5, s: 'pop' }, { at: c.B * .8 + Math.min(.16, (c.d - c.B * 4) / String(s.quote).split(' ').length) * String(s.quote).split(' ').length, s: 'chime' }],
  },
  compare: {
    html: s => `${lines(s.lines)}<div class="cmp">${['left', 'right'].map(k => `<div class="side ${k}"><h3>${esc(s[k].label)}</h3><strong>${esc(s[k].value)}</strong><ul>${(s[k].items || []).map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>`,
    play(s, el, tl, t, c, H) {
      const mid = t + c.d / 2, l = el.querySelector('.left'), r = el.querySelector('.right');
      H.words(el.querySelectorAll('.head .wi'), t, c); H.up(l, t + c.B * .5);
      tl.fromTo(l.querySelectorAll('li'), { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, stagger: c.B / 2 }, t + c.B);
      tl.to(l, { opacity: .38, scale: .94, duration: .35, ease: 'power3.inOut' }, mid - .15);
      tl.fromTo(r, { autoAlpha: 0, y: 260 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'expo.out' }, mid - .1);
      tl.fromTo(r.querySelectorAll('li'), { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, stagger: c.B / 3 }, mid + .3);
    },
    cues: (s, c) => [{ at: c.d / 2, s: 'hit' }],
  },
  shot: {
    html: s => `${lines(s.lines)}<div class="shot"><div class="cam"><img src="${s.image ? 'assets/' + web(s.image) : ''}" alt="" data-placeholder="${s.image ? '' : 'yes'}"></div></div>${s.callout ? `<div class="call"><i></i>${esc(s.callout)}</div>` : ''}`,
    play(s, el, tl, t, c, H) {
      H.words(el.querySelectorAll('.head .wi'), t, c); H.up(el.querySelector('.shot'), t + c.B * .5);
      const [x, y, w] = s.focus || [.25, .25, .5], z = Math.min(1 / w, 2.4);
      tl.to(el.querySelector('.cam'), { scale: z, xPercent: (.5 - (x + w / 2)) * 100 * z, yPercent: (.5 - (y + w / 3)) * 100 * z, duration: .6, ease: 'power3.inOut' }, t + c.B * 2);
      H.pop(el.querySelector('.call'), t + c.B * 3);
    },
    cues: (s, c) => [{ at: c.B * 2, s: 'whoosh' }, { at: c.B * 3, s: 'pop' }],
  },
  kinetic: { // the words are the picture: each phrase lands on the beat
    html: s => `<div class="kin k-${s.style || 'mix'}">${s.phrases.map(x => `<div class="kp"><span class="kt" data-fill>${line(x)}</span></div>`).join('')}</div>`,
    play(s, el, tl, t, c, H) {
      const P = [...el.querySelectorAll('.kp')], n = P.length, stack = s.style === 'stack', gap = (c.d - c.B * (stack ? 1.5 : 1)) / n, D = Math.min(.55, gap * .85), E = { duration: D, ease: 'spring(.2)', blur: .8 };
      const IN = { punch: [{ scale: 2.1, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: D * .8, ease: 'spring(.2)', blur: .5 }], left: [{ xPercent: -115, rotation: -7, autoAlpha: 1 }, { xPercent: 0, rotation: 0, autoAlpha: 1, ...E }], right: [{ xPercent: 115, rotation: 7, autoAlpha: 1 }, { xPercent: 0, rotation: 0, autoAlpha: 1, ...E }], drop: [{ y: -1300, scaleY: 1.7, autoAlpha: 1 }, { y: 0, scaleY: 1, autoAlpha: 1, ...E }], flip: [{ rotationX: -95, transformPerspective: 900, autoAlpha: 1 }, { rotationX: 0, transformPerspective: 900, autoAlpha: 1, duration: D, ease: 'spring(.36)' }] };
      const order = stack ? ['left', 'right'] : s.style && IN[s.style] ? [s.style] : ['punch', 'left', 'flip', 'right', 'drop'];
      P.forEach((p, i) => {
        const at = t + i * gap, [a, b] = IN[order[i % order.length]]; if (i || !c.first) tl.set(p, { autoAlpha: 0 }, 0); // unseen until its beat
        if (i || !c.first) tl.fromTo(p, a, b, at); // the first phrase of the film is already there on frame one
        if (!stack) { if (i < n - 1) { tl.to(p, { scale: 1.07, duration: gap, ease: 'none' }, at + (i || !c.first ? D : 0)); tl.set(p, { autoAlpha: 0 }, t + (i + 1) * gap); } else tl.to(p, { scale: 1.05, duration: Math.max(.1, c.d - i * gap - D), ease: 'none' }, at + D); }
      });
    },
    cues: (s, c) => s.phrases.map((x, i) => ({ at: i * (c.d - c.B * (s.style === 'stack' ? 1.5 : 1)) / s.phrases.length, s: i % 2 ? 'tick' : 'hit', p: i })).slice(c.first ? 1 : 0),
  },
  media: { // a real photo or clip, filling the frame or in a card
    back: s => s.fit === 'card' ? '' : `<div class="full"><div class="mcam">${tag(s)}</div></div><div class="shade ${s.place || 'bottom'}"></div>`,
    html: s => `${s.fit === 'card' ? `<div class="shot"><div class="mcam">${tag(s)}</div></div>` : ''}<div class="mtext">${lines(s.lines)}${s.sub ? `<p class="sub">${esc(s.sub)}</p>` : ''}${s.credit ? `<p class="note">${esc(s.credit)}</p>` : ''}</div>`,
    play(s, el, tl, t, c, H) {
      const cam = el.querySelector('.mcam'), f = s.focus || [.5, .5], still = !!el.querySelector('img.mm'), mv = s.move || (still ? 'in' : 'none'), M = { in: [{ scale: 1.02 }, { scale: 1.16 }], out: [{ scale: 1.18 }, { scale: 1.02 }], left: [{ scale: 1.16, xPercent: 6 }, { scale: 1.16, xPercent: -6 }], right: [{ scale: 1.16, xPercent: -6 }, { scale: 1.16, xPercent: 6 }] }[mv];
      cam.style.transformOrigin = `${f[0] * 100}% ${f[1] * 100}%`; if (M) tl.fromTo(cam, M[0], { ...M[1], duration: c.d + .4, ease: 'none' }, t - .2);
      if (s.fit === 'card') H.up(el.querySelector('.shot'), t + c.B * .3); else if (c.look === '3d' && !c.first) for (const e of el.querySelectorAll('.full,.shade')) tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power2.out' }, t - .02);
      H.words(el.querySelectorAll('.head .wi'), t + (c.first ? 0 : c.B * .6), c); H.soft(el.querySelector('.sub'), t + c.B * 1.6); H.soft(el.querySelector('.note'), t + c.B * 2);
    },
    cues: (s, c) => c.first ? [] : [{ at: c.B * .6, s: 'tick' }],
  },
  gallery: { // two to five photos landing in a pile
    html: s => `${lines(s.lines)}<div class="pile n${s.items.length}">${s.items.map((x, i) => `<figure class="ph${i}"><img src="assets/${web(x.file || x)}" alt="">${x.label ? `<figcaption>${esc(x.label)}</figcaption>` : ''}</figure>`).join('')}</div>`,
    play(s, el, tl, t, c, H) {
      const F = [...el.querySelectorAll('figure')], n = F.length, gap = Math.max(c.B, (c.d - c.B * 3) / n), R = [-5, 4, -3, 6, -4], X = [-5, 6, -3, 4, 0], Y = [-4, 0, 4, -2, 3]; H.words(el.querySelectorAll('.head .wi'), t, c);
      F.forEach((f, i) => { if (i || !c.first) tl.fromTo(f, { x: i % 2 ? 1250 : -1250, y: 300, rotation: i % 2 ? 40 : -40 }, { x: X[i % 5] * 6, y: Y[i % 5] * 8, rotation: R[i % 5], duration: .75, ease: 'spring(.14)', blur: .7 }, t + c.B * .4 + i * gap); else tl.set(f, { x: X[0] * 6, y: Y[0] * 8, rotation: R[0] }, 0); if (i < n - 1) tl.to(f, { scale: .93, duration: .4, ease: 'power2.out' }, t + c.B * .4 + (i + 1) * gap); });
    },
    cues: (s, c) => s.items.map((x, i) => ({ at: c.B * .4 + i * Math.max(c.B, (c.d - c.B * 3) / s.items.length), s: i % 2 ? 'whoosh' : 'pop' })),
  },
  model: { // the real product as a 3D model, turning in the light
    html: s => `${lines(s.lines)}<div class="slot"></div>${s.items?.length ? `<div class="tags">${s.items.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}`,
    play(s, el, tl, t, c, H) { H.words(el.querySelectorAll('.head .wi'), t, c); el.querySelectorAll('.tags span').forEach((e, i) => H.pop(e, t + c.B * (2 + i))); },
    cues: (s, c) => [{ at: 0, s: 'whoosh' }, { at: c.B, s: 'hit' }, ...(s.items || []).map((x, i) => ({ at: c.B * (2 + i), s: 'tick', p: i }))],
  },
  logo: {
    html: (s, c) => `${c.brand.wordmark ? `<div class="wm"><img src="assets/logo" alt="${esc(c.brand.name)}"${c.look === '3d' ? ' style="visibility:hidden"' : ''}></div>` : `<div class="lock"><img class="mark" src="assets/logo" alt=""><span class="name">${esc(c.brand.name)}</span></div>`}
      <p class="tag2">${line(s.tagline)}</p>${s.cta ? `<div class="cta">${esc(s.cta)}</div>` : ''}<p class="url">${esc(s.url || c.brand.url)}</p>${s.fine ? `<p class="fine">${esc(s.fine)}</p>` : ''}`,
    play(s, el, tl, t, c, H) {
      H.soft(el.querySelector('.fine'), t + c.B * 1.6); if (c.look !== '3d') H.pop(el.querySelector('.wm'), t);
      if (el.querySelector('.mark')) tl.fromTo(el.querySelector('.mark'), { scale: 0, rotation: -120 }, { scale: 1, rotation: 0, duration: .8, ease: 'expo.out' }, t + .05);
      if (el.querySelector('.name')) tl.fromTo(el.querySelector('.name'), { clipPath: 'inset(0 100% 0 0)', x: -30 }, { clipPath: 'inset(0 -5% 0 0)', x: 0, duration: .5, ease: 'expo.out' }, t + c.B * .7);
      H.words(el.querySelectorAll('.tag2 .wi'), t + c.B * .9, c); H.pop(el.querySelector('.cta'), t + c.B * 1.3); H.soft(el.querySelector('.url'), t + c.B * 1.6);
    },
    cues: (s, c) => [{ at: 0, s: 'impact' }, { at: c.B * 1.3, s: 'chime' }],
  },
};
export function stepGap(s, c) { if (s.style === 'carousel') return (c.d / c.B - 2) / s.items.length; return Math.min(1, (c.d / c.B - 2.6) / s.items.length); }
import { more } from './scenes-more.mjs'; Object.assign(scenes, more);
