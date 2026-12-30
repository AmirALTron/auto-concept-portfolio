/* The notice is informational. Closing it only suppresses repeat notices in
   this tab's session; it does not record consent or start a transaction. */
(() => {
  const storageKey = 'autoConcept.demo.v1.seen';
  let seenInPage = false;
  const hasSeen = () => {
    if (seenInPage) return true;
    try { return sessionStorage.getItem(storageKey) === '1'; }
    catch { return false; }
  };
  const rememberSeen = () => {
    seenInPage = true;
    try { sessionStorage.setItem(storageKey, '1'); }
    catch { /* The notice remains usable if browser storage is blocked. */ }
  };

  function init() {
    if (document.getElementById('demo-dialog')) return;
    const dialog = document.createElement('dialog');
    dialog.id = 'demo-dialog';
    dialog.className = 'demo-dialog';
    dialog.setAttribute('aria-labelledby', 'demo-title');
    dialog.setAttribute('aria-describedby', 'demo-intro');
    dialog.innerHTML = `
      <div class="demo-dialog-shell">
        <div class="demo-head">
          <span class="demo-kicker"><i aria-hidden="true"></i> О сайте</span>
          <h2 id="demo-title" tabindex="-1" autofocus>Демонстрационная версия<span>.</span></h2>
          <button type="button" class="demo-close" id="demo-close" aria-label="Закрыть предупреждение">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
        </div>
        <div class="demo-body" tabindex="0" role="region" aria-label="Информация о демонстрационной версии"><p id="demo-intro"><strong>Это самостоятельный проект для портфолио.</strong> Сайт не представляет действующий автосервис.</p><p>Цены, услуги и форма записи предназначены для демонстрации интерфейса. Нет оплаты, отправки заявок или передачи контактных данных.</p><p>Фотографии — иллюстрации из открытых фотобанков с соответствующими лицензиями.</p></div>
        <div class="demo-actions">
          <button type="button" id="demo-continue" class="demo-continue">Продолжить просмотр <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>
        </div>
      </div>`;
    // On browsers without native modal support, retain the static notice
    // and show the information inline rather than emulate a focus trap.
    if (typeof dialog.showModal !== 'function') {
      const strip = document.querySelector('.demo-strip');
      if (strip) {
        const fallback = dialog.querySelector('.demo-body').cloneNode(true);
        fallback.className = 'demo-inline';
        strip.append(fallback);
      }
      return;
    }
    document.body.append(dialog);

    const closeButton = dialog.querySelector('#demo-close');
    const continueButton = dialog.querySelector('#demo-continue');
    const heading = dialog.querySelector('#demo-title');
    const body = dialog.querySelector('.demo-body');
    let opener = null;
    let pendingDialog = null;

    function show(trigger = null, automatic = false) {
      if (dialog.open) return;
      const activeOther = [...document.querySelectorAll('dialog[open]')].find(item => item !== dialog);
      if (activeOther) {
        if (automatic && pendingDialog !== activeOther) {
          pendingDialog = activeOther;
          activeOther.addEventListener('close', () => {
            pendingDialog = null;
            if (!hasSeen()) show(null, true);
          }, {once: true});
        }
        return;
      }
      opener = trigger || document.activeElement;
      dialog.showModal();
      body.scrollTop = 0;
      // Put focus at the heading so long informational text can be read in order.
      heading.focus({preventScroll: true});
    }
    function dismiss() {
      rememberSeen();
      if (dialog.open) dialog.close();
    }

    closeButton.addEventListener('click', dismiss);
    continueButton.addEventListener('click', dismiss);
    dialog.addEventListener('cancel', rememberSeen);
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      rememberSeen();
      if (opener?.isConnected && opener !== document.body && opener !== document.documentElement &&
          typeof opener.focus === 'function' && !document.querySelector('dialog[open]')) {
        opener.focus({preventScroll: true});
      }
      opener = null;
    });
    document.querySelectorAll('[data-demo-open]').forEach(button => {
      button.hidden = false;
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', () => show(button));
    });

    if (!hasSeen()) show(null, true);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, {once: true});
  } else {
    init();
  }
})();
