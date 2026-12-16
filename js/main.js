/* MEAD OW. — интерактив лендинга */
(() => {
  'use strict';

  /* ---------- Настройки ---------- */
  const CONFIG = {
    // Куда отправляются заявки. FormSubmit пересылает их письмом на указанный адрес.
    formEndpoint: 'https://formsubmit.co/ajax/amaliagililova@gmail.com',
    // Запасной путь — обычная отправка формы в скрытый iframe (работает без CORS).
    formAction: 'https://formsubmit.co/amaliagililova@gmail.com',
    telegram: 'https://t.me/yesfashion1',
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* приватный режим */ } },
  };

  /* ---------- Навигация ---------- */
  const nav = $('#nav');
  const hero = $('#top');
  const onScroll = () => {
    const y = window.scrollY, solid = y > hero.offsetHeight - 80;
    nav.classList.toggle('is-solid', solid);
    nav.classList.toggle('is-tinted', !solid && y > 12);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Бегущая строка ---------- */
  const phrases = ['Меньше скроллинга', 'Больше размышлений', 'Развивай собственный вкус', 'Твоё мнение формирует моду'];
  $('#ticker').innerHTML = Array(4).fill(phrases.map(p => `<span>${p}</span><em>///</em>`).join('')).join('');

  /* ---------- Появление при прокрутке ---------- */
  const revealer = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); revealer.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.reveal').forEach(el => revealer.observe(el));

  /* ---------- Пост на первом экране: лайк ---------- */
  const post = $('#post');
  const card = $('#postCard');
  const count = $('#likeCount');
  const burst = $('#burst');
  const LIKED = 'meadow-liked';

  new ResizeObserver(([e]) => card.style.setProperty('--cw', e.contentRect.width + 'px')).observe(card);

  const setLiked = (on, animate) => {
    post.classList.toggle('is-liked', on);
    card.setAttribute('aria-pressed', String(on));
    count.textContent = on ? '+1M' : '+999k';
    if (on && animate && !calm) {
      burst.innerHTML = Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i - 4.5) * .32;
        const d = 60 + Math.random() * 70;
        return `<i style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--r:${(Math.random() - .5) * 60}deg;--s:${.7 + Math.random() * .8}"></i>`;
      }).join('');
      setTimeout(() => { burst.innerHTML = ''; }, 1100);
    }
  };
  setLiked(store.get(LIKED) === '1', false);
  card.addEventListener('click', () => {
    const on = !post.classList.contains('is-liked');
    setLiked(on, true);
    store.set(LIKED, on ? '1' : '0');
    if (navigator.vibrate && on) navigator.vibrate(12);
  });

  /* ---------- Манифест: логотип в стиле DVD-заставки ---------- */
  const section = $('#manifest');
  const logo = $('#bouncer');
  const cornersEl = $('#corners');
  const colors = [['#0016D8', '#fff'], ['#0A0A0A', '#fff'], ['#2CFF33', '#0A0A0A']];
  let ci = 0, x = 24, y = 24, vx = 1.5, vy = 1.2, last = 0, running = false, drag = null, corners = 0;
  let px = 0, py = 0, pt = 0;

  const paint = () => { logo.style.backgroundColor = colors[ci][0]; logo.style.color = colors[ci][1]; };
  const place = () => { logo.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
  const limits = () => ({ w: section.clientWidth - logo.offsetWidth, h: section.clientHeight - logo.offsetHeight });

  function tick(ts) {
    if (!running) return;
    const dt = Math.min(32, ts - (last || ts)) / 16.67;
    last = ts;
    if (!drag) {
      const b = limits();
      let hitX = false, hitY = false;
      x += vx * dt; y += vy * dt;
      if (x <= 0) { x = 0; vx = Math.abs(vx); hitX = true; } else if (x >= b.w) { x = b.w; vx = -Math.abs(vx); hitX = true; }
      if (y <= 0) { y = 0; vy = Math.abs(vy); hitY = true; } else if (y >= b.h) { y = b.h; vy = -Math.abs(vy); hitY = true; }
      if (hitX || hitY) { ci = (ci + 1) % colors.length; paint(); }
      if (hitX && hitY) {
        cornersEl.textContent = ++corners;
        logo.classList.add('is-corner');
        setTimeout(() => logo.classList.remove('is-corner'), 500);
      }
      const speed = Math.hypot(vx, vy);
      if (speed > 2.1) { vx *= .985; vy *= .985; }
      place();
    }
    requestAnimationFrame(tick);
  }
  paint(); place();
  if (!calm) {
    new IntersectionObserver(([e]) => {
      running = e.isIntersecting; last = 0;
      if (running) requestAnimationFrame(tick);
    }).observe(section);
  }
  logo.addEventListener('pointerdown', e => {
    drag = { ox: e.clientX - x, oy: e.clientY - y };
    px = e.clientX; py = e.clientY; pt = performance.now();
    logo.setPointerCapture(e.pointerId);
    logo.style.cursor = 'grabbing';
  });
  logo.addEventListener('pointermove', e => {
    if (!drag) return;
    const b = limits(), now = performance.now(), d = Math.max(8, now - pt);
    x = Math.max(0, Math.min(b.w, e.clientX - drag.ox));
    y = Math.max(0, Math.min(b.h, e.clientY - drag.oy));
    vx = (e.clientX - px) / d * 16; vy = (e.clientY - py) / d * 16;
    px = e.clientX; py = e.clientY; pt = now;
    place();
  });
  const release = () => {
    if (!drag) return;
    drag = null; logo.style.cursor = '';
    const s = Math.hypot(vx, vy);
    if (s < 1) { vx = 1.5; vy = 1.2; }
    if (s > 14) { vx *= 14 / s; vy *= 14 / s; }
  };
  logo.addEventListener('pointerup', release);
  logo.addEventListener('pointercancel', release);
  addEventListener('resize', () => { const b = limits(); x = Math.min(x, Math.max(0, b.w)); y = Math.min(y, Math.max(0, b.h)); place(); });

  /* ---------- Интерфейс: вкладки (только по нажатию) ---------- */
  const SCREENS = [
    {
      title: 'Развивай свою насмотренность',
      img: 'assets/meisel.webp', w: 843, h: 560,
      alt: 'Кадр из модной съёмки: девушку с забинтованным лицом поддерживают медсестра и врач',
      caption: '«Makeover Madness» Стивена Мейзела превращает пластическую хирургию в театральную декорацию для модной съёмки',
      text: 'Лента собирается из архивов, съёмок и разборов, а не из трендов недели.',
      points: ['Архив показов и знаковых съёмок', 'Разборы с контекстом и источниками', 'Коллекции референсов, которые растут вместе с тобой'],
    },
    {
      title: 'Делись своим мнением и создай свой фирменный стиль',
      img: 'assets/post.webp', w: 814, h: 1172,
      alt: 'Пример публикации на платформе: визуальное эссе о Сюзанне Коллер с фотографиями и выделенными цитатами',
      text: 'Пиши разборы и визуальные эссе так, как ты видишь моду: с цитатами, акцентами и собственной вёрсткой.',
      points: ['Посты, статьи и визуальные эссе', 'Выделения и подписи прямо в тексте', 'Обсуждения без гонки за лайками'],
    },
    {
      title: 'Создай бренд из своего имени',
      img: 'assets/profile.webp', w: 782, h: 1244,
      alt: 'Пример профиля на платформе: обложка, аватар, подписчики и сетка постов',
      text: 'Профиль — это витрина твоего вкуса: посты, ответы, медиа и темы, которые ты открываешь для других.',
      points: ['Личная обложка и подпись', 'Темы, по которым тебя находят', 'Подписчики, которые пришли за взглядом, а не за трендом'],
    },
  ];
  SCREENS.forEach(s => { const i = new Image(); i.src = s.img; }); // предзагрузка

  const tabs = $$('.tab');
  const panel = $('#panel');
  let current = -1, busy = false;

  const panelHTML = s => `
    <h3 class="panel__title">${s.title}</h3>
    <div class="panel__body">
      <figure class="shot">
        <img src="${s.img}" alt="${s.alt}" width="${s.w}" height="${s.h}" decoding="async">
        ${s.caption ? `<figcaption>${s.caption}</figcaption>` : ''}
      </figure>
      <div class="copy">
        <p>${s.text}</p>
        <ul>${s.points.map((p, k) => `<li><b>0${k + 1}</b>${p}</li>`).join('')}</ul>
        <button class="btn" type="button" data-join>Присоединиться</button>
        <span class="swipe-hint">Листай вбок, чтобы сменить экран</span>
      </div>
    </div>`;

  function showScreen(i, focusTab) {
    if (i === current || busy) return;
    const dir = current < 0 ? 1 : Math.sign(i - current);
    tabs.forEach((t, k) => {
      const on = k === i;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', `tab-${i}`);
    if (focusTab) tabs[i].focus();
    const swap = () => {
      panel.innerHTML = panelHTML(SCREENS[i]);
      panel.style.setProperty('--dir', dir);
      panel.classList.remove('is-leaving');
      panel.classList.add('is-entering');
      requestAnimationFrame(() => requestAnimationFrame(() => { panel.classList.remove('is-entering'); busy = false; }));
    };
    if (current < 0 || calm) { current = i; panel.innerHTML = panelHTML(SCREENS[i]); return; }
    busy = true; current = i;
    panel.style.setProperty('--dir', dir);
    panel.classList.add('is-leaving');
    setTimeout(swap, 280);
  }
  tabs.forEach((t, k) => t.addEventListener('click', () => showScreen(k)));
  $('#tabs').addEventListener('keydown', e => {
    const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!n) return;
    e.preventDefault();
    showScreen((current + n + tabs.length) % tabs.length, true);
  });
  // Свайп по картинке на сенсорных экранах
  let sx = null, sy = 0;
  panel.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.target.closest('.shot')) { sx = e.clientX; sy = e.clientY; } });
  panel.addEventListener('pointerup', e => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) showScreen(Math.max(0, Math.min(tabs.length - 1, current + (dx < 0 ? 1 : -1))));
  });
  panel.addEventListener('pointercancel', () => { sx = null; });
  // Ссылки в «О нас» открывают нужный экран
  $$('[data-tab]').forEach(a => a.addEventListener('click', () => showScreen(+a.dataset.tab)));
  showScreen(0);

  /* ---------- Всплывающая форма ---------- */
  const modal = $('#modal');
  const box = $('#modalBox');
  const form = $('#form');
  const input = $('#contact');
  const field = $('#field');
  const hint = $('#hint');
  const agree = $('#agree');
  const send = $('#send');
  const sendText = $('#sendText');
  const HINT = 'Пришлём приглашение, как только откроем доступ';
  let lastFocus = null;

  const openModal = () => {
    lastFocus = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => (box.classList.contains('is-sent') ? $('#doneClose') : input).focus({ preventScroll: true }), 300);
  };
  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-join]')) { e.preventDefault(); openModal(); } });
  $('#modalClose').addEventListener('click', closeModal);
  $('#doneClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') {
      const f = $$('button, input:not(.sr), a', box).filter(n => n.offsetParent);
      const first = f[0], end = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    }
  });

  // Почта, телефон или ник в Telegram
  function parseContact(raw) {
    const v = raw.trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return { type: 'mail', value: v.toLowerCase() };
    const digits = v.replace(/[\s()\-]/g, '');
    if (/^\+?\d{10,15}$/.test(digits)) {
      const tel = digits.startsWith('+') ? digits : digits.length === 11 && /^[78]/.test(digits) ? '+7' + digits.slice(1) : digits;
      return { type: 'tel', value: tel };
    }
    const nick = v.replace(/^(https?:\/\/)?t\.me\//i, '@');
    if (/^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(nick)) return { type: 'tg', value: nick.startsWith('@') ? nick : '@' + nick };
    return null;
  }
  const LABEL = { mail: 'Почта — отлично', tel: 'Номер телефона — пришлём СМС', tg: 'Telegram — напишем в личные сообщения' };
  input.addEventListener('input', () => {
    field.classList.remove('is-bad');
    const c = parseContact(input.value);
    hint.textContent = !input.value ? HINT : c ? LABEL[c.type] : 'Почта, номер телефона или @ник в Telegram';
  });
  const fail = msg => { field.classList.remove('is-bad'); void field.offsetWidth; field.classList.add('is-bad'); hint.textContent = msg; };
  const escapeHTML = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  async function deliver(contact) {
    const payload = {
      contact: contact.value,
      type: { mail: 'почта', tel: 'телефон', tg: 'telegram' }[contact.type],
      date: new Date().toLocaleString('ru-RU'),
      page: location.href,
      _subject: 'MEAD OW. — новая заявка',
      _template: 'table',
      _captcha: 'false',
    };
    if (!CONFIG.formEndpoint || CONFIG.formEndpoint.includes('__EMAIL__')) {
      console.warn('Адрес для заявок не настроен: заявка сохранена только в браузере.');
      const list = JSON.parse(store.get('meadow-leads') || '[]'); list.push(payload); store.set('meadow-leads', JSON.stringify(list));
      return;
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 10000);
      const res = await fetch(CONFIG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (res.ok && String(data.success) !== 'false') return;
      // FormSubmit отвечает success:false, пока адрес не подтверждён, — это не ошибка посетителя
      if (/activat/i.test(data.message || '')) { console.info('FormSubmit:', data.message); return; }
      throw new Error(data.message || 'HTTP ' + res.status);
    } catch (err) {
      console.warn('AJAX-отправка не прошла, отправляю обычной формой:', err);
      await postViaIframe(payload);
    }
  }

  // Обычный POST формы в скрытый iframe: не зависит от CORS и блокировщиков fetch
  function postViaIframe(payload) {
    return new Promise(resolve => {
      const name = 'fs-' + Date.now();
      const frame = document.createElement('iframe');
      frame.name = name; frame.hidden = true; frame.setAttribute('aria-hidden', 'true');
      const f = document.createElement('form');
      f.method = 'POST'; f.action = CONFIG.formAction; f.target = name; f.hidden = true;
      Object.entries(payload).forEach(([k, v]) => {
        const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; f.appendChild(i);
      });
      const done = () => { resolve(); setTimeout(() => { frame.remove(); f.remove(); }, 2000); };
      frame.addEventListener('load', done, { once: true });
      setTimeout(done, 6000);
      document.body.append(frame, f);
      f.submit();
    });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (form._honey && form._honey.value) return; // бот
    const contact = parseContact(input.value);
    if (!contact) { fail(input.value.trim() ? 'Не похоже на почту, номер или @ник — проверь ещё раз' : 'Оставь почту, номер телефона или @ник в Telegram'); input.focus(); return; }
    if (!agree.checked) { fail('Нужно согласие на обработку данных'); agree.focus(); return; }

    send.disabled = true; send.classList.add('is-loading'); sendText.textContent = 'Отправляем…';
    try {
      await deliver(contact);
      const where = { mail: 'На почту', tel: 'На номер', tg: 'В Телеграм' }[contact.type];
      $('#doneTitle').innerHTML = `${where} <mark>${escapeHTML(contact.value)}</mark> будет отправлено приглашение`;
      box.classList.add('is-sent');
      form.reset(); hint.textContent = HINT;
      $('#doneClose').focus({ preventScroll: true });
      $$('.hero__cta, .final__cta .btn').forEach(b => { b.firstChild.textContent = 'Ты в списке ✓ '; });
    } catch {
      fail('Не получилось отправить. Проверь интернет и попробуй ещё раз');
    } finally {
      send.disabled = false; send.classList.remove('is-loading'); sendText.textContent = 'Быть первым';
    }
  });
})();
