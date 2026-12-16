/* EquiBill – kleine Demo-Logik für alle Seiten (Datenbank und Login bei Supabase, sonst keine Übertragung an Server)
   1) Mobiles Menü   2) Kategorie-Filter im Shop   3) Warenkorb (lokal im Browser) und Demo-Kasse   4) Effekte
   5) Sortiment-Navigation (Shop)   6) Software-Seite: Tabs, abspielende Mockups, interaktive Demo
   7) Produktseiten: Galerie „Papierstapel“   8) Preise und Verfügbarkeit aus der Datenbank (Supabase)
   9) Konto: Anmelden, Registrieren, Mein Konto (Supabase Auth)   10) Verwaltung (admin.html, nur Rolle admin)
   11) Einwilligung Statistik: Hinweis, Entscheidung speichern, Widerruf über „Datenschutz-Einstellungen“
   12) Statistik: sechs Ereignisse (mit Bonus begin_checkout sieben) an die Tabelle ereignisse senden – nur nach dem Ja
   13) Chat: Fragen an die Supabase-Funktion „chat“ (Tag 53), nur nach „Verstanden“
   8b) Banner: Hinweisstreifen oben auf Start-, Software-, Shop- und Produktseiten (CMS light, aus der Sicht banner_aktuell)
   Jeder Teil prüft, ob seine Elemente auf der aktuellen Seite vorkommen.
   Ohne JavaScript bleibt alles nutzbar: das Menü ist ein <details>-Element,
   alle Produkte sind sichtbar. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* ---------- 1) Mobiles Menü ---------- */
  var menu = document.querySelector('.nav-mobile');
  var desktopQuery = window.matchMedia('(min-width: 1240px)'); // ab hier gilt die Desktop-Navigation (gleicher Wert wie in css/style.css)

  function closeMenu(returnFocus) {
    if (!menu || !menu.open) { return; }
    menu.open = false;
    if (returnFocus) { menu.querySelector('summary').focus(); }
  }

  if (menu) {
    // Tipp auf einen Menüpunkt: Menü schließt, die Seite springt zum Abschnitt
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { closeMenu(false); });
    });
    // Escape-Taste schließt das Menü und gibt den Fokus an „Menü“ zurück
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeMenu(true); }
    });
    // Tipp außerhalb des Menüs schließt es
    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target)) { closeMenu(false); }
    });
    // Wechsel auf Desktopbreite (z. B. Tablet drehen): offenes Menü zurücksetzen
    desktopQuery.addEventListener('change', function (e) {
      if (e.matches) { closeMenu(false); }
    });
  }

  /* ---------- 2) Shop-Filter ---------- */
  var products = document.querySelectorAll('.product');
  var filterButtons = document.querySelectorAll('.filter button');
  var toast = document.getElementById('toast');
  var toastTimer;

  // Kurze Meldung unten; das Element hat role="status", Screenreader sagen den Text an
  function showToast(text) {
    if (!toast) { return; }
    toast.textContent = text;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 3200);
  }

  function applyFilter(category) {
    products.forEach(function (p) {
      p.hidden = !(category === 'all' || p.getAttribute('data-category') === category);
    });
    filterButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === category));
    });
  }

  filterButtons.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
  });
  // Kategorie-Karten und Footer-Links setzen den Filter und springen zum Shop
  document.querySelectorAll('a[data-filter]').forEach(function (a) {
    a.addEventListener('click', function () { applyFilter(a.getAttribute('data-filter')); });
  });
  // Links von anderen Seiten (z. B. Fuß: shop.html?kategorie=tools) öffnen den Shop gefiltert
  var startCategory = new URLSearchParams(window.location.search).get('kategorie');
  if (products.length && /^(software|tools|design)$/.test(startCategory || '')) { applyFilter(startCategory); }

  /* ---------- 2b) Eingabe-Regeln für Formulare (Konto und Demo-Kasse) ---------- */
  /* ---- Eingabe-Regeln (16.12.2026): Datentyp, Länge und Format je Feld, an EINER Stelle ----
     Dieselben Regeln gelten beim Absenden und beim Verlassen eines Feldes, im Konto (Abschnitt 9) UND in der Demo-Kasse (3c). Sie ersetzen nicht die Prüfung
     in der Datenbank (Zugriffsregeln, Check-Regeln), sondern fangen Tippfehler früh ab.
     Anmelden prüft das Passwort bewusst NICHT auf Form: Bestehende Konten dürfen sich immer anmelden. */
  var K_PLZ = { DE: /^(?!00000)\d{5}$/, AT: /^[1-9]\d{3}$/, CH: /^[1-9]\d{3}$/ };   // Ziffern, je Land 5 bzw. 4 Stellen
  var K_EMAIL = /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
  var K_NAME = /^[\p{L}\p{M}]+(?:[ '’.-][\p{L}\p{M}]+)*$/u;                          // Buchstaben, dazwischen Leerzeichen ' . -
  var K_STRASSE = /^[\p{L}\p{M}0-9][\p{L}\p{M}0-9 .'’()\/-]*$/u;
  var K_HAUSNR = /^[1-9]\d{0,3}\s?[A-Za-z]?(?:\s?[-\/]\s?[1-9]\d{0,3}\s?[A-Za-z]?)?$/;   // 12, 12a, 12-14, 12/3
  var K_ORT = /^[\p{L}\p{M}][\p{L}\p{M}0-9 .'’()\/-]*$/u;
  var K_FIRMA = /^[^\u0000-\u001F<>]+$/;                                              // keine Steuerzeichen, keine spitzen Klammern

  var kLaenge = function (wert, min, max, was) {
    if (wert.length < min) { return 'Bitte gib ' + was + ' ein (mindestens ' + min + ' Zeichen).'; }
    if (wert.length > max) { return was.charAt(0).toUpperCase() + was.slice(1) + ' ist zu lang (höchstens ' + max + ' Zeichen).'; }
    return '';
  };
  var kNameRegel = function (was) {
    return function (roh) {
      var w = roh.trim();
      var l = kLaenge(w, 2, 100, was);
      if (l) { return l; }
      if (!K_NAME.test(w)) { return 'Bitte nur Buchstaben, Leerzeichen, Bindestrich oder Apostroph (keine Ziffern oder Sonderzeichen).'; }
      return '';
    };
  };
  var kEmailRegel = function (roh) {
    var w = roh.trim();
    if (!w) { return 'Bitte gib deine E-Mail-Adresse ein.'; }
    if (w.length > 120) { return 'Die E-Mail-Adresse ist zu lang (höchstens 120 Zeichen).'; }
    if (w.indexOf('..') !== -1 || w.split('@')[0].length > 64 || !K_EMAIL.test(w)) {
      return 'Bitte gib eine gültige E-Mail-Adresse ein, z. B. name@domain.de (ohne Leerzeichen, mit @ und Endung).';
    }
    return '';
  };
  var kPasswortNeuRegel = function (w) {
    if (w.length < 8) { return 'Das Passwort braucht mindestens 8 Zeichen.'; }
    if (w.length > 72 || new TextEncoder().encode(w).length > 72) { return 'Das Passwort ist zu lang (höchstens 72 Bytes; Umlaute zählen doppelt).'; }
    if (w !== w.trim()) { return 'Das Passwort darf nicht mit einem Leerzeichen beginnen oder enden.'; }
    if (!/\p{L}/u.test(w) || !/\d/.test(w)) { return 'Das Passwort braucht mindestens einen Buchstaben und eine Ziffer.'; }
    return '';
  };
  var kRegelnAnmelden = {
    email: kEmailRegel,
    passwort: function (w) { return !w ? 'Bitte gib dein Passwort ein.' : (w.length > 72 ? 'Das Passwort ist zu lang.' : ''); }
  };
  var kRegelnRegistrieren = {
    vorname: kNameRegel('deinen Vornamen'),
    nachname: kNameRegel('deinen Nachnamen'),
    email: kEmailRegel,
    passwort: kPasswortNeuRegel
  };
  var kRegelnAdresse = {
    firma: function (roh) {
      var w = roh.trim();
      if (!w) { return ''; }   // optional
      return kLaenge(w, 2, 100, 'den Namen des Stalls oder der Firma') || (K_FIRMA.test(w) ? '' : 'Bitte keine Steuerzeichen oder spitzen Klammern verwenden.');
    },
    strasse: function (roh) {
      var w = roh.trim();
      return kLaenge(w, 2, 100, 'die Straße') || ((K_STRASSE.test(w) && /\p{L}/u.test(w)) ? '' : 'Bitte gib einen Straßennamen mit Buchstaben ein.');
    },
    hausnummer: function (roh) {
      var w = roh.trim();
      if (!w) { return 'Bitte gib die Hausnummer ein.'; }
      return (w.length <= 10 && K_HAUSNR.test(w)) ? '' : 'Bitte eine Hausnummer wie 12, 12a oder 12-14 eingeben.';
    },
    postleitzahl: function (roh, felder) {
      var land = K_PLZ[felder.land.value] ? felder.land.value : 'DE';
      return K_PLZ[land].test(roh.trim()) ? '' : (land === 'DE' ? 'Die PLZ hat in Deutschland 5 Ziffern (nicht 00000).' : 'Die PLZ hat in Österreich und der Schweiz 4 Ziffern.');
    },
    ort: function (roh) {
      var w = roh.trim();
      return kLaenge(w, 2, 100, 'den Ort') || ((K_ORT.test(w) && /\p{L}/u.test(w)) ? '' : 'Bitte gib einen Ort mit Buchstaben ein.');
    }
  };

  /* ---------- 3) Warenkorb (Demo, lokal im Browser) ----------
     Gespeichert wird nur eine Artikelliste im localStorage dieses Browsers, keine persönlichen Daten:
       [{ "name": "Tournament Planner", "cents": 2900, "monthly": false, "qty": 1 }]
     - Gespeichert wird erst, wenn jemand etwas hineinlegt; ein leerer Warenkorb wird ganz gelöscht.
     - Name und Preis kommen aus dem HTML (keine Produktliste im Skript):
       [data-cart-product] → [data-cart-name] und <data data-cart-price value="Cent">;
       data-cart-interval="monat" = Abo-Preis; data-cart-variant hängt z. B. „Basic“ an den Namen.
     - Gerechnet wird in Cent (ganze Zahlen, keine Rundungsfehler), angezeigt deutsch: 19,99 €. */
  var CART_KEY = 'equibill-warenkorb';
  var MAX_QTY = 99;
  var cartCounters = document.querySelectorAll('[data-cart-count]');
  var euroFormat = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

  function formatCents(cents) { return euroFormat.format(cents / 100); }

  // Nur Einträge mit erwarteter Form übernehmen (schützt vor kaputten oder manipulierten Daten)
  function isValidItem(item) {
    return !!item && typeof item.name === 'string' && item.name.length > 0 && item.name.length <= 120 &&
      Number.isInteger(item.cents) && item.cents >= 0 && item.cents <= 10000000 &&
      typeof item.monthly === 'boolean' &&
      Number.isInteger(item.qty) && item.qty >= 1 && item.qty <= MAX_QTY;
  }

  function readCart() {
    var raw = null;
    try { raw = window.localStorage.getItem(CART_KEY); } catch (e) { return []; }
    if (!raw) { return []; }
    try {
      var data = JSON.parse(raw);
      if (!Array.isArray(data)) { return []; }
      return data.filter(isValidItem).map(function (i) {
        return { name: i.name, cents: i.cents, monthly: i.monthly, qty: i.qty }; // nur bekannte Felder
      });
    } catch (e) { return []; }
  }

  // Speichert die Liste; ist sie leer, wird der Eintrag ganz entfernt. Rückgabe: hat es geklappt?
  function writeCart(items) {
    try {
      if (items.length) { window.localStorage.setItem(CART_KEY, JSON.stringify(items)); }
      else { window.localStorage.removeItem(CART_KEY); }
      return true;
    } catch (e) { return false; }
  }

  function countItems(items) { return items.reduce(function (sum, i) { return sum + i.qty; }, 0); }

  function updateCounters(items) {
    var n = String(countItems(items));
    cartCounters.forEach(function (c) { c.textContent = n; if (c.classList.contains('header-cart__count')) { c.hidden = (n === '0'); } });
  }

  function articleWord(n) { return n === 1 ? '1 Artikel' : n + ' Artikel'; }

  // Artikel aus dem umgebenden HTML-Abschnitt lesen
  function itemFromHtml(product) {
    var nameEl = product.querySelector('[data-cart-name]');
    var priceEl = product.querySelector('[data-cart-price]');
    if (!nameEl || !priceEl) { return null; }
    var name = nameEl.textContent.replace(/\s+/g, ' ').trim();
    var variant = product.getAttribute('data-cart-variant');
    if (variant) { name += ' – ' + variant; }
    var item = {
      name: name,
      cents: parseInt(priceEl.getAttribute('value'), 10),
      monthly: priceEl.getAttribute('data-cart-interval') === 'monat',
      qty: 1
    };
    return isValidItem(item) ? item : null;
  }

  document.querySelectorAll('[data-cart-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var product = btn.closest('[data-cart-product]');
      var item = product ? itemFromHtml(product) : null;
      if (!item) { showToast('Dieser Artikel konnte nicht in den Warenkorb gelegt werden.'); return; }
      var items = readCart();
      var existing = items.filter(function (i) { return i.name === item.name && i.cents === item.cents && i.monthly === item.monthly; })[0];
      if (existing) {
        if (existing.qty >= MAX_QTY) { showToast('Mehr als ' + MAX_QTY + ' Stück sind nicht möglich.'); return; }
        existing.qty += 1;
      } else {
        items.push(item);
      }
      if (!writeCart(items)) {
        showToast('Der Warenkorb kann in diesem Browser nicht gespeichert werden, z. B. im privaten Modus.');
        return;
      }
      updateCounters(items);
      showToast('„' + item.name + '“ liegt im Warenkorb. Insgesamt ' + articleWord(countItems(items)) + '.');
      // Statistik (Abschnitt 12): erst zählen, wenn der Artikel wirklich im Warenkorb liegt
      statistikMelden('add_to_cart', {
        produkt: item.name, menge: 1,
        einmalig_cent: item.monthly ? 0 : item.cents, monatlich_cent: item.monthly ? item.cents : 0
      });
    });
  });

  // Zähler beim Laden aus dem Speicher setzen (nur lesen, legt nichts an)
  updateCounters(readCart());

  /* 3b) Seite warenkorb.html: Liste, Menge ändern, Entfernen, Summen.
     Alle Texte werden mit textContent gesetzt, nie als HTML (sicher auch bei manipulierten Daten).
     Die Seite hat vier Schritte: cart (Warenkorb) → form (Angaben) → review (Prüfen) → done (Fertig).
     showStep() blendet jeweils genau einen Bereich ein. */
  var cartPage = document.querySelector('[data-cart]');
  var renderCart = function () {};
  if (cartPage) {
    var listEl = cartPage.querySelector('[data-cart-list]');
    var contentEl = cartPage.querySelector('[data-cart-content]');
    var emptyEl = cartPage.querySelector('[data-cart-empty]');
    var doneEl = cartPage.querySelector('[data-cart-done]');
    var onceRow = cartPage.querySelector('[data-cart-total-once]');
    var monthlyRow = cartPage.querySelector('[data-cart-total-monthly]');
    var stepsEl = cartPage.querySelector('[data-checkout-steps]');
    var formEl = cartPage.querySelector('[data-checkout]');
    var reviewEl = cartPage.querySelector('[data-checkout-review]');
    var step = 'cart';

    function el(tag, className, text) {
      var node = document.createElement(tag);
      if (className) { node.className = className; }
      if (text !== undefined) { node.textContent = text; }
      return node;
    }

    function qtyButton(label, symbol, action, index, disabled) {
      var b = el('button', 'cart__qty-btn', symbol);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.setAttribute('data-action', action);
      b.setAttribute('data-index', String(index));
      b.disabled = disabled;
      return b;
    }

    // Einmalige Preise und Abo-Preise getrennt summieren (in Cent)
    function sumCart(items) {
      var t = { once: 0, monthly: 0 };
      items.forEach(function (i) { if (i.monthly) { t.monthly += i.cents * i.qty; } else { t.once += i.cents * i.qty; } });
      return t;
    }

    // Kurzliste (Name, Menge, Zeilensumme) und Summen für Kasse und Prüfseite
    function fillMini(listNode, totalsNode, items) {
      if (!listNode || !totalsNode) { return; }
      listNode.textContent = '';
      items.forEach(function (item) {
        var li = el('li');
        li.appendChild(el('span', '', item.qty + ' × ' + item.name));
        li.appendChild(el('b', '', formatCents(item.cents * item.qty) + (item.monthly ? ' / Monat' : '')));
        listNode.appendChild(li);
      });
      var t = sumCart(items);
      totalsNode.textContent = '';
      function row(label, value) {
        var d = el('div');
        d.appendChild(el('dt', '', label));
        d.appendChild(el('dd', '', value));
        totalsNode.appendChild(d);
      }
      if (t.once > 0 || t.monthly === 0) { row('Einmalig', formatCents(t.once)); }
      if (t.monthly > 0) { row('Monatlich', formatCents(t.monthly) + ' / Monat'); }
      row('Versandkosten', formatCents(0));
    }

    renderCart = function () {
      var items = readCart();
      updateCounters(items);
      listEl.textContent = '';
      if (step === 'done') { return; }          // nach der Demo-Bestellung bleibt die Bestätigung stehen
      // Wird der Warenkorb während der Kasse leer (z. B. in einem anderen Tab), zurück zum Warenkorb
      if (items.length === 0 && step !== 'cart') { showStep('cart'); return; }

      items.forEach(function (item, index) {
        var line = item.cents * item.qty;
        var suffix = item.monthly ? ' / Monat' : '';

        var li = el('li', 'cart__item');
        var info = el('div', 'cart__info');
        info.appendChild(el('p', 'cart__name', item.name));
        info.appendChild(el('p', 'cart__unit', formatCents(item.cents) + (item.monthly ? ' pro Monat' : ' je Stück')));

        var qty = el('div', 'cart__qty');
        qty.setAttribute('role', 'group');
        qty.setAttribute('aria-label', 'Menge von ' + item.name);
        qty.appendChild(qtyButton('Menge von ' + item.name + ' verringern', '−', 'dec', index, item.qty <= 1));
        qty.appendChild(el('span', 'cart__qty-value', String(item.qty)));
        qty.appendChild(qtyButton('Menge von ' + item.name + ' erhöhen', '+', 'inc', index, item.qty >= MAX_QTY));

        var remove = el('button', 'cart__remove', 'Entfernen');
        remove.type = 'button';
        remove.setAttribute('aria-label', item.name + ' entfernen');
        remove.setAttribute('data-action', 'remove');
        remove.setAttribute('data-index', String(index));

        li.appendChild(info);
        li.appendChild(qty);
        li.appendChild(el('p', 'cart__line', formatCents(line) + suffix));
        li.appendChild(remove);
        listEl.appendChild(li);
      });

      var t = sumCart(items);
      onceRow.hidden = t.once === 0 && t.monthly > 0;
      monthlyRow.hidden = t.monthly === 0;
      onceRow.querySelector('dd').textContent = formatCents(t.once);
      monthlyRow.querySelector('dd').textContent = formatCents(t.monthly) + ' / Monat';

      // Kurzübersichten in Kasse und Prüfschritt aktuell halten
      fillMini(cartPage.querySelector('[data-checkout-mini]'), cartPage.querySelector('[data-checkout-totals]'), items);
      fillMini(cartPage.querySelector('[data-review-items]'), cartPage.querySelector('[data-review-totals]'), items);

      if (step === 'cart') { showStep('cart'); }
    };

    // Genau einen Schritt einblenden, Fortschrittsanzeige setzen, optional Fokus setzen
    function showStep(name, focusTarget) {
      step = name;
      var hasItems = readCart().length > 0;
      contentEl.hidden = !(name === 'cart' && hasItems);
      emptyEl.hidden = !(name === 'cart' && !hasItems);
      if (formEl) { formEl.hidden = name !== 'form'; }
      if (reviewEl) { reviewEl.hidden = name !== 'review'; }
      doneEl.hidden = name !== 'done';
      if (stepsEl) {
        stepsEl.hidden = name === 'cart' && !hasItems;
        stepsEl.querySelectorAll('[data-step]').forEach(function (li) {
          if (li.getAttribute('data-step') === name) { li.setAttribute('aria-current', 'step'); }
          else { li.removeAttribute('aria-current'); }
        });
      }
      if (focusTarget) {
        focusTarget.focus();
        // Bereich sichtbar machen (ruhig, ohne Animation bei „Bewegung reduzieren“)
        cartPage.scrollIntoView({ block: 'start' });
      }
    }

    // Ein Klick-Empfänger für die ganze Liste (die Zeilen werden neu aufgebaut)
    listEl.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-action]');
      if (!btn) { return; }
      var items = readCart();
      var index = parseInt(btn.getAttribute('data-index'), 10);
      var item = items[index];
      if (!item) { renderCart(); return; }
      var action = btn.getAttribute('data-action');
      var message;
      if (action === 'inc' && item.qty < MAX_QTY) { item.qty += 1; message = 'Menge von „' + item.name + '“: ' + item.qty + '.'; }
      else if (action === 'dec' && item.qty > 1) { item.qty -= 1; message = 'Menge von „' + item.name + '“: ' + item.qty + '.'; }
      else if (action === 'remove') { items.splice(index, 1); message = '„' + item.name + '“ wurde entfernt.'; }
      else { return; }
      if (!writeCart(items)) { showToast('Der Warenkorb kann in diesem Browser nicht gespeichert werden.'); return; }
      renderCart();
      showToast(message);
      // Statistik (Abschnitt 12): „+“ zählt als hineingelegt, „−“ und „Entfernen“ als herausgenommen (mit Stückzahl)
      if (action === 'inc') {
        statistikMelden('add_to_cart', {
          produkt: item.name, menge: 1,
          einmalig_cent: item.monthly ? 0 : item.cents, monatlich_cent: item.monthly ? item.cents : 0
        });
      } else {
        statistikMelden('remove_from_cart', { produkt: item.name, menge: action === 'dec' ? 1 : item.qty });
      }
      // Tastaturfokus sinnvoll zurücksetzen, weil die Zeilen neu aufgebaut wurden
      var target = null;
      if (action === 'remove') {
        target = listEl.querySelector('[data-action="remove"][data-index="' + Math.min(index, items.length - 1) + '"]') ||
                 emptyEl.querySelector('a');
      } else {
        target = listEl.querySelector('[data-action="' + action + '"][data-index="' + index + '"]:not(:disabled)') ||
                 listEl.querySelector('[data-index="' + index + '"][data-action]:not(:disabled)');
      }
      if (target) { target.focus(); }
    });

    /* 3c) Demo-Kasse: Angaben, Zahlungsart, Prüfen, simulierte Zahlung, Bestätigung.
       Seit 03.12.2026 (Bonus Tag 48, datenmodell.md Kap. 22.9): „Zahlungspflichtig bestellen (Demo)“ ruft die
       Datenbankfunktion bestellung_anlegen auf. Geschickt werden NUR Produktnamen, Mengen und die Rechnungsangaben,
       keine Preise: Preise, Steuer und Summen rechnet die Datenbank. Sie gibt die Bestellnummer und die Summe zurück.
       Angemeldet: Die Bestellung gehört zum eigenen Konto; sonst ist sie eine Gastbestellung.
       Datenschutz: nur erfundene Testdaten (Hinweis im Formular). Nichts davon kommt in den localStorage. Die
       Zahlungsart wird nicht übertragen, die Zahlung bleibt simuliert. Karten- oder Kontodaten werden nie abgefragt.
       Nach der Bestellung werden Formular, Variable „order“ und Warenkorb geleert. */
    if (formEl && reviewEl) {
      var order = null;                       // geprüfte Angaben, nur im Arbeitsspeicher
      var triedSubmit = false;                // Fehler erst nach dem ersten Absenden live aktualisieren
      var errorBox = formEl.querySelector('[data-checkout-errors]');
      var errorList = formEl.querySelector('[data-checkout-error-list]');
      var consent = reviewEl.querySelector('[data-review-consent]');
      var consentError = document.getElementById('rv-zustimmung-fehler');
      var orderBtn = reviewEl.querySelector('[data-checkout-order]');
      var statusEl = reviewEl.querySelector('[data-review-status]');
      var LAENDER = { DE: 'Deutschland', AT: 'Österreich', CH: 'Schweiz' };   // Ländercodes wie in der Datenbank
      var kontoHinweis = reviewEl.querySelector('[data-review-konto]');

      // Zustimmung zum vorzeitigen Erlöschen des Widerrufsrechts (Beispiel, widerruf.html#erloeschen).
      // "vorlagen" erscheint bei einmaligen Artikeln, "abo" bei Tarifen von EquiBill Manage; sichtbar = Pflicht.
      // Die Zustimmung wird nirgends gespeichert und nicht an die Datenbank übertragen.
      var verzichtBereiche = Array.prototype.slice.call(reviewEl.querySelectorAll('[data-waiver]'));
      var VERZICHT_FEHLER = {
        vorlagen: 'Bitte stimme zu, damit wir die digitalen Vorlagen sofort bereitstellen können.',
        abo: 'Bitte bestätige, dass EquiBill Manage sofort beginnen soll.'
      };
      function verzichtVorbereiten(artikel) {
        verzichtBereiche.forEach(function (bereich) {
          var art = bereich.getAttribute('data-waiver');
          var noetig = artikel.some(function (it) { return art === 'abo' ? it.monthly : !it.monthly; });
          var box = bereich.querySelector('[data-waiver-box]');
          bereich.hidden = !noetig;
          box.checked = false;
          box.setAttribute('aria-invalid', 'false');
          bereich.querySelector('[data-waiver-error]').textContent = '';
        });
      }
      // Gibt das erste sichtbare, nicht angehakte Häkchen zurück (mit Fehlermeldung) oder null
      function verzichtPruefen() {
        var ersterFehler = null;
        verzichtBereiche.forEach(function (bereich) {
          var box = bereich.querySelector('[data-waiver-box]');
          if (bereich.hidden || box.checked) { return; }
          bereich.querySelector('[data-waiver-error]').textContent = VERZICHT_FEHLER[bereich.getAttribute('data-waiver')];
          box.setAttribute('aria-invalid', 'true');
          if (!ersterFehler) { ersterFehler = box; }
        });
        return ersterFehler;
      }
      verzichtBereiche.forEach(function (bereich) {
        var box = bereich.querySelector('[data-waiver-box]');
        box.addEventListener('change', function () {
          if (box.checked) { bereich.querySelector('[data-waiver-error]').textContent = ''; box.setAttribute('aria-invalid', 'false'); }
        });
      });

      // Regeln je Feld: dieselbe Tabelle wie im Konto (Abschnitt 2b); nur die PLZ heißt hier „plz“.
      // Reihenfolge = Reihenfolge der Fehlermeldungen. „firma“ ist optional (leer ist erlaubt).
      var KASSE_REGELN = {
        vorname: kRegelnRegistrieren.vorname,
        nachname: kRegelnRegistrieren.nachname,
        firma: kRegelnAdresse.firma,
        email: kEmailRegel,
        strasse: kRegelnAdresse.strasse,
        hausnummer: kRegelnAdresse.hausnummer,
        plz: kRegelnAdresse.postleitzahl,
        ort: kRegelnAdresse.ort
      };

      function value(name) { return (formEl.elements[name].value || '').trim(); }

      // Ein Feld prüfen; Rückgabe: Fehlermeldung oder ''
      function checkField(name) {
        // Die PLZ-Regel liest das Land aus einem Feld namens „land“ (passt hier wie im Konto)
        return KASSE_REGELN[name](formEl.elements[name].value, formEl.elements);
      }

      function showFieldError(name, msg) {
        var input = formEl.elements[name];
        var errEl = document.getElementById('co-' + name + '-fehler');
        if (input.setAttribute) { input.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
        if (errEl) { errEl.textContent = msg; }
      }

      // Alle Felder prüfen, Fehler anzeigen; Rückgabe: Liste der Fehler
      function validate() {
        var errors = [];
        Object.keys(KASSE_REGELN).forEach(function (name) {
          var msg = checkField(name);
          showFieldError(name, msg);
          if (msg) { errors.push({ id: 'co-' + name, msg: msg }); }
        });
        var paymentMsg = formEl.elements.zahlung.value ? '' : 'Bitte wähle eine Zahlungsart.';
        document.getElementById('co-zahlung-fehler').textContent = paymentMsg;
        if (paymentMsg) { errors.push({ id: formEl.querySelector('[name="zahlung"]').id || '', msg: paymentMsg, radio: true }); }
        return errors;
      }

      function showErrorSummary(errors) {
        errorList.textContent = '';
        errors.forEach(function (err) {
          var li = el('li');
          var a = el('a', '', err.msg);
          a.href = '#';
          a.addEventListener('click', function (e) {
            e.preventDefault();
            var target = err.radio ? formEl.querySelector('[name="zahlung"]') : document.getElementById(err.id);
            if (target) { target.focus(); }
          });
          li.appendChild(a);
          errorList.appendChild(li);
        });
        errorBox.hidden = errors.length === 0;
      }

      // Nach dem ersten Absenden: Fehler beim Tippen sofort aktualisieren
      formEl.addEventListener('input', function (e) {
        if (!triedSubmit) { return; }
        var name = e.target.name;
        if (name === 'zahlung' || name === 'land') { validate(); }
        else if (KASSE_REGELN[name]) { showFieldError(name, checkField(name)); }
      });
      formEl.addEventListener('change', function (e) {
        if (e.target.name === 'land') { kassePlzLaenge(); }   // PLZ-Länge folgt dem Land (DE 5, AT/CH 4)
        if (triedSubmit && (e.target.name === 'zahlung' || e.target.name === 'land')) { validate(); }
      });
      // Sofort-Rückmeldung schon beim Verlassen eines ausgefüllten Feldes (wie im Konto)
      Object.keys(KASSE_REGELN).forEach(function (name) {
        formEl.elements[name].addEventListener('blur', function () {
          if (formEl.elements[name].value !== '') { showFieldError(name, checkField(name)); }
        });
      });
      function kassePlzLaenge() { formEl.elements.plz.maxLength = formEl.elements.land.value === 'DE' ? 5 : 4; }


      // Schritt 1 → 2
      cartPage.querySelector('[data-checkout-start]').addEventListener('click', function () {
        var kasseItems = readCart();
        if (!kasseItems.length) { renderCart(); return; }
        showStep('form', formEl.querySelector('[data-checkout-focus]'));
        // Statistik (Abschnitt 12, Bonus E34): Kasse begonnen – erst, wenn Schritt 02 wirklich offen ist.
        // Gleiche Angaben wie „Warenkorb angesehen“; keine Formulareingaben (das Formular ist noch leer).
        var kasseWerte = warenkorbWerte(kasseItems);
        statistikMelden('begin_checkout', {
          artikel_anzahl: Math.min(1980, countItems(kasseItems)),
          einmalig_cent: kasseWerte.einmalig_cent,
          monatlich_cent: kasseWerte.monatlich_cent
        });
      });

      // Zurück-Schaltflächen (zum Warenkorb oder zu den Angaben)
      cartPage.querySelectorAll('[data-checkout-back]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var to = btn.getAttribute('data-checkout-back');
          if (to === 'form') { showStep('form', formEl.querySelector('[data-checkout-focus]')); }
          else { showStep('cart', cartPage.querySelector('[data-checkout-start]')); renderCart(); }
        });
      });

      // Erfundene Testdaten einfügen (praktisch für Präsentationen)
      formEl.querySelector('[data-checkout-fill]').addEventListener('click', function () {
        // Die E-Mail bekommt eine Zufallszahl: Die Datenbank nimmt je E-Mail höchstens 3 Bestellungen pro Stunde an
        // (Mengenbremse), so lässt sich die Demo bei einer Präsentation mehrmals zeigen.
        var demo = { vorname: 'Mila', nachname: 'Beispiel', firma: 'Reitstall Musterhof (fiktiv)',
          email: 'mila.beispiel+' + Math.floor(100 + Math.random() * 900) + '@example.com',
          strasse: 'Musterweg', hausnummer: '12', plz: '12345', ort: 'Musterstadt', land: 'DE' };
        Object.keys(demo).forEach(function (k) { formEl.elements[k].value = demo[k]; });
        kassePlzLaenge();
        formEl.querySelector('[name="zahlung"][value="Rechnung"]').checked = true;
        if (triedSubmit) { showErrorSummary(validate()); }
        showToast('Erfundene Testdaten wurden eingefügt.');
      });

      // Schritt 2 → 3: prüfen, Angaben merken (nur in der Variable), Prüfseite füllen
      formEl.addEventListener('submit', function (e) {
        e.preventDefault();                   // nichts wird gesendet
        triedSubmit = true;
        var errors = validate();
        showErrorSummary(errors);
        if (errors.length) { errorBox.focus(); return; }

        order = {
          vorname: value('vorname'), nachname: value('nachname'), firma: value('firma'), email: value('email').toLowerCase(),
          strasse: value('strasse'), hausnummer: value('hausnummer'), plz: value('plz'), ort: value('ort'), land: value('land'),
          zahlung: formEl.elements.zahlung.value
        };
        // Adresse zeilenweise (CSS: white-space:pre-line), sicher per textContent
        reviewEl.querySelector('[data-review-address]').textContent = [
          order.vorname + ' ' + order.nachname, order.firma, order.strasse + ' ' + order.hausnummer,
          order.plz + ' ' + order.ort, LAENDER[order.land], order.email
        ].filter(Boolean).join('\n');
        reviewEl.querySelector('[data-review-payment]').textContent = order.zahlung + ' (Demo, keine Zahlung)';
        consent.checked = false;
        consent.setAttribute('aria-invalid', 'false');
        consentError.textContent = '';
        verzichtVorbereiten(readCart());
        statusEl.textContent = '';
        // Angemeldet? Dann wird die Bestellung dem Konto zugeordnet (die Datenbank erkennt das selbst)
        kontoHinweis.hidden = true;
        var kDb = dbVerbindung();
        if (kDb) {
          kDb.auth.getSession().then(function (r) {
            if (r.data && r.data.session) {
              kontoHinweis.textContent = 'Du bist angemeldet: Die Bestellung wird deinem Konto zugeordnet.';
              kontoHinweis.hidden = false;
            }
          });
        }
        renderCart();
        showStep('review', reviewEl.querySelector('[data-review-focus]'));
      });

      consent.addEventListener('change', function () {
        if (consent.checked) { consentError.textContent = ''; consent.setAttribute('aria-invalid', 'false'); }
      });

      // Ablehnungen der Datenbank (Kennungen aus bestellung_anlegen) auf Deutsch
      var FELDNAMEN = { vorname: 'Vorname', nachname: 'Nachname', firma: 'Stall oder Firma', email: 'E-Mail',
        strasse: 'Straße', hausnummer: 'Nr.', postleitzahl: 'PLZ', ort: 'Ort', land: 'Land',
        menge: 'Menge', positionen: 'Artikel' };
      function bestellFehlertext(fehler) {
        var code = (fehler && fehler.message) || '';
        var detail = (fehler && fehler.details) || '';
        if (window.console) { console.warn('EquiBill Bestellung:', code, detail); }
        if (code === 'EB_GRENZE') {
          return 'Gerade gehen sehr viele Demo-Bestellungen ein (höchstens 3 je E-Mail-Adresse und 20 insgesamt pro Stunde). Bitte versuche es später erneut.';
        }
        if (code === 'EB_PRODUKT') {
          return 'Ein Artikel ist gerade nicht bestellbar' + (detail ? ': ' + detail : '') + '. Bitte entferne ihn aus dem Warenkorb.';
        }
        if (code === 'EB_EINGABE') {
          return 'Die Datenbank hat eine Angabe nicht angenommen' + (FELDNAMEN[detail] ? ' (' + FELDNAMEN[detail] + ')' : '') + '. Bitte prüfe deine Angaben.';
        }
        if (code === 'EB_KONTO') {
          return 'Zu deinem Konto fehlt das Kundenprofil. Bitte melde dich ab und bestelle als Gast.';
        }
        return 'Die Bestellung konnte gerade nicht gespeichert werden. Bitte prüfe deine Internetverbindung und versuche es erneut.';
      }

      // Schritt 3 → 4: Zustimmung prüfen, Bestellung in der Datenbank anlegen, Bestätigung zeigen, alles leeren
      orderBtn.addEventListener('click', function () {
        var items = readCart();
        if (!order || !items.length) { showStep('cart'); renderCart(); return; }
        if (!consent.checked) {
          consentError.textContent = 'Bitte bestätige, dass dir klar ist, dass dies eine Demo ist.';
          consent.setAttribute('aria-invalid', 'true');
          consent.focus();
          return;
        }
        var verzichtFehlt = verzichtPruefen();
        if (verzichtFehlt) { verzichtFehlt.focus(); return; }
        var bDb = dbVerbindung();
        if (!bDb) {
          statusEl.textContent = 'Bestellen ist gerade nicht möglich, weil die Verbindung zur Datenbank fehlt.';
          return;
        }
        orderBtn.disabled = true;
        statusEl.textContent = 'Zahlung per ' + order.zahlung + ' wird simuliert, Bestellung wird gespeichert …';

        // Nur Namen und Mengen – keine Preise. Gleiche Namen (z. B. aus zwei Tabs) werden zusammengefasst.
        var mengen = {};
        items.forEach(function (it) { mengen[it.name] = Math.min(99, (mengen[it.name] || 0) + it.qty); });
        var positionen = Object.keys(mengen).map(function (name) { return { name: name, menge: mengen[name] }; });

        bDb.rpc('bestellung_anlegen', {
          positionen: positionen,
          rechnung: {
            vorname: order.vorname, nachname: order.nachname, firma: order.firma, email: order.email,
            strasse: order.strasse, hausnummer: order.hausnummer, postleitzahl: order.plz,
            ort: order.ort, land: order.land
          }
        }).then(function (antwort) {
          orderBtn.disabled = false;
          var d = antwort.data;
          if (antwort.error || !d || typeof d.bestellnummer !== 'string' || !Number.isInteger(d.bruttobetrag_cent)) {
            statusEl.textContent = bestellFehlertext(antwort.error);
            return;
          }
          // Summe von der Datenbank; Abo-Anteil zur Orientierung aus dem Warenkorb
          var t = sumCart(items);
          var summe = formatCents(d.bruttobetrag_cent);
          if (t.monthly > 0) { summe += ' (davon ' + formatCents(t.monthly) + ' monatlich)'; }

          doneEl.querySelector('[data-done-title]').textContent = 'Danke, ' + order.vorname + '. Deine Demo-Bestellung ist eingegangen.';
          doneEl.querySelector('[data-done-number]').textContent = d.bestellnummer;
          doneEl.querySelector('[data-done-payment]').textContent = order.zahlung + ' (simuliert)';
          doneEl.querySelector('[data-done-total]').textContent = summe;

          // Statistik (Abschnitt 12): erst nach der gespeicherten Bestellung. Nur Artikel, Mengen und Preise,
          // OHNE Bestellnummer, Name oder Adresse (Entscheidung C). Mehr als 20 Zeilen lässt die Datenbank nicht zu.
          if (items.length <= 20) {
            var statistikWerte = { einmalig_cent: 0, monatlich_cent: 0 };
            var artikel = items.map(function (it) {
              if (it.monthly) { statistikWerte.monatlich_cent += it.cents * it.qty; } else { statistikWerte.einmalig_cent += it.cents * it.qty; }
              return { produkt: it.name, menge: it.qty, cent: it.cents, monatlich: it.monthly };
            });
            statistikMelden('purchase', { artikel: artikel, einmalig_cent: statistikWerte.einmalig_cent, monatlich_cent: statistikWerte.monatlich_cent });
          }

          // Aufräumen: Warenkorb, Formular und gemerkte Angaben löschen
          writeCart([]);
          updateCounters([]);
          formEl.reset();
          order = null;
          triedSubmit = false;
          errorBox.hidden = true;
          reviewEl.querySelector('[data-review-address]').textContent = '';
          kontoHinweis.hidden = true;
          statusEl.textContent = '';
          showStep('done', doneEl);   // Screenreader lesen die Bestätigung vor
        }, function (fehler) {
          orderBtn.disabled = false;
          statusEl.textContent = bestellFehlertext(fehler);
        });
      });
    }

    renderCart();
  }

  // Änderungen aus einem anderen Tab übernehmen (z. B. Shop und Warenkorb parallel geöffnet)
  window.addEventListener('storage', function (e) {
    if (e.key === CART_KEY || e.key === null) { updateCounters(readCart()); renderCart(); }
  });

  /* ---------- 4) Scroll-Effekte ---------- */
  // Wer im System „Bewegung reduzieren“ eingestellt hat, bekommt keine Animationen.
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 6d) Software-Seite: Scroll-Zoom „Probier es aus“ (ab 900 px; steht hier vor 4a, damit das Scroll-Reveal
     die Demo im Zoom-Modus auslässt). Aufbau wie 4d: Die Hülle [data-demo-zoom] wird hoch gemacht, darin klebt
     die Bühne (CSS „position: sticky“). Auf der Bühne liegen übereinander: Überschrift mit Text und die Demo.
     Beim Scrollen zoomt die Demo von 45 % auf volle Größe (höchstens so groß, wie die Bühne erlaubt) und rückt
     in die Mitte; die Überschrift blendet nach oben aus. Gezoomt wird per transform: scale (gleichmäßig, die
     Demo bleibt dabei bedienbar). Handy, „Bewegung reduzieren“ und ohne JavaScript: normaler Abschnitt. */
  var dzWrap = document.querySelector('[data-demo-zoom]');
  if (dzWrap && !reduceMotion) {
    var dzStage = dzWrap.querySelector('[data-zoom-stage]');
    var dzHead = dzWrap.querySelector('[data-zoom-head]');
    var dzDevice = dzWrap.querySelector('[data-zoom-device]');
    var dzQuery = window.matchMedia('(min-width: 900px)');
    var dzDistance = 0, dzTicking = false;
    var dzHeader = document.querySelector('.site-header');

    function dzClamp(x) { return Math.min(1, Math.max(0, x)); }
    function dzEase(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; } // langsam – schnell – langsam

    function dzLayout() {
      var active = dzQuery.matches;
      dzWrap.classList.toggle('is-zoom', active);
      if (!active) {
        dzWrap.style.removeProperty('height');
        ['--dev-s', '--dev-y', '--head-y', '--head-o'].forEach(function (k) { dzStage.style.removeProperty(k); });
        dzHead.style.removeProperty('visibility');                    // Überschrift wieder zeigen (Handybreite)
        return;
      }
      dzWrap.style.setProperty('--header-h', (dzHeader ? dzHeader.offsetHeight : 64) + 'px');
      dzDistance = Math.round(window.innerHeight * 0.9);             // Scrollweg für den Zoom (kurz halten)
      dzWrap.style.height = (dzStage.offsetHeight + dzDistance) + 'px';
      dzUpdate();
    }

    function dzUpdate() {
      dzTicking = false;
      if (!dzWrap.classList.contains('is-zoom')) { return; }
      var stickyTop = parseFloat(getComputedStyle(dzStage).top) || 0;
      var p = dzClamp((stickyTop - dzWrap.getBoundingClientRect().top) / Math.max(1, dzDistance));
      var e = dzEase(dzClamp(p / 0.85));                              // nach 85 % des Wegs ist die Demo groß
      var h = dzStage.clientHeight, w = dzStage.clientWidth;
      // Endgröße: volle Größe, aber nie größer, als Bühne (abzüglich Rand) es erlaubt
      var sEnd = Math.min(1, (h - 48) / dzDevice.offsetHeight, (w - 32) / dzDevice.offsetWidth);
      // Start: Demo steht direkt unter dem Hinweistext (Überschrift oben auf der Bühne), nicht weit unten.
      // Startgröße höchstens 50 % und so klein, dass sie unter dem Text ganz auf die Bühne passt (niedrige Bildschirme).
      // Die Demo ist in der Bühne mittig; yStart verschiebt ihre Mitte so, dass ihre Oberkante 28 px unter dem Text liegt.
      var headBottom = dzHead.offsetTop + dzHead.offsetHeight;
      var sStart = Math.max(0.2, Math.min(0.5, sEnd, (h - headBottom - 28 - 16) / dzDevice.offsetHeight));
      var yStart = Math.max(0, headBottom + 28 + dzDevice.offsetHeight * sStart / 2 - h / 2);
      dzStage.style.setProperty('--dev-s', (sStart + (sEnd - sStart) * e).toFixed(4));
      dzStage.style.setProperty('--dev-y', ((1 - e) * yStart).toFixed(1) + 'px');     // rückt beim Zoomen in die Mitte
      var f = dzClamp((e - 0.1) / 0.45);                              // Überschrift: blendet aus und wandert nach oben
      dzStage.style.setProperty('--head-y', (-f * h * 0.15).toFixed(1) + 'px');
      dzStage.style.setProperty('--head-o', (1 - f).toFixed(3));
      dzHead.style.visibility = f >= 1 ? 'hidden' : '';               // ganz ausgeblendet: nicht mehr anklickbar/fokussierbar
    }

    window.addEventListener('scroll', function () {
      if (!dzTicking) { dzTicking = true; window.requestAnimationFrame(dzUpdate); }
    }, { passive: true });
    window.addEventListener('resize', dzLayout);
    dzQuery.addEventListener('change', dzLayout);
    dzLayout();
  }

  /* 6e) Software-Seite: Laptop im Hero erscheint beim ersten Scrollen und klappt dann auf.
     Weg = die erste halbe Bildschirmhöhe: 0–20 % blendet er ein (--vis, gleitet leicht hoch), 15–100 % dreht sich
     der Deckel von halb zugeklappt (−80°) auf offen (--open). Die Darstellung selbst steht im CSS.
     Ohne JavaScript und bei „Bewegung reduzieren“ werden die Werte nie gesetzt: Laptop sichtbar und offen. */
  var laptop = document.querySelector('[data-laptop]');
  if (laptop && !reduceMotion) {
    var lTicking = false;
    var scrollHint = document.querySelector('[data-scrollhint]');  // Pfeil im Hero, blendet aus, sobald der Laptop erscheint
    function lUpdate() {
      lTicking = false;
      var p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.5)));
      var vis = Math.min(1, p / 0.2);                                  // Einblenden
      var o = Math.min(1, Math.max(0, (p - 0.15) / 0.85));            // Aufklappen
      laptop.style.setProperty('--vis', vis.toFixed(3));
      if (scrollHint) { scrollHint.style.setProperty('--hint', (1 - vis).toFixed(3)); scrollHint.style.pointerEvents = vis > 0.5 ? 'none' : ''; }
      laptop.style.setProperty('--open', (1 - Math.pow(1 - o, 3)).toFixed(3)); // schnell los, sanft am Ende
    }
    window.addEventListener('scroll', function () {
      if (!lTicking) { lTicking = true; window.requestAnimationFrame(lUpdate); }
    }, { passive: true });
    window.addEventListener('resize', lUpdate);
    lUpdate();
  }

  /* 4a) Scroll-Reveal: Elemente blenden beim Hineinscrollen sanft ein.
     Die Klasse „reveal“ setzt erst JavaScript; ohne JS bleibt alles sichtbar. */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealTargets = document.querySelectorAll(
      '.section-head p, .intro__body, .intro__photo, .catnav__item, .product, .manage__intro, .manage__device, .manage__benefit, .manage__stage, ' +
      '.step, .teaser__item, .about__photo, .about p, .story__body p, .collage__big, .collage__small, .story__cta, .faq__list details, .tarif, ' +
      '.swp-pains li, .swp-feature, .swp-tabs, .swp-status, .demo, .swp-cases__photo, .swp-case, .compare'
    );
    // Geschwister in einer Reihe nacheinander einblenden (gestaffelt, max. 4 Stufen)
    // Im Scroll-Zoom (6d) steuert der Zoom das Einblenden selbst
    revealTargets = Array.prototype.filter.call(revealTargets, function (el) { return !el.closest('.is-zoom'); });
    revealTargets.forEach(function (el) {
      var index = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.classList.add('reveal');
      el.style.setProperty('--reveal-delay', (Math.min(index, 3) * 0.12) + 's');
    });
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.add('is-visible');
          revealObserver.unobserve(el); // nur einmal einblenden
          // Nach dem Einblenden aufräumen, damit z. B. der Hover der Kacheln wieder greift
          el.addEventListener('transitionend', function cleanUp(e) {
            if (e.target !== el || e.propertyName !== 'opacity') { return; }
            el.classList.remove('reveal', 'is-visible');
            el.style.removeProperty('--reveal-delay');
            el.removeEventListener('transitionend', cleanUp);
          });
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  }

  /* 4b) Text Reveal: Überschriften leuchten beim Scrollen Wort für Wort auf.
     Jede Überschrift wird in einzelne <span class="word"> zerlegt (sicher per textContent,
     kein innerHTML). Fortschritt: Überschrift wandert von 88 % auf 40 % der Fensterhöhe.
     Kursives <em> (z. B. im Hero) bleibt unberührt, weil der Hero nicht dazugehört. */
  var revealHeadings = [];
  if (!reduceMotion) {
    document.querySelectorAll('.section-head h2, .manage h2, .about h2, .story__statement').forEach(function (heading) {
      var words = heading.textContent.trim().split(/\s+/);
      heading.textContent = '';
      var wordEls = words.map(function (w, i) {
        var span = document.createElement('span');
        span.className = 'word';
        span.textContent = w;
        heading.appendChild(span);
        if (i < words.length - 1) { heading.appendChild(document.createTextNode(' ')); }
        return span;
      });
      heading.classList.add('statement--split');
      revealHeadings.push({ el: heading, words: wordEls });
    });
  }

  var ticking = false;
  function updateHeadings() {
    var vh = window.innerHeight, start = vh * 0.88, end = vh * 0.40;
    revealHeadings.forEach(function (h) {
      var top = h.el.getBoundingClientRect().top;
      var progress = Math.min(1, Math.max(0, (start - top) / (start - end)));
      var lit = Math.round(progress * h.words.length);
      h.words.forEach(function (w, i) { w.classList.toggle('is-lit', i < lit); });
    });
    ticking = false;
  }
  if (revealHeadings.length) {
    // requestAnimationFrame: höchstens einmal pro Bildschirm-Bild rechnen (schont den Prozessor)
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateHeadings); }
    }, { passive: true });
    window.addEventListener('resize', updateHeadings);
    updateHeadings();
  }

  /* 4c) Animierte Produkt-Demo: Rechnung baut sich auf, sobald sie sichtbar wird.
     Positionen erscheinen nacheinander (CSS), die Summe zählt hoch (hier). Werte sind fiktiv. */
  var invoice = document.querySelector('[data-invoice]');
  if (invoice && !reduceMotion && 'IntersectionObserver' in window) {
    var totalEl = invoice.querySelector('[data-invoice-total]');
    var total = 0;
    invoice.querySelectorAll('[data-amount]').forEach(function (el) { total += Number(el.getAttribute('data-amount')); });
    var euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
    invoice.classList.add('invoice--ready');
    totalEl.textContent = euro.format(0);

    var invoiceObserver = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) { return; }
      invoiceObserver.disconnect();
      invoice.classList.add('is-playing');
      // Summe ab 2,4 s (wenn die Gesamtzeile erscheint) in 1,2 s hochzählen
      setTimeout(function () {
        var startTime = null, duration = 1200;
        function step(now) {
          if (!startTime) { startTime = now; }
          var t = Math.min(1, (now - startTime) / duration);
          var eased = 1 - Math.pow(1 - t, 3); // erst schnell, dann sanft auslaufend
          totalEl.textContent = euro.format(total * eased);
          if (t < 1) { window.requestAnimationFrame(step); }
        }
        window.requestAnimationFrame(step);
      }, 2400);
    }, { threshold: 0.4 });
    invoiceObserver.observe(invoice);
  }

  /* 4d) (entfällt seit 10.12.2026) Horizontal Scrolling der Manage-Funktionskarten: Die Karten stehen jetzt ohne Scroll-Pin
     als kompaktes Raster (CSS), auf dem Handy bleibt das Band wischbar. */

  /* 4e) Magnetic Buttons: Buttons folgen der Maus ein kleines Stück (nur mit Maus, nicht auf Touch).
     Verschoben wird per CSS-Eigenschaft „translate“, damit andere Effekte nicht gestört werden. */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.btn').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        btn.style.translate = (dx * 0.15).toFixed(1) + 'px ' + (dy * 0.3).toFixed(1) + 'px'; // 15 % bzw. 30 % der Mausentfernung
      });
      btn.addEventListener('mouseleave', function () { btn.style.translate = ''; });
    });
  }

  /* 5) Sortiment: Editorial Category Navigation
     Hover oder Tastaturfokus auf eine Kategorie → zugehöriges Bild blendet über.
     Auf Touch-Geräten (kein Hover) wird die Kategorie aktiv, die in der Bildschirmmitte steht.
     Klick auf eine Kategorie filtert weiterhin den Shop (siehe 2), Links mit data-filter). */
  var catnav = document.querySelector('[data-catnav]');
  if (catnav) {
    var catList = catnav.querySelector('.catnav__list');
    var catItems = catnav.querySelectorAll('[data-catnav-item]');
    var catImgs = catnav.querySelectorAll('[data-catnav-img]');

    function activateCategory(index) {
      catItems.forEach(function (item, i) { item.classList.toggle('is-active', i === index); });
      catImgs.forEach(function (img, i) { img.classList.toggle('is-active', i === index); });
    }

    catItems.forEach(function (item, i) {
      item.addEventListener('mouseenter', function () { activateCategory(i); });
      item.addEventListener('focus', function () { activateCategory(i); });
    });
    // „Benutzt“-Zustand: andere Kategorien treten zurück, solange Maus oder Fokus in der Liste sind
    catList.addEventListener('mouseenter', function () { catList.classList.add('is-engaged'); });
    catList.addEventListener('mouseleave', function () { catList.classList.remove('is-engaged'); });
    catList.addEventListener('focusin', function () { catList.classList.add('is-engaged'); });
    catList.addEventListener('focusout', function (e) {
      if (!catList.contains(e.relatedTarget)) { catList.classList.remove('is-engaged'); }
    });

    // Touch: Das Bild klebt oben (ca. 28 % Höhe); aktiv wird die Kategorie in der Mitte
    // des freien Bereichs darunter (schmaler Streifen bei ca. 72 % der Fensterhöhe als Auslöser)
    if (!window.matchMedia('(hover: hover)').matches && 'IntersectionObserver' in window) {
      var catObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            activateCategory(Array.prototype.indexOf.call(catItems, entry.target));
          }
        });
      }, { rootMargin: '-70% 0px -26% 0px' });
      catItems.forEach(function (item) { catObserver.observe(item); });
    }
  }

  /* ---------- 6) Software-Seite (software.html) ---------- */

  /* 6a) Tabs „Vom Eintrag zur Rechnung“ (Muster der WAI-ARIA Authoring Practices):
     Klick oder Pfeiltasten wechseln den Reiter, Pos1/Ende springen an den Anfang/das Ende.
     Ohne JavaScript bleibt die Reiterleiste versteckt und alle Inhalte stehen untereinander. */
  document.querySelectorAll('[data-tabs]').forEach(function (tabsEl) {
    var tablist = tabsEl.querySelector('[data-tablist]');
    var tabs = Array.prototype.slice.call(tabsEl.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    if (!tablist || !tabs.length || panels.indexOf(null) !== -1) { return; }

    /* Mockup im neu gewählten Reiter noch einmal abspielen (Balken wachsen, Zahlen zählen):
       Beim ersten Anzeigen übernimmt das der Beobachter aus 6b. Hier nur Mockups, die schon einmal
       gelaufen sind (.is-playing), sonst stünden sie beim Zurückwechseln sofort fertig da. */
    function replayMockups(panel) {
      if (reduceMotion) { return; }
      panel.querySelectorAll('[data-play].is-playing').forEach(function (el) {
        el.classList.remove('is-playing');
        el.querySelectorAll('[data-count-to]').forEach(function (c) {
          c.textContent = formatCents(Number(c.getAttribute('data-count-from')));
        });
        void el.offsetWidth;   // Startzustand sicher zeichnen lassen, dann wieder abspielen
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () { el.classList.add('is-playing'); });
        });
        el.querySelectorAll('[data-count-to]').forEach(function (c) {
          countCents(c, Number(c.getAttribute('data-count-from')), Number(c.getAttribute('data-count-to')), 1400, 600);
        });
      });
    }

    var aktuellerReiter = -1;
    function selectTab(index, moveFocus) {
      var gewechselt = aktuellerReiter !== -1 && index !== aktuellerReiter;
      aktuellerReiter = index;
      tabs.forEach(function (tab, i) {
        var active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;   // nur der aktive Reiter ist per Tab-Taste erreichbar
        panels[i].hidden = !active;
      });
      if (gewechselt) { replayMockups(panels[index]); }
      if (moveFocus) { tabs[index].focus(); }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(i, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') { next = (i + 1) % tabs.length; }
        else if (e.key === 'ArrowLeft') { next = (i - 1 + tabs.length) % tabs.length; }
        else if (e.key === 'Home') { next = 0; }
        else if (e.key === 'End') { next = tabs.length - 1; }
        if (next !== null) { e.preventDefault(); selectTab(next, true); }
      });
    });
    tablist.hidden = false;
    selectTab(0, false);
  });

  /* 6b) Mockups „abspielen“, sobald sie sichtbar werden (Zettel ordnen sich, Balken wachsen,
     Rechnungen wechseln auf „Bezahlt“). Ablauf: .is-armed = Startzustand, .is-playing = Endzustand
     mit Übergang (css/style.css). Zahlen mit data-count-from/-to (Cent) zählen dabei mit.
     Ohne JS oder bei „Bewegung reduzieren“ bleibt einfach der Endzustand aus dem HTML stehen. */
  function countCents(el, from, to, duration, delay) {
    setTimeout(function () {
      var start = null;
      function step(now) {
        if (!start) { start = now; }
        var t = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = formatCents(Math.round(from + (to - from) * eased));
        if (t < 1) { window.requestAnimationFrame(step); }
      }
      window.requestAnimationFrame(step);
    }, delay);
  }

  var playElements = document.querySelectorAll('[data-play]');
  if (playElements.length && !reduceMotion && 'IntersectionObserver' in window) {
    var playObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var el = entry.target;
        playObserver.unobserve(el);
        // Einen Frame warten, damit der Startzustand sicher gezeichnet ist
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () { el.classList.add('is-playing'); });
        });
        el.querySelectorAll('[data-count-to]').forEach(function (c) {
          countCents(c, Number(c.getAttribute('data-count-from')), Number(c.getAttribute('data-count-to')), 1400, 1100);
        });
      });
    }, { threshold: 0.35 });
    playElements.forEach(function (el) {
      el.classList.add('is-armed');
      el.querySelectorAll('[data-count-to]').forEach(function (c) {
        c.textContent = formatCents(Number(c.getAttribute('data-count-from')));
      });
      playObserver.observe(el);
    });
  }

  /* 6c) Interaktive Demo: Pferd wählen, Leistung und Betrag erfassen, Rechnung aktualisiert sich.
     - Die Startpositionen stehen im HTML (Listen mit data-demo-items, Beträge in Cent in data-cents);
       das Skript liest sie ein und baut danach nur die Liste des gewählten Pferdes neu auf.
     - Zustand nur im Arbeitsspeicher: nichts wird gespeichert oder übertragen; Neuladen setzt zurück.
     - Gerechnet wird in Cent, Texte werden nur mit textContent gesetzt (nie als HTML).
     - Rückmeldung für Screenreader über die Live-Region [data-demo-live]. */
  var demo = document.querySelector('[data-demo]');
  if (demo) {
    var demoForm = demo.querySelector('[data-demo-form]');
    var typeSelect = demo.querySelector('[data-demo-type]');
    var amountInput = demo.querySelector('[data-demo-amount]');
    var errorEl = demo.querySelector('[data-demo-error]');
    var liveEl = demo.querySelector('[data-demo-live]');
    var sumEl = demo.querySelector('[data-demo-sum]');
    var totalEl = demo.querySelector('[data-demo-total]');
    var nrEl = demo.querySelector('[data-demo-nr]');
    var ownerEl = demo.querySelector('[data-demo-owner]');
    var horseEl = demo.querySelector('[data-demo-horse]');
    var overviewEls = demo.querySelectorAll('[data-demo-overview]');
    var MAX_LINES = 12;          // Obergrenze je Beispielrechnung, damit die Ansicht übersichtlich bleibt
    var lists = {}, seed = {}, state = {};
    var shownSum = 0, sumFrame = null, liveTimer;

    // Startpositionen aus dem HTML einlesen
    demo.querySelectorAll('[data-demo-items]').forEach(function (list) {
      var key = list.getAttribute('data-demo-items');
      lists[key] = list;
      seed[key] = Array.prototype.map.call(list.querySelectorAll('li'), function (li) {
        return { label: li.querySelector('span').textContent, cents: parseInt(li.getAttribute('data-cents'), 10), added: false };
      });
    });

    function resetState() {
      Object.keys(seed).forEach(function (key) {
        state[key] = seed[key].map(function (item) { return { label: item.label, cents: item.cents, added: false }; });
      });
    }
    function currentHorse() { return demoForm.querySelector('input[name="pferd"]:checked'); }
    function horseName(radio) { return radio.parentElement.querySelector('b').textContent; }
    function sumOf(key) { return state[key].reduce(function (sum, item) { return sum + item.cents; }, 0); }
    function centsToInput(cents) { return (cents / 100).toFixed(2).replace('.', ','); }   // 6000 → „60,00“

    // Deutsche Eingabe in Cent umwandeln: „95,50“, „95.5“, „1.200,00“ und „1200“ sind gültig.
    // Rückgabe null, wenn die Eingabe keine Zahl zwischen 0,01 und 9.999,99 ist.
    function parseAmount(raw) {
      var s = String(raw).replace(/[\s€]/g, '');
      if (s.indexOf(',') !== -1) { s = s.replace(/\./g, '').replace(',', '.'); }   // Komma = Dezimaltrenner
      else if (/^\d{1,3}(\.\d{3})+$/.test(s)) { s = s.replace(/\./g, ''); }         // „1.200“ = Tausenderpunkt
      if (!/^\d{1,4}(\.\d{1,2})?$/.test(s)) { return null; }
      var cents = Math.round(parseFloat(s) * 100);
      return cents >= 1 && cents <= 999999 ? cents : null;
    }

    function announce(text) {
      // Erst leeren, dann setzen: So wird auch eine gleichlautende Meldung erneut vorgelesen
      liveEl.textContent = '';
      clearTimeout(liveTimer);
      liveTimer = setTimeout(function () { liveEl.textContent = text; }, 60);
    }

    function setError(text) {
      errorEl.textContent = text;
      amountInput.setAttribute('aria-invalid', text ? 'true' : 'false');
    }

    // Summe der Rechnung anzeigen; nach dem Hinzufügen zählt sie kurz hoch
    function showSum(to, animate) {
      if (sumFrame) { window.cancelAnimationFrame(sumFrame); sumFrame = null; }
      if (!animate || reduceMotion) { shownSum = to; sumEl.textContent = formatCents(to); return; }
      var from = shownSum, start = null;
      function step(now) {
        if (!start) { start = now; }
        var t = Math.min(1, (now - start) / 600);
        shownSum = Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)));
        sumEl.textContent = formatCents(shownSum);
        sumFrame = t < 1 ? window.requestAnimationFrame(step) : null;
      }
      sumFrame = window.requestAnimationFrame(step);
    }

    function render(newIndex, animate) {
      var radio = currentHorse();
      var key = radio.value;
      Object.keys(lists).forEach(function (k) { lists[k].hidden = k !== key; });

      var list = lists[key];
      list.textContent = '';
      state[key].forEach(function (item, index) {
        var li = document.createElement('li');
        var label = document.createElement('span');
        label.textContent = item.label;
        var amount = document.createElement('b');
        amount.textContent = formatCents(item.cents);
        li.appendChild(label);
        li.appendChild(amount);
        if (item.added) {   // nur selbst erfasste Positionen lassen sich entfernen
          var remove = document.createElement('button');
          remove.type = 'button';
          remove.className = 'demo__remove';
          remove.textContent = '×';
          remove.setAttribute('aria-label', 'Position ' + item.label + ', ' + formatCents(item.cents) + ' entfernen');
          remove.setAttribute('data-index', String(index));
          li.appendChild(remove);
        }
        if (index === newIndex && !reduceMotion) { li.classList.add('is-new'); }
        list.appendChild(li);
      });

      horseEl.textContent = horseName(radio);
      ownerEl.textContent = radio.getAttribute('data-owner');
      nrEl.textContent = 'Nr. ' + radio.getAttribute('data-nr');

      var total = 0;
      overviewEls.forEach(function (b) {
        var k = b.getAttribute('data-demo-overview');
        var sum = state[k] ? sumOf(k) : 0;
        total += sum;
        b.textContent = formatCents(sum);
        b.parentElement.classList.toggle('is-current', k === key);
      });
      totalEl.textContent = formatCents(total);
      showSum(sumOf(key), animate);
    }

    // Leistung gewählt → Vorschlagsbetrag aus der „Vereinbarung“ (data-suggest, Cent) eintragen
    function applySuggestion() {
      var option = typeSelect.options[typeSelect.selectedIndex];
      var suggest = parseInt(option.getAttribute('data-suggest'), 10);
      if (suggest > 0) { amountInput.value = centsToInput(suggest); }
      setError('');
    }

    typeSelect.addEventListener('change', applySuggestion);
    amountInput.addEventListener('input', function () {
      if (amountInput.getAttribute('aria-invalid') === 'true') { setError(''); }
    });

    demoForm.querySelectorAll('input[name="pferd"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        render(-1, false);
        announce('Rechnung für ' + horseName(radio) + ', Kunde ' + radio.getAttribute('data-owner') + ': ' + formatCents(sumOf(radio.value)) + '.');
      });
    });

    demoForm.addEventListener('submit', function (e) {
      e.preventDefault();   // kein Absenden an einen Server
      var cents = parseAmount(amountInput.value);
      if (cents === null) {
        setError('Bitte einen Betrag zwischen 0,01 € und 9.999,99 € eingeben, zum Beispiel 95,50.');
        amountInput.focus();
        return;
      }
      var radio = currentHorse();
      var key = radio.value;
      if (state[key].length >= MAX_LINES) {
        setError('Diese Beispielrechnung hat schon ' + MAX_LINES + ' Positionen. Entferne eine oder setze die Demo zurück.');
        return;
      }
      setError('');
      var label = typeSelect.value;
      state[key].push({ label: label, cents: cents, added: true });
      render(state[key].length - 1, true);
      announce(label + ', ' + formatCents(cents) + ', zur Abrechnung von ' + horseName(radio) + ' hinzugefügt. Neue Summe: ' + formatCents(sumOf(key)) + '.');
    });

    // Entfernen: ein Klick-Empfänger je Liste (die Zeilen werden neu aufgebaut)
    Object.keys(lists).forEach(function (key) {
      lists[key].addEventListener('click', function (e) {
        var btn = e.target.closest('.demo__remove');
        if (!btn) { return; }
        var index = parseInt(btn.getAttribute('data-index'), 10);
        var item = state[key][index];
        if (!item || !item.added) { return; }
        state[key].splice(index, 1);
        render(-1, true);
        announce(item.label + ', ' + formatCents(item.cents) + ', entfernt. Neue Summe: ' + formatCents(sumOf(key)) + '.');
        // Fokus sinnvoll setzen: nächste Entfernen-Schaltfläche, sonst der Hinzufügen-Knopf
        var buttons = lists[key].querySelectorAll('.demo__remove');
        var target = buttons[Math.min(buttons.length - 1, Math.max(0, index - seed[key].length))] || demoForm.querySelector('[type="submit"]');
        target.focus();
      });
    });

    demo.querySelector('[data-demo-reset]').addEventListener('click', function () {
      resetState();
      typeSelect.selectedIndex = 0;
      applySuggestion();
      render(-1, false);
      announce('Demo zurückgesetzt.');
    });

    resetState();
    applySuggestion();
    demoForm.hidden = false;
    render(-1, false);
  }

  /* ---------- 7) Produktseiten: Galerie „Papierstapel“ ----------
     Ab zwei Bildern (.gallery__card) werden sie zum Stapel (Klasse .is-stack, Gestaltung in style.css 15a).
     Blättern per Klick auf den Stapel, Wischen, Pfeil-Schaltflächen, Pfeiltasten oder Vorschaubild.
     Nur das oberste Bild ist für Screenreader sichtbar; der Zähler wird angesagt (aria-live). */
  document.querySelectorAll('[data-gallery]').forEach(function (gallery) {
    var stack = gallery.querySelector('.gallery__stack');
    var cards = [].slice.call(gallery.querySelectorAll('.gallery__card'));
    var n = cards.length;
    if (!stack || n < 2) { return; }
    var current = 0;

    function el(tag, cls, text) {
      var node = document.createElement(tag);
      if (cls) { node.className = cls; }
      if (text) { node.textContent = text; }
      return node;
    }
    function two(i) { return String(i + 1).padStart(2, '0'); }

    // Bedienleiste: zurück, weiter, Zähler, Vorschaubilder
    var bar = el('div', 'gallery__bar');
    var prev = el('button', 'gallery__btn', '←');
    var next = el('button', 'gallery__btn', '→');
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', 'Vorheriges Bild');
    next.setAttribute('aria-label', 'Nächstes Bild');
    var count = el('p', 'gallery__count');          // sichtbar: „02 / 03“
    var countNow = el('b');
    var visible = el('span');
    visible.setAttribute('aria-hidden', 'true');
    visible.append(countNow, ' / ' + two(n - 1));
    var spoken = el('span', 'sr-only');              // angesagt: „Bild 2 von 3“
    spoken.setAttribute('aria-live', 'polite');
    count.append(visible, spoken);
    var thumbs = el('div', 'gallery__thumbs');
    var thumbButtons = cards.map(function (card, i) {
      var b = el('button', 'gallery__thumb');
      b.type = 'button';
      b.setAttribute('aria-label', 'Bild ' + (i + 1) + ' von ' + n + ' zeigen');
      var img = el('img');
      img.src = card.querySelector('img').currentSrc || card.querySelector('img').src;
      img.alt = '';
      img.loading = 'lazy';
      b.append(img);
      b.addEventListener('click', function () { go(i); });
      thumbs.append(b);
      return b;
    });
    bar.append(prev, next, count, thumbs);
    gallery.append(bar);
    gallery.classList.add('is-stack');

    function render() {
      cards.forEach(function (card, i) {
        var pos = (i - current + n) % n;
        card.dataset.pos = String(Math.min(pos, 3));
        card.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      });
      countNow.textContent = two(current);
      spoken.textContent = 'Bild ' + (current + 1) + ' von ' + n;
      thumbButtons.forEach(function (b, i) { b.setAttribute('aria-current', i === current ? 'true' : 'false'); });
    }

    function go(index) {
      index = (index + n) % n;
      if (index === current) { return; }
      var leaving = cards[current];
      current = index;
      if (reduceMotion) { render(); return; }
      leaving.classList.add('is-out');            // oberstes Blatt fliegt zur Seite …
      window.setTimeout(function () {
        render();                                  // … und wandert danach nach hinten
        leaving.classList.remove('is-out');
      }, 280);
    }

    prev.addEventListener('click', function () { go(current - 1); });
    next.addEventListener('click', function () { go(current + 1); });
    gallery.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    });
    // Klick auf den Stapel = weiter; Wischen nach links/rechts = vor/zurück
    var startX = null;
    stack.addEventListener('pointerdown', function (e) { startX = e.clientX; });
    stack.addEventListener('pointerup', function (e) {
      if (startX === null) { return; }
      var dx = e.clientX - startX;
      startX = null;
      go(Math.abs(dx) > 40 && dx > 0 ? current - 1 : current + 1);
    });
    stack.addEventListener('pointercancel', function () { startX = null; });

    render();
  });

  /* ---------- 8·0) Verbindung zur Datenbank (gemeinsam für Abschnitt 8 und 9) ----------
     Baut höchstens EIN Verbindungsobjekt je Seite. Gibt null zurück, wenn die Bibliothek oder die
     Konfiguration (js/supabase-config.js) fehlt oder nicht stimmt: Dann bleibt die Seite ohne Datenbank
     bedienbar. Geprüft wird auch, dass nur ein öffentlicher Schlüssel (sb_publishable_) eingetragen ist. */
  var dbVerbindung = function () {
    if (window.equibillDb) { return window.equibillDb; }
    var konfig = window.EQUIBILL_SUPABASE;
    var bereit = window.supabase && typeof window.supabase.createClient === 'function' &&
      konfig && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(konfig.url) &&
      /^sb_publishable_/.test(konfig.publishableKey);
    if (!bereit) { return null; }
    window.equibillDb = window.supabase.createClient(konfig.url, konfig.publishableKey);
    return window.equibillDb;
  };

  /* ---------- 8) Preise und Verfügbarkeit aus der Datenbank (Supabase, CLAUDE.md Kap. 18) ----------
     Die Website fragt die Sicht shop_produkte (datenmodell.md, Kap. 22.7). Die Datenbank liefert
     dort schon den Bruttopreis in Cent; die Website rechnet nichts, sie zeigt nur an.

     Auszeichnung im HTML (Entscheidungen C-1 bis C-3, 02.12.2026):
       data-produkt="Tournament Planner"  am Abschnitt eines Produkts; der Name ist der Schlüssel
                                          und muss genau wie in der Datenbank geschrieben sein
                                          (der Name kommt also aus der Datenbank: stimmt er nicht, gilt
                                          das Produkt als nicht verfügbar)
       data-beschreibung                  am Absatz mit der Kurzbeschreibung (Shop-Karte: .product__desc,
                                          Produktseite: .pdp__lead); die Datenbank überschreibt den Text
                                          (seit 14.12.2026, Checkliste Tag 56)
       <span data-preis-betrag>29 €</span> der Betrag, den die Datenbank überschreibt
       <data value="2900" data-cart-price> der Preis für den Warenkorb (Kap. 15), ebenfalls überschrieben
     Ablauf:
       - Die Preise im HTML bleiben als Rückfall stehen (Seite ohne JavaScript/Datenbank vollständig).
       - „In den Warenkorb“ ist gesperrt, bis die Datenbank geantwortet hat: Gekauft wird nur
         mit Datenbank-Preisen, nie mit einem veralteten HTML-Preis.
       - Nicht verfügbar oder nicht gefunden (z. B. umbenannt): „derzeit nicht verfügbar“,
         Knopf bleibt gesperrt; im Shop wird die Karte ausgeblendet.
       - Keine Antwort: kurzer Hinweis, Knopf bleibt gesperrt, HTML-Preise bleiben stehen.
     Texte aus der Datenbank werden nur mit textContent eingesetzt, nie als HTML. */
  var produktStellen = Array.prototype.slice.call(document.querySelectorAll('[data-produkt]'));
  if (produktStellen.length) {
    var DB_WARTEZEIT_MS = 8000; // so lange wird auf die Datenbank gewartet, dann gilt sie als nicht erreichbar

    // Alle Warenkorb-Knöpfe an Produkten zunächst sperren
    var dbKnoepfe = [];
    produktStellen.forEach(function (stelle) {
      stelle.querySelectorAll('[data-cart-add]').forEach(function (k) {
        k.disabled = true;
        dbKnoepfe.push(k);
      });
    });

    // Betrag in Euro, wie auf der Website üblich: „29 €“, bei Cent-Beträgen „29,50 €“
    var dbEuro = function (cent) {
      var ganz = cent % 100 === 0;
      return new Intl.NumberFormat('de-DE', {
        style: 'currency', currency: 'EUR',
        minimumFractionDigits: ganz ? 0 : 2, maximumFractionDigits: ganz ? 0 : 2
      }).format(cent / 100);
    };

    // Ein Hinweis je Bereich mit Warenkorb-Knöpfen (Produktseite, Tarife, Shop-Liste)
    var dbHinweis = function (text) {
      var bereiche = [];
      dbKnoepfe.forEach(function (k) {
        var bereich = k.closest('.pdp__buy, .tarife, .products') || k.parentNode;
        if (bereiche.indexOf(bereich) === -1) { bereiche.push(bereich); }
      });
      bereiche.forEach(function (bereich, i) {
        var p = document.createElement('p');
        p.className = 'db-hinweis';
        p.id = 'db-hinweis-' + i;
        p.setAttribute('role', 'status');
        p.textContent = text;
        bereich.parentNode.insertBefore(p, bereich);
        dbKnoepfe.forEach(function (k) {
          if (bereich.contains(k)) { k.setAttribute('aria-describedby', p.id); }
        });
      });
    };

    var dbNichtErreichbar = function (grund) {
      if (window.console && grund) { console.warn('EquiBill: Datenbank nicht erreichbar –', grund); }
      dbHinweis('Aktuelle Preise konnten gerade nicht geladen werden. In den Warenkorb legen ist im Moment nicht möglich. Bitte lade die Seite später neu.');
    };

    var dbEintragen = function (zeilen) {
      var nachName = {};
      zeilen.forEach(function (z) { nachName[z.name] = z; });

      produktStellen.forEach(function (stelle) {
        var zeile = nachName[stelle.getAttribute('data-produkt')];
        var betraege = stelle.querySelectorAll('[data-preis-betrag]');
        var cartPreis = stelle.querySelector('[data-cart-price]');
        var knoepfe = stelle.querySelectorAll('[data-cart-add]');

        // Gültig ist nur eine verfügbare Zeile mit ganzzahligem, nicht negativem Preis
        if (zeile && zeile.verfuegbar === true && Number.isInteger(zeile.brutto_cent) && zeile.brutto_cent >= 0) {
          betraege.forEach(function (b) { b.textContent = dbEuro(zeile.brutto_cent); });
          if (cartPreis) { cartPreis.setAttribute('value', String(zeile.brutto_cent)); }
          knoepfe.forEach(function (k) { k.disabled = false; });
          // Kurzbeschreibung aus der Datenbank (nur mit Markierung data-beschreibung; Tag 56).
          // Nur ein nicht leerer Text bis 300 Zeichen wird übernommen, sonst bleibt der HTML-Text stehen.
          if (typeof zeile.beschreibung === 'string') {
            var beschreibung = zeile.beschreibung.trim();
            if (beschreibung !== '' && beschreibung.length <= 300) {
              stelle.querySelectorAll('[data-beschreibung]').forEach(function (b) { b.textContent = beschreibung; });
            }
          }
          // Marken „Neu“ und „Bestseller“ (CMS light, Baustein A, E67): nur die beiden festen Texte, nur bei genau true;
          // sie hängen als Kurztext an die Kategorie-Zeile (Shop-Karte und Produktseite). Nie Freitext aus der Datenbank.
          var markenOrt = stelle.querySelector('.product__meta .label, .pdp__meta .label');
          if (markenOrt) {
            markenOrt.querySelectorAll('.produkt-marke').forEach(function (m) { m.remove(); });
            [['ist_neu', 'Neu'], ['ist_bestseller', 'Bestseller']].forEach(function (m) {
              if (zeile[m[0]] === true) {
                var marke = document.createElement('span');
                marke.className = 'produkt-marke';
                marke.textContent = m[1];
                markenOrt.appendChild(document.createTextNode(' '));
                markenOrt.appendChild(marke);
              }
            });
          }
          stelle.classList.remove('is-nicht-verfuegbar');
        } else {
          // Besucher bekommen nicht verfügbare Produkte gar nicht geliefert (Zugriffsregel):
          // fehlt die Zeile, gilt das Produkt als nicht verfügbar.
          betraege.forEach(function (b) { b.textContent = 'derzeit nicht verfügbar'; });
          stelle.classList.add('is-nicht-verfuegbar');
        }
      });

      // Reihenfolge im Shop (Baustein A, E66): Karten in der Liste „.products“ nach der Zahl aus der Datenbank ordnen
      // (kleiner = weiter vorn, bei Gleichstand bleibt die Reihenfolge aus dem HTML). Ungültige oder fehlende Zahl = 100.
      // Gilt nur für die Shop-Seite; Software-Tarife und Startseite bleiben, wie sie im HTML stehen.
      document.querySelectorAll('.products').forEach(function (liste) {
        var karten = Array.prototype.filter.call(liste.children, function (k) { return k.hasAttribute('data-produkt'); });
        if (karten.length < 2) { return; }
        var rang = function (k) {
          var z = nachName[k.getAttribute('data-produkt')];
          return z && Number.isInteger(z.sortierung) && z.sortierung >= 0 && z.sortierung <= 9999 ? z.sortierung : 100;
        };
        var geordnet = karten.map(function (k, i) { return { k: k, i: i, r: rang(k) }; })
          .sort(function (a, b) { return (a.r - b.r) || (a.i - b.i); });
        geordnet.forEach(function (e) { liste.appendChild(e.k); });
      });
    };

    var db = dbVerbindung();   // gemeinsames Verbindungsobjekt (Abschnitt 8·0)

    if (!db) {
      dbNichtErreichbar('Bibliothek oder Konfiguration (js/supabase-config.js) fehlt');
    } else {
      var abbruch = new AbortController();
      var uhr = setTimeout(function () { abbruch.abort(); }, DB_WARTEZEIT_MS);
      db
        .from('shop_produkte')
        .select('name, beschreibung, brutto_cent, verfuegbar, sortierung, ist_neu, ist_bestseller')
        .abortSignal(abbruch.signal)
        .then(function (antwort) {
          clearTimeout(uhr);
          if (antwort.error || !Array.isArray(antwort.data)) {
            dbNichtErreichbar(antwort.error ? antwort.error.message : 'keine Daten');
            return;
          }
          dbEintragen(antwort.data);
        }, function (fehler) {
          clearTimeout(uhr);
          dbNichtErreichbar(fehler && fehler.message);
        });
    }
  }

  /* ---------- 8b) Banner (CMS light, Baustein B, datenmodell.md Kap. 6.13 und 22.13) ----------
     Ein Hinweisstreifen über dem Seitenkopf. Er erscheint NUR auf Seiten mit <body data-banner> (Startseite, Software, Shop,
     Produktseiten): Das sind die Seiten, die ohnehin schon Preise aus der Datenbank laden (E62), es entsteht also kein neuer
     Datenfluss. Die Website liest nur die Sicht banner_aktuell; ob ein Banner „aktuell“ ist (aktiv, Zeitraum, Priorität),
     entscheidet die Datenbank, nicht der Browser. Antwortet sie nicht oder gibt es kein Banner, wird nichts angezeigt.
     Sicherheit: Text nur mit textContent; Link nur mit Muster wie in der Datenbank (relativ oder https), sonst ohne Link;
     Design nur aus der festen Liste. Es wird nichts im Browser gespeichert; der Streifen lässt sich nicht schließen. */
  if (document.body && document.body.hasAttribute('data-banner')) {
    var bnrKopf = document.querySelector('.site-header');
    var bnrDb = dbVerbindung();
    var BNR_DESIGNS = ['ink', 'oxblood', 'blush'];
    var BNR_LINK_REL = /^[a-z0-9][a-z0-9/_.-]*\.html(\?[a-z0-9=&_-]+)?(#[a-z0-9_-]+)?$/;
    var BNR_LINK_HTTPS = /^https:\/\/[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(\/[A-Za-z0-9._~/?#=&%+-]*)?$/;
    var BNR_WARTEZEIT_MS = 8000;

    if (bnrKopf && bnrDb) {
      var bnrAbbruch = new AbortController();
      var bnrUhr = setTimeout(function () { bnrAbbruch.abort(); }, BNR_WARTEZEIT_MS);
      bnrDb
        .from('banner_aktuell')
        .select('text, link_text, link_ziel, design')
        .limit(1)
        .abortSignal(bnrAbbruch.signal)
        .then(function (antwort) {
          clearTimeout(bnrUhr);
          if (antwort.error || !Array.isArray(antwort.data) || antwort.data.length !== 1) { return; }
          var b = antwort.data[0];
          if (!b || typeof b.text !== 'string' || !b.text.trim()) { return; }

          var leiste = document.createElement('div');
          leiste.className = 'banner-leiste banner-leiste--' + (BNR_DESIGNS.indexOf(b.design) !== -1 ? b.design : 'ink');
          leiste.setAttribute('role', 'region');
          leiste.setAttribute('aria-label', 'Hinweis von EquiBill');
          var absatz = document.createElement('p');
          absatz.className = 'banner-leiste__text';
          var satz = document.createElement('span');
          satz.textContent = b.text;
          absatz.appendChild(satz);

          var ziel = typeof b.link_ziel === 'string' ? b.link_ziel : '';
          var linkText = typeof b.link_text === 'string' ? b.link_text.trim() : '';
          var istRelativ = ziel.length <= 200 && ziel.indexOf('..') === -1 && BNR_LINK_REL.test(ziel);
          var istHttps = ziel.length <= 200 && BNR_LINK_HTTPS.test(ziel);
          if (linkText && (istRelativ || istHttps)) {
            var link = document.createElement('a');
            link.className = 'banner-leiste__link';
            // Unterseiten in produkte/ liegen eine Ebene tiefer (CLAUDE.md Kap. 14)
            link.href = istRelativ && /\/produkte\/[^/]*$/.test(location.pathname) ? '../' + ziel : ziel;
            if (istHttps) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
            link.textContent = linkText;
            absatz.appendChild(document.createTextNode(' '));
            absatz.appendChild(link);
          }
          leiste.appendChild(absatz);
          bnrKopf.parentNode.insertBefore(leiste, bnrKopf);
        }, function () { clearTimeout(bnrUhr); /* keine Antwort: kein Banner, die Seite bleibt unverändert */ });
    }
  }

  /* ---------- 8c) FAQ aus der Datenbank (CMS light, Baustein C, datenmodell.md Kap. 6.14 und 22.15) ----------
     Die Listen mit data-faq-seite („startseite“, „software“) werden durch die sichtbaren Fragen aus der Sicht faq_sichtbar
     ersetzt. Das HTML bleibt der Rückfall: Ohne JavaScript, ohne Antwort der Datenbank oder ohne sichtbare Frage für die
     Seite ändert sich nichts. Fragen mit data-faq-fest (Datenschutz, E73) bleiben immer im HTML stehen, die Fragen aus
     der Datenbank kommen davor. Frage und Antwort nur mit textContent (Absätze an Leerzeilen); der Link erscheint nur,
     wenn sein Ziel dem Format der Datenbank entspricht (relativ oder https), nie innerHTML. Kein neuer Datenfluss:
     diese Seiten fragen schon heute die Preise ab (E74). Es wird nichts im Browser gespeichert. */
  {
    var faqListen = document.querySelectorAll('[data-faq-seite]');
    var faqDb = faqListen.length ? dbVerbindung() : null;   // gemeinsames Verbindungsobjekt (Abschnitt 8·0)
    var FAQ_REL = /^[a-z0-9][a-z0-9/_.-]*\.html(\?[a-z0-9=&_-]+)?(#[a-z0-9_-]+)?$/;   // wie die Prüfregel der Datenbank
    var FAQ_HTTPS = /^https:\/\/[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(\/[A-Za-z0-9._~/?#=&%+-]*)?$/;

    var faqBauen = function (z) {
      var d = document.createElement('details');
      var s = document.createElement('summary');
      s.textContent = z.frage;
      d.appendChild(s);
      z.antwort.split(/\n{2,}/).forEach(function (teil) {
        if (teil.trim() === '') { return; }
        var p = document.createElement('p');
        p.textContent = teil.trim();
        d.appendChild(p);
      });
      var ziel = typeof z.link_ziel === 'string' ? z.link_ziel : '';
      var linkText = typeof z.link_text === 'string' ? z.link_text : '';
      var relativ = ziel.length <= 200 && ziel.indexOf('..') === -1 && FAQ_REL.test(ziel);
      var extern = ziel.length <= 200 && FAQ_HTTPS.test(ziel);
      if (linkText && (relativ || extern)) {
        var p2 = document.createElement('p');
        var a = document.createElement('a');
        a.className = 'inline-link';
        a.href = ziel;
        if (extern) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        a.textContent = linkText;
        p2.appendChild(a);
        d.appendChild(p2);
      }
      return d;
    };

    if (faqDb) {
      var faqAbbruch = new AbortController();
      var faqUhr = setTimeout(function () { faqAbbruch.abort(); }, 8000);
      faqDb.from('faq_sichtbar')
        .select('seite, frage, antwort, link_text, link_ziel')   // Reihenfolge liefert die Sicht (Seite, Reihenfolge, Nummer)
        .abortSignal(faqAbbruch.signal)
        .then(function (antwort) {
          clearTimeout(faqUhr);
          if (antwort.error || !Array.isArray(antwort.data)) { return; }   // Rückfall: HTML bleibt
          faqListen.forEach(function (liste) {
            var seite = liste.getAttribute('data-faq-seite');
            var zeilen = antwort.data.filter(function (z) {
              return z && z.seite === seite && typeof z.frage === 'string' && z.frage !== '' && typeof z.antwort === 'string' && z.antwort !== '';
            });
            if (zeilen.length === 0) { return; }   // keine sichtbare Frage: HTML bleibt
            var fest = Array.prototype.filter.call(liste.children, function (k) { return k.hasAttribute('data-faq-fest'); });
            Array.prototype.slice.call(liste.children).forEach(function (k) { if (fest.indexOf(k) === -1) { liste.removeChild(k); } });
            zeilen.forEach(function (z) { liste.insertBefore(faqBauen(z), fest.length ? fest[0] : null); });
          });
        }, function () { clearTimeout(faqUhr); /* keine Antwort: HTML bleibt */ });
    }
  }

  /* ---------- 8d) Einstellungen im Fuß (CMS light, Baustein D, datenmodell.md Kap. 6.15 und 22.16) ----------
     Nur auf Seiten mit <body data-banner> (die ohnehin schon Daten aus Supabase laden, E79). Gelesen werden die drei festen
     Einstellungen aus der Tabelle einstellungen: demo_hinweis ersetzt den Text im Fuß, kontakt_email und fuss_zusatz werden als
     zusätzliche Zeilen vor dem Bildhinweis eingefügt. Jeder Wert wird hier noch einmal mit den Regeln der Datenbank geprüft; ist er
     ungültig oder kommt keine Antwort, bleibt das HTML stehen (Rückfall). Nur textContent; mailto: nur bei gültiger Adresse.
     Es wird nichts im Browser gespeichert. */
  if (document.body.hasAttribute('data-banner')) {
    var einDb = dbVerbindung();   // gemeinsames Verbindungsobjekt (Abschnitt 8·0)
    var einFuss = document.querySelector('.site-footer');
    var einMailRegel = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
    if (einDb && einFuss) {
      var einAbbruch = new AbortController();
      var einUhr = setTimeout(function () { einAbbruch.abort(); }, 8000);
      einDb.from('einstellungen').select('schluessel, wert').abortSignal(einAbbruch.signal).then(function (antwort) {
        clearTimeout(einUhr);
        if (antwort.error || !Array.isArray(antwort.data)) { return; }   // Rückfall: HTML bleibt
        var werte = {};
        antwort.data.forEach(function (z) { if (z && typeof z.schluessel === 'string' && typeof z.wert === 'string') { werte[z.schluessel] = z.wert; } });

        var demo = werte.demo_hinweis;
        if (typeof demo === 'string' && demo.length >= 40 && demo.length <= 400 && demo === demo.trim() && !/[<>\r\n]/.test(demo) && /fiktiv/i.test(demo) && /demo/i.test(demo)) {
          einFuss.querySelectorAll('.demo-box').forEach(function (d) { d.textContent = demo; });
        }
        var vorher = einFuss.querySelector('.site-footer__legal');
        var zeileEinfuegen = function (p) { if (vorher) { vorher.parentNode.insertBefore(p, vorher); } else { einFuss.appendChild(p); } };

        var mail = werte.kontakt_email;
        if (typeof mail === 'string' && mail.length > 0 && mail.length <= 120 && einMailRegel.test(mail)) {
          var pk = document.createElement('p');
          pk.className = 'site-footer__kontakt';
          pk.appendChild(document.createTextNode('Kontakt: '));
          var link = document.createElement('a');
          link.href = 'mailto:' + mail;
          link.textContent = mail;
          pk.appendChild(link);
          zeileEinfuegen(pk);
        }
        var zusatz = werte.fuss_zusatz;
        if (typeof zusatz === 'string' && zusatz.length >= 3 && zusatz.length <= 160 && zusatz === zusatz.trim() && !/[<>\r\n]/.test(zusatz)) {
          var pz = document.createElement('p');
          pz.className = 'site-footer__zusatz';
          pz.textContent = zusatz;
          zeileEinfuegen(pz);
        }
      }, function () { clearTimeout(einUhr); /* keine Antwort: HTML bleibt */ });
    }
  }

  /* ---------- 9) Konto: Anmelden, Registrieren, Mein Konto (Supabase Auth, CLAUDE.md Kap. 18) ----------
     9a) Auf JEDER Seite: Der Link rechts im Kopf heißt „Anmelden“ oder, mit Anmeldung, „Mein Konto“.
     9b) Nur auf konto.html: drei Bereiche (data-konto-bereich="anmelden" | "registrieren" | "konto").

     Was wo passiert:
       - Registrieren: E-Mail und Passwort gehen an den Login-Dienst von Supabase (das Passwort speichert
         nur er, als Hashwert). Vorname und Nachname gehen als Registrierungsangaben mit; die Zeile in
         der Tabelle kunden legt danach die Datenbank selbst an (Trigger in supabase/schema.sql).
         Die Rolle setzt nie die Website: Neue Konten sind immer „customer“.
       - Anmelden: Supabase gibt dem Browser einen Anmelde-Ausweis (Sitzungstoken). supabase-js legt ihn
         im Browser-Speicher (localStorage) ab; beim Abmelden wird er gelöscht. Ohne Anmeldung wird
         nichts gespeichert.
       - Mein Konto: liest und ändert nur die EIGENE Zeile in kunden. Dass es nur die eigene ist und nur
         bestimmte Spalten, entscheiden Rechte (grant) und Zugriffsregeln in der Datenbank, nicht dieses
         Skript. Nach dem Speichern wird geprüft, ob wirklich genau eine Zeile geändert wurde: Eine
         blockierte Änderung meldet keinen Fehler, sondern ändert 0 Zeilen.
     Texte aus der Datenbank werden nur mit textContent bzw. als Feldwert eingesetzt, nie als HTML.
     Passwörter werden nie gespeichert, nie ausgegeben und nach dem Absenden aus dem Feld gelöscht. */
  var kontoLinks = document.querySelectorAll('[data-konto-link]');
  var kontoSeite = document.querySelector('[data-konto]');
  var kontoDb = (kontoLinks.length || kontoSeite) ? dbVerbindung() : null;
  var kontoNutzer = null;   // angemeldete Person auf konto.html (nur im geöffneten Fenster)

  // 9a) Menü-Link. onAuthStateChange meldet sich beim Laden einmal (INITIAL_SESSION) und danach bei
  // jeder An- oder Abmeldung, auch aus einem anderen Tab. Hier bewusst keine weiteren Datenbank-
  // Aufrufe (Empfehlung von Supabase), nur Text und Anzeige ändern.
  var kontoBeiAbmeldung = null;   // wird in 9b gesetzt
  if (kontoDb) {
    kontoDb.auth.onAuthStateChange(function (ereignis, sitzung) {
      kontoLinks.forEach(function (a) {
      // Der Link ist ein Icon; nur der versteckte Text (für Screenreader und Tooltip) wechselt
      var txt = sitzung ? 'Mein Konto' : 'Anmelden';
      var span = a.querySelector('[data-konto-text]');
      if (span) { span.textContent = txt; } else { a.textContent = txt; }
      a.title = txt;
    });
      if (ereignis === 'SIGNED_OUT' && kontoBeiAbmeldung) { kontoBeiAbmeldung(); }
    });
  }

  // 9b) Seite konto.html
  if (kontoSeite) {
    var kStatus = kontoSeite.querySelector('[data-konto-status]');
    var kBereiche = {};
    kontoSeite.querySelectorAll('[data-konto-bereich]').forEach(function (b) {
      kBereiche[b.getAttribute('data-konto-bereich')] = b;
    });
    var kFormAn = kBereiche.anmelden;
    var kFormRe = kBereiche.registrieren;
    var kFormAdr = kontoSeite.querySelector('[data-konto-adresse]');
    // Die Eingabe-Regeln (K_EMAIL, kRegelnRegistrieren, kRegelnAdresse usw.) stehen vor Abschnitt 3 und gelten auch in der Demo-Kasse.
    // Alle Regeln eines Formulars auf einmal prüfen: Liste aus { feld, text }
    var kSammle = function (form, regeln) {
      var fehler = [];
      Object.keys(regeln).forEach(function (name) {
        var feld = form.elements[name];
        var text = regeln[name](feld.value, form.elements);
        if (text) { fehler.push({ feld: feld, text: text }); }
      });
      return fehler;
    };
    // Sofort-Rückmeldung am Feld: beim Verlassen prüfen (nur wenn etwas drinsteht), beim Tippen Fehler zurücknehmen
    var kLive = function (form, regeln) {
      var zeige = function (feld, text) {
        var p = document.getElementById(feld.id + '-fehler');
        if (p) { p.textContent = text; }
        if (text) { feld.setAttribute('aria-invalid', 'true'); } else { feld.removeAttribute('aria-invalid'); }
      };
      Object.keys(regeln).forEach(function (name) {
        var feld = form.elements[name];
        if (!feld) { return; }
        var pruefen = function () { zeige(feld, regeln[name](feld.value, form.elements)); };
        feld.addEventListener('blur', function () { if (feld.value !== '') { pruefen(); } });
        feld.addEventListener('input', function () { if (feld.hasAttribute('aria-invalid')) { pruefen(); } });
      });
    };

    var kSetStatus = function (text) { kStatus.textContent = text; kStatus.hidden = !text; };

    // Genau einen Bereich zeigen; mit fokus=true springt der Fokus auf dessen Überschrift
    var kZeige = function (name, fokus) {
      Object.keys(kBereiche).forEach(function (k) { kBereiche[k].hidden = k !== name; });
      kSetStatus('');
      if (fokus && kBereiche[name]) {
        var ziel = kBereiche[name].querySelector('[data-konto-fokus]');
        if (ziel) { ziel.focus(); }
      }
    };

    // Fehleranzeige wie in der Demo-Kasse: Meldung am Feld + Übersicht mit Sprunglinks
    var kFehlerWeg = function (form) {
      form.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
      form.querySelectorAll('.field__error').forEach(function (p) { p.textContent = ''; });
      var box = form.querySelector('[data-konto-fehler]');
      box.hidden = true;
      box.querySelector('[data-konto-fehlerliste]').textContent = '';
    };
    // fehler: Liste aus { feld: Eingabefeld oder null, text: Meldung }
    var kFehlerZeigen = function (form, fehler) {
      var box = form.querySelector('[data-konto-fehler]');
      var liste = box.querySelector('[data-konto-fehlerliste]');
      fehler.forEach(function (f) {
        var li = document.createElement('li');
        if (f.feld) {
          f.feld.setAttribute('aria-invalid', 'true');
          var amFeld = document.getElementById(f.feld.id + '-fehler');
          if (amFeld) { amFeld.textContent = f.text; }
          var link = document.createElement('a');
          link.href = '#' + f.feld.id;
          link.textContent = f.text;
          link.addEventListener('click', function (e) { e.preventDefault(); f.feld.focus(); });
          li.appendChild(link);
        } else {
          li.textContent = f.text;
        }
        liste.appendChild(li);
      });
      box.hidden = false;
      box.focus();
    };

    // Während eine Anfrage läuft: Absenden sperren (verhindert doppeltes Absenden)
    var kBeschaeftigt = function (form, an) {
      var knopf = form.querySelector('[type="submit"]');
      if (knopf) { knopf.disabled = an; }
      form.setAttribute('aria-busy', an ? 'true' : 'false');
    };

    // Englische Meldungen von Supabase auf Deutsch. Die Originalmeldung steht nur in der Konsole.
    var kFehlertext = function (fehler) {
      var code = (fehler && fehler.code) || '';
      var text = ((fehler && fehler.message) || '').toLowerCase();
      if (window.console) { console.warn('EquiBill Konto:', code || '-', fehler && fehler.message); }
      if (code === 'invalid_credentials' || text.indexOf('invalid login credentials') > -1) {
        return 'E-Mail oder Passwort stimmt nicht.';
      }
      if (code === 'user_already_exists' || code === 'email_exists' || text.indexOf('already registered') > -1) {
        return 'Für diese E-Mail-Adresse gibt es schon ein Konto. Bitte melde dich an.';
      }
      if (code === 'weak_password' || text.indexOf('password should') > -1) {
        return 'Das Passwort ist zu schwach. Bitte mindestens 8 Zeichen verwenden.';
      }
      if (code === 'email_address_invalid' || text.indexOf('is invalid') > -1) {
        return 'Diese E-Mail-Adresse wird nicht angenommen. Nutze für den Test eine eigene Adresse mit Zusatz, z. B. name+kunde@…';
      }
      if (code === 'email_not_confirmed') {
        return 'Die E-Mail-Adresse ist noch nicht bestätigt.';
      }
      if (code.indexOf('rate_limit') > -1 || text.indexOf('rate limit') > -1) {
        return 'Zu viele Versuche in kurzer Zeit. Bitte warte einen Moment und versuche es dann erneut.';
      }
      if (code === 'signup_disabled') {
        return 'Neue Konten können gerade nicht angelegt werden.';
      }
      if (text.indexOf('database error') > -1) {
        return 'Das Konto konnte nicht angelegt werden: Die Datenbank hat einen Fehler gemeldet.';
      }
      if (text.indexOf('fetch') > -1 || text.indexOf('network') > -1) {
        return 'Keine Verbindung zur Datenbank. Bitte prüfe deine Internetverbindung und versuche es erneut.';
      }
      return 'Das hat leider nicht geklappt. Bitte versuche es später erneut.';
    };

    // Unerwarteter Abbruch einer Anfrage (z. B. keine Verbindung)
    var kAbbruch = function (form) {
      return function (fehler) {
        kBeschaeftigt(form, false);
        kFehlerZeigen(form, [{ feld: null, text: kFehlertext(fehler) }]);
      };
    };

    /* Meine Bestellungen (Tag 54, Bonus 1, Variante A, konzept-bestellzugriff.md): nur lesen, keine KI.
       Zwei Sicherungen: 1) Die Datenbank lässt Angemeldete nur eigene Bestellungen lesen (Zugriffsregel „Eigene
       Bestellungen lesen“). 2) Ein Admin darf zusätzlich ALLE lesen; deshalb filtert die Abfrage über die
       verbundene Kundenzeile (kunden!inner) auf die eigene konto_id. Geholt werden nur Nummer, Datum, Status,
       Summe und Positionen, keine Anschrift. Alle Texte mit textContent, nie innerHTML. */
    var kBestellBereich = kontoSeite.querySelector('[data-konto-bestellungen]');
    var kBestellStatus = kontoSeite.querySelector('[data-konto-bestellungen-status]');
    var kBestellListe = kontoSeite.querySelector('[data-konto-bestellliste]');
    var kBestellDatum = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
    var kEuroFormat = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
    var K_BESTELLSTATUS = { created: 'Eingegangen', processing: 'In Bearbeitung', completed: 'Abgeschlossen', cancelled: 'Storniert' };
    var K_INTERVALL = { monthly: ' pro Monat', yearly: ' pro Jahr' };

    var kBestellungenLeeren = function () {
      if (kBestellListe) { kBestellListe.textContent = ''; }
      if (kBestellStatus) { kBestellStatus.textContent = ''; }
    };

    var kBestellungenLaden = function (nutzer) {
      if (!kBestellBereich) { return; }
      kBestellungenLeeren();
      kBestellStatus.textContent = 'Deine Bestellungen werden geladen …';
      kontoDb.from('bestellungen')
        .select('bestellnummer, bestelldatum, bestellstatus, bruttobetrag_cent, kunden!inner(konto_id), ' +
                'bestellpositionen(historischer_produktname, menge, gesamtpreis_cent, historisches_abrechnungsintervall)')
        .eq('kunden.konto_id', nutzer.id)
        .order('bestelldatum', { ascending: false })
        .limit(10)
        .then(function (antwort) {
          if (kontoNutzer !== nutzer) { return; }   // inzwischen abgemeldet oder anderes Konto
          if (antwort.error || !Array.isArray(antwort.data)) {
            kBestellStatus.textContent = 'Deine Bestellungen konnten gerade nicht geladen werden. Bitte später erneut versuchen.';
            return;
          }
          kBestellListe.textContent = '';
          antwort.data.forEach(function (b) {
            var li = document.createElement('li');
            li.className = 'konto__bestellung';
            var kopf = document.createElement('p');
            kopf.className = 'konto__bestellkopf';
            var nr = document.createElement('strong');
            nr.textContent = String(b.bestellnummer);
            var meta = document.createElement('span');
            meta.textContent = kBestellDatum.format(new Date(b.bestelldatum)) + ' · ' +
              (K_BESTELLSTATUS[b.bestellstatus] || 'Status unbekannt') + ' · ' + kEuroFormat.format((b.bruttobetrag_cent || 0) / 100);
            kopf.appendChild(nr); kopf.appendChild(meta);
            var pos = document.createElement('ul');
            pos.className = 'konto__positionen';
            (b.bestellpositionen || []).forEach(function (p) {
              var pli = document.createElement('li');
              pli.textContent = p.menge + ' × ' + p.historischer_produktname + ' · ' +
                kEuroFormat.format((p.gesamtpreis_cent || 0) / 100) + (K_INTERVALL[p.historisches_abrechnungsintervall] || '');
              pos.appendChild(pli);
            });
            li.appendChild(kopf); li.appendChild(pos);
            kBestellListe.appendChild(li);
          });
          kBestellStatus.textContent = antwort.data.length ? '' : 'Du hast noch keine Bestellung mit diesem Konto aufgegeben.';
        }, function () {
          kBestellStatus.textContent = 'Deine Bestellungen konnten gerade nicht geladen werden. Bitte später erneut versuchen.';
        });
    };

    // Mein Konto: eigene Zeile aus kunden lesen und anzeigen
    var kMeinKontoLaden = function (nutzer, meldung) {
      kontoNutzer = nutzer;
      Object.keys(kBereiche).forEach(function (k) { kBereiche[k].hidden = true; });
      kSetStatus('Dein Konto wird geladen …');
      kontoDb.from('kunden')
        .select('vorname, nachname, email, firma, strasse, hausnummer, postleitzahl, ort, land')
        .eq('konto_id', nutzer.id)
        .maybeSingle()
        .then(function (antwort) {
          if (antwort.error) {
            kFehlertext(antwort.error);
            kSetStatus('Dein Konto konnte gerade nicht geladen werden. Bitte lade die Seite neu.');
            return;
          }
          var k = antwort.data;
          var name = k ? [k.vorname, k.nachname].filter(Boolean).join(' ') : '';
          kontoSeite.querySelector('[data-konto-name]').textContent = name || '–';
          kontoSeite.querySelector('[data-konto-email]').textContent = (k && k.email) || nutzer.email || '–';
          kFehlerWeg(kFormAdr);
          ['firma', 'strasse', 'hausnummer', 'postleitzahl', 'ort'].forEach(function (feld) {
            kFormAdr.elements[feld].value = (k && k[feld]) || '';
          });
          kFormAdr.elements.land.value = (k && K_PLZ[k.land]) ? k.land : 'DE';
          kFormAdr.hidden = !k;   // ohne Kundenprofil gibt es nichts zu ändern
          kZeige('konto', !!meldung);
          if (k) { kBestellungenLaden(nutzer); } else { kBestellungenLeeren(); }
          if (!k) { kSetStatus('Zu deinem Login gibt es noch kein Kundenprofil in der Datenbank.'); }
          if (meldung) { showToast(meldung); }
        }, function (fehler) {
          kFehlertext(fehler);
          kSetStatus('Dein Konto konnte gerade nicht geladen werden. Bitte lade die Seite neu.');
        });
    };

    // Abgemeldet (auch in einem anderen Tab): Formulare leeren, zurück zu „Anmelden“
    kontoBeiAbmeldung = function () {
      if (!kontoNutzer) { return; }
      kontoNutzer = null;
      kFormAdr.reset();
      kBestellungenLeeren();
      kontoSeite.querySelector('[data-konto-name]').textContent = '';
      kontoSeite.querySelector('[data-konto-email]').textContent = '';
      kZeige('anmelden', true);
      showToast('Du bist abgemeldet.');
    };

    // Umschalten „Neu hier? Konto anlegen“ / „Schon registriert? Anmelden“
    kontoSeite.querySelectorAll('[data-konto-zeige]').forEach(function (knopf) {
      knopf.addEventListener('click', function () {
        var ziel = knopf.getAttribute('data-konto-zeige');
        if (kBereiche[ziel]) { kFehlerWeg(kBereiche[ziel]); kZeige(ziel, true); }
      });
    });

    // Sofort-Rückmeldung an den Feldern; die PLZ-Länge folgt dem Land (DE 5, AT/CH 4 Stellen)
    kLive(kFormAn, { email: kRegelnAnmelden.email });
    kLive(kFormRe, kRegelnRegistrieren);
    kLive(kFormAdr, kRegelnAdresse);
    kFormAdr.elements.land.addEventListener('change', function () {
      var plz = kFormAdr.elements.postleitzahl;
      plz.maxLength = kFormAdr.elements.land.value === 'DE' ? 5 : 4;
      if (plz.value !== '') { plz.dispatchEvent(new Event('blur')); }
    });

    // Anmelden
    kFormAn.addEventListener('submit', function (e) {
      e.preventDefault();
      kFehlerWeg(kFormAn);
      var email = kFormAn.elements.email;
      var passwort = kFormAn.elements.passwort;
      var fehler = kSammle(kFormAn, kRegelnAnmelden);
      if (fehler.length) { kFehlerZeigen(kFormAn, fehler); return; }

      kBeschaeftigt(kFormAn, true);
      kontoDb.auth.signInWithPassword({ email: email.value.trim().toLowerCase(), password: passwort.value })
        .then(function (antwort) {
          kBeschaeftigt(kFormAn, false);
          passwort.value = '';
          if (antwort.error) {
            kFehlerZeigen(kFormAn, [{ feld: null, text: kFehlertext(antwort.error) }]);
            return;
          }
          kFormAn.reset();
          kMeinKontoLaden(antwort.data.user, 'Du bist angemeldet.');
        }, kAbbruch(kFormAn));
    });

    // Registrieren
    kFormRe.addEventListener('submit', function (e) {
      e.preventDefault();
      kFehlerWeg(kFormRe);
      var f = kFormRe.elements;
      var fehler = kSammle(kFormRe, kRegelnRegistrieren);
      if (fehler.length) { kFehlerZeigen(kFormRe, fehler); return; }

      kBeschaeftigt(kFormRe, true);
      kontoDb.auth.signUp({
        email: f.email.value.trim().toLowerCase(),
        password: f.passwort.value,
        // Registrierungsangaben: nur die Namen. Eine Rolle hier wäre wirkungslos und unsicher
        // (jeder kann diese Angaben selbst ändern); die Rolle steht nur in kunden.rolle.
        options: { data: { vorname: f.vorname.value.trim(), nachname: f.nachname.value.trim() } }
      }).then(function (antwort) {
        kBeschaeftigt(kFormRe, false);
        f.passwort.value = '';
        if (antwort.error) {
          kFehlerZeigen(kFormRe, [{ feld: null, text: kFehlertext(antwort.error) }]);
          return;
        }
        kFormRe.reset();
        if (!antwort.data.session) {
          // Nur, falls „Confirm email“ in Supabase wieder eingeschaltet wird
          kZeige('anmelden', true);
          showToast('Konto angelegt. Bitte bestätige zuerst deine E-Mail-Adresse.');
          return;
        }
        kMeinKontoLaden(antwort.data.user, 'Dein Konto ist angelegt. Du bist angemeldet.');
      }, kAbbruch(kFormRe));
    });

    // Adresse speichern: nur die eigene Zeile, nur die freigegebenen Spalten
    kFormAdr.addEventListener('submit', function (e) {
      e.preventDefault();
      kFehlerWeg(kFormAdr);
      if (!kontoNutzer) { return; }
      var f = kFormAdr.elements;
      var werte = {
        firma: f.firma.value.trim(),
        strasse: f.strasse.value.trim(),
        hausnummer: f.hausnummer.value.trim(),
        postleitzahl: f.postleitzahl.value.trim(),
        ort: f.ort.value.trim(),
        land: K_PLZ[f.land.value] ? f.land.value : 'DE'
      };
      var fehler = kSammle(kFormAdr, kRegelnAdresse);
      if (fehler.length) { kFehlerZeigen(kFormAdr, fehler); return; }
      werte.firma = werte.firma || null;   // leeres Feld = keine Firma

      kBeschaeftigt(kFormAdr, true);
      kontoDb.from('kunden')
        .update(werte)
        .eq('konto_id', kontoNutzer.id)
        .select('kunden_id')   // gibt die tatsächlich geänderten Zeilen zurück
        .then(function (antwort) {
          kBeschaeftigt(kFormAdr, false);
          if (antwort.error) {
            kFehlertext(antwort.error);
            kFehlerZeigen(kFormAdr, [{ feld: null, text: 'Die Adresse konnte nicht gespeichert werden. Bitte prüfe deine Angaben und versuche es erneut.' }]);
            return;
          }
          if (!Array.isArray(antwort.data) || antwort.data.length !== 1) {
            kFehlerZeigen(kFormAdr, [{ feld: null, text: 'Die Adresse wurde nicht gespeichert (keine Zeile geändert). Bitte melde dich ab und wieder an.' }]);
            return;
          }
          showToast('Adresse gespeichert.');
        }, kAbbruch(kFormAdr));
    });

    // Abmelden: löscht den Anmelde-Ausweis aus dem Browser; die Anzeige wechselt über 9a
    kontoSeite.querySelector('[data-konto-abmelden]').addEventListener('click', function () {
      kontoDb.auth.signOut().then(function (antwort) {
        if (antwort && antwort.error) { kFehlertext(antwort.error); }
        kontoBeiAbmeldung();
      }, function () { kontoBeiAbmeldung(); });
    });

    // Start: Ist schon jemand angemeldet?
    if (!kontoDb) {
      kSetStatus('Anmelden ist gerade nicht möglich, weil die Verbindung zur Datenbank fehlt.');
    } else {
      kontoDb.auth.getSession().then(function (antwort) {
        var sitzung = antwort.data && antwort.data.session;
        if (sitzung) { kMeinKontoLaden(sitzung.user); } else { kZeige('anmelden', false); }
      }, function () {
        kSetStatus('Anmelden ist gerade nicht möglich. Bitte lade die Seite später neu.');
      });
    }
  }

  /* ---------- 9b) Menüpunkt „Admin“ (Dezember 2026) ----------
     Nur wenn jemand angemeldet ist UND die Datenbank sagt, dass diese Person Admin ist (ist_admin(), wie in
     Abschnitt 10 und 12), erscheint „Admin“ im Menü (Desktop und Handy) und führt zu admin.html. Alle anderen sehen
     nichts. Das ist nur Komfort, kein Schutz: Was jemand lesen oder ändern darf, entscheidet die Datenbank.
     Der Pfad wird vom Link „Software“ abgeleitet, damit er auch auf Seiten in produkte/ stimmt.
     Ohne Anmeldung wird nichts gefragt und nichts gespeichert. */
  var adminMenueDb = dbVerbindung();
  var adminMenueBasis = document.querySelector('.nav-desktop a[href$="software.html"]');
  if (adminMenueDb && adminMenueBasis) {
    adminMenueDb.auth.getSession().then(function (antwort) {
      if (!(antwort.data && antwort.data.session)) { return; }
      adminMenueDb.rpc('ist_admin').then(function (r) {
        if (r.error || r.data !== true) { return; }
        var adminHref = adminMenueBasis.getAttribute('href').replace('software.html', 'admin.html');
        var istAdminSeite = /\/admin\.html$/.test(window.location.pathname);
        document.querySelectorAll('.nav-desktop, .nav-mobile__panel').forEach(function (nav) {
          var link = document.createElement('a');
          link.href = adminHref;
          link.textContent = 'Admin';
          if (istAdminSeite) { link.setAttribute('aria-current', 'page'); }
          nav.appendChild(link);
        });
      }, function () {});
    }, function () {});
  }

  /* ---------- 10) Verwaltung (admin.html, nur Rolle admin, CLAUDE.md Kap. 18) ----------
     Ablauf: angemeldet? → Datenbank fragen, ob Admin (Funktion ist_admin() aus supabase/schema.sql)
     → Produkte und Kundenkonten laden. Diese Prüfung im Browser ist nur Komfort: Auch ohne sie würde
     die Datenbank einem Kunden keine fremden Daten liefern und keine Preisänderung erlauben.

     Preise (Entscheidung D-5, 03.12.2026): Der Admin trägt den NETTO-Preis ein (produkte.preis_cent).
     Den Bruttopreis rechnet die Datenbank in der Sicht shop_produkte; die Seite zeigt ihn nur an.
     Umgerechnet wird nur Text ↔ ganze Cent, ohne Kommazahlen-Rechnung.
     Nach dem Speichern wird geprüft, ob wirklich genau eine Zeile geändert wurde. */
  var adminSeite = document.querySelector('[data-admin]');
  if (adminSeite) {
    var aDb = dbVerbindung();
    var aStatus = adminSeite.querySelector('[data-admin-status]');
    var aGesperrt = adminSeite.querySelector('[data-admin-gesperrt]');
    var aInhalt = adminSeite.querySelector('[data-admin-inhalt]');
    var aListe = adminSeite.querySelector('[data-admin-produkte]');
    var aKunden = adminSeite.querySelector('[data-admin-kunden]');
    var aBestellungen = adminSeite.querySelector('[data-admin-bestellungen]');
    var aBestellungenLeer = adminSeite.querySelector('[data-admin-bestellungen-leer]');
    var aVorlage = adminSeite.querySelector('[data-admin-vorlage]');

    /* 10·0) Reiter zum Ausklappen: Der Knopf zeigt den aktuellen Bereich. Wählt man einen Reiter (Klick, Enter),
       klappt das Menü zu; bei Pfeiltasten bleibt es offen. Escape schließt. Der Name wird beobachtet, damit er
       auch dann stimmt, wenn die Tab-Logik (Abschnitt 6a) den Reiter wechselt. */
    var aMenue = adminSeite.querySelector('[data-admin-menue]');
    if (aMenue) {
      var aMenueName = aMenue.querySelector('[data-admin-menue-name]');
      var aMenueKopf = aMenue.querySelector('summary');
      aMenue.querySelectorAll('[role="tab"]').forEach(function (tab) {
        new MutationObserver(function () {
          if (tab.getAttribute('aria-selected') === 'true') { aMenueName.textContent = tab.textContent; }
        }).observe(tab, { attributes: true, attributeFilter: ['aria-selected'] });
        tab.addEventListener('click', function () { aMenue.open = false; aMenueKopf.focus(); });
      });
      aMenue.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && aMenue.open) { aMenue.open = false; aMenueKopf.focus(); }
      });
    }
    var A_PREIS = /^(\d{1,6})(?:[.,](\d{1,2}))?$/;   // z. B. „24,37“, „24.37“ oder „24“

    var aSetStatus = function (text) { aStatus.textContent = text; aStatus.hidden = !text; };
    var aEuro = function (cent) {
      return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(cent / 100);
    };
    // Cent → Feldtext „24,37“
    var aCentAlsText = function (cent) {
      return Math.floor(cent / 100) + ',' + String(cent % 100).padStart(2, '0');
    };
    // Feldtext → ganze Cent (oder null, wenn ungültig); „24,5“ = 2450 Cent
    var aTextAlsCent = function (text) {
      var t = A_PREIS.exec(text.trim());
      if (!t) { return null; }
      return parseInt(t[1], 10) * 100 + (t[2] ? parseInt(t[2].padEnd(2, '0'), 10) : 0);
    };

    // Nicht angemeldet oder kein Admin
    var aSperren = function (titel, text, linkText) {
      aSetStatus('');
      aInhalt.hidden = true;
      adminSeite.querySelector('[data-admin-gesperrt-titel]').textContent = titel;
      adminSeite.querySelector('[data-admin-gesperrt-text]').textContent = text;
      adminSeite.querySelector('[data-admin-gesperrt-link]').textContent = linkText;
      aGesperrt.hidden = false;
    };
    var aFehler = function (fehler) {
      if (window.console) { console.warn('EquiBill Verwaltung:', fehler && (fehler.code || ''), fehler && fehler.message); }
      aSetStatus('Die Verwaltung konnte gerade nicht geladen werden. Bitte lade die Seite neu.');
    };

    // Bruttopreis eines Produkts aus der Sicht shop_produkte (rechnet die Datenbank)
    var aBruttoLaden = function (id, ausgabe) {
      return aDb.from('shop_produkte').select('brutto_cent').eq('produkt_id', id).maybeSingle()
        .then(function (antwort) {
          ausgabe.textContent = (!antwort.error && antwort.data)
            ? 'ergibt brutto ' + aEuro(antwort.data.brutto_cent) + ' (rechnet die Datenbank)'
            : '';
        });
    };

    // Eine Produktzeile aus der Vorlage bauen
    var aProduktZeile = function (p) {
      var zeile = aVorlage.content.firstElementChild.cloneNode(true);
      var feld = function (name) { return zeile.querySelector('[data-feld="' + name + '"]'); };
      var form = zeile.querySelector('form');
      var preis = feld('preis');
      var brutto = feld('brutto');
      var fehler = feld('fehler');
      var shop = feld('verfuegbar');
      var reihenfolge = feld('sortierung');   // Produktfelder (CMS light, Baustein A, datenmodell.md Kap. 6.2)
      var neu = feld('neu');
      var bestseller = feld('bestseller');
      var knopf = zeile.querySelector('[type="submit"]');
      var id = 'adm-' + p.produkt_id;

      feld('name').textContent = p.name;
      feld('kategorie').textContent = (p.kategorien && p.kategorien.name) || '';
      feld('preis-label').setAttribute('for', id + '-preis');
      preis.id = id + '-preis';
      brutto.id = id + '-brutto';
      fehler.id = id + '-fehler';
      preis.setAttribute('aria-describedby', brutto.id + ' ' + fehler.id);
      preis.value = aCentAlsText(p.preis_cent);
      shop.checked = p.verfuegbar === true;
      feld('sortierung-label').setAttribute('for', id + '-sortierung');
      reihenfolge.id = id + '-sortierung';
      reihenfolge.setAttribute('aria-describedby', fehler.id);
      reihenfolge.value = String(typeof p.sortierung === 'number' ? p.sortierung : 100);
      neu.checked = p.ist_neu === true;
      bestseller.checked = p.ist_bestseller === true;
      // Archiviert = nicht im Shop sichtbar (E65): nur eine Anzeige, die Datenbank blendet das Produkt aus
      var archivMarke = function (sichtbar) {
        zeile.classList.toggle('is-archiviert', !sichtbar);
        feld('status').textContent = sichtbar ? '' : 'Archiviert (nicht im Shop)';
      };
      archivMarke(shop.checked);
      knopf.setAttribute('aria-label', 'Speichern: ' + p.name);
      aBruttoLaden(p.produkt_id, brutto);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        fehler.textContent = '';
        preis.removeAttribute('aria-invalid');
        var cent = aTextAlsCent(preis.value);
        if (cent === null) {
          preis.setAttribute('aria-invalid', 'true');
          fehler.textContent = 'Bitte einen Preis wie 24,37 eingeben (höchstens zwei Nachkommastellen).';
          preis.focus();
          return;
        }
        // Reihenfolge: ganze Zahl 0 bis 9999 (gleiche Grenzen wie die Prüfregel der Datenbank)
        reihenfolge.removeAttribute('aria-invalid');
        var sortText = reihenfolge.value.trim();
        if (!/^\d{1,4}$/.test(sortText)) {
          reihenfolge.setAttribute('aria-invalid', 'true');
          fehler.textContent = 'Bitte für die Reihenfolge eine ganze Zahl von 0 bis 9999 eingeben.';
          reihenfolge.focus();
          return;
        }
        knopf.disabled = true;
        aDb.from('produkte')
          .update({ preis_cent: cent, verfuegbar: shop.checked, sortierung: Number(sortText), ist_neu: neu.checked, ist_bestseller: bestseller.checked })
          .eq('produkt_id', p.produkt_id)
          .select('produkt_id, preis_cent, verfuegbar, sortierung, ist_neu, ist_bestseller')   // gibt die tatsächlich geänderten Zeilen zurück
          .then(function (antwort) {
            knopf.disabled = false;
            if (antwort.error || !Array.isArray(antwort.data) || antwort.data.length !== 1) {
              if (antwort.error && window.console) { console.warn('EquiBill Verwaltung:', antwort.error.code, antwort.error.message); }
              fehler.textContent = 'Nicht gespeichert: Die Datenbank hat keine Zeile geändert. Bist du noch als Admin angemeldet?';
              return;
            }
            preis.value = aCentAlsText(antwort.data[0].preis_cent);
            shop.checked = antwort.data[0].verfuegbar === true;
            reihenfolge.value = String(antwort.data[0].sortierung);
            neu.checked = antwort.data[0].ist_neu === true;
            bestseller.checked = antwort.data[0].ist_bestseller === true;
            archivMarke(shop.checked);
            aBruttoLaden(p.produkt_id, brutto);
            showToast('Gespeichert: ' + p.name);
          }, function (f) {
            knopf.disabled = false;
            aFehler(f);
          });
      });
      return zeile;
    };

    var aLaden = function () {
      aSetStatus('Die Verwaltung wird geladen …');
      Promise.all([
        // Sichtbare zuerst, archivierte (nicht im Shop) am Ende; dann nach Reihenfolge im Shop
        aDb.from('produkte').select('produkt_id, name, preis_cent, verfuegbar, sortierung, ist_neu, ist_bestseller, kategorien(name)')
          .order('verfuegbar', { ascending: false }).order('sortierung').order('produkt_id'),
        aDb.from('kunden').select('kunden_id, vorname, nachname, ort, rolle, konto_id').order('kunden_id'),
        // Bestellungen (Bonus): Anzahl der Positionen zählt die Datenbank; Gast = Kunde ohne Login-Konto
        aDb.from('bestellungen')
          .select('bestellnummer, bestelldatum, bruttobetrag_cent, rechnung_vorname, rechnung_nachname, kunden(konto_id), bestellpositionen(count)')
          .order('bestelldatum', { ascending: false })
          .limit(50)
      ]).then(function (antworten) {
        var produkte = antworten[0], kunden = antworten[1], bestellungen = antworten[2];
        if (produkte.error || kunden.error || bestellungen.error) { aFehler(produkte.error || kunden.error || bestellungen.error); return; }

        aListe.textContent = '';
        produkte.data.forEach(function (p) { aListe.appendChild(aProduktZeile(p)); });

        aKunden.textContent = '';
        kunden.data.forEach(function (k) {
          var tr = document.createElement('tr');
          [
            [k.vorname, k.nachname].filter(Boolean).join(' ') || '–',
            k.ort || '–',
            k.rolle === 'admin' ? 'Admin' : (k.konto_id ? 'Kunde' : 'Gast')   // Gast = ohne Login-Konto
          ].forEach(function (text) {
            var td = document.createElement('td');
            td.textContent = text;
            tr.appendChild(td);
          });
          aKunden.appendChild(tr);
        });

        var datum = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short' });
        aBestellungen.textContent = '';
        bestellungen.data.forEach(function (b) {
          var tr = document.createElement('tr');
          var anzahl = (b.bestellpositionen && b.bestellpositionen[0] && b.bestellpositionen[0].count) || 0;
          [
            b.bestellnummer,
            datum.format(new Date(b.bestelldatum)),
            [b.rechnung_vorname, b.rechnung_nachname].filter(Boolean).join(' '),
            b.kunden && b.kunden.konto_id ? 'Konto' : 'Gast',
            String(anzahl),
            aEuro(b.bruttobetrag_cent)
          ].forEach(function (text, i) {
            var td = document.createElement('td');
            td.textContent = text;
            if (i === 5) { td.className = 'verwaltung__zahl'; }
            tr.appendChild(td);
          });
          aBestellungen.appendChild(tr);
        });
        aBestellungenLeer.hidden = bestellungen.data.length > 0;

        aSetStatus('');
        aGesperrt.hidden = true;
        aInhalt.hidden = false;
        aStatistikLaden();   // Tab „Statistik“ (10b) im Hintergrund füllen
        aChatLaden();        // Tab „Chatbot“ (10c) im Hintergrund füllen
        aAnfragenLaden();    // Tab „Anfragen“ (10d) im Hintergrund füllen
        aBannerLaden();      // Tab „Banner“ (10e) im Hintergrund füllen
        aFaqLaden();         // Tab „FAQ“ (10f) im Hintergrund füllen
        aEinstellungenLaden();   // Tab „Einstellungen“ (10g) im Hintergrund füllen
        aDashLaden();            // Tab „Übersicht“ (10h) füllen
      }, aFehler);
    };

    /* 10h) Tab „Übersicht“ (Dezember 2026): Kacheln mit Zählern, nur lesend, keine Datenbankänderung.
       Gezählt wird mit „count“ und „head“ (es kommen keine Zeilen zurück, nur Anzahlen). Die Zugriffsregeln
       gelten wie überall: Als Admin sieht man alles, sonst 0. Ein Klick auf eine Kachel wählt den Reiter. */
    var aDashListe = adminSeite.querySelector('[data-admin-dash]');
    var aDashStatus = adminSeite.querySelector('[data-dash-status]');
    var aDashSetze = function (schluessel, zahl, zusatz) {
      var k = aDashListe.querySelector('[data-dash="' + schluessel + '"]');
      if (!k) { return; }
      k.querySelector('[data-dash-zahl]').textContent = zahl === null ? '–' : new Intl.NumberFormat('de-DE').format(zahl);
      k.querySelector('[data-dash-zusatz]').textContent = zusatz || '';
    };
    var aDashZaehle = function (tabelle, filter) {
      var q = aDb.from(tabelle).select('*', { count: 'exact', head: true });
      return (filter ? filter(q) : q).then(function (r) { return r.error ? null : (r.count || 0); });
    };
    var aDashLaden = function () {
      if (!aDashListe) { return; }
      var vor7 = new Date(Date.now() - 7 * 864e5).toISOString();
      Promise.all([
        aDashZaehle('produkte', function (q) { return q.eq('verfuegbar', true); }),
        aDashZaehle('produkte'),
        aDashZaehle('kontaktanfragen', function (q) { return q.eq('status', 'neu'); }),
        aDashZaehle('bestellungen'),
        aDashZaehle('bestellungen', function (q) { return q.gte('bestelldatum', vor7); }),
        aDashZaehle('kunden', function (q) { return q.not('konto_id', 'is', null); }),
        aDashZaehle('banner', function (q) { return q.eq('aktiv', true); }),
        aDashZaehle('faq_eintraege', function (q) { return q.eq('sichtbar', true); }),
        aDashZaehle('faq_eintraege')
      ]).then(function (z) {
        aDashSetze('produkte', z[0], z[0] === null || z[1] === null ? '' : 'von ' + z[1] + ' insgesamt');
        aDashSetze('anfragen', z[2], z[2] === 0 ? 'Nichts offen' : '');
        aDashSetze('bestellungen', z[3], z[4] === null ? '' : z[4] + ' in den letzten 7 Tagen');
        aDashSetze('kunden', z[5], 'mit Konto (ohne Gäste)');
        aDashSetze('banner', z[6], 'als „aktiv“ markiert');
        aDashSetze('faq', z[7], z[8] === null ? '' : 'sichtbar von ' + z[8]);
        var fehlt = z.some(function (x) { return x === null; });
        aDashStatus.textContent = fehlt ? 'Einige Zahlen konnten nicht geladen werden.' : '';
        aDashStatus.hidden = !fehlt;
      });
    };
    if (aDashListe) {
      aDashListe.addEventListener('click', function (e) {
        var b = e.target.closest('[data-dash-ziel]');
        var tab = b && document.getElementById(b.getAttribute('data-dash-ziel'));
        if (tab) { tab.click(); tab.scrollIntoView({ block: 'nearest' }); }
      });
    }

    /* 10b) Tab „Statistik“ (Tag 50, implementierungsplan.md Kap. 2, datenmodell.md Kap. 22.10)
       Die Datenbank liefert über statistik_auswerten(tage) fertige Zahlen (sie prüft selbst ist_admin()).
       Diese Seite rechnet nichts nach, sie formatiert nur: Zahlen deutsch, Prozent mit einer Stelle,
       „–“, wenn eine Quote keine Grundlage hat (z. B. 0 Sitzungen). Alle Texte mit textContent. */
    var sBereich = adminSeite.querySelector('#adm-statistik');
    var sTage = 30;
    var sZahl = new Intl.NumberFormat('de-DE');
    var sProzent = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    var sTag = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });

    var sAlsProzent = function (wert) { return typeof wert === 'number' ? sProzent.format(wert) + ' %' : '–'; };
    var sAlsZahl = function (wert) { return typeof wert === 'number' ? sZahl.format(wert) : '–'; };
    // Pfad lesbar: „/equibill/website/produkte/x.html“ → „produkte/x.html“, Ordner → „…/index.html“
    var sSeite = function (pfad) {
      var t = String(pfad).replace(/^\/(equibill\/)?(website\/)?/, '');
      return t === '' || /\/$/.test(t) ? t + 'index.html' : t;
    };
    var sZelle = function (tr, text, zahl) {
      var td = document.createElement('td');
      td.textContent = text;
      if (zahl) { td.className = 'verwaltung__zahl'; }
      tr.appendChild(td);
      return td;
    };

    var sAnzeigen = function (d) {
      var k = d.kennzahlen || {};
      // Kennzahlen K1–K11 (Reihenfolge wie im Zielbild, Folie 33), jeweils mit ihrer Grundlage
      var karten = [
        ['Sitzungen', sAlsZahl(k.sitzungen), 'Besuche; nach 30 Minuten Pause beginnt ein neuer'],
        ['Seitenaufrufe', sAlsZahl(k.seitenaufrufe), 'alle aufgerufenen Seiten'],
        ['Produktansichten', sAlsZahl(k.produktansichten), 'Aufrufe von Produktseiten und der Software-Seite'],
        ['Warenkorb-Quote', sAlsProzent(k.warenkorb_quote), 'Anteil der Sitzungen mit „In den Warenkorb“'],
        ['Bestellquote', sAlsProzent(k.bestellquote), 'Anteil der Sitzungen mit Demo-Bestellung'],
        ['Abbruch im Warenkorb', sAlsProzent(k.abbruch_warenkorb), sAlsZahl(k.abbruch_anzahl) + ' von ' + sAlsZahl(k.sitzungen_mit_warenkorb) + ' Sitzungen mit Warenkorb ohne Bestellung'],
        ['Demo-Bestellungen', sAlsZahl(k.demo_bestellungen), 'abgeschickte Demo-Bestellungen'],
        ['Demo-Umsatz einmalig', aEuro(k.umsatz_einmalig_cent || 0), 'Summe der Einmalpreise, brutto'],
        ['Demo-Umsatz monatlich', aEuro(k.umsatz_monatlich_cent || 0), 'Summe der Abo-Preise pro Monat, brutto'],
        ['Warenkorb-Aufrufe', sAlsZahl(k.warenkorb_aufrufe), 'Aufrufe der Seite Warenkorb'],
        // Seit 09.12.2026 je Sitzung (datenmodell.md E35), nie über 100 %
        ['Ansicht → Warenkorb', sAlsProzent(k.ansicht_zu_warenkorb), sAlsZahl(k.ansicht_gelegt_anzahl) + ' von ' + sAlsZahl(k.sitzungen_mit_ansicht) + ' Sitzungen mit Produktansicht legten auch etwas in den Warenkorb'],
        // Bonus (E34): Kasse begonnen und Abbruch in der Kasse
        ['Kasse begonnen', sAlsProzent(k.kasse_quote), 'Anteil der Sitzungen mit „Demo-Bestellung absenden“ (' + sAlsZahl(k.kasse_anzahl) + ')'],
        ['Abbruch in der Kasse', sAlsProzent(k.abbruch_kasse), sAlsZahl(k.abbruch_kasse_anzahl) + ' von ' + sAlsZahl(k.kasse_anzahl) + ' Sitzungen mit Kasse ohne Bestellung']
      ];
      var kListe = sBereich.querySelector('[data-statistik-kennzahlen]');
      kListe.textContent = '';
      karten.forEach(function (karte) {
        var div = document.createElement('div');
        div.className = 'statistik__karte';
        var dt = document.createElement('dt'); dt.textContent = karte[0];
        var dd1 = document.createElement('dd'); dd1.className = 'statistik__wert'; dd1.textContent = karte[1];
        var dd2 = document.createElement('dd'); dd2.className = 'statistik__erklaerung'; dd2.textContent = karte[2];
        div.appendChild(dt); div.appendChild(dd1); div.appendChild(dd2);
        kListe.appendChild(div);
      });

      // Trichter: Balkenbreite = Anteil an allen Sitzungen (CSS-Variable, kein Inline-Style im HTML)
      var stufenText = { sitzungen: 'Sitzungen', gelegt: 'In den Warenkorb gelegt', angesehen: 'Warenkorb angesehen', kasse: 'Kasse begonnen', bestellt: 'Demo-Bestellung' };
      var tListe = sBereich.querySelector('[data-statistik-trichter]');
      tListe.textContent = '';
      (d.trichter || []).forEach(function (st) {
        var li = document.createElement('li');
        li.className = 'statistik__stufe';
        var name = document.createElement('span'); name.textContent = stufenText[st.stufe] || st.stufe;
        var wert = document.createElement('b'); wert.textContent = sAlsZahl(st.anzahl) + ' (' + sAlsProzent(st.anteil) + ')';
        var balken = document.createElement('span');
        balken.className = 'statistik__balken';
        balken.setAttribute('aria-hidden', 'true');
        balken.style.setProperty('--anteil', String(Math.max(0, Math.min(100, Number(st.anteil) || 0))));
        li.appendChild(name); li.appendChild(wert); li.appendChild(balken);
        tListe.appendChild(li);
      });

      // Je Produkt
      var pBody = sBereich.querySelector('[data-statistik-produkte]');
      pBody.textContent = '';
      (d.produkte || []).forEach(function (pr) {
        var tr = document.createElement('tr');
        sZelle(tr, pr.produkt);
        sZelle(tr, sAlsZahl(pr.ansichten), true);
        sZelle(tr, sAlsZahl(pr.in_warenkorb), true);
        sZelle(tr, sAlsZahl(pr.entfernt), true);
        sZelle(tr, sAlsZahl(pr.bestellt), true);
        sZelle(tr, sAlsProzent(pr.ansicht_zu_warenkorb), true);
        pBody.appendChild(tr);
      });
      if (!pBody.children.length) { var leer = document.createElement('tr'); sZelle(leer, 'Noch keine Produktdaten im Zeitraum.'); pBody.appendChild(leer); }

      // Meistbesuchte Seiten
      var seBody = sBereich.querySelector('[data-statistik-seiten]');
      seBody.textContent = '';
      (d.seiten || []).forEach(function (se) {
        var tr = document.createElement('tr');
        sZelle(tr, sSeite(se.pfad));
        sZelle(tr, sAlsZahl(se.aufrufe), true);
        seBody.appendChild(tr);
      });
      if (!seBody.children.length) { var leer2 = document.createElement('tr'); sZelle(leer2, 'Noch keine Seitenaufrufe im Zeitraum.'); seBody.appendChild(leer2); }

      // Verlauf je Tag, neuester zuerst; kleiner Balken relativ zum stärksten Tag
      var vBody = sBereich.querySelector('[data-statistik-verlauf]');
      vBody.textContent = '';
      var tage = (d.verlauf || []).slice().reverse();
      var maxS = tage.reduce(function (m, t) { return Math.max(m, t.sitzungen || 0); }, 0);
      tage.forEach(function (t) {
        var tr = document.createElement('tr');
        var teile = String(t.tag).split('-');   // „2026-12-04“ als Kalendertag (ohne Zeitzonen-Verschiebung)
        sZelle(tr, sTag.format(new Date(Number(teile[0]), Number(teile[1]) - 1, Number(teile[2]))));
        var td = sZelle(tr, '');
        var wrap = document.createElement('span'); wrap.className = 'statistik__tagbalken';
        var bar = document.createElement('i'); bar.setAttribute('aria-hidden', 'true');
        bar.style.setProperty('--anteil', String(maxS ? Math.round(100 * (t.sitzungen || 0) / maxS) : 0));
        var zahl = document.createElement('span'); zahl.textContent = sAlsZahl(t.sitzungen);
        wrap.appendChild(bar); wrap.appendChild(zahl); td.appendChild(wrap);
        sZelle(tr, sAlsZahl(t.bestellungen), true);
        vBody.appendChild(tr);
      });
    };

    var aStatistikLaden = function () {
      if (!sBereich || !aDb) { return; }
      var sStatus = sBereich.querySelector('[data-statistik-status]');
      var sInhalt = sBereich.querySelector('[data-statistik-inhalt]');
      sStatus.textContent = 'Statistik wird geladen …';
      aDb.rpc('statistik_auswerten', { tage: sTage }).then(function (r) {
        if (r.error || !r.data || !r.data.kennzahlen) {
          var code = r.error && r.error.message;
          sStatus.textContent = code === 'EB_ZUGRIFF'
            ? 'Kein Zugriff: Die Statistik sieht nur der Admin.'
            : 'Die Statistik konnte nicht geladen werden. Bitte später erneut versuchen.';
          sInhalt.hidden = true;
          return;
        }
        sAnzeigen(r.data);
        var stand = new Intl.DateTimeFormat('de-DE', { timeStyle: 'short' }).format(new Date(r.data.stand));
        sStatus.textContent = 'Letzte ' + sTage + ' Tage, Stand ' + stand + ' Uhr.';
        sInhalt.hidden = false;
      }, function () {
        sStatus.textContent = 'Die Statistik konnte nicht geladen werden. Bitte später erneut versuchen.';
      });
    };

    if (sBereich) {
      sBereich.querySelectorAll('[data-statistik-tage]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          sTage = btn.getAttribute('data-statistik-tage') === '7' ? 7 : 30;
          sBereich.querySelectorAll('[data-statistik-tage]').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
          });
          aStatistikLaden();
        });
      });
      sBereich.querySelector('[data-statistik-neu]').addEventListener('click', aStatistikLaden);
    }

    /* 10c) Tab „Chatbot“ (Tag 53, datenmodell.md Kap. 22.11, E45/E46)
       Die Datenbank liefert über chat_auswerten(tage) nur Summen (sie prüft selbst ist_admin()); es kommen nie
       Fragen oder Antworten hierher. Diese Seite formatiert nur. Kosten kommen in Millionstel US-Dollar an.
       Alle Texte mit textContent. */
    var cBereich = adminSeite.querySelector('#adm-chat');
    var cTage = 30;
    var cDollar = function (mikro, stellen) {
      return typeof mikro === 'number'
        ? new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'USD', minimumFractionDigits: stellen, maximumFractionDigits: stellen }).format(mikro / 1000000)
        : '–';
    };
    var cMs = function (ms) { return typeof ms === 'number' ? sZahl.format(ms) + ' ms' : '–'; };
    var cStatusText = {
      ok: 'Beantwortet', zu_lang: 'Zu lang abgelehnt', zu_viele_anfragen: 'Mengenbremse', ungueltig: 'Ungültige Anfrage',
      claude_fehler: 'Fehler bei der KI', intern_fehler: 'Interner Fehler'
    };

    // Kennzahlen-Karten (Name, Wert, Erklärung) in die <dl> mit dem Attribut „sel“ schreiben
    var cKartenZeigen = function (sel, karten) {
      var liste = cBereich.querySelector(sel);
      liste.textContent = '';
      karten.forEach(function (karte) {
        var div = document.createElement('div');
        div.className = 'statistik__karte';
        var dt = document.createElement('dt'); dt.textContent = karte[0];
        var dd1 = document.createElement('dd'); dd1.className = 'statistik__wert'; dd1.textContent = karte[1];
        var dd2 = document.createElement('dd'); dd2.className = 'statistik__erklaerung'; dd2.textContent = karte[2];
        div.appendChild(dt); div.appendChild(dd1); div.appendChild(dd2);
        liste.appendChild(div);
      });
    };
    // Tabellenkörper füllen: zeilen = Liste von Listen [Text, Text, …]; zahlenSpalten = Nummern der rechtsbündigen Spalten
    var cTabelleZeigen = function (sel, zeilen, zahlenSpalten, leerText) {
      var body = cBereich.querySelector(sel);
      body.textContent = '';
      if (!zeilen.length) {
        var tr0 = document.createElement('tr');
        var td0 = sZelle(tr0, leerText);
        td0.colSpan = 4;
        body.appendChild(tr0);
        return;
      }
      zeilen.forEach(function (zeile) {
        var tr = document.createElement('tr');
        zeile.forEach(function (text, i) { sZelle(tr, text, zahlenSpalten.indexOf(i) !== -1); });
        body.appendChild(tr);
      });
    };
    var cGeraetText = { handy: 'Handy', computer: 'Computer' };

    var cAnzeigen = function (d) {
      var k = d.kennzahlen || {};
      var ko = d.kosten || {};
      var g = d.gespraeche || {};

      // 1 · Kosten heute und im Monat (laufender Monat, deutsche Zeit)
      var hochAnteil = ko.hochrechnung_anteil_budget;
      cKartenZeigen('[data-chat-kosten]', [
        ['Heute', cDollar(ko.heute_mikro_usd, 4), 'geschätzte Kosten seit Mitternacht (deutsche Zeit)'],
        ['Im Monat', cDollar(ko.monat_mikro_usd, 4), sAlsProzent(ko.monat_anteil_budget) + ' des Monatsbudgets verbraucht'],
        ['Hochrechnung', cDollar(ko.hochrechnung_mikro_usd, 4), 'bis Monatsende, ' + sAlsProzent(hochAnteil) + ' des Budgets'],
        ['Budget', cDollar(ko.budget_mikro_usd, 2), 'pro Monat, Annahme für diese Demo']
      ]);
      var hinweis = cBereich.querySelector('[data-chat-kosten-hinweis]');
      var tagImMonat = typeof ko.tag_im_monat === 'number' ? ko.tag_im_monat : null;
      hinweis.textContent = (typeof hochAnteil === 'number'
        ? (hochAnteil > 100 ? 'Bei diesem Tempo wird das Monatsbudget überschritten. ' : 'Bei diesem Tempo bleibt der Monat unter dem Budget. ')
        : '') +
        'Die Hochrechnung rechnet die bisherigen Kosten linear auf den ganzen Monat hoch' +
        (tagImMonat !== null && tagImMonat < 7 ? ' und ist am Anfang des Monats noch ungenau.' : '.');

      // 2 · Kosten je Gespräch
      cKartenZeigen('[data-chat-gespraeche]', [
        ['Gespräche', sAlsZahl(g.anzahl), 'mit mindestens einer Antwort im Zeitraum'],
        ['Kosten je Gespräch', cDollar(g.kosten_je_gespraech_mikro_usd, 5), 'Durchschnitt'],
        ['Fragen je Gespräch', typeof g.fragen_je_gespraech === 'number' ? new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(g.fragen_je_gespraech) : '–', 'Durchschnitt'],
        ['Kosten je Antwort', cDollar(k.kosten_je_antwort_mikro_usd, 5), 'Durchschnitt aller beantworteten Fragen']
      ]);
      cTabelleZeigen('[data-chat-teuerste]', (g.teuerste || []).map(function (t) {
        return [String(t.nr).slice(0, 8), sAlsZahl(t.fragen), cDollar(t.kosten_mikro_usd, 5)];
      }), [1, 2], 'Noch keine Gespräche im Zeitraum.');

      // 3 · Tokens: Eingabe, Ausgabe und Cache getrennt
      var cacheGenutzt = (k.tokens_cache_lesen || 0) + (k.tokens_cache_schreiben || 0) > 0;
      cKartenZeigen('[data-chat-tokens]', [
        ['Eingabe', sAlsZahl(k.tokens_ein), 'Tokens an die KI, ohne Cache'],
        ['Ausgabe', sAlsZahl(k.tokens_aus), 'Tokens der Antworten'],
        ['Cache gelesen', sAlsZahl(k.tokens_cache_lesen), cacheGenutzt ? 'Achtung: die Kostenformel rechnet Cache nicht ein' : 'der Chat nutzt keinen Cache'],
        ['Cache geschrieben', sAlsZahl(k.tokens_cache_schreiben), cacheGenutzt ? 'Achtung: die Kostenformel rechnet Cache nicht ein' : 'der Chat nutzt keinen Cache']
      ]);

      // 4 · Nutzung: je Tag, je Seite, je Gerät
      var vBody = cBereich.querySelector('[data-chat-verlauf]');
      vBody.textContent = '';
      var tage = (d.verlauf || []).slice().reverse();
      var maxA = tage.reduce(function (m, t) { return Math.max(m, t.antworten || 0); }, 0);
      tage.forEach(function (t) {
        var tr = document.createElement('tr');
        var teile = String(t.tag).split('-');
        sZelle(tr, sTag.format(new Date(Number(teile[0]), Number(teile[1]) - 1, Number(teile[2]))));
        sZelle(tr, sAlsZahl(t.gespraeche), true);
        var td = sZelle(tr, '');
        var wrap = document.createElement('span'); wrap.className = 'statistik__tagbalken';
        var bar = document.createElement('i'); bar.setAttribute('aria-hidden', 'true');
        bar.style.setProperty('--anteil', String(maxA ? Math.round(100 * (t.antworten || 0) / maxA) : 0));
        var zahl = document.createElement('span'); zahl.textContent = sAlsZahl(t.antworten);
        wrap.appendChild(bar); wrap.appendChild(zahl); td.appendChild(wrap);
        sZelle(tr, cDollar(t.kosten_mikro_usd, 4), true);
        vBody.appendChild(tr);
      });
      cTabelleZeigen('[data-chat-seiten]', (d.seiten || []).map(function (s) {
        return [String(s.seite), sAlsZahl(s.antworten)];
      }), [1], 'Noch keine Fragen im Zeitraum.');
      cTabelleZeigen('[data-chat-geraete]', (d.geraete || []).map(function (s) {
        return [cGeraetText[s.geraet] || String(s.geraet), sAlsZahl(s.antworten)];
      }), [1], 'Noch keine Fragen im Zeitraum.');

      // 5 · Fehler und Ablehnungen
      cKartenZeigen('[data-chat-fehler]', [
        ['Ohne Antwort', sAlsProzent(k.ohne_antwort_quote), 'Anteil aller Anfragen: abgelehnt plus Fehler'],
        ['Abgelehnt', sAlsZahl(k.abgelehnt), 'zu lang, Mengenbremse oder ungültig (Mindestwert)'],
        ['Fehler', sAlsZahl(k.fehler), 'Fehlerquote ' + sAlsProzent(k.fehlerquote) + ' aller Anfragen'],
        ['Antwortzeit', cMs(k.antwortzeit_mittel_ms), 'Mittelwert; 95 % der Antworten kamen in ' + cMs(k.antwortzeit_p95_ms)]
      ]);
      cTabelleZeigen('[data-chat-status-tabelle]', (d.status || []).map(function (st) {
        return [cStatusText[st.status] || String(st.status), sAlsZahl(st.anzahl)];
      }), [1], 'Keine Daten.');

      // 6 · Modell und Anweisung
      var kostenZeile = function (name, z) {
        return [String(name), sAlsZahl(z.antworten), cDollar(z.kosten_mikro_usd, 4), cDollar(z.kosten_je_antwort_mikro_usd, 5)];
      };
      cTabelleZeigen('[data-chat-modelle]', (d.modelle || []).map(function (z) { return kostenZeile(z.modell, z); }),
        [1, 2, 3], 'Noch keine Antworten im Zeitraum.');
      cTabelleZeigen('[data-chat-anweisungen]', (d.anweisungen || []).map(function (z) { return kostenZeile(z.version, z); }),
        [1, 2, 3], 'Noch keine Antworten im Zeitraum.');
    };

    var aChatLaden = function () {
      if (!cBereich || !aDb) { return; }
      var cStatus = cBereich.querySelector('[data-chat-status]');
      var cInhalt = cBereich.querySelector('[data-chat-inhalt]');
      cStatus.textContent = 'Chat-Zahlen werden geladen …';
      aDb.rpc('chat_auswerten', { tage: cTage }).then(function (r) {
        if (r.error || !r.data || !r.data.kennzahlen) {
          var code = r.error && r.error.message;
          cStatus.textContent = code === 'EB_ZUGRIFF'
            ? 'Kein Zugriff: Die Chat-Zahlen sieht nur der Admin.'
            : 'Die Chat-Zahlen konnten nicht geladen werden. Ist die Funktion in der Datenbank angelegt (schema.sql Teil 12 und 13)?';
          cInhalt.hidden = true;
          return;
        }
        cAnzeigen(r.data);
        var stand = new Intl.DateTimeFormat('de-DE', { timeStyle: 'short' }).format(new Date(r.data.stand));
        cStatus.textContent = 'Letzte ' + cTage + ' Tage, Stand ' + stand + ' Uhr.';
        cInhalt.hidden = false;
      }, function () {
        cStatus.textContent = 'Die Chat-Zahlen konnten nicht geladen werden. Bitte später erneut versuchen.';
      });
    };

    if (cBereich) {
      cBereich.querySelectorAll('[data-chat-tage]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          cTage = btn.getAttribute('data-chat-tage') === '7' ? 7 : 30;
          cBereich.querySelectorAll('[data-chat-tage]').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
          });
          aChatLaden();
        });
      });
      cBereich.querySelector('[data-chat-neu]').addEventListener('click', aChatLaden);
    }

    /* 10d) Tab „Anfragen“ (Tag 54, datenmodell.md Kap. 6.12 und 22.12)
       Liest die Kontaktanfragen direkt aus der Tabelle kontaktanfragen: Die Datenbank lässt nur den Admin lesen
       (Rechte + Zugriffsregel). Geändert werden darf nur status und erledigt_am; wie bei den Produkten wird nach
       dem Speichern geprüft, ob genau EINE Zeile geändert wurde. Alle Texte mit textContent, nie innerHTML. */
    var kBereich = adminSeite.querySelector('#adm-anfragen');
    var kFilter = 'neu';
    var kDatum = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short' });

    var kZeile = function (a) {
      var li = document.createElement('li');
      li.className = 'verwaltung__produkt anfrage';
      var kopf = document.createElement('div');
      kopf.className = 'verwaltung__kopf';
      var name = document.createElement('h3');
      name.className = 'verwaltung__name';
      name.textContent = a.name;
      var meta = document.createElement('p');
      meta.className = 'label';
      meta.textContent = kDatum.format(new Date(a.erstellt_am)) + ' · ' + (a.status === 'erledigt' ? 'Erledigt' : 'Neu');
      kopf.appendChild(name); kopf.appendChild(meta);

      var mail = document.createElement('p');
      mail.className = 'anfrage__zeile';
      mail.textContent = 'E-Mail: ' + a.email;   // bewusst kein mailto-Link: nichts wird automatisch geöffnet oder gesendet
      var text = document.createElement('p');
      text.className = 'anfrage__text';
      text.textContent = a.anliegen;
      li.appendChild(kopf); li.appendChild(mail);
      if (a.bestellnummer) {
        var bn = document.createElement('p');
        bn.className = 'anfrage__zeile';
        bn.textContent = 'Bestellnummer (Angabe des Besuchers): ' + a.bestellnummer;
        li.appendChild(bn);
      }
      li.appendChild(text);

      var fehler = document.createElement('p');
      fehler.className = 'konto__status';
      fehler.setAttribute('role', 'status');
      var knopf = document.createElement('button');
      knopf.type = 'button';
      knopf.className = 'textlink';
      var istErledigt = a.status === 'erledigt';
      knopf.textContent = istErledigt ? 'Wieder öffnen' : 'Als erledigt markieren';
      knopf.addEventListener('click', function () {
        knopf.disabled = true;
        fehler.textContent = '';
        // Die Datenbank erzwingt: erledigt nur MIT Datum, neu nur OHNE Datum
        var neu = istErledigt ? { status: 'neu', erledigt_am: null } : { status: 'erledigt', erledigt_am: new Date().toISOString() };
        aDb.from('kontaktanfragen').update(neu).eq('anfrage_id', a.anfrage_id).select('anfrage_id')
          .then(function (r) {
            knopf.disabled = false;
            if (r.error || !Array.isArray(r.data) || r.data.length !== 1) {
              if (r.error && window.console) { console.warn('EquiBill Verwaltung:', r.error.code, r.error.message); }
              fehler.textContent = 'Nicht gespeichert: Die Datenbank hat keine Zeile geändert. Bist du noch als Admin angemeldet?';
              return;
            }
            showToast(istErledigt ? 'Wieder geöffnet' : 'Als erledigt markiert');
            aAnfragenLaden();
          }, function () { knopf.disabled = false; fehler.textContent = 'Nicht gespeichert. Bitte später erneut versuchen.'; });
      });
      li.appendChild(knopf); li.appendChild(fehler);

      /* Antwortvorschlag (Tag 54, Bonus 2): Ein Klick fragt die Funktion „antwortvorschlag“. Sie prüft selbst, ob ein
         Admin fragt, und schickt NUR das Anliegen (ohne Name, E-Mail, Bestellnummer) an Claude. Der Vorschlag erscheint
         in einem Textfeld zum Bearbeiten. Nichts wird gesendet und nichts gespeichert; der Text lebt nur in dieser Seite. */
      var vBox = document.createElement('div');
      vBox.className = 'anfrage__vorschlag';
      var vKnopf = document.createElement('button');
      vKnopf.type = 'button';
      vKnopf.className = 'textlink';
      vKnopf.textContent = 'Antwortvorschlag erstellen';
      var vStatus = document.createElement('p');
      vStatus.className = 'konto__status';
      vStatus.setAttribute('role', 'status');
      var vFeld = document.createElement('div');
      vFeld.className = 'anfrage__entwurf';
      vFeld.hidden = true;
      var vLabel = document.createElement('label');
      var vId = 'anfrage-entwurf-' + a.anfrage_id;
      vLabel.setAttribute('for', vId);
      vLabel.textContent = 'Antwortvorschlag (KI-generiert, bitte prüfen und bearbeiten)';
      var vText = document.createElement('textarea');
      vText.id = vId;
      vText.rows = 8;
      vText.maxLength = 2000;
      var vHinweis = document.createElement('p');
      vHinweis.className = 'field__hint';
      vHinweis.textContent = 'Nichts wird gesendet oder gespeichert. Zum Verschicken den Text kopieren. An die KI ging nur das Anliegen, ohne Name und E-Mail.';
      var vKopieren = document.createElement('button');
      vKopieren.type = 'button';
      vKopieren.className = 'textlink';
      vKopieren.textContent = 'Text kopieren';
      vKopieren.addEventListener('click', function () {
        if (!(navigator.clipboard && navigator.clipboard.writeText)) { vStatus.textContent = 'Kopieren geht in diesem Browser nicht. Bitte den Text markieren und selbst kopieren.'; return; }
        navigator.clipboard.writeText(vText.value).then(function () { showToast('Text kopiert'); },
          function () { vStatus.textContent = 'Kopieren ist nicht gelungen. Bitte den Text markieren und selbst kopieren.'; });
      });
      vFeld.appendChild(vLabel); vFeld.appendChild(vText); vFeld.appendChild(vHinweis); vFeld.appendChild(vKopieren);

      vKnopf.addEventListener('click', function () {
        var konfig = window.EQUIBILL_SUPABASE;
        if (!konfig || !aDb) { vStatus.textContent = 'Keine Verbindung zur Datenbank.'; return; }
        // Der laufende Vorschlag soll nicht versehentlich überschrieben werden, wenn schon bearbeitet wurde
        if (!vFeld.hidden && vText.value && !window.confirm('Der bisherige Text wird durch einen neuen Vorschlag ersetzt. Fortfahren?')) { return; }
        vKnopf.disabled = true;
        vStatus.textContent = 'Der Vorschlag wird erstellt …';
        aDb.auth.getSession().then(function (s) {
          var sitzung = s.data && s.data.session;
          if (!sitzung) { throw new Error('keine Sitzung'); }
          return window.fetch(konfig.url + '/functions/v1/antwortvorschlag', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': konfig.publishableKey,
              'Authorization': 'Bearer ' + sitzung.access_token
            },
            body: JSON.stringify({ anfrage_id: a.anfrage_id })
          });
        }).then(function (antwort) {
          return antwort.json().catch(function () { return {}; });
        }).then(function (daten) {
          vKnopf.disabled = false;
          if (daten && typeof daten.vorschlag === 'string' && daten.vorschlag) {
            vText.value = daten.vorschlag;   // value, nie innerHTML
            vFeld.hidden = false;
            vStatus.textContent = 'Vorschlag erstellt. Bitte prüfen und bearbeiten.';
            vText.focus();
          } else {
            vStatus.textContent = (daten && typeof daten.fehler === 'string' && daten.fehler) ? daten.fehler : 'Der Vorschlag konnte nicht erstellt werden. Bitte später erneut versuchen.';
          }
        }).catch(function () {
          vKnopf.disabled = false;
          vStatus.textContent = 'Der Vorschlag konnte nicht erstellt werden. Bitte später erneut versuchen.';
        });
      });
      vBox.appendChild(vKnopf); vBox.appendChild(vStatus); vBox.appendChild(vFeld);
      li.appendChild(vBox);
      return li;
    };

    var aAnfragenLaden = function () {
      if (!kBereich || !aDb) { return; }
      var kStatus = kBereich.querySelector('[data-anfragen-status]');
      var kListe = kBereich.querySelector('[data-anfragen-liste]');
      kStatus.textContent = 'Anfragen werden geladen …';
      var abfrage = aDb.from('kontaktanfragen')
        .select('anfrage_id, erstellt_am, name, email, anliegen, bestellnummer, status, erledigt_am')
        .order('erstellt_am', { ascending: false })
        .limit(100);
      if (kFilter === 'neu') { abfrage = abfrage.eq('status', 'neu'); }
      abfrage.then(function (r) {
        if (r.error || !Array.isArray(r.data)) {
          kStatus.textContent = 'Die Anfragen konnten nicht geladen werden. Bist du als Admin angemeldet?';
          kListe.textContent = '';
          return;
        }
        kListe.textContent = '';
        r.data.forEach(function (a) { kListe.appendChild(kZeile(a)); });
        kStatus.textContent = r.data.length
          ? r.data.length + (kFilter === 'neu' ? ' offene' : '') + ' Anfrage' + (r.data.length === 1 ? '' : 'n') + '.'
          : (kFilter === 'neu' ? 'Keine offenen Anfragen.' : 'Noch keine Anfragen.');
      }, function () { kStatus.textContent = 'Die Anfragen konnten nicht geladen werden. Bitte später erneut versuchen.'; });
    };

    if (kBereich) {
      kBereich.querySelectorAll('[data-anfragen-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          kFilter = btn.getAttribute('data-anfragen-filter') === 'alle' ? 'alle' : 'neu';
          kBereich.querySelectorAll('[data-anfragen-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
          aAnfragenLaden();
        });
      });
      kBereich.querySelector('[data-anfragen-neu]').addEventListener('click', aAnfragenLaden);
    }

    /* 10e) Tab „Banner“ (CMS light, Baustein B, datenmodell.md Kap. 6.13 und 22.13)
       Liest und schreibt die Tabelle banner mit dem Login des Admins: Die Datenbank lässt nur den Admin durch
       (Rechte + Zugriffsregeln) und prüft jedes Feld selbst; die Prüfung hier ist nur eine freundliche Vorab-Meldung.
       Wie bei den Produkten wird nach jedem Schreiben geprüft, ob genau EINE Zeile geändert wurde.
       Welches Banner Besucher sehen, entscheidet die Datenbank (Sicht banner_aktuell). Die Statusangabe in der Liste
       („Wird angezeigt“ usw.) ist nur eine Anzeige für den Admin. Alle Texte mit textContent, nie innerHTML. */
    var banBereich = adminSeite.querySelector('#adm-banner');
    var banForm = banBereich ? banBereich.querySelector('[data-banner-form]') : null;
    var banBearbeiten = null;   // banner_id des Eintrags, der gerade bearbeitet wird; null = neues Banner
    var banDatum = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short' });
    var BAN_LINK_REL = /^[a-z0-9][a-z0-9/_.-]*\.html(\?[a-z0-9=&_-]+)?(#[a-z0-9_-]+)?$/;   // wie die Prüfregel der Datenbank
    var BAN_LINK_HTTPS = /^https:\/\/[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(\/[A-Za-z0-9._~/?#=&%+-]*)?$/;
    var BAN_DESIGNS = { ink: 'Dunkel', oxblood: 'Akzent', blush: 'Hell' };

    var banFeld = function (name) { return banForm.querySelector('[data-bf="' + name + '"]'); };
    var banLokal = function (iso) {   // ISO-Zeit der Datenbank → Wert für <input type="datetime-local"> (Ortszeit)
      var d = new Date(iso);
      return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    };

    var banVorschau = function () {
      var leiste = banBereich.querySelector('[data-banner-vorschau]');
      var design = banFeld('design').value;
      leiste.className = 'banner-leiste banner-leiste--' + (BAN_DESIGNS[design] ? design : 'ink');
      var text = banFeld('text').value.trim();
      banBereich.querySelector('[data-banner-vorschau-satz]').textContent = text || 'Hier erscheint dein Text.';
      banBereich.querySelector('[data-banner-vorschau-link]').textContent = banFeld('linktext').value.trim();
    };

    var banFormLeeren = function () {
      banBearbeiten = null;
      banFeld('text').value = '';
      banFeld('linktext').value = '';
      banFeld('linkziel').value = '';
      banFeld('design').value = 'ink';
      banFeld('prio').value = '0';
      banFeld('start').value = banLokal(new Date().toISOString());
      banFeld('ende').value = '';
      banFeld('aktiv').checked = false;
      banForm.querySelectorAll('[data-bf-fehler]').forEach(function (p) { p.textContent = ''; });
      banForm.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
      banBereich.querySelector('[data-banner-formtitel]').textContent = 'Neues Banner';
      banBereich.querySelector('[data-banner-abbrechen]').hidden = true;
      banBereich.querySelector('[data-banner-formstatus]').textContent = '';
      banVorschau();
    };

    // Vorab-Prüfung mit den gleichen Regeln wie die Datenbank; liefert die Werte für die Abfrage oder null
    var banPruefen = function () {
      var fehler = {};
      var text = banFeld('text').value.trim();
      var linkText = banFeld('linktext').value.trim();
      var linkZiel = banFeld('linkziel').value.trim();
      var prio = banFeld('prio').value.trim();
      var start = banFeld('start').value;
      var ende = banFeld('ende').value;

      if (text.length < 5 || text.length > 120) { fehler.text = 'Bitte 5 bis 120 Zeichen eingeben.'; }
      else if (/[<>\r\n]/.test(text)) { fehler.text = 'Bitte nur Text ohne spitze Klammern und Zeilenumbruch.'; }
      if (linkText && (linkText.length < 2 || linkText.length > 40 || /[<>\r\n]/.test(linkText))) {
        fehler.linktext = 'Bitte 2 bis 40 Zeichen, ohne spitze Klammern.';
      }
      if (linkZiel && !(linkZiel.length <= 200 && linkZiel.indexOf('..') === -1 && (BAN_LINK_REL.test(linkZiel) || BAN_LINK_HTTPS.test(linkZiel)))) {
        fehler.linkziel = 'Nur eine Seite dieser Website (kleingeschrieben, endet auf .html) oder eine Adresse mit https://.';
      }
      if (!fehler.linktext && !fehler.linkziel && (!!linkText !== !!linkZiel)) {
        if (linkText) { fehler.linkziel = 'Zum Linktext fehlt das Link-Ziel.'; } else { fehler.linktext = 'Zum Link-Ziel fehlt der Linktext.'; }
      }
      if (!/^\d{1,3}$/.test(prio) || Number(prio) > 100) { fehler.prio = 'Bitte eine ganze Zahl von 0 bis 100.'; }
      if (!start || isNaN(new Date(start).getTime())) { fehler.start = 'Bitte einen Start angeben.'; }
      if (ende && isNaN(new Date(ende).getTime())) { fehler.ende = 'Bitte ein gültiges Ende angeben.'; }
      else if (ende && start && new Date(ende).getTime() <= new Date(start).getTime()) { fehler.ende = 'Das Ende muss nach dem Start liegen.'; }

      var namen = Object.keys(fehler);
      banForm.querySelectorAll('[data-bf-fehler]').forEach(function (p) { p.textContent = fehler[p.getAttribute('data-bf-fehler')] || ''; });
      banForm.querySelectorAll('[data-bf]').forEach(function (e) {
        if (fehler[e.getAttribute('data-bf')]) { e.setAttribute('aria-invalid', 'true'); } else { e.removeAttribute('aria-invalid'); }
      });
      if (namen.length) { banFeld(namen[0]).focus(); return null; }
      return {
        text: text,
        link_text: linkText || null,
        link_ziel: linkZiel || null,
        design: BAN_DESIGNS[banFeld('design').value] ? banFeld('design').value : 'ink',
        prioritaet: Number(prio),
        start_am: new Date(start).toISOString(),
        ende_am: ende ? new Date(ende).toISOString() : null,
        aktiv: banFeld('aktiv').checked
      };
    };

    // Zustand eines Eintrags für die Liste (nur Anzeige; die Datenbank entscheidet selbst)
    var banStatus = function (b, gewinnerId) {
      var jetzt = Date.now();
      var start = new Date(b.start_am).getTime();
      var ende = b.ende_am ? new Date(b.ende_am).getTime() : null;
      if (!b.aktiv) { return 'Entwurf (nicht öffentlich)'; }
      if (start > jetzt) { return 'Geplant ab ' + banDatum.format(new Date(b.start_am)); }
      if (ende !== null && ende <= jetzt) { return 'Abgelaufen'; }
      return b.banner_id === gewinnerId ? 'Wird angezeigt' : 'Aktuell, aber verdeckt (niedrigere Priorität)';
    };

    var banZeile = function (b, gewinnerId) {
      var li = document.createElement('li');
      li.className = 'verwaltung__produkt banner-eintrag';
      var kopf = document.createElement('div');
      kopf.className = 'verwaltung__kopf';
      var name = document.createElement('h3');
      name.className = 'verwaltung__name';
      name.textContent = b.text;
      var meta = document.createElement('p');
      meta.className = 'label';
      meta.textContent = banStatus(b, gewinnerId);
      kopf.appendChild(name); kopf.appendChild(meta);
      li.appendChild(kopf);

      var zeilen = [
        'Design: ' + (BAN_DESIGNS[b.design] || b.design) + ' · Priorität ' + b.prioritaet,
        'Zeitraum: ab ' + banDatum.format(new Date(b.start_am)) + (b.ende_am ? ' bis ' + banDatum.format(new Date(b.ende_am)) : ', ohne Ende')
      ];
      if (b.link_ziel) { zeilen.push('Link: „' + b.link_text + '“ → ' + b.link_ziel); }   // nur Text, kein anklickbarer Link
      zeilen.forEach(function (t) {
        var p = document.createElement('p');
        p.className = 'anfrage__zeile';
        p.textContent = t;
        li.appendChild(p);
      });

      var aktionen = document.createElement('div');
      aktionen.className = 'banner-eintrag__aktionen';
      var meldung = document.createElement('p');
      meldung.className = 'konto__status';
      meldung.setAttribute('role', 'status');

      var knopf = function (beschriftung, tun) {
        var k = document.createElement('button');
        k.type = 'button';
        k.className = 'textlink';
        k.textContent = beschriftung;
        k.addEventListener('click', function () { tun(k); });
        aktionen.appendChild(k);
        return k;
      };
      // Schreiben immer mit .select(): so lässt sich prüfen, dass genau eine Zeile geändert wurde
      var geschafft = function (k, toast) {
        return function (r) {
          k.disabled = false;
          if (r.error || !Array.isArray(r.data) || r.data.length !== 1) {
            if (r.error && window.console) { console.warn('EquiBill Verwaltung:', r.error.code, r.error.message); }
            meldung.textContent = 'Nicht gespeichert: Die Datenbank hat keine Zeile geändert. Bist du noch als Admin angemeldet?';
            return;
          }
          showToast(toast);
          aBannerLaden();
        };
      };
      var fehlgeschlagen = function (k) { return function () { k.disabled = false; meldung.textContent = 'Nicht gespeichert. Bitte später erneut versuchen.'; }; };

      knopf('Bearbeiten', function () {
        banBearbeiten = b.banner_id;
        banFeld('text').value = b.text;
        banFeld('linktext').value = b.link_text || '';
        banFeld('linkziel').value = b.link_ziel || '';
        banFeld('design').value = BAN_DESIGNS[b.design] ? b.design : 'ink';
        banFeld('prio').value = String(b.prioritaet);
        banFeld('start').value = banLokal(b.start_am);
        banFeld('ende').value = b.ende_am ? banLokal(b.ende_am) : '';
        banFeld('aktiv').checked = !!b.aktiv;
        banForm.querySelectorAll('[data-bf-fehler]').forEach(function (p) { p.textContent = ''; });
        banForm.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
        banBereich.querySelector('[data-banner-formtitel]').textContent = 'Banner bearbeiten';
        banBereich.querySelector('[data-banner-abbrechen]').hidden = false;
        banBereich.querySelector('[data-banner-formstatus]').textContent = '';
        banVorschau();
        banFeld('text').focus();
        banForm.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      });
      knopf(b.aktiv ? 'Ausschalten (Entwurf)' : 'Einschalten', function (k) {
        k.disabled = true;
        meldung.textContent = '';
        aDb.from('banner').update({ aktiv: !b.aktiv }).eq('banner_id', b.banner_id).select('banner_id')
          .then(geschafft(k, b.aktiv ? 'Banner ausgeschaltet' : 'Banner eingeschaltet'), fehlgeschlagen(k));
      });
      knopf('Löschen', function (k) {
        if (!window.confirm('Dieses Banner endgültig löschen? Das lässt sich nicht rückgängig machen.\n\n' + b.text)) { return; }
        k.disabled = true;
        meldung.textContent = '';
        aDb.from('banner').delete().eq('banner_id', b.banner_id).select('banner_id')
          .then(function (r) {
            if (banBearbeiten === b.banner_id) { banFormLeeren(); }
            geschafft(k, 'Banner gelöscht')(r);
          }, fehlgeschlagen(k));
      });
      li.appendChild(aktionen); li.appendChild(meldung);
      return li;
    };

    var aBannerLaden = function () {
      if (!banBereich || !aDb) { return; }
      var status = banBereich.querySelector('[data-banner-status]');
      var liste = banBereich.querySelector('[data-banner-liste]');
      status.textContent = 'Banner werden geladen …';
      aDb.from('banner')
        .select('banner_id, text, link_text, link_ziel, design, prioritaet, start_am, ende_am, aktiv, geaendert_am')
        .order('banner_id', { ascending: false })
        .limit(100)
        .then(function (r) {
          if (r.error || !Array.isArray(r.data)) {
            status.textContent = 'Die Banner konnten nicht geladen werden. Bist du als Admin angemeldet?';
            liste.textContent = '';
            return;
          }
          // Gewinner nach den Regeln der Sicht banner_aktuell: aktuell, dann höchste Priorität, dann neuester Eintrag
          var jetzt = Date.now();
          var gewinner = null;
          r.data.forEach(function (b) {
            var aktuell = b.aktiv && new Date(b.start_am).getTime() <= jetzt && (!b.ende_am || new Date(b.ende_am).getTime() > jetzt);
            if (aktuell && (!gewinner || b.prioritaet > gewinner.prioritaet || (b.prioritaet === gewinner.prioritaet && b.banner_id > gewinner.banner_id))) { gewinner = b; }
          });
          liste.textContent = '';
          r.data.forEach(function (b) { liste.appendChild(banZeile(b, gewinner ? gewinner.banner_id : null)); });
          status.textContent = r.data.length
            ? r.data.length + ' Banner' + (gewinner ? '. Gerade angezeigt wird: „' + gewinner.text + '“.' : '. Gerade wird keines angezeigt.')
            : 'Noch keine Banner. Lege unten das erste an.';
        }, function () { status.textContent = 'Die Banner konnten nicht geladen werden. Bitte später erneut versuchen.'; });
    };

    if (banBereich && banForm) {
      banFormLeeren();
      banForm.addEventListener('input', banVorschau);
      banForm.addEventListener('change', banVorschau);
      banBereich.querySelector('[data-banner-abbrechen]').addEventListener('click', banFormLeeren);
      banForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!aDb) { return; }
        var werte = banPruefen();
        if (!werte) { return; }
        var knopfSpeichern = banBereich.querySelector('[data-banner-speichern]');
        var formStatus = banBereich.querySelector('[data-banner-formstatus]');
        knopfSpeichern.disabled = true;
        formStatus.textContent = 'Wird gespeichert …';
        var abfrage = banBearbeiten === null
          ? aDb.from('banner').insert(werte).select('banner_id')
          : aDb.from('banner').update(werte).eq('banner_id', banBearbeiten).select('banner_id');
        abfrage.then(function (r) {
          knopfSpeichern.disabled = false;
          if (r.error || !Array.isArray(r.data) || r.data.length !== 1) {
            if (r.error && window.console) { console.warn('EquiBill Verwaltung:', r.error.code, r.error.message); }
            formStatus.textContent = (r.error && r.error.code === '23514')
              ? 'Nicht gespeichert: Ein Feld erfüllt die Regeln der Datenbank nicht. Bitte Eingaben prüfen.'
              : 'Nicht gespeichert: Die Datenbank hat keine Zeile geändert. Bist du noch als Admin angemeldet?';
            return;
          }
          showToast(banBearbeiten === null ? 'Banner angelegt' : 'Banner gespeichert');
          banFormLeeren();
          aBannerLaden();
        }, function () { knopfSpeichern.disabled = false; formStatus.textContent = 'Nicht gespeichert. Bitte später erneut versuchen.'; });
      });
    }

    /* 10f) Tab „FAQ“ (CMS light, Baustein C, datenmodell.md Kap. 6.14 und 22.15)
       Liest und schreibt die Tabelle faq_eintraege mit dem Login des Admins: Die Datenbank lässt nur den Admin durch
       (Rechte + Zugriffsregeln) und prüft jedes Feld selbst; die Prüfung hier ist nur eine freundliche Vorab-Meldung.
       Nach jedem Schreiben wird geprüft, ob genau EINE Zeile geändert wurde. Welche Fragen Besucher sehen, entscheidet
       die Datenbank (Sicht faq_sichtbar). Alle Texte mit textContent, nie innerHTML. */
    var faqBereich = adminSeite.querySelector('#adm-faq');
    var faqForm = faqBereich ? faqBereich.querySelector('[data-faq-form]') : null;
    var faqBearbeiten = null;   // faq_id des Eintrags, der gerade bearbeitet wird; null = neue Frage
    var FAQ_SEITEN = { startseite: 'Startseite', software: 'Software-Seite' };
    var FAQ_LINK_REL = /^[a-z0-9][a-z0-9/_.-]*\.html(\?[a-z0-9=&_-]+)?(#[a-z0-9_-]+)?$/;   // wie die Prüfregel der Datenbank
    var FAQ_LINK_HTTPS = /^https:\/\/[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(\/[A-Za-z0-9._~/?#=&%+-]*)?$/;

    var faqFeld = function (name) { return faqForm.querySelector('[data-ff="' + name + '"]'); };

    var faqFormLeeren = function () {
      faqBearbeiten = null;
      faqFeld('seite').value = 'startseite';
      faqFeld('sort').value = '100';
      faqFeld('frage').value = '';
      faqFeld('antwort').value = '';
      faqFeld('linktext').value = '';
      faqFeld('linkziel').value = '';
      faqFeld('sichtbar').checked = false;
      faqForm.querySelectorAll('[data-ff-fehler]').forEach(function (p) { p.textContent = ''; });
      faqForm.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
      faqBereich.querySelector('[data-faq-formtitel]').textContent = 'Neue Frage';
      faqBereich.querySelector('[data-faq-abbrechen]').hidden = true;
      faqBereich.querySelector('[data-faq-formstatus]').textContent = '';
    };

    // Vorab-Prüfung mit den gleichen Regeln wie die Datenbank; liefert die Werte für die Abfrage oder null
    var faqPruefen = function () {
      var fehler = {};
      var frage = faqFeld('frage').value.trim();
      var antwort = faqFeld('antwort').value.replace(/\r\n?/g, '\n').trim();
      var linkText = faqFeld('linktext').value.trim();
      var linkZiel = faqFeld('linkziel').value.trim();
      var sort = faqFeld('sort').value.trim();
      var seite = faqFeld('seite').value;

      if (frage.length < 5 || frage.length > 200) { fehler.frage = 'Bitte 5 bis 200 Zeichen eingeben.'; }
      else if (/[<>\r\n]/.test(frage)) { fehler.frage = 'Bitte nur Text in einer Zeile, ohne spitze Klammern.'; }
      if (antwort.length < 5 || antwort.length > 1000) { fehler.antwort = 'Bitte 5 bis 1.000 Zeichen eingeben.'; }
      else if (/[<>]/.test(antwort)) { fehler.antwort = 'Bitte nur Text ohne spitze Klammern.'; }
      if (linkText && (linkText.length < 2 || linkText.length > 40 || /[<>\r\n]/.test(linkText))) {
        fehler.linktext = 'Bitte 2 bis 40 Zeichen, ohne spitze Klammern.';
      }
      if (linkZiel && !(linkZiel.length <= 200 && linkZiel.indexOf('..') === -1 && (FAQ_LINK_REL.test(linkZiel) || FAQ_LINK_HTTPS.test(linkZiel)))) {
        fehler.linkziel = 'Nur eine Seite dieser Website (kleingeschrieben, endet auf .html) oder eine Adresse mit https://.';
      }
      if (!fehler.linktext && !fehler.linkziel && (!!linkText !== !!linkZiel)) {
        if (linkText) { fehler.linkziel = 'Zum Linktext fehlt das Link-Ziel.'; } else { fehler.linktext = 'Zum Link-Ziel fehlt der Linktext.'; }
      }
      if (!/^\d{1,4}$/.test(sort)) { fehler.sort = 'Bitte eine ganze Zahl von 0 bis 9999.'; }

      var namen = Object.keys(fehler);
      faqForm.querySelectorAll('[data-ff-fehler]').forEach(function (p) { p.textContent = fehler[p.getAttribute('data-ff-fehler')] || ''; });
      faqForm.querySelectorAll('[data-ff]').forEach(function (e) {
        if (fehler[e.getAttribute('data-ff')]) { e.setAttribute('aria-invalid', 'true'); } else { e.removeAttribute('aria-invalid'); }
      });
      if (namen.length) { faqFeld(namen[0]).focus(); return null; }
      return {
        seite: FAQ_SEITEN[seite] ? seite : 'startseite',
        frage: frage,
        antwort: antwort,
        link_text: linkText || null,
        link_ziel: linkZiel || null,
        sortierung: Number(sort),
        sichtbar: faqFeld('sichtbar').checked
      };
    };

    var faqZeile = function (f) {
      var li = document.createElement('li');
      li.className = 'verwaltung__produkt banner-eintrag' + (f.sichtbar ? '' : ' is-archiviert');
      var kopf = document.createElement('div');
      kopf.className = 'verwaltung__kopf';
      var name = document.createElement('h3');
      name.className = 'verwaltung__name';
      name.textContent = f.frage;
      var meta = document.createElement('p');
      meta.className = 'label';
      meta.textContent = (FAQ_SEITEN[f.seite] || f.seite) + ' · Reihenfolge ' + f.sortierung + ' · ' + (f.sichtbar ? 'sichtbar' : 'Entwurf (nicht öffentlich)');
      kopf.appendChild(name); kopf.appendChild(meta);
      li.appendChild(kopf);

      var antwort = document.createElement('p');
      antwort.className = 'anfrage__text';
      antwort.textContent = f.antwort;
      li.appendChild(antwort);
      if (f.link_ziel) {
        var link = document.createElement('p');
        link.className = 'anfrage__zeile';
        link.textContent = 'Link: „' + f.link_text + '“ → ' + f.link_ziel;   // nur Text, kein anklickbarer Link
        li.appendChild(link);
      }

      var aktionen = document.createElement('div');
      aktionen.className = 'banner-eintrag__aktionen';
      var meldung = document.createElement('p');
      meldung.className = 'konto__status';
      meldung.setAttribute('role', 'status');

      var knopf = function (beschriftung, tun) {
        var k = document.createElement('button');
        k.type = 'button';
        k.className = 'textlink';
        k.textContent = beschriftung;
        k.setAttribute('aria-label', beschriftung + ': ' + f.frage);
        k.addEventListener('click', function () { tun(k); });
        aktionen.appendChild(k);
        return k;
      };
      var geschafft = function (k, toast) {
        return function (r) {
          k.disabled = false;
          if (r.error || !Array.isArray(r.data) || r.data.length !== 1) {
            if (r.error && window.console) { console.warn('EquiBill Verwaltung:', r.error.code, r.error.message); }
            meldung.textContent = 'Nicht gespeichert: Die Datenbank hat keine Zeile geändert. Bist du noch als Admin angemeldet?';
            return;
          }
          showToast(toast);
          aFaqLaden();
        };
      };
      var fehlgeschlagen = function (k) { return function () { k.disabled = false; meldung.textContent = 'Nicht gespeichert. Bitte später erneut versuchen.'; }; };

      knopf('Bearbeiten', function () {
        faqBearbeiten = f.faq_id;
        faqFeld('seite').value = FAQ_SEITEN[f.seite] ? f.seite : 'startseite';
        faqFeld('sort').value = String(f.sortierung);
        faqFeld('frage').value = f.frage;
        faqFeld('antwort').value = f.antwort;
        faqFeld('linktext').value = f.link_text || '';
        faqFeld('linkziel').value = f.link_ziel || '';
        faqFeld('sichtbar').checked = !!f.sichtbar;
        faqForm.querySelectorAll('[data-ff-fehler]').forEach(function (p) { p.textContent = ''; });
        faqForm.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
        faqBereich.querySelector('[data-faq-formtitel]').textContent = 'Frage bearbeiten';
        faqBereich.querySelector('[data-faq-abbrechen]').hidden = false;
        faqBereich.querySelector('[data-faq-formstatus]').textContent = '';
        faqFeld('frage').focus();
        faqForm.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      });
      knopf(f.sichtbar ? 'Ausblenden (Entwurf)' : 'Einblenden', function (k) {
        k.disabled = true;
        meldung.textContent = '';
        aDb.from('faq_eintraege').update({ sichtbar: !f.sichtbar }).eq('faq_id', f.faq_id).select('faq_id')
          .then(geschafft(k, f.sichtbar ? 'Frage ausgeblendet' : 'Frage eingeblendet'), fehlgeschlagen(k));
      });
      knopf('Löschen', function (k) {
        if (!window.confirm('Diese Frage endgültig löschen? Das lässt sich nicht rückgängig machen.\n\n' + f.frage)) { return; }
        k.disabled = true;
        meldung.textContent = '';
        aDb.from('faq_eintraege').delete().eq('faq_id', f.faq_id).select('faq_id')
          .then(function (r) {
            if (faqBearbeiten === f.faq_id) { faqFormLeeren(); }
            geschafft(k, 'Frage gelöscht')(r);
          }, fehlgeschlagen(k));
      });
      li.appendChild(aktionen); li.appendChild(meldung);
      return li;
    };

    var aFaqLaden = function () {
      if (!faqBereich || !aDb) { return; }
      var status = faqBereich.querySelector('[data-faq-status]');
      var liste = faqBereich.querySelector('[data-faq-liste]');
      status.textContent = 'Fragen werden geladen …';
      aDb.from('faq_eintraege')
        .select('faq_id, seite, frage, antwort, link_text, link_ziel, sortierung, sichtbar')
        .order('seite').order('sortierung').order('faq_id')
        .limit(200)
        .then(function (r) {
          if (r.error || !Array.isArray(r.data)) {
            status.textContent = 'Die Fragen konnten nicht geladen werden. Bist du als Admin angemeldet?';
            liste.textContent = '';
            return;
          }
          liste.textContent = '';
          var zaehler = { startseite: 0, software: 0 };
          r.data.forEach(function (f) {
            liste.appendChild(faqZeile(f));
            if (f.sichtbar && zaehler[f.seite] !== undefined) { zaehler[f.seite] += 1; }
          });
          status.textContent = r.data.length
            ? r.data.length + ' Fragen. Sichtbar: ' + zaehler.startseite + ' auf der Startseite, ' + zaehler.software + ' auf der Software-Seite'
              + ((zaehler.startseite === 0 || zaehler.software === 0) ? ' (eine Seite ohne sichtbare Frage zeigt wieder die ursprünglichen Fragen aus dem HTML).' : '.')
            : 'Noch keine Fragen. Lege unten die erste an; solange zeigt die Website die ursprünglichen Fragen.';
        }, function () { status.textContent = 'Die Fragen konnten nicht geladen werden. Bitte später erneut versuchen.'; });
    };

    if (faqBereich && faqForm) {
      faqFormLeeren();
      faqBereich.querySelector('[data-faq-abbrechen]').addEventListener('click', faqFormLeeren);
      faqForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!aDb) { return; }
        var werte = faqPruefen();
        if (!werte) { return; }
        var knopfSpeichern = faqBereich.querySelector('[data-faq-speichern]');
        var formStatus = faqBereich.querySelector('[data-faq-formstatus]');
        knopfSpeichern.disabled = true;
        formStatus.textContent = 'Wird gespeichert …';
        var abfrage = faqBearbeiten === null
          ? aDb.from('faq_eintraege').insert(werte).select('faq_id')
          : aDb.from('faq_eintraege').update(werte).eq('faq_id', faqBearbeiten).select('faq_id');
        abfrage.then(function (r) {
          knopfSpeichern.disabled = false;
          if (r.error || !Array.isArray(r.data) || r.data.length !== 1) {
            if (r.error && window.console) { console.warn('EquiBill Verwaltung:', r.error.code, r.error.message); }
            formStatus.textContent = (r.error && r.error.code === '23514')
              ? 'Nicht gespeichert: Ein Feld erfüllt die Regeln der Datenbank nicht. Bitte Eingaben prüfen.'
              : 'Nicht gespeichert: Die Datenbank hat keine Zeile geändert. Bist du noch als Admin angemeldet?';
            return;
          }
          showToast(faqBearbeiten === null ? 'Frage angelegt' : 'Frage gespeichert');
          faqFormLeeren();
          aFaqLaden();
        }, function () { knopfSpeichern.disabled = false; formStatus.textContent = 'Nicht gespeichert. Bitte später erneut versuchen.'; });
      });
    }

    /* 10g) Tab „Einstellungen“ (CMS light, Baustein D, datenmodell.md Kap. 6.15 und 22.16)
       Drei feste Einstellungen (Demo-Hinweis, Kontakt-E-Mail, Zusatzzeile im Fuß). Die Zeilen gibt es schon, hier wird nur der Wert
       geändert; eintragen oder löschen kann niemand. Die Datenbank prüft jeden Wert selbst (Prüfregel je Schlüssel); die Prüfung hier
       ist nur eine freundliche Vorab-Meldung. Nach dem Schreiben wird je Einstellung geprüft, ob genau EINE Zeile geändert wurde.
       Alle Texte mit textContent / value, nie innerHTML. */
    var einBereich = adminSeite.querySelector('#adm-einstellungen');
    var einForm = einBereich ? einBereich.querySelector('[data-einst-form]') : null;
    var EIN_SCHLUESSEL = ['demo_hinweis', 'kontakt_email', 'fuss_zusatz'];
    var EIN_MAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;   // wie die Prüfregel der Datenbank
    // der Text, den alle Seiten im HTML tragen (Rückfall); derselbe Wortlaut steht als Startwert in seed.sql
    var EIN_URSPRUNG = 'EquiBill ist ein fiktives Unternehmen aus einem Weiterbildungsprojekt. Alle Preise sind Demo-Preise, es gibt keine echte Bestellung und keine Zahlung. Software und Vorlagen sind Konzepte, Interface-Abbildungen sind Mockups mit fiktiven Daten.';

    var einFeld = function (name) { return einForm.querySelector('[data-ef="' + name + '"]'); };

    var einPruefen = function () {
      var fehler = {};
      var demo = einFeld('demo_hinweis').value.trim();
      var mail = einFeld('kontakt_email').value.trim();
      var zusatz = einFeld('fuss_zusatz').value.trim();
      if (demo.length < 40 || demo.length > 400) { fehler.demo_hinweis = 'Bitte 40 bis 400 Zeichen eingeben. Der Demo-Hinweis darf nicht leer sein.'; }
      else if (/[<>\r\n]/.test(demo)) { fehler.demo_hinweis = 'Bitte nur Text in einer Zeile, ohne spitze Klammern.'; }
      else if (!/fiktiv/i.test(demo) || !/demo/i.test(demo)) { fehler.demo_hinweis = 'Der Demo-Hinweis muss die Wörter „fiktiv“ und „Demo“ enthalten.'; }
      if (mail && (mail.length > 120 || !EIN_MAIL.test(mail))) { fehler.kontakt_email = 'Bitte eine gültige E-Mail-Adresse eingeben (z. B. kontakt@example.de) oder das Feld leer lassen.'; }
      if (zusatz && (zusatz.length < 3 || zusatz.length > 160 || /[<>\r\n]/.test(zusatz))) {
        fehler.fuss_zusatz = 'Bitte 3 bis 160 Zeichen in einer Zeile, ohne spitze Klammern, oder das Feld leer lassen.';
      }
      var namen = Object.keys(fehler);
      einForm.querySelectorAll('[data-ef-fehler]').forEach(function (p) { p.textContent = fehler[p.getAttribute('data-ef-fehler')] || ''; });
      einForm.querySelectorAll('[data-ef]').forEach(function (e) {
        if (fehler[e.getAttribute('data-ef')]) { e.setAttribute('aria-invalid', 'true'); } else { e.removeAttribute('aria-invalid'); }
      });
      if (namen.length) { einFeld(namen[0]).focus(); return null; }
      return { demo_hinweis: demo, kontakt_email: mail, fuss_zusatz: zusatz };
    };

    var aEinstellungenLaden = function () {
      if (!einBereich || !aDb) { return; }
      var status = einBereich.querySelector('[data-einst-status]');
      status.textContent = 'Einstellungen werden geladen …';
      aDb.from('einstellungen').select('schluessel, wert').then(function (r) {
        if (r.error || !Array.isArray(r.data)) { status.textContent = 'Die Einstellungen konnten nicht geladen werden. Bist du als Admin angemeldet?'; return; }
        r.data.forEach(function (z) {
          if (EIN_SCHLUESSEL.indexOf(z.schluessel) !== -1 && typeof z.wert === 'string') { einFeld(z.schluessel).value = z.wert; }
        });
        status.textContent = r.data.length === 3 ? '' : 'Es fehlen Einstellungen (' + r.data.length + ' von 3 vorhanden). Bitte die Startdaten aus seed.sql prüfen.';
      }, function () { status.textContent = 'Die Einstellungen konnten nicht geladen werden. Bitte später erneut versuchen.'; });
    };

    if (einBereich && einForm) {
      einBereich.querySelector('[data-einst-ursprung]').addEventListener('click', function () {
        einFeld('demo_hinweis').value = EIN_URSPRUNG;
        einFeld('demo_hinweis').focus();
      });
      einForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!aDb) { return; }
        var werte = einPruefen();
        if (!werte) { return; }
        var knopfSpeichern = einBereich.querySelector('[data-einst-speichern]');
        var formStatus = einBereich.querySelector('[data-einst-formstatus]');
        knopfSpeichern.disabled = true;
        formStatus.textContent = 'Wird gespeichert …';
        // je Einstellung ein Update (nur die Spalte wert), jedes mit .select(): so lässt sich prüfen, dass genau eine Zeile geändert wurde
        Promise.all(EIN_SCHLUESSEL.map(function (schluessel) {
          return aDb.from('einstellungen').update({ wert: werte[schluessel] }).eq('schluessel', schluessel).select('schluessel');
        })).then(function (antworten) {
          knopfSpeichern.disabled = false;
          var schlecht = antworten.filter(function (r) { return r.error || !Array.isArray(r.data) || r.data.length !== 1; });
          if (schlecht.length) {
            if (schlecht[0].error && window.console) { console.warn('EquiBill Verwaltung:', schlecht[0].error.code, schlecht[0].error.message); }
            formStatus.textContent = (schlecht[0].error && schlecht[0].error.code === '23514')
              ? 'Nicht vollständig gespeichert: Ein Feld erfüllt die Regeln der Datenbank nicht. Bitte Eingaben prüfen.'
              : 'Nicht vollständig gespeichert: Die Datenbank hat nicht jede Zeile geändert. Bist du noch als Admin angemeldet?';
            aEinstellungenLaden();
            return;
          }
          formStatus.textContent = '';
          showToast('Einstellungen gespeichert');
        }, function () { knopfSpeichern.disabled = false; formStatus.textContent = 'Nicht gespeichert. Bitte später erneut versuchen.'; });
      });
    }

    if (!aDb) {
      aSetStatus('Die Verwaltung ist gerade nicht erreichbar, weil die Verbindung zur Datenbank fehlt.');
    } else {
      aDb.auth.getSession().then(function (antwort) {
        if (!(antwort.data && antwort.data.session)) {
          aSperren('Bitte anmelden','Die Verwaltung ist nur für Admins. Bitte melde dich zuerst an.', 'Zum Anmelden');
          return;
        }
        // Die Datenbank entscheidet, ob die angemeldete Person Admin ist
        aDb.rpc('ist_admin').then(function (r) {
          if (r.error) { aFehler(r.error); return; }
          if (r.data !== true) {
            aSperren('Kein Zugriff', 'Diese Seite ist nur für Admins. Mit deinem Konto hast du hier keinen Zugriff.', 'Zu meinem Konto');
            return;
          }
          aLaden();
        }, aFehler);
      }, aFehler);
    }

    // Abmelden in einem anderen Tab: Inhalte sofort ausblenden
    if (aDb) {
      aDb.auth.onAuthStateChange(function (ereignis) {
        if (ereignis === 'SIGNED_OUT') {
          aListe.textContent = '';
          aKunden.textContent = '';
          aBestellungen.textContent = '';
          aSperren('Abgemeldet', 'Du bist abgemeldet. Die Verwaltung ist nur für Admins.', 'Zum Anmelden');
        }
      });
    }
  }

  /* ---------- 11) Einwilligung Statistik (Tag 50, implementierungsplan.md Kap. 4) ----------
     Regel: Vor dem Ja wird nichts gezählt, nichts gesendet und keine Besuchsnummer angelegt.
     Gespeichert wird NUR die Entscheidung, ohne Kennung: localStorage „equibill-einwilligung“ = "ja" oder "nein".
     Die Besuchsnummer („equibill-sitzung“, sessionStorage) legt erst Abschnitt 12 an, und nur nach dem Ja.
     Beim Ablehnen (auch beim Widerruf) wird sie sofort gelöscht.
     Andere Teile fragen statistikErlaubt() und hören auf das Ereignis „equibill:einwilligung“. */
  var EINWILLIGUNG_KEY = 'equibill-einwilligung';
  var SITZUNG_KEY = 'equibill-sitzung';
  var einwilligungImSpeicher = null;   // Rückfall, falls der Browser-Speicher blockiert ist (gilt dann nur für diese Seite)

  function einwilligungLesen() {
    try {
      var wert = window.localStorage.getItem(EINWILLIGUNG_KEY);
      if (wert === 'ja' || wert === 'nein') { return wert; }
    } catch (e) { /* Speicher blockiert: Rückfall unten */ }
    return einwilligungImSpeicher;
  }

  function statistikErlaubt() { return einwilligungLesen() === 'ja'; }

  function einwilligungSetzen(wert) {
    einwilligungImSpeicher = wert;
    try { window.localStorage.setItem(EINWILLIGUNG_KEY, wert); } catch (e) { /* nur für diese Seite gemerkt */ }
    if (wert !== 'ja') {
      try { window.sessionStorage.removeItem(SITZUNG_KEY); } catch (e) { /* nichts zu löschen */ }
    }
    document.dispatchEvent(new CustomEvent('equibill:einwilligung', { detail: wert }));
  }

  var einwilligungHinweis = document.querySelector('[data-consent]');
  if (einwilligungHinweis) {
    var consentTitel = einwilligungHinweis.querySelector('.consent__title');
    var consentStatus = einwilligungHinweis.querySelector('[data-consent-status]');
    var consentOeffner = null;   // Element, das den Hinweis geöffnet hat (Fokus kehrt dorthin zurück)

    function consentZeigen(vonEinstellungen) {
      var aktuell = einwilligungLesen();
      // Beim erneuten Öffnen sagen, was gerade gilt; beim ersten Besuch gibt es noch nichts zu sagen
      if (aktuell) {
        consentStatus.textContent = aktuell === 'ja'
          ? 'Aktuell: angenommen, die Statistik zählt mit.'
          : 'Aktuell: abgelehnt, es wird nichts gezählt.';
        consentStatus.hidden = false;
      } else {
        consentStatus.hidden = true;
      }
      einwilligungHinweis.hidden = false;
      // Fokus nur setzen, wenn jemand den Hinweis bewusst geöffnet hat; beim ersten Besuch nicht von der Seite wegspringen
      if (vonEinstellungen) { consentTitel.focus(); }
    }

    function consentSchliessen() {
      einwilligungHinweis.hidden = true;
      if (consentOeffner) { consentOeffner.focus(); consentOeffner = null; }
    }

    einwilligungHinweis.querySelectorAll('[data-consent-wahl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var wert = btn.getAttribute('data-consent-wahl') === 'ja' ? 'ja' : 'nein';
        einwilligungSetzen(wert);
        consentSchliessen();
        showToast(wert === 'ja'
          ? 'Danke. Die Statistik zählt ab jetzt mit, ohne Namen und Adresse.'
          : 'Abgelehnt. Es wird nichts gezählt.');
      });
    });

    // „Datenschutz-Einstellungen“ im Fuß: erst mit JavaScript sichtbar (ohne JavaScript wird ohnehin nichts gezählt)
    document.querySelectorAll('[data-consent-oeffnen]').forEach(function (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        consentOeffner = btn;
        consentZeigen(true);
      });
    });

    // Escape schließt einen bewusst geöffneten Hinweis wieder, ohne die Entscheidung zu ändern.
    // Beim ersten Besuch bleibt er stehen: Wegdrücken ist keine Entscheidung (kein „Trick-Kreuz“).
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !einwilligungHinweis.hidden && einwilligungLesen()) { consentSchliessen(); }
    });

    // Entscheidung in einem anderen Tab geändert: hier übernehmen
    window.addEventListener('storage', function (e) {
      if (e.key !== EINWILLIGUNG_KEY) { return; }
      if (e.newValue === 'ja' || e.newValue === 'nein') {
        einwilligungImSpeicher = e.newValue;
        einwilligungHinweis.hidden = true;
        document.dispatchEvent(new CustomEvent('equibill:einwilligung', { detail: e.newValue }));
      }
    });

    // Erster Besuch (noch keine Entscheidung): Hinweis zeigen
    if (!einwilligungLesen()) { consentZeigen(false); }
  }

  /* ---------- 12) Statistik: Ereignisse senden (Tag 50, implementierungsplan.md Kap. 3) ----------
     Gesendet wird NUR, wenn alles zutrifft:
       - Einwilligung „ja“ (Abschnitt 11, statistikErlaubt())
       - Seite über http(s) geöffnet: Bei Doppelklick (file://) enthielte der Pfad den Benutzernamen des Rechners (E31)
       - kein Admin angemeldet (E32): Die Datenbank kann den Admin nicht erkennen, weil keine Konto-ID mitgeht.
         Deshalb fragt die Website einmal je Seite ist_admin() – nur, wenn überhaupt jemand angemeldet ist.
     Inhalt jedes Ereignisses (datenmodell.md Kap. 6.10): Name, Besuchsnummer, Pfad und je nach Ereignis Produkt,
     Menge, Preise. Nie Namen, E-Mail, Adresse, Konto-ID, Bestellnummer oder Formulareingaben.
     Besuchsnummer: zufällig (crypto.randomUUID), im sessionStorage „equibill-sitzung“ mit dem Zeitpunkt der letzten
     Aktivität; nach 30 Minuten ohne Aktivität oder beim Schließen des Tabs beginnt ein neuer Besuch (E28).
     Fehler beim Senden (z. B. Mengenbremse EB_GRENZE, keine Verbindung) bleiben still: Der Shop läuft immer weiter. */
  var SITZUNG_DAUER_MS = 30 * 60 * 1000;
  var PFAD_MUSTER = /^\/[a-z0-9._\/-]{0,199}$/;                 // wie die Prüfregel ereignisse_pfad
  var PRODUKT_MUSTER = /^[A-Za-zÄÖÜäöüß0-9 &–-]{1,100}$/;       // wie die Prüfregel ereignisse_produkt
  var sitzungImSpeicher = null;     // Rückfall, falls sessionStorage blockiert ist
  var statistikZustand = null;      // null = noch nicht geprüft, 'pruefen', 'senden', 'aus'
  var statistikWarteschlange = [];  // Ereignisse, die auf die Admin-Prüfung warten
  var seiteGemeldet = false;        // page_view, view_item und view_cart höchstens einmal je Seitenaufruf

  function sitzungsnummer() {
    var jetzt = Date.now();
    var sitzung = null;
    try { sitzung = JSON.parse(window.sessionStorage.getItem(SITZUNG_KEY) || 'null'); } catch (e) { sitzung = sitzungImSpeicher; }
    var gueltig = sitzung && typeof sitzung.id === 'string' && /^[0-9a-f-]{36}$/.test(sitzung.id) &&
      typeof sitzung.zuletzt === 'number' && jetzt - sitzung.zuletzt < SITZUNG_DAUER_MS;
    if (!gueltig) { sitzung = { id: window.crypto.randomUUID() }; }
    sitzung.zuletzt = jetzt;
    sitzungImSpeicher = sitzung;
    try { window.sessionStorage.setItem(SITZUNG_KEY, JSON.stringify(sitzung)); } catch (e) { /* nur im Speicher */ }
    return sitzung.id;
  }

  // Einmal je Seite klären, ob gesendet werden darf (Admin?), dann die Warteschlange abarbeiten
  function statistikPruefen() {
    statistikZustand = 'pruefen';
    var db = dbVerbindung();
    if (!db) { statistikZustand = 'aus'; statistikWarteschlange = []; return; }
    function fertig(zustand) {
      statistikZustand = zustand;
      var liste = statistikWarteschlange;
      statistikWarteschlange = [];
      if (zustand === 'senden') { liste.forEach(ereignisSenden); }
    }
    db.auth.getSession().then(function (antwort) {
      if (!(antwort.data && antwort.data.session)) { fertig('senden'); return; }   // niemand angemeldet
      db.rpc('ist_admin').then(function (r) {
        fertig(r.error ? 'aus' : (r.data === true ? 'aus' : 'senden'));           // im Zweifel nicht senden
      }, function () { fertig('aus'); });
    }, function () { fertig('aus'); });
  }

  function ereignisSenden(zeile) {
    if (!statistikErlaubt()) { return; }   // inzwischen widerrufen
    var db = dbVerbindung();
    if (!db) { return; }
    // insert ohne .select(): Die Website liest nichts zurück (darf sie auch nicht, E29)
    db.from('ereignisse').insert(zeile).then(function () {}, function () {});
  }

  // Öffentlicher Einstieg für alle Auslöser (Abschnitt 3 und unten)
  function statistikMelden(ereignis, daten) {
    if (!statistikErlaubt()) { return; }
    if (window.location.protocol !== 'https:' && window.location.protocol !== 'http:') { return; }
    var pfad = window.location.pathname;
    if (!PFAD_MUSTER.test(pfad)) { return; }
    if (daten && daten.produkt !== undefined && !PRODUKT_MUSTER.test(daten.produkt)) { return; }
    if (!window.crypto || typeof window.crypto.randomUUID !== 'function') { return; }

    var zeile = { ereignis: ereignis, sitzung: sitzungsnummer(), pfad: pfad };
    Object.keys(daten || {}).forEach(function (k) { zeile[k] = daten[k]; });

    if (statistikZustand === 'aus') { return; }
    if (statistikZustand === 'senden') { ereignisSenden(zeile); return; }
    statistikWarteschlange.push(zeile);
    if (statistikZustand === null) { statistikPruefen(); }
  }

  // Warenkorb-Summen getrennt nach einmalig und monatlich (wie im Warenkorb, Entscheidung B)
  function warenkorbWerte(items) {
    var w = { einmalig_cent: 0, monatlich_cent: 0 };
    items.forEach(function (i) { if (i.monthly) { w.monatlich_cent += i.cents * i.qty; } else { w.einmalig_cent += i.cents * i.qty; } });
    return w;
  }

  // Seite gesehen: page_view, auf Produktseiten view_item, im Warenkorb view_cart
  function seiteMelden() {
    if (seiteGemeldet || !statistikErlaubt()) { return; }
    seiteGemeldet = true;
    statistikMelden('page_view');
    var produkt = document.body.getAttribute('data-statistik-produkt');
    if (produkt) { statistikMelden('view_item', { produkt: produkt }); }
    if (document.querySelector('[data-cart]')) {
      var items = readCart();
      var w = warenkorbWerte(items);
      statistikMelden('view_cart', {
        artikel_anzahl: Math.min(1980, countItems(items)),
        einmalig_cent: w.einmalig_cent,
        monatlich_cent: w.monatlich_cent
      });
    }
  }

  // Nach dem Ja (auch mitten auf der Seite) die aktuelle Seite zählen; nach dem Nein nichts mehr senden
  document.addEventListener('equibill:einwilligung', function (e) {
    if (e.detail === 'ja') { seiteMelden(); }
    else { statistikWarteschlange = []; }
  });

  // An- oder Abmelden auf dieser Seite: Admin-Prüfung beim nächsten Ereignis neu
  var statistikDb = dbVerbindung();
  if (statistikDb) {
    statistikDb.auth.onAuthStateChange(function (art) {
      if (art === 'SIGNED_IN' || art === 'SIGNED_OUT') { statistikZustand = null; }
    });
  }

  seiteMelden();

  /* 13) Chat (Tag 53, chatbot-regeln.md, datenmodell.md Kap. 22.11)
     Fragen gehen an die Supabase-Funktion „chat“ (…/functions/v1/chat); die Funktion hält den API-Schlüssel, ersetzt
     E-Mail-Adressen und Telefonnummern, fragt Claude und protokolliert. Hier im Browser steckt KEIN Schlüssel.
     - Gesendet wird erst, wenn jemand im Hinweis „Verstanden“ gewählt hat (KI, keine persönlichen Daten, Speicherdauer).
     - Die Gesprächsnummer ist zufällig (crypto.randomUUID), liegt nur im sessionStorage „equibill-chat-id“ und entsteht
       erst nach „Verstanden“. Der Chat-Text selbst wird im Browser nirgends gespeichert; nach dem Neuladen ist er leer.
     - Mit jeder Frage gehen auch die Seite (nur der Dateiname) und die Geräteart („handy“ unter 768 px, sonst „computer“) mit
       (datenmodell.md E48); die Funktion prüft die Seite gegen eine feste Liste. Kein Gerätename, keine Parameter.
     - Grenzen wie in der Funktion: höchstens 500 Zeichen je Frage, die Funktion bekommt nur die letzten 10 Nachrichten.
       Die Funktion erzwingt das selbst; die Grenzen hier sind nur Bedienkomfort.
     - Kontaktformular (Tag 54, datenmodell.md E52–E56): Meldet die Funktion „aktion = kontaktformular“, baut dieses Skript
       ein Formular (Name, E-Mail, Anliegen, Bestellnummer freiwillig, Datenschutz-Häkchen) in den Verlauf. Das Formular
       erzeugt allein die Website, nie die KI. Es geht an dieselbe Funktion (Feld „kontaktanfrage“), NICHT an Claude, und
       wird nirgends im Browser gespeichert (nach dem Absenden oder Abbrechen entfernt). Nur erfundene Testdaten.
     - Texte werden ausschließlich mit textContent eingesetzt, nie mit innerHTML.
     Eigener Gültigkeitsbereich (Funktion), damit keine Namen mit den anderen Abschnitten kollidieren. */
  (function () {
    var chatWurzel = document.querySelector('[data-chat]');
    if (!chatWurzel) { return; }

    var chatFenster = chatWurzel.querySelector('[data-chat-window]');
    var chatKnopf = chatWurzel.querySelector('[data-chat-open]');
    var chatZu = chatWurzel.querySelector('[data-chat-close]');
    var chatHinweis = chatWurzel.querySelector('[data-chat-notice]');
    var chatOk = chatWurzel.querySelector('[data-chat-ok]');
    var chatLog = chatWurzel.querySelector('[data-chat-log]');
    var chatFormular = chatWurzel.querySelector('[data-chat-form]');
    var chatEingabe = chatWurzel.querySelector('[data-chat-input]');
    var chatZaehler = chatWurzel.querySelector('[data-chat-count]');
    var chatSenden = chatWurzel.querySelector('[data-chat-send]');
    if (!chatFenster || !chatKnopf || !chatZu || !chatHinweis || !chatOk || !chatLog ||
        !chatFormular || !chatEingabe || !chatZaehler || !chatSenden) { return; }

    var CHAT_ID_KEY = 'equibill-chat-id';
    var CHAT_MAX_ZEICHEN = 500;
    var CHAT_MAX_VERLAUF = 10;
    var CHAT_WARTEZEIT_MS = 35000;
    var CHAT_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    var CHAT_FEHLER = 'Der Chat ist gerade nicht erreichbar. Bitte versuche es später noch einmal.';

    var chatVerlauf = [];        // nur im Arbeitsspeicher: { role: 'user' | 'assistant', content: Text }
    var chatId = null;           // Gesprächsnummer, erst nach „Verstanden“
    var chatBeschaeftigt = false;

    // Gesprächsnummer erzeugen (zufällig, kein Rückschluss auf Person oder Gerät)
    function chatNummerErzeugen() {
      var c = window.crypto;
      if (c && typeof c.randomUUID === 'function') { return c.randomUUID(); }
      if (c && typeof c.getRandomValues === 'function') {
        var b = new Uint8Array(16);
        c.getRandomValues(b);
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
        return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
      }
      return null;
    }

    function chatNachricht(art, text) {
      var p = document.createElement('p');
      p.className = 'chat__msg chat__msg--' + art;
      p.textContent = text;
      chatLog.appendChild(p);
      chatLog.scrollTop = chatLog.scrollHeight;
      return p;
    }

    // Links zu Produktseiten unter einer Antwort. Die Funktion liefert nur feste, relative Pfade; hier wird jeder
    // Pfad noch einmal gegen ein enges Muster geprüft, bevor ein Link entsteht (nie ein fremder Link, nie innerHTML).
    var CHAT_PFAD = /^(software\.html|produkte\/[a-z-]+\.html)$/;
    function chatLinksZeigen(links) {
      if (!Array.isArray(links)) { return; }
      var vorne = window.location.pathname.indexOf('/produkte/') !== -1 ? '../' : '';
      var gueltig = links.slice(0, 3).filter(function (l) {
        return l && typeof l.name === 'string' && typeof l.pfad === 'string' && CHAT_PFAD.test(l.pfad);
      });
      var linkEinfuegen = function (zeile, l, text) {
        var a = document.createElement('a');
        a.href = vorne + l.pfad;
        a.textContent = text;
        zeile.appendChild(a);
      };
      var genau = gueltig.filter(function (l) { return l.vorschlag !== true; });
      var vorschlaege = gueltig.filter(function (l) { return l.vorschlag === true; });
      if (genau.length) {
        var z1 = document.createElement('p');
        z1.className = 'chat__links';
        genau.forEach(function (l) { linkEinfuegen(z1, l, l.name.slice(0, 60) + ' ansehen'); });
        chatLog.appendChild(z1);
      }
      // Tippfehler: nicht behaupten, sondern fragen („Meintest du …?“), mit Link zur Seite
      if (vorschlaege.length) {
        var z2 = document.createElement('p');
        z2.className = 'chat__links';
        z2.appendChild(document.createTextNode('Meintest du '));
        vorschlaege.forEach(function (l, i) {
          if (i > 0) { z2.appendChild(document.createTextNode(i === vorschlaege.length - 1 ? ' oder ' : ', ')); }
          linkEinfuegen(z2, l, l.name.slice(0, 60));
        });
        z2.appendChild(document.createTextNode('?'));
        chatLog.appendChild(z2);
      }
      chatLog.scrollTop = chatLog.scrollHeight;
    }

    /* Kontaktformular im Verlauf (E52–E56). Höchstens eines gleichzeitig. Alle Texte per textContent. */
    var KONTAKT_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    var KONTAKT_BESTELLNUMMER = /^[A-Za-z0-9 -]{1,30}$/;
    var KONTAKT_WARTEZEIT_MS = 15000;
    var kontaktOffen = null;     // das geöffnete Formular oder null

    function kontaktZeile(id, beschriftung, feld, freiwillig) {
      var zeile = document.createElement('div');
      zeile.className = 'chat__kfeld';
      var label = document.createElement('label');
      label.setAttribute('for', id);
      label.textContent = beschriftung + (freiwillig ? ' (freiwillig)' : '');
      feld.id = id;
      zeile.appendChild(label);
      zeile.appendChild(feld);
      return zeile;
    }

    function kontaktEingabe(max, art) {
      var feld = document.createElement('input');
      feld.type = art || 'text';
      feld.maxLength = max;
      feld.autocomplete = 'off';      // in der Demo sollen keine echten Daten vom Browser eingefüllt werden
      feld.className = 'chat__input chat__kinput';
      return feld;
    }

    function kontaktZeigen() {
      if (kontaktOffen && kontaktOffen.parentNode) { kontaktOffen.querySelector('input').focus(); return; }
      var vorne = window.location.pathname.indexOf('/produkte/') !== -1 ? '../' : '';

      var form = document.createElement('form');
      form.className = 'chat__kontakt';
      form.setAttribute('novalidate', '');
      form.setAttribute('aria-label', 'Kontaktformular: Nachricht an einen Menschen');

      var titel = document.createElement('p');
      titel.className = 'chat__ktitel';
      titel.textContent = 'Nachricht an einen Menschen';
      form.appendChild(titel);

      var info = document.createElement('p');
      info.className = 'chat__kinfo';
      info.textContent = 'Dieses Formular geht nicht automatisch an die KI. Nur das Anliegen, ohne Name und E-Mail, kann später beim Bearbeiten durch uns für einen Antwortvorschlag an Anthropic gehen. Nur erfundene Testdaten eingeben: EquiBill ist fiktiv, es antwortet niemand wirklich.';
      form.appendChild(info);

      var fName = kontaktEingabe(80);
      var fEmail = kontaktEingabe(200, 'email');
      fEmail.inputMode = 'email';
      var fAnliegen = document.createElement('textarea');
      fAnliegen.rows = 4;
      fAnliegen.maxLength = 1000;
      fAnliegen.className = 'chat__input chat__kinput';
      var fBestell = kontaktEingabe(30);
      form.appendChild(kontaktZeile('chat-k-name', 'Name', fName, false));
      form.appendChild(kontaktZeile('chat-k-email', 'E-Mail', fEmail, false));
      form.appendChild(kontaktZeile('chat-k-anliegen', 'Dein Anliegen', fAnliegen, false));
      form.appendChild(kontaktZeile('chat-k-bestell', 'Bestellnummer', fBestell, true));

      var haken = document.createElement('div');
      haken.className = 'chat__khaken';
      var fHaken = document.createElement('input');
      fHaken.type = 'checkbox';
      fHaken.id = 'chat-k-haken';
      var hakenLabel = document.createElement('label');
      hakenLabel.setAttribute('for', 'chat-k-haken');
      hakenLabel.appendChild(document.createTextNode('Meine Angaben dürfen gespeichert werden, damit EquiBill antworten kann (erledigte Anfragen 30 Tage, offene 90 Tage). '));
      var datenschutz = document.createElement('a');
      datenschutz.href = vorne + 'datenschutz.html#chatbot';
      datenschutz.textContent = 'Mehr in der Datenschutzerklärung';
      hakenLabel.appendChild(datenschutz);
      haken.appendChild(fHaken);
      haken.appendChild(hakenLabel);
      form.appendChild(haken);

      var fehler = document.createElement('p');
      fehler.className = 'chat__kfehler';
      fehler.setAttribute('role', 'alert');
      form.appendChild(fehler);

      var leiste = document.createElement('div');
      leiste.className = 'chat__kleiste';
      var senden = document.createElement('button');
      senden.type = 'submit';
      senden.className = 'btn chat__send';
      senden.textContent = 'Absenden';
      var abbrechen = document.createElement('button');
      abbrechen.type = 'button';
      abbrechen.className = 'chat__klink';
      abbrechen.textContent = 'Abbrechen';
      var testdaten = document.createElement('button');
      testdaten.type = 'button';
      testdaten.className = 'chat__klink';
      testdaten.textContent = 'Testdaten einfügen';
      leiste.appendChild(senden);
      leiste.appendChild(abbrechen);
      leiste.appendChild(testdaten);
      form.appendChild(leiste);

      function fehlerZeigen(text, feld) {
        fehler.textContent = text;
        [fName, fEmail, fAnliegen, fBestell, fHaken].forEach(function (f) { f.removeAttribute('aria-invalid'); });
        if (feld) { feld.setAttribute('aria-invalid', 'true'); feld.focus(); }
      }

      // Prüfung mit deutschen Meldungen (die Funktion und die Datenbank prüfen dasselbe noch einmal)
      function pruefen() {
        var name = fName.value.replace(/^\s+|\s+$/g, '');
        var email = fEmail.value.replace(/^\s+|\s+$/g, '');
        var anliegen = fAnliegen.value.replace(/^\s+|\s+$/g, '');
        var bestell = fBestell.value.replace(/^\s+|\s+$/g, '');
        var laenge = function (t) { return Array.from(t).length; };
        if (laenge(name) < 2 || laenge(name) > 80) { fehlerZeigen('Bitte gib einen Namen mit 2 bis 80 Zeichen an.', fName); return null; }
        if (laenge(email) < 5 || laenge(email) > 200 || !KONTAKT_EMAIL.test(email)) {
          fehlerZeigen('Bitte gib eine gültige E-Mail-Adresse an (zum Beispiel name@beispiel.de).', fEmail); return null;
        }
        if (laenge(anliegen) < 10 || laenge(anliegen) > 1000) { fehlerZeigen('Bitte beschreibe dein Anliegen mit 10 bis 1000 Zeichen.', fAnliegen); return null; }
        if (bestell !== '' && !KONTAKT_BESTELLNUMMER.test(bestell)) {
          fehlerZeigen('Die Bestellnummer darf nur Buchstaben, Ziffern, Leerzeichen und Bindestriche enthalten (höchstens 30 Zeichen).', fBestell); return null;
        }
        if (!fHaken.checked) { fehlerZeigen('Bitte stimme der Speicherung zu, sonst können wir dir nicht antworten.', fHaken); return null; }
        return { name: name, email: email, anliegen: anliegen, bestellnummer: bestell };
      }

      function entfernen() {
        if (form.parentNode) { form.parentNode.removeChild(form); }
        kontaktOffen = null;
      }

      abbrechen.addEventListener('click', function () {
        entfernen();
        chatNachricht('bot', 'Alles klar, ich habe nichts gesendet. Frag gern weiter.');
        chatEingabe.focus();
      });
      testdaten.addEventListener('click', function () {
        fName.value = 'Mila Beispiel';
        fEmail.value = 'mila.beispiel@example.com';
        fAnliegen.value = 'Das ist eine erfundene Testanfrage aus der Demo.';
        fehlerZeigen('', null);
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (senden.disabled) { return; }
        var werte = pruefen();
        if (!werte) { return; }
        var konfig = window.EQUIBILL_SUPABASE;
        if (!konfig || !konfig.url) { fehlerZeigen(CHAT_FEHLER, null); return; }
        if (window.location.protocol === 'file:') {
          fehlerZeigen('Das Formular funktioniert nur auf der veröffentlichten Website oder über localhost, nicht beim Öffnen der Datei per Doppelklick.', null);
          return;
        }
        fehlerZeigen('', null);
        senden.disabled = true;
        senden.textContent = 'Wird gesendet …';
        var abbruch = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = window.setTimeout(function () { if (abbruch) { abbruch.abort(); } }, KONTAKT_WARTEZEIT_MS);
        window.fetch(konfig.url + '/functions/v1/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gespraech_id: chatId, kontaktanfrage: werte }),
          signal: abbruch ? abbruch.signal : undefined
        }).then(function (antwort) {
          return antwort.json().catch(function () { return null; }).then(function (daten) {
            return { ok: antwort.ok, daten: daten };
          });
        }).then(function (r) {
          if (r.ok && r.daten && r.daten.ok === true) {
            entfernen();   // die Angaben verschwinden aus dem Fenster; im Browser wurde nie etwas gespeichert
            chatNachricht('bot', 'Danke, deine Nachricht ist angekommen. (Demo: Es wird keine echte Antwort gesendet.)');
          } else {
            var meldung = r.daten && typeof r.daten.fehler === 'string' && r.daten.fehler !== '' ? r.daten.fehler.slice(0, 300) : CHAT_FEHLER;
            fehlerZeigen(meldung, null);
            senden.disabled = false;
            senden.textContent = 'Absenden';
          }
        }).catch(function () {
          fehlerZeigen(CHAT_FEHLER, null);
          senden.disabled = false;
          senden.textContent = 'Absenden';
        }).then(function () { window.clearTimeout(timer); });
      });

      chatLog.appendChild(form);
      kontaktOffen = form;
      form.scrollIntoView({ block: 'nearest' });
      fName.focus();
    }

    function chatZaehlerAktualisieren() {
      chatZaehler.textContent = Array.from(chatEingabe.value).length + ' / ' + CHAT_MAX_ZEICHEN;
    }

    /* Schnellantworten (Tag 54, Bonus): feste Buttons unter der Begrüßung. Die Texte stehen hier im Code, nie von
       der KI. Ein Klick schickt den Text wie eine getippte Frage durch dieselbe Funktion (gleiche Prüfungen, Mengenbremse,
       Protokoll). Der letzte Button öffnet das Kontaktformular direkt (das erzeugt nur die Website, Schutz vor
       Prompt-Injection). Beim ersten Absenden verschwinden die Buttons. */
    var CHAT_SCHNELLFRAGEN = [
      'Was kann EquiBill Manage?',
      'Welcher Tarif passt zu mir?',
      'Wie funktioniert der Widerruf?',
      'Wie kann ich bezahlen?'
    ];
    var CHAT_MENSCH_TEXT = 'Ich möchte mit einem Menschen sprechen';
    var chatSchnellBox = null;

    function chatSchnellEntfernen() {
      if (chatSchnellBox && chatSchnellBox.parentNode) { chatSchnellBox.parentNode.removeChild(chatSchnellBox); }
      chatSchnellBox = null;
    }

    function chatSchnellZeigen() {
      var box = document.createElement('div');
      box.className = 'chat__quick';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'Vorschläge für Fragen');
      CHAT_SCHNELLFRAGEN.forEach(function (text) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chat__quickbtn';
        b.textContent = text;
        b.addEventListener('click', function () {
          if (chatBeschaeftigt) { return; }
          chatEingabe.value = text;
          chatFrageSenden();
        });
        box.appendChild(b);
      });
      var mensch = document.createElement('button');
      mensch.type = 'button';
      mensch.className = 'chat__quickbtn chat__quickbtn--mensch';
      mensch.textContent = CHAT_MENSCH_TEXT;
      mensch.addEventListener('click', function () {
        chatSchnellEntfernen();
        chatNachricht('user', CHAT_MENSCH_TEXT);
        chatNachricht('bot', 'Gern. Schreib uns kurz, worum es geht, wir melden uns.');
        kontaktZeigen();
      });
      box.appendChild(mensch);
      chatLog.appendChild(box);
      chatSchnellBox = box;
    }

    // Nach „Verstanden“: Hinweis weg, Verlauf und Eingabe da
    function chatFreischalten() {
      chatHinweis.hidden = true;
      chatLog.hidden = false;
      chatFormular.hidden = false;
      if (!chatLog.firstChild) {
        chatNachricht('bot', 'Hallo! Ich bin die KI von EquiBill. Frag mich etwas zu Produkten, Preisen, Lieferung, Widerruf oder Konto.');
        chatSchnellZeigen();
      }
    }

    /* Handy und Tablet (Touch): Das Eingabefeld bekommt beim Öffnen KEINEN Fokus. Sonst öffnet sich sofort die
       Bildschirmtastatur und verdeckt das Fenster (15.12.2026). Der Fokus bleibt im Fenster (Verlauf bzw. „Verstanden“),
       getippt wird nach einem Tipp ins Feld. Am Computer bleibt der Cursor wie bisher im Feld. */
    var chatTouch = window.matchMedia('(pointer: coarse)').matches;
    function chatStartFokus() {
      if (!chatTouch) { chatEingabe.focus(); } else { chatLog.focus({ preventScroll: true }); }
    }

    /* Tastatur-Anpassung: Das Fenster ist „fixed“. Öffnet sich die Tastatur (iOS Safari), schrumpft nur der
       sichtbare Bereich (visualViewport), nicht das Layout; ohne Korrektur läge das Fenster teils dahinter.
       --chat-vh = sichtbare Höhe, --chat-lift = Höhe der Tastatur; beides nutzt css/style.css (Abschnitt Chat). */
    function chatAnTastaturAnpassen() {
      var vv = window.visualViewport;
      if (!vv || chatFenster.hidden) {
        chatWurzel.style.removeProperty('--chat-vh');
        chatWurzel.style.removeProperty('--chat-lift');
        return;
      }
      var lift = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      chatWurzel.style.setProperty('--chat-vh', Math.round(vv.height) + 'px');
      chatWurzel.style.setProperty('--chat-lift', lift + 'px');
    }
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', chatAnTastaturAnpassen);
      window.visualViewport.addEventListener('scroll', chatAnTastaturAnpassen);
    }

    function chatOeffnen() {
      chatFenster.hidden = false;
      chatKnopf.setAttribute('aria-expanded', 'true');
      chatAnTastaturAnpassen();
      if (chatHinweis.hidden) { chatStartFokus(); } else { chatOk.focus(); }
    }

    function chatSchliessen() {
      chatFenster.hidden = true;
      chatKnopf.setAttribute('aria-expanded', 'false');
      chatAnTastaturAnpassen();
      chatKnopf.focus();
    }

    // Eine Frage senden und die Antwort anzeigen
    function chatFrageSenden() {
      if (chatBeschaeftigt || !chatId) { return; }
      var frage = chatEingabe.value.replace(/^\s+|\s+$/g, '');
      if (frage === '') { return; }
      if (Array.from(frage).length > CHAT_MAX_ZEICHEN) {
        chatNachricht('fehler', 'Deine Frage ist zu lang. Bitte fasse dich auf höchstens ' + CHAT_MAX_ZEICHEN + ' Zeichen.');
        return;
      }
      var konfig = window.EQUIBILL_SUPABASE;
      if (!konfig || !konfig.url) { chatNachricht('fehler', CHAT_FEHLER); return; }
      if (window.location.protocol === 'file:') {
        chatNachricht('fehler', 'Der Chat funktioniert nur auf der veröffentlichten Website oder über localhost, nicht beim Öffnen der Datei per Doppelklick.');
        return;
      }

      chatSchnellEntfernen();
      chatNachricht('user', frage);
      chatEingabe.value = '';
      chatZaehlerAktualisieren();
      chatBeschaeftigt = true;
      chatSenden.disabled = true;
      chatLog.setAttribute('aria-busy', 'true');
      var wartet = chatNachricht('wait', 'Die KI antwortet …');

      var abbruch = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = window.setTimeout(function () { if (abbruch) { abbruch.abort(); } }, CHAT_WARTEZEIT_MS);
      var nachrichten = chatVerlauf.concat([{ role: 'user', content: frage }]).slice(-CHAT_MAX_VERLAUF);
      // Seite und Geräteart (E48): nur der Dateiname und „handy“/„computer“, nie Parameter, Anker oder Gerätename
      var chatPfad = window.location.pathname;
      var chatTeil = chatPfad.lastIndexOf('/produkte/');
      var chatSeitenpfad = chatTeil !== -1 ? chatPfad.slice(chatTeil + 1) : chatPfad.slice(chatPfad.lastIndexOf('/') + 1);
      if (chatSeitenpfad === '') { chatSeitenpfad = 'index.html'; }
      var chatGeraet = window.matchMedia && window.matchMedia('(max-width: 767px)').matches ? 'handy' : 'computer';

      window.fetch(konfig.url + '/functions/v1/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gespraech_id: chatId, nachrichten: nachrichten, seite: chatSeitenpfad, geraet: chatGeraet }),
        signal: abbruch ? abbruch.signal : undefined
      }).then(function (antwort) {
        return antwort.json().catch(function () { return null; }).then(function (daten) {
          return { ok: antwort.ok, daten: daten };
        });
      }).then(function (r) {
        if (r.ok && r.daten && typeof r.daten.antwort === 'string' && r.daten.antwort !== '') {
          chatVerlauf = nachrichten.concat([{ role: 'assistant', content: r.daten.antwort }]).slice(-CHAT_MAX_VERLAUF);
          chatNachricht('bot', r.daten.antwort);
          chatLinksZeigen(r.daten.links);
          // Nur der feste Wert „kontaktformular“ zeigt das Formular; alles andere wird ignoriert (E52)
          if (r.daten.aktion === 'kontaktformular') { kontaktZeigen(); }
        } else {
          var meldung = r.daten && typeof r.daten.fehler === 'string' && r.daten.fehler !== '' ? r.daten.fehler.slice(0, 300) : CHAT_FEHLER;
          chatNachricht('fehler', meldung);
        }
      }).catch(function () {
        chatNachricht('fehler', CHAT_FEHLER);
      }).then(function () {
        window.clearTimeout(timer);
        if (wartet.parentNode) { wartet.parentNode.removeChild(wartet); }
        chatBeschaeftigt = false;
        chatSenden.disabled = false;
        chatLog.removeAttribute('aria-busy');
        // Ist ein Kontaktformular offen, behält es den Fokus (sonst springt er zurück ins Fragefeld)
        if (!(kontaktOffen && kontaktOffen.parentNode)) { chatEingabe.focus(); }
      });
    }

    // Beim Laden: Wurde „Verstanden“ in diesem Tab schon gewählt, gleich freischalten
    try {
      var gespeichert = window.sessionStorage.getItem(CHAT_ID_KEY);
      if (gespeichert && CHAT_UUID.test(gespeichert)) { chatId = gespeichert; chatFreischalten(); }
    } catch (e) { /* sessionStorage blockiert: dann erscheint der Hinweis bei jedem Öffnen */ }

    chatKnopf.addEventListener('click', function () {
      if (chatFenster.hidden) { chatOeffnen(); } else { chatSchliessen(); }
    });
    chatZu.addEventListener('click', chatSchliessen);
    chatWurzel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !chatFenster.hidden) { e.preventDefault(); chatSchliessen(); }
    });

    chatOk.addEventListener('click', function () {
      var nummer = chatNummerErzeugen();
      if (!nummer) {
        chatHinweis.appendChild(document.createTextNode('Dein Browser unterstützt den Chat leider nicht.'));
        chatOk.disabled = true;
        return;
      }
      chatId = nummer;
      try { window.sessionStorage.setItem(CHAT_ID_KEY, nummer); } catch (e) { /* bleibt nur im Arbeitsspeicher */ }
      chatFreischalten();
      chatStartFokus();
    });

    chatEingabe.addEventListener('input', chatZaehlerAktualisieren);
    chatEingabe.addEventListener('keydown', function (e) {
      // Enter sendet, Umschalt+Enter macht eine neue Zeile (nicht während einer Texteingabe-Komposition)
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); chatFrageSenden(); }
    });
    chatFormular.addEventListener('submit', function (e) { e.preventDefault(); chatFrageSenden(); });

    /* 13b) Spracheingabe (Dezember 2026, dokumentation/spracheingabe/)
       Ein Mikrofon-Knopf neben „Senden“ wandelt gesprochene Sprache NUR LOKAL im Browser in Text um (Web Speech API
       mit processLocally = true). Regeln:
       - Nur nach Klick, nie automatisch. Vorher ein Hinweis (einmal je Seitenaufruf, nur im Arbeitsspeicher).
       - Kein Cloud-Fallback: Fehlt die Funktion oder das Sprachpaket, wird NICHT aufgenommen; Tippen bleibt möglich.
         Gestartet wird nur, wenn available() für de-DE mit processLocally „available“ meldet UND die Instanz
         processLocally === true behält.
       - Das Sprachpaket wird nur nach eigenem Klick geladen (install() braucht eine Nutzergeste).
       - Der Text kommt erst beim Beenden ins Eingabefeld (an der Cursorstelle, nichts wird überschrieben); „Verwerfen“,
         Chat schließen, Seite verlassen oder Senden während der Aufnahme beenden ohne Übernahme bzw. vor dem Senden.
       - Nichts wird gespeichert (kein localStorage/sessionStorage, kein Netzwerkaufruf, keine Logs); Ausgabe nur per
         value/textContent. Gesendet wird wie bisher erst mit „Senden“ (unveränderter Weg, unveränderte Prüfungen).
       Der Knopf wird per JavaScript angelegt, damit die 17 Seiten unverändert bleiben. */
    (function () {
      var SPRACHE_AKTIV = true;                 // false = Knopf verschwindet (Abschaltung, siehe Dokumentation)
      var SPRACHE_LANG = 'de-DE';
      var SPRACHE_MAX_MS = 60000;               // Aufnahme endet spätestens nach 60 Sekunden
      var SPRACHE_VORSCHAU_MAX = 90;            // Zeichen der Live-Vorschau
      if (!SPRACHE_AKTIV || !chatSenden.parentNode) { return; }

      var spracheKlasse = window.SpeechRecognition;    // bewusst NICHT webkitSpeechRecognition (keine Lokal-Garantie)
      var spracheMoeglich = typeof spracheKlasse === 'function' &&
        'processLocally' in spracheKlasse.prototype &&
        typeof spracheKlasse.available === 'function' &&
        typeof spracheKlasse.install === 'function';
      var spracheOptionen = { langs: [SPRACHE_LANG], processLocally: true };

      var spracheZustand = 'bereit';    // bereit | hinweis | laedt | hoert
      var spracheHinweisOk = false;     // nur Arbeitsspeicher, je Seitenaufruf
      var spracheErkenner = null;
      var spracheTimer = null;
      var spracheVerwerfen = false;
      var spracheText = '';             // bereits fertig erkannter Text dieser Aufnahme
      var spracheZwischen = '';         // noch vorläufiger Text (nur Vorschau)

      // --- Bedienelemente anlegen -------------------------------------------------------------------------
      var spracheAktionen = document.createElement('div');
      spracheAktionen.className = 'chat__actions';
      chatSenden.parentNode.insertBefore(spracheAktionen, chatSenden);

      var spracheKnopf = document.createElement('button');
      spracheKnopf.type = 'button';
      spracheKnopf.className = 'chat__mic';
      spracheKnopf.setAttribute('aria-pressed', 'false');
      spracheKnopf.setAttribute('aria-label', 'Spracheingabe starten');
      var svgNs = 'http://www.w3.org/2000/svg';
      var spracheIcon = document.createElementNS(svgNs, 'svg');
      spracheIcon.setAttribute('viewBox', '0 0 24 24');
      spracheIcon.setAttribute('class', 'chat__mic-icon');
      spracheIcon.setAttribute('aria-hidden', 'true');
      spracheIcon.setAttribute('focusable', 'false');
      ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'].forEach(function (d) {
        var p = document.createElementNS(svgNs, 'path');
        p.setAttribute('d', d);
        spracheIcon.appendChild(p);
      });
      spracheKnopf.appendChild(spracheIcon);
      spracheAktionen.appendChild(spracheKnopf);
      spracheAktionen.appendChild(chatSenden);

      // Zeile mit Status (wird vorgelesen), Vorschau (nicht vorgelesen) und „Verwerfen“; feste Mindesthöhe, damit nichts springt
      var spracheZeile = document.createElement('div');
      spracheZeile.className = 'chat__voice';
      var spracheStatus = document.createElement('p');
      spracheStatus.className = 'chat__voice-status';
      spracheStatus.setAttribute('role', 'status');
      var spracheVorschau = document.createElement('p');
      spracheVorschau.className = 'chat__voice-preview';
      spracheVorschau.setAttribute('aria-hidden', 'true');
      var spracheWeg = document.createElement('button');
      spracheWeg.type = 'button';
      spracheWeg.className = 'chat__klink chat__voice-discard';
      spracheWeg.textContent = 'Verwerfen';
      spracheWeg.hidden = true;
      spracheZeile.appendChild(spracheStatus);
      spracheZeile.appendChild(spracheVorschau);
      spracheZeile.appendChild(spracheWeg);
      chatEingabe.parentNode.insertBefore(spracheZeile, chatEingabe.nextSibling);

      // Hinweis- und Sprachpaket-Feld (erscheint nur nach Klick)
      var spracheInfo = document.createElement('div');
      spracheInfo.className = 'chat__voice-info';
      spracheInfo.hidden = true;
      spracheInfo.setAttribute('role', 'group');
      spracheInfo.setAttribute('aria-label', 'Hinweis zur Spracheingabe');
      var spracheInfoTitel = document.createElement('p');
      spracheInfoTitel.className = 'chat__ktitel';
      var spracheInfoText = document.createElement('p');
      spracheInfoText.className = 'chat__kinfo';
      var spracheInfoLink = document.createElement('a');
      var vorneSprache = window.location.pathname.indexOf('/produkte/') !== -1 ? '../' : '';
      spracheInfoLink.href = vorneSprache + 'datenschutz.html#spracheingabe';
      spracheInfoLink.textContent = 'Mehr in der Datenschutzerklärung';
      var spracheInfoLeiste = document.createElement('div');
      spracheInfoLeiste.className = 'chat__kleiste';
      var spracheWeiter = document.createElement('button');
      spracheWeiter.type = 'button';
      spracheWeiter.className = 'btn chat__send';
      var spracheAbbruch = document.createElement('button');
      spracheAbbruch.type = 'button';
      spracheAbbruch.className = 'chat__klink';
      spracheAbbruch.textContent = 'Abbrechen';
      spracheInfoLeiste.appendChild(spracheWeiter);
      spracheInfoLeiste.appendChild(spracheAbbruch);
      spracheInfo.appendChild(spracheInfoTitel);
      spracheInfo.appendChild(spracheInfoText);
      spracheInfo.appendChild(spracheInfoLink);
      spracheInfo.appendChild(spracheInfoLeiste);
      var spracheWeiterAktion = null;

      // --- Hilfsfunktionen --------------------------------------------------------------------------------
      function spracheMeldung(text) { spracheStatus.textContent = text; }

      function spracheZustandSetzen(z) {
        spracheZustand = z;
        var hoert = z === 'hoert';
        spracheKnopf.setAttribute('aria-pressed', hoert ? 'true' : 'false');
        spracheKnopf.setAttribute('aria-label', hoert ? 'Aufnahme beenden und Text übernehmen' : 'Spracheingabe starten');
        spracheKnopf.classList.toggle('is-listening', hoert);
        spracheKnopf.disabled = z === 'laedt';
        spracheWeg.hidden = !hoert;
        if (!hoert) { spracheVorschau.textContent = ''; }
      }

      function spracheFeldZu() { spracheInfo.hidden = true; spracheWeiterAktion = null; }

      function spracheFeldZeigen(titel, text, weiterText, weiterAktion) {
        spracheInfoTitel.textContent = titel;
        spracheInfoText.textContent = text;
        spracheWeiter.textContent = weiterText;
        spracheWeiterAktion = weiterAktion;
        chatLog.appendChild(spracheInfo);          // im scrollbaren Verlauf, damit das Formular nicht wächst
        spracheInfo.hidden = false;
        spracheInfo.scrollIntoView({ block: 'nearest' });
        spracheWeiter.focus();
      }

      function spracheAufraeumen() {
        window.clearTimeout(spracheTimer);
        spracheTimer = null;
        spracheErkenner = null;
        spracheText = '';
        spracheZwischen = '';
        spracheVerwerfen = false;
      }

      // Erkannten Text an der Cursorstelle einfügen; bestehender Text bleibt, die 500-Zeichen-Grenze gilt
      function spracheEinfuegen(neu) {
        neu = neu.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
        if (neu === '') { return false; }
        var wert = chatEingabe.value;
        var pos = typeof chatEingabe.selectionStart === 'number' ? chatEingabe.selectionStart : wert.length;
        var ende = typeof chatEingabe.selectionEnd === 'number' ? chatEingabe.selectionEnd : pos;
        var davor = wert.slice(0, pos);
        var danach = wert.slice(ende);
        if (davor !== '' && !/\s$/.test(davor)) { neu = ' ' + neu; }
        if (danach !== '' && !/^\s/.test(danach)) { neu = neu + ' '; }
        var platz = CHAT_MAX_ZEICHEN - Array.from(davor + danach).length;
        var gekuerzt = false;
        if (Array.from(neu).length > platz) { neu = Array.from(neu).slice(0, Math.max(platz, 0)).join(''); gekuerzt = true; }
        if (neu === '') { spracheMeldung('Das Eingabefeld ist voll (höchstens ' + CHAT_MAX_ZEICHEN + ' Zeichen). Der gesprochene Text wurde nicht übernommen.'); return false; }
        chatEingabe.value = davor + neu + danach;
        var cursor = (davor + neu).length;
        chatEingabe.setSelectionRange(cursor, cursor);
        chatZaehlerAktualisieren();
        if (gekuerzt) { spracheMeldung('Text übernommen und auf ' + CHAT_MAX_ZEICHEN + ' Zeichen gekürzt. Bitte prüfen.'); }
        return true;
      }

      function spracheFehlerText(code) {
        switch (code) {
          case 'not-allowed': return 'Der Zugriff auf das Mikrofon wurde nicht erlaubt. Du kannst ihn in den Browser-Einstellungen freigeben oder einfach tippen.';
          case 'service-not-allowed': return 'Die lokale Spracherkennung ist auf diesem Gerät nicht verfügbar (vielleicht fehlt das Sprachpaket). Tippen funktioniert weiterhin.';
          case 'language-not-supported': return 'Deutsch wird auf diesem Gerät nicht lokal unterstützt. Bitte tippe deine Frage.';
          case 'audio-capture': return 'Es wurde kein Mikrofon gefunden. Bitte tippe deine Frage.';
          case 'no-speech': return 'Ich habe nichts gehört. Versuche es noch einmal oder tippe deine Frage.';
          default: return 'Die Spracheingabe hat nicht funktioniert. Bitte tippe deine Frage.';
        }
      }

      // Aufnahme sofort beenden, ohne Text zu übernehmen (Verwerfen, Chat zu, Seite verlassen, Senden)
      function spracheAbbrechen(meldung) {
        if (spracheZustand !== 'hoert' || !spracheErkenner) { return; }
        spracheVerwerfen = true;
        try { spracheErkenner.abort(); } catch (e) { /* schon beendet */ }
        spracheMeldung(meldung || '');
      }

      // --- Aufnahme -------------------------------------------------------------------------------------
      function spracheStarten() {
        if (spracheErkenner) { return; }                     // nie zwei Aufnahmen gleichzeitig
        var erk;
        try {
          erk = new spracheKlasse();
          erk.lang = SPRACHE_LANG;
          erk.continuous = true;
          erk.interimResults = true;
          erk.maxAlternatives = 1;
          erk.processLocally = true;
          // Sicherheitsnetz: nur starten, wenn der Browser die lokale Verarbeitung wirklich übernommen hat
          if (erk.processLocally !== true) { throw new Error('lokal nicht zugesagt'); }
        } catch (e) {
          spracheMeldung(spracheFehlerText('service-not-allowed'));
          spracheZustandSetzen('bereit');
          return;
        }
        spracheErkenner = erk;
        spracheText = '';
        spracheZwischen = '';
        spracheVerwerfen = false;

        erk.onresult = function (ev) {
          var fertig = '';
          var zwischen = '';
          for (var i = 0; i < ev.results.length; i++) {
            var t = ev.results[i][0] ? ev.results[i][0].transcript : '';
            if (ev.results[i].isFinal) { fertig += t + ' '; } else { zwischen += t; }
          }
          spracheText = fertig;
          spracheZwischen = zwischen;
          var vorschau = (fertig + zwischen).replace(/\s+/g, ' ');
          var teil = Array.from(vorschau);
          spracheVorschau.textContent = teil.length > SPRACHE_VORSCHAU_MAX ? '…' + teil.slice(-SPRACHE_VORSCHAU_MAX).join('') : vorschau;
        };
        erk.onerror = function (ev) {
          if (ev.error === 'aborted') { return; }
          spracheVerwerfen = true;                           // bei einem Fehler nichts halb Erkanntes übernehmen
          spracheMeldung(spracheFehlerText(ev.error));
        };
        erk.onend = function () {
          if (spracheStatus.textContent === 'Ich höre zu …') { spracheMeldung(''); }   // Browser hat von selbst beendet
          var uebernehmen = !spracheVerwerfen;
          var text = (spracheText + ' ' + spracheZwischen);
          var fehlerGezeigt = spracheStatus.textContent !== '' && spracheVerwerfen;
          spracheAufraeumen();
          spracheZustandSetzen('bereit');
          if (uebernehmen) {
            if (spracheEinfuegen(text)) {
              if (spracheStatus.textContent === '') { spracheMeldung('Text übernommen. Du kannst ihn ändern und dann senden.'); }
            } else if (spracheStatus.textContent === '') {
              spracheMeldung(spracheFehlerText('no-speech'));
            }
          } else if (!fehlerGezeigt) {
            spracheMeldung('Aufnahme verworfen.');
          }
          chatEingabe.focus();
        };

        spracheMeldung('');
        spracheZustandSetzen('hoert');
        spracheMeldung('Ich höre zu …');
        try {
          erk.start();
        } catch (e) {
          spracheAufraeumen();
          spracheZustandSetzen('bereit');
          spracheMeldung(spracheFehlerText('x'));
          return;
        }
        spracheTimer = window.setTimeout(function () {
          if (spracheErkenner) { spracheMeldung('Die Aufnahme wurde nach 60 Sekunden beendet.'); try { spracheErkenner.stop(); } catch (e) { /* egal */ } }
        }, SPRACHE_MAX_MS);
      }

      // Verfügbarkeit prüfen (ohne Mikrofon, ohne Download), dann starten oder Sprachpaket anbieten
      function sprachePruefen() {
        spracheMeldung('');
        spracheZustandSetzen('laedt');
        spracheKnopf.disabled = true;
        spracheMeldung('Prüfe die lokale Spracherkennung …');
        spracheKlasse.available(spracheOptionen).then(function (status) {
          spracheKnopf.disabled = false;
          spracheZustandSetzen('bereit');
          if (status === 'available') { spracheMeldung(''); spracheStarten(); return; }
          if (status === 'downloadable' || status === 'downloading') {
            spracheMeldung('');
            spracheFeldZeigen('Sprachpaket laden',
              'Für die Spracheingabe braucht dein Browser ein Sprachpaket für Deutsch (einige zehn Megabyte). Es wird erst nach deinem Klick geladen und läuft danach auf deinem Gerät. Wenn es schon installiert ist, geht es sofort. Danach tippst du erneut auf das Mikrofon.',
              'Sprachpaket laden', sprachePaketLaden);
            return;
          }
          spracheMeldung(spracheFehlerText('service-not-allowed'));
        }).catch(function () {
          spracheKnopf.disabled = false;
          spracheZustandSetzen('bereit');
          spracheMeldung(spracheFehlerText('service-not-allowed'));
        });
      }

      function sprachePaketLaden() {
        spracheFeldZu();
        spracheZustandSetzen('laedt');
        spracheMeldung('Sprachpaket wird geladen …');
        // install() steht direkt im Klick-Ereignis (Nutzergeste nötig); danach startet nichts von allein
        var versprechen;
        try { versprechen = spracheKlasse.install(spracheOptionen); } catch (e) { versprechen = Promise.resolve(false); }
        Promise.resolve(versprechen).then(function (ok) {
          spracheZustandSetzen('bereit');
          spracheMeldung(ok === true ? 'Sprachpaket ist bereit. Tippe jetzt auf das Mikrofon, um zu sprechen.' :
            'Das Sprachpaket konnte nicht geladen werden. Du kannst deine Frage tippen.');
        }).catch(function () {
          spracheZustandSetzen('bereit');
          spracheMeldung('Das Sprachpaket konnte nicht geladen werden. Du kannst deine Frage tippen.');
        });
      }

      // --- Ereignisse -------------------------------------------------------------------------------------
      spracheKnopf.addEventListener('click', function () {
        if (spracheZustand === 'hoert') {
          if (spracheErkenner) { spracheMeldung(''); try { spracheErkenner.stop(); } catch (e) { /* egal */ } }
          return;
        }
        if (spracheZustand !== 'bereit') { return; }          // Mehrfachklicks während Prüfung/Hinweis ignorieren
        spracheMeldung('');
        if (!spracheMoeglich) {
          spracheMeldung('Dein Browser unterstützt die lokale Spracheingabe nicht (zurzeit Chrome oder Edge am Computer). Bitte tippe deine Frage. Tipp: Viele Geräte haben eine eigene Diktierfunktion, zum Beispiel das Mikrofon auf der Handy-Tastatur. Dann erkennt dein Gerät die Sprache, nicht EquiBill.');
          return;
        }
        if (window.location.protocol === 'file:' || window.isSecureContext === false) {
          spracheMeldung('Die Spracheingabe funktioniert nur auf der veröffentlichten Website oder über localhost.');
          return;
        }
        if (!spracheHinweisOk) {
          spracheZustandSetzen('hinweis');
          spracheFeldZeigen('Spracheingabe verwenden',
            'Deine Sprache wird nur auf deinem Gerät in Text umgewandelt; es geht kein Audio an EquiBill oder an andere Server, und EquiBill speichert keine Aufnahmen. Der erkannte Text erscheint im Eingabefeld, du kannst ihn ändern. Erst mit „Senden“ wird er wie eine getippte Nachricht verarbeitet. Die Nutzung ist freiwillig; bitte sprich keine sensiblen persönlichen Daten ein. Dein Browser fragt dich vorher nach dem Zugriff auf das Mikrofon.',
            'Weiter', function () { spracheHinweisOk = true; sprachePruefen(); });
          return;
        }
        sprachePruefen();
      });

      spracheWeiter.addEventListener('click', function () {
        var aktion = spracheWeiterAktion;
        spracheFeldZu();
        if (spracheZustand === 'hinweis') { spracheZustandSetzen('bereit'); }
        if (aktion) { aktion(); }
      });
      spracheAbbruch.addEventListener('click', function () {
        spracheFeldZu();
        if (spracheZustand === 'hinweis') { spracheZustandSetzen('bereit'); }
        spracheKnopf.focus();
      });
      spracheWeg.addEventListener('click', function () { spracheAbbrechen('Aufnahme verworfen.'); chatEingabe.focus(); });

      // Chat schließen, Senden, Escape, Seite verlassen oder Tab wechseln: Aufnahme sofort beenden, nichts übernehmen
      new MutationObserver(function () {
        if (chatFenster.hidden) { spracheAbbrechen(''); spracheFeldZu(); if (spracheZustand === 'hinweis') { spracheZustandSetzen('bereit'); } }
      }).observe(chatFenster, { attributes: true, attributeFilter: ['hidden'] });
      chatFormular.addEventListener('submit', function () { spracheAbbrechen(''); });
      chatEingabe.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { spracheAbbrechen(''); }
      });
      chatWurzel.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && spracheZustand === 'hoert') { e.stopPropagation(); spracheAbbrechen('Aufnahme verworfen.'); }
      }, true);
      window.addEventListener('pagehide', function () { spracheAbbrechen(''); });
      document.addEventListener('visibilitychange', function () { if (document.hidden) { spracheAbbrechen(''); } });
    })();

    chatZaehlerAktualisieren();
    chatWurzel.hidden = false;   // erst jetzt sichtbar: ohne JavaScript bleibt der Chat verborgen
  })();


})();
