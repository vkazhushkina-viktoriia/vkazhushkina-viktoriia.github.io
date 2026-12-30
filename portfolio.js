if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.style.animation = 'reveal 520ms ease-out both';
        observer.unobserve(entry.target);
      }
    }, { threshold: .12 });
    document.querySelectorAll('[data-reveal]').forEach(block => observer.observe(block));
  }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cursor = document.createElement('span');
    cursor.className = 'portfolio-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.textContent = 'Смотреть ↗';
    document.body.append(cursor);
    document.querySelectorAll('.case-link').forEach(link => {
      link.addEventListener('pointermove', event => {
        cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
        cursor.classList.add('active');
      });
      link.addEventListener('pointerleave', () => cursor.classList.remove('active'));
    });
  }
}

// Start both covers at the same point in the repeating airflow.
for (const cover of document.querySelectorAll('.calendar-art')) {
  cover.style.setProperty('--air-phase', `-${(Date.now() % 4800) / 1000}s`);
}

const adaptation = document.querySelector('#adaptive');
if (adaptation) {
  const stage = adaptation.querySelector('.phone-wrap');
  const title = adaptation.querySelector('.phone-stage strong');
  const copy = adaptation.querySelector('.phone-stage p');
  const shots = [...adaptation.querySelectorAll('img')];
  const numeric = document.body.classList.contains('retro-case');
  const steps = [
    [title.textContent, copy.textContent, '65.6%'],
    [numeric ? '2 группы в 1 окне' : 'Обе группы в одном окне', 'Верхняя строка показывает превышение в 12:00. Ниже видно, что в 12:30 останется 20 минут. Можно оценить последствия, не закрывая бронь.', '50%'],
    ['Буфер виден в расписании', (numeric ? '4' : 'Четыре') + ' минуты заняли отдельную строку в группе на 12:30. Рядом со временем осталось 20 свободных минут для следующих клиентов.', '80%']
  ];
  let theme = 'light', step = 1;
  for (const control of adaptation.querySelectorAll('button')) {
    control.addEventListener('click', () => {
      if (control.getAttribute('aria-pressed') === 'true') return;
      for (const peer of control.parentElement.querySelectorAll('button')) {
        peer.setAttribute('aria-pressed', String(peer === control));
      }
      theme = control.dataset.mode || theme;
      step = Number(control.dataset.step || step);
      const [headline, text, target] = steps[step - 1];
      title.textContent = headline;
      copy.textContent = text;
      stage.style.setProperty('--target', target);
      shots[2].alt = headline;
      shots.forEach((img, i) => {
        const path = 'docs/vacuum-' + (i ? 'phone-' : 'desktop-') + theme + (i === 2 ? step : '') + '.png';
        if (img.getAttribute('src') === path) return;
        img.parentElement.href = path;
        img.src = path;
        const box = i === 2 ? stage : img;
        box.classList.remove('case-appear');
        void box.offsetWidth;
        box.classList.add('case-appear');
      });
    });
  }
}

const vacuumStage = document.querySelector('.vacuum-stage');
if (vacuumStage) {
  const toggle = vacuumStage.querySelector('button');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const paused = vacuumStage.classList.toggle('paused');
    toggle.setAttribute('aria-label', paused ? 'Продолжить анимацию обложки' : 'Приостановить анимацию обложки');
  });
}

// A folded, translucent particle shell, projected from three dimensions.
(() => {
  const intro = document.querySelector('.brand-intro');
  if (!intro || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = intro.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width = Math.min(innerWidth * devicePixelRatio, 1600);
  const h = canvas.height = Math.round(w * innerHeight / innerWidth);
  const size = Math.min(w,h);
  const points = [];
  const {sin,cos,sqrt} = Math;
  for (let i=0;i<50000;i++) {
    const z = Math.random()*2-1, a = Math.random()*Math.PI*2;
    const r = sqrt(1-z*z), x = r*cos(a), y = r*sin(a);
    const fold = 1+.17*sin(5*x+3*y)*cos(4*z)+.09*sin(6*y+4*z)+.016*Math.random();
    points.push([x*fold,y*fold,z*fold]);
  }
  intro.classList.add('playing');
  const start = performance.now();
  function draw(now) {
    const t = (now-start)/1000;
    if(t>2.65 || !intro.offsetWidth) {canvas.width=0;return}
    const light = t>=1.33;
    intro.classList.toggle('light',light);
    ctx.clearRect(0,0,w,h);
    const phase=t*.65+(light?1.5:0);
    const c=cos(phase), s=sin(phase);
    const scale=size*(light ? .61+.11*(t-1.33) : .44+.055*t);
    ctx.fillStyle='rgba(245,245,245,.25)';
    const dot=Math.max(1,size*.0022);
    for(let i=0;i<points.length;i++){
      const p=points[i], x=p[0]*c+p[2]*s, z=p[2]*c-p[0]*s;
      const y=p[1]+.14*z;
      ctx.fillRect(w*.5+scale*x,h*.5+scale*y,dot,dot);
    }
    const grid=Math.round(size/18);
    ctx.fillStyle=light?'#2b03c6':'#d4fc39';
    for(let i=0;i<9;i++){
      const age=t-1.16-i*.038;
      if(age>0 && age<.32) ctx.fillRect(Math.floor(w/grid*.69+i%3)*grid,Math.floor(h/grid*.48+i/3)*grid,grid,grid);
    }
    requestAnimationFrame(draw);
  }
  draw(start);
})();

const caseNav = document.querySelector('.case-nav');
if (caseNav) {
  const links = [...caseNav.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));
  let current;
  function syncCaseNav() {
    const threshold = caseNav.getBoundingClientRect().bottom + 24;
    const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
    const next = links[Math.max(0, index)];
    if (current === next) return;
    caseNav.querySelector('[aria-current]')?.removeAttribute('aria-current');
    next.setAttribute('aria-current', 'location');
    current = next;
    caseNav.scrollLeft = next.offsetLeft + (next.offsetWidth - caseNav.clientWidth) / 2;
  }
  window.addEventListener('scroll', syncCaseNav, { passive: true });
  window.addEventListener('resize', () => { current = null; syncCaseNav(); });
  syncCaseNav();
}
