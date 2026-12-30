// Прайс: получает данные из catalog-data.js, фильтрует и рисует строки.
(() => {
  'use strict';
  const section = document.querySelector('#price-list');
  if (!section) return;
  const get = (selector) => section.querySelector(selector);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  // 1. Загружаем данные и проверяем резервный режим.
  const catalog = window.AUTO_CATALOG;
  if (!catalog?.groups?.length) {
    get('.pb-footnote p').textContent =
      'Не удалось открыть список услуг. Обновите страницу.';
    return;
  }
  // 2. Связь между элементами каталога в HTML и JS.
  const filters = get('.pb-groups'),
    mobile = get('#pb-group');
  const query = get('#pb-query'),
    clear = get('.pb-clear'),
    results = get('#pb-results');
  const wheel = get('#pb-wheel'),
    more = get('.pb-more'),
    empty = get('.pb-empty');
  const all = { id: 'all', label: 'Все направления' };
  const pageSize = 8;
  const sizePattern = /(?:^|\s)[rр]\s*(1[3-9]|20)(?=\s|$)/i;
  const normalize = (value) =>
    String(value)
      .toLocaleLowerCase('ru')
      .replace(/ё/g, 'е')
      .replace(/[^a-zа-я0-9]+/g, ' ')
      .trim();
  const plural = new Intl.PluralRules('ru');
  const countText = (n) =>
    n +
    ' ' +
    ({ one: 'услуга', few: 'услуги', many: 'услуг' }[plural.select(n)] || 'услуг');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = all.id,
    limit = pageSize,
    transition;
  const sizes = new Set();
  // 3. Собираем все услуги в единый массив для поиска.
  const entries = catalog.groups.flatMap((group) =>
    group.services.map((service) => {
      Object.keys(service.sizes || {}).forEach((size) => sizes.add(size));
      return {
        group,
        service,
        words: normalize(group.label + ' ' + service.name.replace(/R13$/, '')).split(' ')
      };
    })
  );
  [...sizes]
    .sort((a, b) => +a.slice(1) - +b.slice(1))
    .forEach((size) => wheel.add(new Option(size, size)));
  [all, ...catalog.groups].forEach((group) => {
    const button = el('button', null, group.label);
    button.type = 'button';
    button.dataset.group = group.id;
    button.setAttribute('aria-controls', 'pb-results');
    filters.append(button);
    mobile.add(new Option(group.label, group.id));
  });

  // 4. Выбор направления, нормализация и совпадение поисковых слов.
  function select(id) {
    active = id;
    mobile.value = id;
    for (const button of filters.children) {
      button.setAttribute('aria-pressed', String(button.dataset.group === id));
    }
  }
  function matches(word, tokens) {
    return tokens.every((token) =>
      word.some(
        (term) =>
          term.includes(token) ||
          (token.length >= 5 &&
            term.startsWith(token.slice(0, -1)) &&
            term.length >= token.length - 1)
      )
    );
  }
  // 5. Создание одной строки прайса. Цена берётся из данных, а не вычисляется.
  function appendService(list, service) {
    const size = wheel.value;
    const name = service.sizes ? service.name.replace(/R13$/, size) : service.name;
    const amount = service.sizes ? service.sizes[size] || 'Уточнить' : service.price;
    const row = el('li', 'pb-row'),
      button = el('button', 'pb-row-btn');
    button.type = 'button';
    button.dataset.bookService = name;
    button.setAttribute(
      'aria-label',
      name +
        '. ' +
        amount +
        (service.note ? ' за ' + service.note : '') +
        '. Перейти к записи'
    );
    const title = el('span', 'pb-name', name);
    if (service.note) title.append(el('span', 'pb-unit', service.note));
    const arrow = el('span', 'pb-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.innerHTML =
      '<svg focusable="false" viewBox="0 0 16 16"><path d="M3 13 13 3M5 3h8v8"/></svg>';
    button.append(title, el('span', 'pb-amount', amount), arrow);
    row.append(button);
    list.append(row);
  }
  // 6. Перерисовка выдачи после фильтра, поиска или смены радиуса колёс.
  function render(animate = false) {
    const text = normalize(query.value),
      radius = text.match(sizePattern);
    if (radius) wheel.value = 'R' + radius[1];
    const tokens = text.replace(sizePattern, ' ').trim().split(/\s+/).filter(Boolean);
    const matchesNow = entries.filter(
      ({ group, service, words }) =>
        (active === all.id || active === group.id) &&
        (!radius || service.sizes) &&
        matches(words, tokens)
    );
    const page = matchesNow.slice(0, limit),
      fragment = document.createDocumentFragment();
    let last = null,
      list;
    for (const { group, service } of page) {
      if (group !== last) {
        const heading = el('h3', 'pb-group-title', group.label);
        heading.id = 'pb-list-' + group.id;
        list = el('ul', 'pb-rows');
        list.setAttribute('aria-labelledby', heading.id);
        fragment.append(heading, list);
        last = group;
      }
      appendService(list, service);
    }
    results.replaceChildren(fragment);
    clear.hidden = !query.value;
    empty.hidden = !!matchesNow.length;
    more.hidden = limit >= matchesNow.length;
    get('.pb-size').hidden = !page.some((item) => item.service.sizes);
    get('.pb-count').textContent =
      matchesNow.length > page.length
        ? 'Показано ' + page.length + ' из ' + matchesNow.length
        : countText(matchesNow.length);
    if (transition) transition.cancel();
    if (animate && !reduced.matches && results.animate && page.length) {
      transition = results.animate(
        [
          { opacity: 0.7, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'none' }
        ],
        { duration: 185, easing: 'cubic-bezier(.2,.7,.2,1)' }
      );
    }
  }

  function changeGroup(id) {
    select(id);
    limit = pageSize;
    render(true);
  }
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-group]');
    if (button) changeGroup(button.dataset.group);
  });
  // 7. Обработчики интерфейса: фильтр, поиск, очистка и «Показать ещё».
  mobile.addEventListener('change', () => changeGroup(mobile.value));
  query.addEventListener('input', () => {
    limit = pageSize;
    render();
  });
  clear.addEventListener('click', () => {
    query.value = '';
    limit = pageSize;
    render(true);
    query.focus();
  });
  get('.pb-reset').addEventListener('click', () => {
    query.value = '';
    changeGroup(all.id);
    query.focus();
  });
  wheel.addEventListener('change', () => {
    if (sizePattern.test(query.value)) {
      query.value = query.value.replace(
        sizePattern,
        (value) => (value.startsWith(' ') ? ' ' : '') + wheel.value
      );
    }
    render(true);
  });
  more.addEventListener('click', () => {
    const firstNew = limit;
    limit += pageSize;
    render();
    const next = results.querySelectorAll('[data-book-service]')[firstNew];
    if (next) next.focus({ preventScroll: true });
    if (
      next &&
      (next.getBoundingClientRect().top < 0 ||
        next.getBoundingClientRect().bottom > window.innerHeight)
    ) {
      next.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  });
  if (catalog.notice) get('.pb-footnote p').textContent = catalog.notice;
  select(all.id);
  render();
  get('[data-pb-app]').hidden = false;
})();
