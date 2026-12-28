// DR Usługi – interakcje strony (bez bibliotek)
(function () {
  // ---- Usługi (treść zakładek) ----
  var SERVICES = [
    { title: 'Przeglądy okresowe', text: 'Planowe przeglądy zgodne z harmonogramem i dokumentacją producenta – mniej nieplanowanych przestojów.', points: ['Kontrola układów mechanicznych, elektrycznych i hydraulicznych', 'Wymiana olejów, filtrów i materiałów eksploatacyjnych', 'Protokół z przeglądu i lista zaleceń'], kind: 'Przegląd' },
    { title: 'Diagnostyka i usuwanie awarii', text: 'Szybka reakcja, gdy turbina zgłasza błąd lub stoi. Szukam przyczyny, nie tylko objawu.', points: ['Analiza kodów błędów i danych ze sterownika', 'Lokalizacja usterki na miejscu', 'Naprawa lub plan naprawy z wyceną'], kind: 'Awaria' },
    { title: 'Mechanika i hydraulika', text: 'Serwis kluczowych podzespołów napędu i układów hydraulicznych.', points: ['Przekładnie, łożyska, hamulce i układ yaw', 'Układy hydrauliczne – szczelność i ciśnienia', 'Smarowanie i kontrola zużycia'], kind: 'Inne' },
    { title: 'Elektryka i automatyka', text: 'Instalacje elektryczne, czujniki i sterowanie turbiny.', points: ['Pomiary i kontrola połączeń elektrycznych', 'Czujniki, przetworniki i układy sterowania', 'Uruchomienie i testy po naprawie'], kind: 'Inne' },
    { title: 'Inspekcje łopat i wieży', text: 'Ocena stanu łopat, wieży i połączeń konstrukcyjnych.', points: ['Oględziny łopat i dokumentacja zdjęciowa', 'Kontrola wieży i platform', 'Zalecenia dotyczące dalszych napraw'], kind: 'Przegląd' },
    { title: 'Momentowanie połączeń', text: 'Kontrola i dokręcanie połączeń śrubowych zgodnie ze specyfikacją.', points: ['Połączenia sekcji wieży, łopat i gondoli', 'Praca kalibrowanymi narzędziami', 'Protokół z wartościami momentów'], kind: 'Przegląd' }
  ];
  var CHECK = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3A5A40" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>';

  var tabsEl = document.getElementById('serviceTabs');
  var current = 0;

  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  SERVICES.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tab';
    b.setAttribute('role', 'tab');
    b.id = 'tab-' + i;
    b.innerHTML = '<span class="tab__n">' + pad(i + 1) + '</span><span>' + esc(s.title) + '</span>';
    b.addEventListener('click', function () { showService(i); });
    tabsEl.appendChild(b);
  });

  // Strzałki góra/dół między zakładkami
  tabsEl.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    var next = (current + (e.key === 'ArrowDown' ? 1 : -1) + SERVICES.length) % SERVICES.length;
    showService(next);
    document.getElementById('tab-' + next).focus();
  });

  function showService(i) {
    current = i;
    var s = SERVICES[i];
    Array.prototype.forEach.call(tabsEl.children, function (b, j) {
      b.setAttribute('aria-selected', j === i ? 'true' : 'false');
      b.tabIndex = j === i ? 0 : -1;
    });
    document.getElementById('servicePanel').setAttribute('aria-labelledby', 'tab-' + i);
    document.getElementById('svcNum').textContent = pad(i + 1);
    document.getElementById('svcTitle').textContent = s.title;
    document.getElementById('svcText').textContent = s.text;
    document.getElementById('svcPoints').innerHTML = s.points.map(function (p) { return '<li>' + CHECK + '<span>' + esc(p) + '</span></li>'; }).join('');
  }
  showService(0);

  document.getElementById('svcOrder').addEventListener('click', function () {
    setKind(SERVICES[current].kind);
  });

  // ---- FAQ (akordeon) ----
  var faqItems = document.querySelectorAll('.faq__item');
  faqItems.forEach(function (item) {
    var btn = item.querySelector('.faq__q');
    btn.addEventListener('click', function () {
      var wasOpen = btn.getAttribute('aria-expanded') === 'true';
      faqItems.forEach(function (other) {
        other.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq__q span').textContent = '+';
        other.querySelector('.faq__a').hidden = true;
      });
      if (!wasOpen) {
        btn.setAttribute('aria-expanded', 'true');
        btn.querySelector('span').textContent = '−';
        item.querySelector('.faq__a').hidden = false;
      }
    });
  });

  // ---- Formularz ----
  var chips = document.querySelectorAll('#kindChips .chip');
  var kindInput = document.getElementById('kindInput');
  function setKind(kind) {
    chips.forEach(function (c) {
      var on = c.dataset.kind === kind;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    kindInput.value = kind;
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { setKind(c.dataset.kind); }); });

  var form = document.getElementById('contactForm');
  var thanks = document.getElementById('thanks');
  var errorEl = document.getElementById('formError');
  var submitBtn = document.getElementById('submitBtn');

  function showError(msg) { errorEl.textContent = msg; errorEl.hidden = false; }
  function showThanks() { form.hidden = true; thanks.hidden = false; form.reset(); setKind('Awaria'); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorEl.hidden = true;
    if (!form.checkValidity()) {
      showError('Uzupełnij imię lub nazwę firmy, telefon i zaznacz zgodę na przetwarzanie danych.');
      var bad = form.querySelector(':invalid'); if (bad) bad.focus();
      return;
    }
    var endpoint = form.getAttribute('action');
    // Tryb podglądu: dopóki nie ustawiono prawdziwego adresu wysyłki, tylko pokazujemy podziękowanie.
    if (!endpoint || endpoint.indexOf('[') === 0) {
      console.warn('Formularz nie jest jeszcze podłączony – ustaw action w index.html (patrz CLAUDE.md).');
      showThanks();
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = 'Wysyłanie…';
    fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); showThanks(); })
      .catch(function () { showError('Nie udało się wysłać zgłoszenia. Zadzwoń lub napisz bezpośrednio – dane kontaktowe obok.'); })
      .then(function () { submitBtn.disabled = false; submitBtn.textContent = 'Wyślij zgłoszenie'; });
  });

  document.getElementById('againBtn').addEventListener('click', function () {
    thanks.hidden = true; form.hidden = false;
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
