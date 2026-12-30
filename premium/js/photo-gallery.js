// Фотогалерея первого экрана. Таймер не зависит от положения страницы.
function mountPhotoGallery(stage, images) {
  const interval = 5500; // Время показа фотографии, мс.
  const shots = [0, 1, 6, 5, 7]; // Индексы фотографий из index.html.
  const buttons = [...stage.querySelectorAll('[data-slide]')];
  const toggle = stage.querySelector('.play');
  const icon = toggle.querySelector('use');
  const caption = stage.querySelector('.photo-caption');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let playing = !reduce.matches;
  let blocked = false;
  let timer;
  let revision = 0;

  function schedule() {
    clearTimeout(timer);
    if (playing && !blocked && !document.hidden) {
      timer = setTimeout(() => select((current + 1) % shots.length), interval);
    }
  }

  // Новая фотография накладывается поверх предыдущей после загрузки.
  async function select(index) {
    clearTimeout(timer);
    const token = ++revision;
    const next = images[shots[index]];
    if (!next) return;
    if (next.decode) {
      try { await next.decode(); }
      catch { if (token === revision) schedule(); return; }
    }
    if (token !== revision) return;
    const previous = images[shots[current]];
    images.forEach(img => img.classList.remove('is-previous', 'is-active'));
    if (next !== previous) previous.classList.add('is-previous');
    next.classList.add('is-active');
    current = index;
    buttons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    caption.textContent = buttons[index].textContent.trim();
    schedule();
  }

  function updateToggle() {
    const label = playing ? 'Приостановить смену фотографий' : 'Возобновить смену фотографий';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    icon.setAttribute('href', playing ? '#pause' : '#play');
    schedule();
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => select(index)));
  toggle.addEventListener('click', () => {
    playing = !playing;
    updateToggle();
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) playing = false;
    updateToggle();
  });
  document.addEventListener('visibilitychange', schedule);
  updateToggle();
  return { setBlocked(value) { blocked = value; schedule(); } };
}
