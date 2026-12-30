// Общий интерфейс: фотогалерея, навигация, фото направлений и форма записи.
(() => {
  'use strict';
  // 1. Вспомогательные функции поиска элементов HTML по CSS-селектору.
  const $ = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => Array.from(root.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width:760px)');
  const navigation = $('#navigation');
  const header = $('.mast'),
    menu = $('.burger');
  const images = all('.shot');
  const modal = $('#booking');

  // 2. Независимая от прокрутки фотогалерея.
  const gallery = mountPhotoGallery($('.stage'), images);
  const syncClock = () => gallery.setBlocked(modal.open);
  const updateHeader = () => header.classList.toggle('solid', window.scrollY > 4);
  window.addEventListener('scroll', updateHeader, { passive: true });
  modal.addEventListener('close', syncClock);
  document.addEventListener('visibilitychange', syncClock);
  window.addEventListener('pageshow', syncClock);
  // 3. Мобильное меню: состояние expanded, доступность и Escape.
  function setNav(open) {
    const expanded = compact.matches && open;
    header.classList.toggle('expanded', expanded);
    menu.setAttribute('aria-expanded', String(expanded));
    menu.setAttribute('aria-label', expanded ? 'Закрыть меню' : 'Открыть меню');
    navigation.inert = compact.matches && !expanded;
  }
  const closeNav = () => setNav(false);
  menu.addEventListener('click', () => setNav(!header.classList.contains('expanded')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('expanded')) {
      closeNav();
      menu.focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', (e) => {
    if (header.classList.contains('expanded') && !header.contains(e.target)) closeNav();
  });
  header.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) closeNav();
  });
  compact.addEventListener('change', closeNav);
  document.documentElement.classList.add('has-studio-ui');
  closeNav();
  all('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', () => {
      closeNav();
    })
  );
  updateHeader();

  // 4. Элементы формы и направления услуг. data-shot связывает строку с фотографией.
  const job = $('#job'),
    car = $('#car'),
    symptom = $('#symptom'),
    manual = $('#manual');
  const services = all('#services .catalog details[data-shot]');
  const descriptions = [
    'Механик в мастерской',
    'Осмотр двигателя',
    'Набор торцевых головок',
    'Работа под капотом',
    'Осмотр колеса и подвески',
    'Замер толщины диска',
    'Установка колеса',
    'Мастерская'
  ];
  const serviceName = (item) => $('summary', item).textContent.trim();
  const photo = $('#detail-image');
  let photoRevision = 0,
    dissolve;
  // Плавно заменяем фото, когда следующее уже загружено.
  function showPhoto(index) {
    const source = images[index]?.src;
    if (!source || !photo) return;
    const revision = ++photoRevision;
    dissolve?.cancel();
    photo.alt = descriptions[index] || '';
    if (photo.src === source) return;
    if (reduce.matches || !photo.offsetWidth || !photo.animate) {
      photo.src = source;
      return;
    }
    const next = new Image();
    next.src = source;
    const swap = () => {
      if (revision !== photoRevision || !next.naturalWidth) return;
      if (reduce.matches || !photo.offsetWidth) {
        photo.src = source;
        return;
      }
      // Старое фото остаётся сверху, пока новое не отобразится.
      const prior = new Image();
      prior.className = 'photo-dissolve';
      prior.src = photo.src;
      prior.alt = '';
      prior.setAttribute('aria-hidden', 'true');
      photo.after(prior);
      photo.src = source;
      dissolve = prior.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 255,
        easing: 'ease-out'
      });
      dissolve.finished.then(
        () => prior.remove(),
        () => prior.remove()
      );
    };
    if (next.decode)
      next
        .decode()
        .then(swap)
        .catch(() => {});
    else if (next.complete) swap();
    else next.addEventListener('load', swap, { once: true });
  }
  services.forEach((item) => {
    job.add(new Option(serviceName(item), serviceName(item)));
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      services.forEach((other) => {
        if (other !== item) other.open = false;
      });
      showPhoto(Number(item.dataset.shot));
    });
    $('.request', item).addEventListener('click', (e) =>
      showBooking(serviceName(item), e.currentTarget)
    );
  });
  job.add(new Option('Проверка тормозов', 'Проверка тормозов'));
  // 5. Демонстрационная запись: черновик формируется локально.
  
  function message() {
    return [
      'Здравствуйте! Хочу записаться на обслуживание.',
      job.value ? 'Услуга — ' + job.value + '.' : 'Нужна консультация мастера.',
      car.value.trim() ? 'Автомобиль — ' + car.value.trim() : '',
      symptom.value.trim(),
      'Подскажите, когда можно приехать?'
    ]
      .filter(Boolean)
      .join('\n');
  }
  function updateLinks() {
    const msg = message();
    manual.hidden = true;
    manual.value = msg;
    $('.copy span').textContent = 'Скопировать текст';
  }
  let returnTo, catalogOption;
  // Открываем диалог и подставляем название выбранной услуги.
  function showBooking(name, trigger) {
    if (modal.open) return;
    closeNav();
    catalogOption?.remove();
    catalogOption = null;
    if (name && !Array.from(job.options).some((option) => option.value === name)) {
      catalogOption = new Option(name, name);
      job.add(catalogOption);
    }
    job.value = name || '';
    returnTo = trigger;
    updateLinks();
    modal.showModal();
    syncClock();
    modal.scrollTop = 0;
  }
  modal.addEventListener('close', () => {
    if (returnTo?.isConnected && !modal.open) returnTo.focus({ preventScroll: true });
    returnTo = null;
  });
  $('.book').addEventListener('click', (e) =>
    showBooking('', e.currentTarget)
  );
  document.addEventListener('click', (e) => {
    const row = e.target.closest?.('#price-list button[data-book-service]');
    const name = row?.dataset.bookService?.trim();
    if (name) showBooking(name, row);
  });
  // 6. Анимации появления при прокрутке: IntersectionObserver только запускает класс CSS с анимацией.
  // Контент виден даже без JS или анимаций.
  if ('IntersectionObserver' in window && !reduce.matches) {
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          reveal.unobserve(target);
          if (!reduce.matches) target.classList.add('studio-arrive');
        });
      },
      { rootMargin: '0px 0px -2% 0px' }
    );
    all(
      '#services .service-lead, #services .catalog, #contacts .contact-layout > div, #price-list .pb-heading'
    ).forEach((element) => reveal.observe(element));
  }
  reduce.addEventListener('change', () => {
    if (reduce.matches) dissolve?.finish();
  });
  // 7. События формы: обновление текста, закрытие и копирование.
  modal.addEventListener('input', updateLinks);
  $('.dismiss').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });
  $('.preview').addEventListener('click',()=>{manual.value=message();manual.hidden=false;$('#preview-status').textContent='Черновик готов. Данные не отправлены.';});
  $('.copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message());
      $('.copy span').textContent = 'Скопировано';
    } catch {
      manual.hidden = false;
      manual.focus();
      manual.select();
      let done = false;
      try {
        done = document.execCommand('copy');
      } catch {}
      if (done) manual.hidden = true;
      $('.copy span').textContent = done ? 'Скопировано' : 'Выделите и скопируйте';
    }
  });
})();
