(() => {
  const root = document.documentElement;

  // Tema claro / oscuro
  const toggle = document.querySelector('.theme-toggle');
  const setLabel = () => {
    const dark = root.dataset.theme === 'dark' ||
      (!root.dataset.theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const label = dark ? 'Activar modo claro' : 'Activar modo oscuro';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  };
  toggle.addEventListener('click', () => {
    const dark = !(root.dataset.theme === 'dark' ||
      (!root.dataset.theme && window.matchMedia('(prefers-color-scheme: dark)').matches));
    root.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch (e) {}
    setLabel();
  });
  setLabel();

  // QR real hacia LinkedIn (si la librería no carga, queda el enlace en texto)
  const qrLink = document.getElementById('qr');
  if (qrLink && typeof window.qrcode === 'function') {
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(qrLink.href);
      qr.make();
      const n = qr.getModuleCount();
      let d = '';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
        }
      }
      qrLink.innerHTML =
        `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" role="img" aria-hidden="true" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
      qrLink.classList.add('is-drawn');
    } catch (e) {}
  }

  // Inclinación y brillo holográfico de la credencial, solo con el puntero
  const card = document.querySelector('.credential');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  // En el teléfono: el giro del dispositivo inclina la credencial
  if (card && !fine.matches && !reduce.matches && 'DeviceOrientationEvent' in window) {
    let frame = 0;
    const onTilt = (ev) => {
      if (ev.beta == null || ev.gamma == null) return;
      const gx = Math.max(-1, Math.min(1, ev.gamma / 30));
      const by = Math.max(-1, Math.min(1, (ev.beta - 45) / 30));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        card.style.setProperty('--ry', `${gx * 5}deg`);
        card.style.setProperty('--rx', `${-by * 4}deg`);
        card.style.setProperty('--mx', `${50 + gx * 40}%`);
        card.style.setProperty('--my', `${50 + by * 40}%`);
        card.classList.add('is-tilting');
      });
    };
    const start = () => window.addEventListener('deviceorientation', onTilt);
    const askIOS = typeof DeviceOrientationEvent.requestPermission === 'function';
    if (askIOS) {
      card.addEventListener('click', () => {
        DeviceOrientationEvent.requestPermission().then((s) => { if (s === 'granted') start(); }).catch(() => {});
      }, { once: true });
    } else {
      start();
    }
  }

  if (card && fine.matches && !reduce.matches) {
    let frame = 0;
    card.addEventListener('pointermove', (ev) => {
      const box = card.getBoundingClientRect();
      const x = (ev.clientX - box.left) / box.width;
      const y = (ev.clientY - box.top) / box.height;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        card.style.setProperty('--ry', `${(x - 0.5) * 7}deg`);
        card.style.setProperty('--rx', `${(0.5 - y) * 6}deg`);
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
        card.classList.add('is-tilting');
      });
    });
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  }
})();
