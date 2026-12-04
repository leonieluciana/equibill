/* =========================================================
   Datenmodell-Dokumentation EquiBill – ER-Diagramm zeichnen
   Liest den Mermaid-Text aus <pre id="mermaid-quelle"> (eine einzige
   Quelle auf der Seite) und lässt ihn von Mermaid als SVG zeichnen.
   „Übersicht“ entfernt die Spaltenblöcke, „Alle Spalten“ zeigt alles.
   Ohne Internet oder JavaScript bleibt der Quelltext lesbar.
   ========================================================= */
(function () {
  'use strict';

  var flaeche = document.getElementById('diagramm-flaeche');
  var quelle = document.getElementById('mermaid-quelle');
  var status = document.getElementById('diagramm-status');
  var knoepfe = document.querySelectorAll('[data-ansicht]');
  if (!flaeche || !quelle) return;

  // Mermaid konnte nicht geladen werden (z. B. offline): Hinweis zeigen, Quelltext aufklappen.
  if (typeof window.mermaid === 'undefined') {
    status.textContent = 'Das Diagramm konnte nicht gezeichnet werden (keine Internetverbindung?). Der Mermaid-Text steht unten.';
    document.getElementById('quelltext').open = true;
    knoepfe.forEach(function (k) { k.disabled = true; });
    return;
  }

  // Farben und Schrift im Stil „Maison“
  window.mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    themeVariables: {
      fontFamily: 'Inter, "Helvetica Neue", Arial, sans-serif',
      fontSize: '15px',
      primaryColor: '#E9C9C0',          // Tabellenkopf: Blush
      primaryTextColor: '#151213',      // Text: Ink
      primaryBorderColor: '#151213',
      lineColor: '#6E1423',             // Beziehungslinien: Oxblood
      secondaryColor: '#F3EFE8',
      tertiaryColor: '#FBF9F5',
      attributeBackgroundColorOdd: '#FBF9F5',
      attributeBackgroundColorEven: '#F3EFE8',
      background: '#FBF9F5'
    },
    er: { useMaxWidth: false }
  });

  var volltext = quelle.textContent.trim();

  // Übersicht: in allen Blöcken „tabelle { … }“ die Spalten entfernen, nur der Tabellenname bleibt.
  // So erscheint auch eine Tabelle ohne Beziehung (ereignisse, seit 1.3) als Kasten.
  var kompakt = volltext.replace(/^(\s*)(\w+)\s*\{[\s\S]*?^\s*\}\s*$/gm, '$1$2').replace(/\n{3,}/g, '\n\n');

  var zaehler = 0;

  function zeichne(ansicht) {
    var text = ansicht === 'voll' ? volltext : kompakt;
    zaehler += 1;
    window.mermaid.render('er-diagramm-' + zaehler, text).then(function (ergebnis) {
      flaeche.innerHTML = ergebnis.svg;     // SVG stammt von Mermaid (securityLevel strict), nicht aus Nutzereingaben
      var svg = flaeche.querySelector('svg');
      if (svg) {
        // Einpassen: feste Pixelmaße von Mermaid entfernen, Seitenverhältnis über viewBox.
        // Die Originalbreite dient als Obergrenze, damit die kleine Übersicht nicht aufgebläht wird.
        var vb = svg.viewBox && svg.viewBox.baseVal;
        if (vb && vb.width) svg.style.setProperty('--originalbreite', Math.round(vb.width) + 'px');
        svg.removeAttribute('width');
        svg.removeAttribute('height');
        svg.style.removeProperty('max-width');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', ansicht === 'voll'
          ? 'ER-Diagramm mit allen elf Tabellen (neun Shop-Tabellen, auth.users, ereignisse) und ihren Spalten'
          : 'ER-Diagramm: elf Tabellen und vierzehn Beziehungen in Krähenfuß-Notation; ereignisse steht ohne Beziehung');
      }
    }).catch(function (fehler) {
      flaeche.textContent = 'Mermaid meldet einen Fehler im Diagramm-Text: ' + (fehler && fehler.message ? fehler.message : fehler);
    });
  }

  knoepfe.forEach(function (knopf) {
    knopf.addEventListener('click', function () {
      knoepfe.forEach(function (k) { k.setAttribute('aria-pressed', String(k === knopf)); });
      zeichne(knopf.getAttribute('data-ansicht'));
    });
  });

  zeichne('kompakt');

  // ---------- Großansicht: ganzes Diagramm auf einen Blick ----------
  // Legt die Diagramm-Fläche per CSS-Klasse über das ganze Fenster (keine Browser-Vollbild-
  // Funktion nötig, funktioniert daher überall). Schließen mit dem Knopf oder mit Escape.
  var figur = document.getElementById('diagramm-figur');
  var grossKnopf = document.getElementById('vollbild-knopf');

  function grossansicht(an) {
    figur.classList.toggle('diagramm--gross', an);
    document.body.classList.toggle('hat-grossansicht', an);
    grossKnopf.setAttribute('aria-pressed', String(an));
    grossKnopf.textContent = an ? 'Schließen (Esc)' : 'Großansicht';
    if (!an) figur.scrollIntoView({ block: 'start' });
  }

  if (figur && grossKnopf) {
    grossKnopf.hidden = false;   // ohne JavaScript bleibt der Knopf verborgen
    grossKnopf.addEventListener('click', function () {
      grossansicht(!figur.classList.contains('diagramm--gross'));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && figur.classList.contains('diagramm--gross')) {
        grossansicht(false);
        grossKnopf.focus();
      }
    });
  }
})();
