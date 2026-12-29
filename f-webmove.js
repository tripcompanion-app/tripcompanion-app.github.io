/* Trip Companion → Dromolo in a browser (iPhone). The page has a new address, and a browser keeps the trips of each address apart: nobody can
   carry them over by itself. So this last version of the old page explains it, makes one copy with a password (.tcbak: photos, documents and group
   too) and shows the way to the new page. It never leaves by itself while something is kept here (web/moved.js sends on only who has nothing).
   Nothing is deleted. The group stops here only when the owner says that the trips are in Dromolo (tc.moved, TCMove.off).
   It works only at the old address, so a copy of the page for trials is as it was. */
(() => {
  const P = window.TCPlat;
  if (!P || P.native || location.hostname !== 'tripcompanion-app.github.io') return;
  const tr = s => (window.I18N ? I18N.t(s) : s),
    NEW = window.TCLinks.web,
    LATER = 2 * 864e5;
  let A,
    w = null,
    busy = false;
  const get = k => {
      try {
        return JSON.parse(localStorage.getItem(k));
      } catch (e) {
        return null;
      }
    },
    moved = () => !!localStorage.getItem('tc.moved'),
    count = async () => window.TCMove.tally(window.TCMove.texts(), await window.TCMove.all()),
    some = n => Object.values(n).some(x => x > 0);
  function show(title, html, L, icon = 'down') {
    w?.close('');
    const me = window.TCWin.open({
      kind: 'info',
      icon,
      title,
      cls: 'choose mvw',
      html: `<div class="wtxt pad"><h2>${title}</h2>${html}</div>${L.length ? '<div class="wact">' : ''}${L.map(([a, l], i) => `<button class="btn wide${i ? '' : ' pri'}" type="button" ${a ? `data-act="${a}"` : 'data-c=""'}>${A.esc(l)}</button>`).join('')}${L.length ? '</div>' : ''}`
    });
    me.stay = true;
    me.onclose = () => (w = w === me ? null : w);
    return (w = me);
  }
  const steps = L => `<ol class="mvsteps">${L.map((s, i) => `<li><b class="num">${i + 1}</b><span>${s}</span></li>`).join('')}</ol>`;
  const nums = n =>
    `<table class="mvt num"><tbody>${window.TCMove.names()
      .filter(([k]) => n[k])
      .map(([k, l]) => `<tr><td>${A.esc(l)}</td><td>${n[k]}</td></tr>`)
      .join('')}</tbody></table>`;

  // the first window: what changes and why a copy is needed
  function offer() {
    localStorage.setItem('tc.mvask', JSON.stringify(TCClock.real()));
    show(
      tr('Το Trip Companion γίνεται Dromolo'),
      `<p>${tr('Ίδια εφαρμογή, νέο όνομα και νέα διεύθυνση. Τα ταξίδια σου είναι γραμμένα μόνο εδώ και δεν πάνε μόνα τους: τα παίρνεις μαζί σου με ένα αντίγραφο.')}</p><p>${tr('Εδώ δεν σβήνεται τίποτα.')}</p>`,
      [
        ['wmcopy', tr('Φτιάξε το αντίγραφο')],
        ['wmway', tr('Το έφτιαξα ήδη')],
        ['', tr('Αργότερα')]
      ]
    );
  }
  async function copy() {
    if (busy) return;
    if (TCClock.on) return A.toast(tr('Κλείσε πρώτα την πρόβα.'));
    busy = true;
    try {
      A.flush?.();
      const label = tr('Κωδικός, τουλάχιστον 6 χαρακτήρες');
      let p = '';
      for (;;) {
        p = await A.askText(tr('Διάλεξε κωδικό για το αντίγραφο'), 'password', {label});
        if (!p) return;
        if (p.length < 6) {
          A.toast(tr('Γράψε πρώτα έναν κωδικό με τουλάχιστον 6 χαρακτήρες.'));
          continue;
        }
        const q = await A.askText(tr('Ο κωδικός ξανά'), 'password', {label: tr('Χωρίς αυτόν δεν ανοίγει κανείς το αντίγραφο, ούτε εμείς')});
        if (!q) return;
        if (q === p) break;
        A.toast(tr('Οι δύο κωδικοί δεν είναι ίδιοι.'));
      }
      show(tr('Ετοιμάζω τα δεδομένα…'), `<p>${tr('Μετά διάλεξε «Αποθήκευση στα Αρχεία».')}</p>`, []);
      // (closed without keeping it anywhere: there is no copy, so back to the start)
      (await window.TCCopy.backup({pass: p})) ? await way() : offer();
    } catch (e) {
      window.TCLog?.log('move', e?.message || e);
      offer();
      A.toast(tr('Κάτι σταμάτησε την αντιγραφή.'));
    } finally {
      busy = false;
    }
  }
  // the second one: the way to the new page, with the numbers to compare
  async function way() {
    const n = await count(),
      ios = P.ios;
    show(
      tr('Τώρα στη νέα σελίδα'),
      `${steps(
        ios
          ? [
              tr('Άνοιξε τη νέα σελίδα στο Safari.'),
              tr('Πάτα Κοινή χρήση και μετά «Προσθήκη στην οθόνη Αφετηρίας».'),
              tr('Άνοιξε το Dromolo από το νέο εικονίδιο, πάτα «Έχω αντίγραφο ασφαλείας» και διάλεξε το αρχείο.')
            ]
          : [tr('Άνοιξε τη νέα σελίδα.'), tr('Πάτα «Έχω αντίγραφο ασφαλείας» και διάλεξε το αρχείο.')]
      )}<p>${tr('Εκεί θα δεις τους ίδιους αριθμούς:')}</p>${nums(n)}<p class="wmaddr num">${A.esc(NEW)}</p>`,
      [
        ['wmgo', tr('Άνοιξε τη νέα σελίδα')],
        ['wmaddr', tr('Αντιγραφή διεύθυνσης')],
        ['wmseen', tr('Είδα τα ταξίδια μου στο Dromolo')],
        ['', tr('Κλείσιμο')]
      ]
    );
  }
  function done() {
    show(
      tr('Όλα είναι στο Dromolo'),
      `<p>${tr('Εδώ δεν σβήστηκε τίποτα. Η παρέα δουλεύει πια μόνο στο Dromolo.')}</p><p>${tr('Σβήσε το παλιό εικονίδιο όποτε θέλεις. Μαζί του σβήνονται και όσα είναι γραμμένα εδώ.')}</p>`,
      [
        ['wmgo', tr('Άνοιξε το Dromolo')],
        ['wmback', tr('Συνέχισε εδώ, χωρίς το Dromolo')],
        ['', tr('Κλείσιμο')]
      ],
      'ok'
    );
  }
  // from the icon of an iPhone a plain link opens a small browser inside it, where nothing can be added to the home screen: Safari itself is asked for
  function go() {
    const at = NEW + '?tc';
    if (!(P.ios && P.installed)) return void window.open(at, '_blank', 'noopener');
    location.href = 'x-safari-' + at;
    setTimeout(() => document.hidden || A.toast(tr('Δεν άνοιξε; Αντίγραψε τη διεύθυνση και άνοιξέ τη στο Safari.')), 2000);
  }
  // one line, always at the same place
  function paint(on) {
    const el = A.$('#mvbar');
    if (!el) return;
    el.hidden = !on;
    el.innerHTML = on
      ? `<button type="button" data-act="wmwin">${window.TCWin.svg('down')}<b>${A.esc(moved() ? tr('Τα ταξίδια σου είναι πια στο Dromolo') : tr('Το Trip Companion γίνεται Dromolo'))}</b><span aria-hidden="true">›</span></button>`
      : '';
  }
  async function start() {
    if (TCClock.on) return;
    // (it stays also without anything written here: from the icon of the home screen nobody is sent away)
    paint(true);
    if (moved() || document.hidden || TCClock.real() < (get('tc.mvask') || 0) + LATER) return;
    const has = some(await count());
    const ask = (n = 0) => (window.TCWin.busy() && n < 60 ? setTimeout(ask, 1000, n + 1) : w || busy || (has ? offer() : empty()));
    ask();
  }
  function empty() {
    localStorage.setItem('tc.mvask', JSON.stringify(TCClock.real()));
    show(tr('Το Trip Companion γίνεται Dromolo'), `<p>${tr('Ίδια εφαρμογή, νέο όνομα και νέα διεύθυνση. Εδώ δεν έχεις ταξίδια: συνέχισε κατευθείαν εκεί.')}</p><p class="wmaddr num">${A.esc(NEW)}</p>`, [
      ['wmgo', tr('Άνοιξε τη νέα σελίδα')],
      ['wmaddr', tr('Αντιγραφή διεύθυνσης')],
      ['', tr('Αργότερα')]
    ]);
  }
  window.TCWebMove = {on: true, _test: {start, count}};
  (window.TCX = window.TCX || []).push({
    init(api) {
      A = api;
      setTimeout(() => Promise.resolve(window.TCCopy?.ready).then(start), 900);
      document.addEventListener('visibilitychange', () => document.hidden || setTimeout(start, 400));
    },
    click(t, ds) {
      const f = {
        wmwin: async () => (moved() ? done() : some(await count()) ? offer() : empty()),
        wmcopy: copy,
        wmway: way,
        wmgo: go,
        wmaddr: () => A.copyText(NEW).then(ok => (ok ? A.done(tr('Αντιγράφηκε')) : A.toast(NEW))),
        wmseen: () => {
          localStorage.setItem('tc.moved', '1');
          window.TCSync?.pause?.();
          paint(true);
          done();
        },
        wmback: () => {
          localStorage.removeItem('tc.moved');
          w?.close('');
          location.reload();
        }
      }[ds.act];
      if (!f) return false;
      f();
      return true;
    }
  });
})();
