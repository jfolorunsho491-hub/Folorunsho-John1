document.documentElement.classList.add('js');
const fine = matchMedia('(pointer: fine)').matches;

/* headings: words rise out of a mask when scrolled into view */
document.querySelectorAll('[data-split]').forEach(el => {
  let i = 0;
  const wrap = (node, into) => node.childNodes.forEach(n => {
    if (n.nodeType === 3) {
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t.trim()) { into.append(t); return; }
        const w = document.createElement('span'); w.className = 'w';
        const s = document.createElement('span'); s.textContent = t; s.style.setProperty('--i', i++);
        w.append(s); into.append(w);
      });
    } else { const c = n.cloneNode(false); wrap(n, c); into.append(c); }
  });
  const out = document.createElement('div'); wrap(el, out); el.innerHTML = out.innerHTML;
});
const sio = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('go'); sio.unobserve(e.target); }
}), { threshold: .2 });
document.querySelectorAll('[data-split]').forEach(el => sio.observe(el));

/* typing headline that cycles through phrases */
const typed = document.getElementById('typed');
if (typed) {
  const list = ['Small Businesses', 'Online Stores', 'Growing Brands', 'Lagos Startups'];
  let p = 0, c = 0, del = false;
  const tick = () => {
    const word = list[p];
    typed.textContent = word.slice(0, c);
    if (!del && c === word.length) { del = true; return setTimeout(tick, 1600); }
    if (del && c === 0) { del = false; p = (p + 1) % list.length; return setTimeout(tick, 350); }
    c += del ? -1 : 1;
    setTimeout(tick, del ? 45 : 95);
  };
  setTimeout(tick, 900);
}

/* services strip loops forever */
document.querySelectorAll('.strip div,.chips div').forEach(d => d.innerHTML += d.innerHTML);

/* elements fade, slide and sharpen in */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* scrambled text settles into place */
const chars = '#%&?@$▮▯';
const scr = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  scr.unobserve(e.target);
  const el = e.target, txt = el.textContent; let f = 0;
  const run = setInterval(() => {
    el.textContent = [...txt].map((ch, i) => ch === ' ' || i < f / 2 ? ch : chars[Math.floor(Math.random() * chars.length)]).join('');
    if (++f > txt.length * 2) { clearInterval(run); el.textContent = txt; }
  }, 40);
}), { threshold: .6 });
document.querySelectorAll('footer li a').forEach(a => a.setAttribute('data-scramble', ''));
document.querySelectorAll('[data-scramble]').forEach(el => scr.observe(el));

/* mobile menu */
const burger = document.querySelector('.burger'), nav = document.getElementById('nav');
burger && burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});

/* giant text: lines slide opposite ways, ghost copies merge as it reaches the middle */
const huge = document.querySelector('.huge a');
if (huge) {
  addEventListener('scroll', () => {
    const r = huge.getBoundingClientRect(), h = innerHeight;
    const p = Math.min(1, Math.max(0, (h - r.top) / (h + r.height)));
    huge.style.setProperty('--x', (14 - p * 28) + '%');
    huge.style.setProperty('--e', Math.min(1, Math.abs((r.top + r.height / 2 - h / 2) / h) * 1.6) * 46);
  }, { passive: true });
}

/* scrolling fast blurs the headings a little */
let ly = scrollY, v = 0;
addEventListener('scroll', () => { v = Math.min(3, Math.abs(scrollY - ly) / 16); ly = scrollY; }, { passive: true });
(function loop() { v *= .9; document.documentElement.style.setProperty('--v', v.toFixed(2)); requestAnimationFrame(loop); })();

/* mouse blob grows over links, and shows a label over the big text */
if (fine) {
  const cur = document.createElement('div'); cur.className = 'cur'; cur.innerHTML = '<span></span>'; document.body.append(cur);
  const lab = cur.firstChild;
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; cur.style.opacity = 1; });
  document.addEventListener('mouseover', e => {
    const t = e.target.closest('[data-cursor]');
    lab.textContent = t ? t.dataset.cursor : '';
    cur.classList.toggle('label', !!t);
    cur.classList.toggle('big', !t && !!e.target.closest('a,button,input,select,textarea,.card,.step,.chips span'));
  });
  (function f() { cx += (x - cx) * .16; cy += (y - cy) * .16; cur.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`; requestAnimationFrame(f); })();
}

/* turning wireframe spheres (tilted, so the lines curve) */
const orbs = [...document.querySelectorAll('canvas[data-orb]')].map(cv => {
  const o = { cv, ctx: cv.getContext('2d'), S: 0, a: Math.random() * 6 };
  o.fit = () => { const d = devicePixelRatio || 1; o.S = cv.clientWidth; cv.width = cv.height = o.S * d; o.ctx.setTransform(d, 0, 0, d, 0, 0); };
  o.fit(); return o;
});
addEventListener('resize', () => orbs.forEach(o => o.fit()));
const ct = Math.cos(.5), st = Math.sin(.5);
const pt = (o, la, lo, R) => {
  const x = Math.cos(la) * Math.sin(lo + o.a), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo + o.a);
  return [o.S / 2 + x * R, o.S / 2 - (y0 * ct - z0 * st) * R];
};
const rad = Math.PI / 180;
(function draw() {
  orbs.forEach(o => {
    if (!o.S) return;
    const c = o.ctx, R = o.S * .42; c.clearRect(0, 0, o.S, o.S); c.lineWidth = 1;
    c.strokeStyle = 'rgba(47,99,232,.75)';
    for (let la = -75; la <= 75; la += 15) { c.beginPath(); for (let lo = 0; lo <= 360; lo += 6) { const [x, y] = pt(o, la * rad, lo * rad, R); lo ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    c.strokeStyle = 'rgba(196,201,212,.3)';
    for (let lo = 0; lo < 360; lo += 15) { c.beginPath(); for (let la = -90; la <= 90; la += 6) { const [x, y] = pt(o, la * rad, lo * rad, R); la > -90 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    o.a += .005;
  });
  requestAnimationFrame(draw);
})();

/* contact form opens WhatsApp with the message filled in */
const form = document.getElementById('lead');
form && form.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(form);
  open('https://wa.me/2349124134580?text=' + encodeURIComponent(`Hi Folorunsho, my name is ${f.get('name')}. I need: ${f.get('type')}.\n\n${f.get('msg')}`), '_blank');
});

/* line icons */
const ICONS = {
  d: '<path d="M12 3l8 6-8 12L4 9z"/><path d="M4 9h16M9 9l3 12 3-12M9 9l3-6 3 6"/>',
  p: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M6 12h3l2-5 3 10 2-5h2"/>',
  c: '<circle cx="9" cy="9" r="5"/><circle cx="15" cy="9" r="5"/><circle cx="12" cy="15" r="5"/>',
  s: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  t: '<path d="M4 7h16M4 12h10M4 17h6"/>',
  n: '<path d="M12 5v14M5 12h14"/>'
};
document.querySelectorAll('.ico').forEach(e => e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ICONS[e.dataset.i] + '</svg>');

/* numbers count up */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, end = +el.dataset.count, suf = el.dataset.suf || ''; let t0;
  const f = t => { t0 = t0 || t; const p = Math.min(1, (t - t0) / 1500); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}), { threshold: .6 });
document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

/* menu: a highlight pill slides between links */
const mul = document.querySelector('nav > ul');
if (mul) {
  const pill = document.createElement('span'); pill.className = 'pill'; mul.prepend(pill);
  const move = li => { if (!li) { pill.style.opacity = 0; return; } pill.style.left = li.offsetLeft + 'px'; pill.style.width = li.offsetWidth + 'px'; pill.style.opacity = 1; };
  mul.querySelectorAll(':scope > li').forEach(li => li.addEventListener('mouseenter', () => move(li)));
  mul.addEventListener('mouseleave', () => move(null));
}

/* service tabs with a sliding pill */
const tabs = document.querySelector('.tabs');
if (tabs) {
  const D = [
    ['One page, one goal', 'A single page built around the one thing you want visitors to do. Great for promotions, new products and events.', ['A clear headline and offer', 'A button people can’t miss', 'A layout that works on phones', 'WhatsApp or email contact built in']],
    ['A full site that explains who you are', 'Several pages that tell people what you do and make you look established.', ['Home, services, about and contact pages', 'Your colours and your logo', 'Pages that open quickly on mobile data', 'Easy ways for customers to reach you']],
    ['An online shop people can use', 'Product pages and a checkout designed to feel simple, even on a small screen.', ['Product pages with clear photos and prices', 'A cart and a simple checkout flow', 'Smooth browsing on phones', 'Room to add more products later']],
    ['Keep what works, fix what doesn’t', 'If your current site looks dated or confuses people, I tidy it up and rebuild the parts that hold it back.', ['A look at what your site does today', 'A cleaner layout and fresh design', 'Clearer text and navigation', 'Faster, tidier pages']],
    ['Screens planned around real use', 'Layouts and flows that help visitors find what they need without thinking about it.', ['Screen layouts and user flows', 'Simple, consistent navigation', 'Buttons and spacing that stay consistent', 'Mockups you can review before anything is built']]
  ];
  const W = [[55, 80, 65, 40], [70, 50, 85, 60], [45, 90, 60, 75], [80, 40, 70, 55], [60, 75, 45, 85]];
  const btns = [...tabs.querySelectorAll('button')], pill = tabs.querySelector('.tabpill');
  const panel = document.querySelector('.panel'), bars = [...panel.querySelectorAll('.scr b')];
  let cur = 0;
  const place = () => { pill.style.left = btns[cur].offsetLeft + 'px'; pill.style.width = btns[cur].offsetWidth + 'px'; };
  const pick = i => {
    cur = i; btns.forEach((b, k) => b.setAttribute('aria-selected', k === i)); place();
    const d = D[i];
    panel.querySelector('h3').textContent = d[0]; panel.querySelector('.ptxt p').textContent = d[1];
    panel.querySelector('ul').innerHTML = d[2].map((t, k) => `<li style="--i:${k}">${t}</li>`).join('');
    bars.forEach((b, k) => b.style.width = W[i][k] + '%');
    panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
  };
  btns.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  pick(0); addEventListener('resize', place); addEventListener('load', place);
}

/* arrows scroll the notes slider */
document.querySelectorAll('.arrows button').forEach(b => b.addEventListener('click', () => {
  const s = document.querySelector('.slider');
  s.scrollBy({ left: +b.dataset.dir * (s.firstElementChild.offsetWidth + 22), behavior: 'smooth' });
}));

/* back to top */
document.querySelectorAll('.top').forEach(b => b.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' })));

/* contact icons light up one after another */
const cis = [...document.querySelectorAll('.contact-list a')];
if (cis.length) { let k = 0; setInterval(() => { cis.forEach((a, i) => a.classList.toggle('lit', i === k)); k = (k + 1) % cis.length; }, 1600); }
