/* Trip Companion — service worker of the web app. Never part of the Android app: build-web.js writes it into the web build only.
   · the whole app is kept for use without internet, one cache per version: «tc-app|<folder>|<version>»
   · a new version is downloaded completely and checked (SHA-256 of every file) while the old one keeps working. Which version is shown
     is a note in the cache «tc-now|<folder>»; it changes only when the user taps «Ενημέρωση», even if the app was closed in between.
   · it deletes only its own caches of its own folder. The saved map (tc-map) and photos (tc-img) belong to the app and are not touched.
   · requests to other sites (map, times, weather, AI) do not pass through here. */
const VERSION = '0.5.10.1-de995b4dcd',
  LABEL = '0.5.10.1',
  FILES = {
 "app.js": "7e865385d68c02ebb7fbc971a1b12015f75aa24d17039950a078d365fb344a0a",
 "borders.js": "3f0bbb857c3fd5f1c175a32371b295563b2f2a75b1e5795028015038efb2cf34",
 "docs.js": "286e0ba4bdc46817b0292eac56417c417302bacf5d833fc63dce641fc690b024",
 "f-ai.js": "9c87fdd440c8d4e21d37f0e76759231159f82fb7dd8fc90150f37d7f138491de",
 "f-alerts.js": "e04afb746723cad378cafc371444d8acc57fe71b531e66e04a5542de3c1f1461",
 "f-ask.js": "01e7e83904864076d5485544142767556661fbe7463e26e7213eae92eb77207a",
 "f-autojr.js": "45a516cae342489d3d080f65c0c3bb6cb987630c5cea870b35254ffe3f9ef365",
 "f-booking.js": "e491178594988745584f7b5643b0a99868abdf1eba308d1a8495951d2b4d454e",
 "f-cal.js": "612c093047b5d1a658608abcb53f78cedf6f0c78496d4f16c2334949ff5c7896",
 "f-cam.js": "e6033d89520077eac42775c673c11b67d50a9fa0f6dc72ad46800dc1d0d7a436",
 "f-card.js": "9fad61b5b52bf59242b0586683f096905ea124bb17a76fa63c43760cf802f468",
 "f-change.js": "28ef57633ce7331e7b61c6058d1ec9010cbcfe1e1335ccafd4802ef32aab5833",
 "f-check.js": "29bc8ad1d6a30d813e0968a7d1413e5ee0639a6d65aaf967f20665a647efbcbd",
 "f-clock.js": "4431a643286a4e3206eec42bd9fb6603fd6ad13cb32580e2b88c03487aa66a2f",
 "f-day.js": "0b2ac6a8614a4a047a585c0a6af8b777d52f33505e29978c42b390d48b97b731",
 "f-depart.js": "290181c2411f59446ccbda82eebe6bb6455303f6d0aab5af3e38e9bc14aa4579",
 "f-docs.js": "2ff23e333e84ae3fdfba0f4a34457f5906ee1b1fa744d024f7f15c6d73dfb50d",
 "f-export.js": "f31a0193dd1404d74887007f7959fed39d5ad63cef0cbb156ad4a44b73e02cc1",
 "f-fill.js": "c7ea2e685ffcba4b32928d4679daec756b6d8699757235bb336b1a9a31498a3b",
 "f-focus.js": "34d30057b899f0b8686f2630b04e74f9351f1c783bd50893db5796ab30f9bbd3",
 "f-forecast.js": "95ff661276e684587b5de69bbe95530851636e7cf1ac00fe59bfaa0508feb994",
 "f-group.js": "25235d8c0635a0d3cc5535b918b227e7ce2b6c961b81c8a5cc6464372f860cd6",
 "f-hours.js": "02d710039ae75917c0925b3dcf34d62c2fec151dc7f55e6045914b051bc29a71",
 "f-hub.js": "6a967026e7b33e5c2bf39e67e264f8cf140e62a4b8f844e568e659263794ed2c",
 "f-journal.js": "5eec53751289e457cd7f260640e594fbc6aa6baed68f97aa5d3cee2ef1bde13c",
 "f-library.js": "c8bcd2b68b77190744f1dcb2039c4a2fcd9486ea6a2fbfb6486d5fe64dfd296e",
 "f-likes.js": "bf6d703a3d15d61662d81bb93644af87a085dca02d302205864946eb1e6bf6e2",
 "f-live.js": "fa218a795af2258b30f4a1680813d46877854f7c902a5d192fe4e7806c7ffd74",
 "f-maint.js": "da059c70bedb4823df5d171783411b5bad69c1c83748182908fdb593c3763b8a",
 "f-memories.js": "07495f441c1e04566bc4309a1f67e3594d3355cdfa239fe4f8fee98d7d6fef41",
 "f-money.js": "2c7d1e5627c27058bdf40f6296ad2f81227f78cfd7d3e9b341a04c6983f11e70",
 "f-motion.js": "1f485d07746eb67875d0c37422afaf71f24f0e0ab8d1fd78e63f91600d98cfe2",
 "f-near.js": "0c43e557e3a53439b20b30d74be22e17f4619326761f86dfc2fb8b5ccde3afb3",
 "f-net.js": "8cab325349131f407b69651a9ac1cc0e991d58491d768c3b64974888aa3d3a61",
 "f-next.js": "3e6995c120edf11cf80e519e002d1d54a1e11e404c5463ca70bb7a929a74b62e",
 "f-onboard.js": "81344755bea72b06d31d9ffea5bef216a60084389b182ef6c15238895b60f4f8",
 "f-pass.js": "c45e9822abd34db6d25d2d7c5390a62c820684b7fe2a61d0d35d3d0969879927",
 "f-passport.js": "428f6aa19ed046424ddd23eb2432bb1d8c4b0d242747e915ea73f963cacdc187",
 "f-phrase.js": "6ece7b234a9ee68e8bccd72df764aeffaff37275ec8d801cb466939b3690781b",
 "f-pick.js": "e6f23f26fa9066fea7dc757d222654ed174c5515e1e0574180eb1e9b7332c3ee",
 "f-planb.js": "e997e7db77ee2fac5fe7190d30694d9b87ac83ac148a13372f85ba9e739e8e06",
 "f-privacy.js": "7822e2ea7237cf23598fd9b4727da48c936a5158a7ff9567fe72adda4292b0eb",
 "f-rehearse.js": "026b84418f328f9e31ecf2d15a3d73f8bb5a6c2205100c84e6c737356f5da4d6",
 "f-report.js": "0c5524177da4a990a29e02d9ab0e6a57078cac2b71a54158da935a58c3092d11",
 "f-say.js": "4172ed86a96e02189b84b32c8dcfd2955862386d66005723d6a7d7db1496de8f",
 "f-seats.js": "6db13d1894c1c42f77e9312af438ddb131421fd9c02242fefaa7d7fe2ebb7f9d",
 "f-secure.js": "e4432574ddfe19e23374aa9a715d620d9a89da97b3c064a3c8ee66424501a967",
 "f-server.js": "365472aaa8c044dc5242c0a757ac0e7db18bd4157c8c4981291587b4bb51bd5f",
 "f-smart.js": "c6e53ec015904ee3789b7de4ae14f13b28c41e5db45c20d073f689c548bae3fa",
 "f-start.js": "59425d29f3acd79c284f134d99047c1cd2b942255d0be32e3675fabfe82b9c4f",
 "f-swipe.js": "cc7050f351b997232356de26ab67f829f962a22de49d4226efe901fc0a1f5eae",
 "f-sync.js": "0c440a83d525082601ebe0a4a28f39423b58298c5795e511e81b5eabe5057912",
 "f-sys.js": "b6a9f4523936c68b6aae48c3f16d8e02b709e11aae49b867010a90830f98d4d6",
 "f-times.js": "1e2f87949545390cc035a2ce80abf969077428e82ccd87961c2ba9252bd110e4",
 "f-today.js": "392e613272e939f4f11882b6f0ed98c84192a52c3f809e032fa897f6e8436248",
 "f-tools.js": "e87d313c90082cefce66970aebf7a074a2426799ffc3f0f4a80c243050c4f035",
 "f-tripgen.js": "789d0a21dd74277e26bddab900fe4fbb1ce678fba15767072b527e3c2749a07a",
 "f-update.js": "918ca3d591d0afe777facc5ac806499c8e5fdde176bf1ba5b9818fb32100591d",
 "f-weather.js": "bc74fe0815745197a0f88c5ab5f0b41ddb0ea3d7a7986a6ea3c2b1655c899c5c",
 "f-web.js": "92286d890589939abcd939168dacd613521031e81f95e1e0515f1f7a9aa21075",
 "f-win.js": "174c33d05085a0633995adc9953422bd04bc1dd942a50befbd98f0659c43c264",
 "f-wish.js": "e49859c358bc8bf258a37afa7eca15d279473aa6e9dcc67333e907c7096b16c0",
 "f-wizard.js": "cd20dbd9875686574f640c4df5a55d7da4bb4f27b663a63a0de9307e614b3f8a",
 "files.js": "167f1d0619018becbbb63b2f2a06468b3658da57dd424dd26e2165974340a08c",
 "fonts/archivo.woff2": "6bfc889db9c719a12d301168c98520a888b2f43c8ac7986ce4b3221d2131bd66",
 "fonts/greek.woff2": "15dbe35dfe184bee67416cdd560cf03512a706677f63f93e3124081dff1619e6",
 "i18n-de.js": "ec87e733e71670984775c67bb300e8f3b4e29597770eb8d1f539bef8411d83e9",
 "i18n-es.js": "36d37e3c74c8145798987872bb1b038a3afd28c16063ae2e78bd45125758c85a",
 "i18n-it.js": "9cdf331e26dc36b47a9e42cb3b598bcfea2f83a77a7ae64abe4da8d952febea8",
 "i18n.js": "851a02d3f72f315a89dfddbc2fc947911ba9b17ea1ed00eb84d7bc891d8cbdc1",
 "index.html": "6dc064a090774699cc4f28c56d0cea5c9cb119669b90caa5400ab496ec41f22d",
 "interests.js": "b36effd3d93c9d06c44f1ca3810eb7db38da2164d06ca308e9807f6a31ecd0c4",
 "lib/jsQR.js": "bc40c8a15196236b2314db0856f72ca0b49980cd5413b8c852a7349f5fee0859",
 "lib/maplibre-gl.css": "ab1e70d59ec40465bae7e7030da2f3ccf28133fd502e62bd598eefbadfd7a732",
 "lib/maplibre-gl.js": "e9981d3455ab05bc493f11b7ec16148d4445335722dc1f48effb8abccf896db9",
 "lib/opening_hours.LICENSE.txt": "996af0513df21f7496288951c41428a03c174e9e4a9d63665c57d670f845ccb1",
 "lib/opening_hours.min.js": "10ce2a4c6a137de146c02638f732a6bf5e4215fff533e98549d76696c83122df",
 "lib/pdf.min.js": "27fc2a057a00f92a4334ad06e17dbd7259912954e9fb7f76400bcca5fd190a9c",
 "lib/pdf.worker.min.js": "1baa1844c89c80a5b2797c916e75ab29254be46d8e9cb53cb6364d7aad84be36",
 "lib/qrcode.js": "18ae399f81182bc9de916e9c77b195df20cc58d6f2d55a62b085a299f1bf1780",
 "lib/secp256k1.js": "3c634f12acf108c6b11b9501083bb9dbd0eeafdd9855c9a1106d48e37eba3372",
 "library/index.json": "139260c2d189dfe5d765a9675e0d1a54ff4432e2c7f1cd92dea31df76f28524d",
 "library/trips/alps-lakes-8.trip.json": "059d79f0fe357456dfdf2be9445714e70ee0bdd2906397078687d75b85c9ee87",
 "library/trips/american-dream.trip.json": "1478c7df178c0c0d6370c80687fe39174714ad47e64f40d3cf0e4c197d309921",
 "library/trips/balkans-10.trip.json": "bdbcb1ebb5472f050e3629c9edf4e156c6cc083ed562e41c0d94bccc1333895e",
 "library/trips/balkans-rail-bus.trip.json": "1cd2b9222d39ba7f63ca9550fd58b48ffb5c1c621154c2cb45f44daf3176fef3",
 "library/trips/baltics-poland.trip.json": "99bd97d495395c5dd9f93d8be7792876481b2589d7ce17f75418ab2dde848ebc",
 "library/trips/central-europe-budget.trip.json": "0adda81aaa3acd93a858e1f167b7dc87b4791053d66260fecd5d645403aad685",
 "library/trips/classic-amsterdam-rome.trip.json": "569d0a2f020319cc6270ad54df3902d64621213077b31ebcfca9f8c903a986c0",
 "library/trips/discovereu-21.trip.json": "203b471fc0049978fd7167e6a92dd446ec77cf1f5811b664ec0c09e4d4f34985",
 "library/trips/discovereu-first.trip.json": "df16d1dc79a9e62aa5709a7975e488afbad51fb2a52ac8c3428fb80db44b3128",
 "library/trips/france-benelux.trip.json": "7f2f2d2b9d19c4af2a60b574723ab190b84fba13fe051d643276c235db70d900",
 "library/trips/iberia-10.trip.json": "a384c09b66d6339770886889b0df653972460fa3f695441f8123825a65b4dc0b",
 "library/trips/italy-highlights.trip.json": "5f4614718203bf3f80a17932ac3e32db2b10d115a5483365ee3c2efed58daa06",
 "library/trips/med-alps-14.trip.json": "186ac571681b60e9ba4c73d8c365e78bfaedf80fb8fc107d9638034a6a67bbc9",
 "library/trips/mediterranean-coast.trip.json": "eb6d2f9478fbd71f79c110ff42d87afe217837a2d5c29f20e660942ea5e3c706",
 "library/trips/scandinavia-10.trip.json": "64ca64287e776e42fc02f1eea83ec0e63c9a505d1f20e09528479ab8373d34e7",
 "library/trips/uk-ireland.trip.json": "a3595412eb0e61b02120bce07190acfd7850bef4112c18335e2926b71c492296",
 "map.js": "842e2f38fdc4cf66b8643414580745046cfafd2d978dc763bb39e587445fae62",
 "photos.js": "53c3dfa099f035ba905096b1a4eb99ebf1b90018b0583bd94204a1b0d77200ce",
 "rail-rules.js": "783389ec6ed6569ce3e44a379256b3014d7f6f120f8e97cc92c3d68df7f3ff02",
 "sources.js": "2b013d2cba55a49917bc48552be71dc0ea7ae60c5183e96757a52175b29a5c6f",
 "style.css": "6c523bd213bb8be359e35d798eacf734e8f5cce0923cc6f826ecf63e8ea6611d",
 "version.js": "de51237105c35bece8caa1a2e8ba12b2c81942cc225a2eb70de5a7871af24cb2",
 "manifest.webmanifest": "8aca83e014798a77ed5f41e0024818f4306d894b5da724af54164292eb20d0e8",
 "cal.html": "f7dc68b5ce4ddad9cc545f273ee6de33697e64ec8dd215e453ddcd832da82897",
 "icons/apple-180.png": "43f76d7838306133e763e5a104cc4303087fd3311fe8bbb7d4be2857b9192a2a",
 "icons/icon-192.png": "f0a55c11a7ef95126666c2413abcd434800fe9eb8696b4eb5c28f9fe1fcd9bd4",
 "icons/icon-512.png": "55b86e24ef4703eb388ffc1409eabf32d87c35492261b9a4b1ab8c48c98e8cf7",
 "icons/mask-512.png": "d3c35c9a7162cdc50368559ca5f2c54d56f1deb5cf232393127f33a57afaf146"
}; // path → SHA-256
const HOME = new URL('./', self.location).href,
  DIR = new URL(HOME).pathname,
  PRE = `tc-app|${DIR}|`,
  MINE = PRE + VERSION,
  NOTE = `tc-now|${DIR}`,
  key = p => HOME + p;

const readNote = async () => (await (await caches.open(NOTE)).match(HOME + 'now'))?.text();
const writeNote = async v => (await caches.open(NOTE)).put(HOME + 'now', new Response(v));
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const mine = async () => (await caches.keys()).filter(k => k.startsWith(PRE));
// a version counts only when it is complete: the list of its files is written last
const listOf = async name => (await (await caches.open(name)).match(HOME + '__files'))?.json();
const whole = async name => (await caches.has(name)) && !!(await listOf(name));

async function download() {
  if (await whole(MINE)) return;
  const to = await caches.open(MINE),
    old = [];
  for (const k of await mine()) {
    const l = k !== MINE && (await listOf(k));
    if (l) old.push([await caches.open(k), l.files]);
  }
  const L = Object.entries(FILES);
  let i = 0,
    stop = false; // one file failed: the others stop too, the next try goes on from here
  const one = async () => {
    while (i < L.length && !stop) {
      const [p, sum] = L[i++];
      if (await to.match(key(p))) continue; // from a download that was cut
      // the same file is already here: not downloaded again
      const same = old.find(([, f]) => f[p] === sum);
      const kept = same && (await same[0].match(key(p)));
      if (kept) {
        await to.put(key(p), kept);
        continue;
      }
      const r = await fetch(`${key(p)}?v=${sum.slice(0, 12)}`, {cache: 'no-store'});
      if (!r.ok) throw new Error(`${p}: ${r.status}`);
      const b = await r.arrayBuffer();
      if (hex(await crypto.subtle.digest('SHA-256', b)) !== sum) throw new Error(`${p}: other version`);
      // (a fresh answer: Safari refuses to open a page from one that was redirected)
      await to.put(key(p), new Response(b, {headers: {'Content-Type': r.headers.get('Content-Type') || ''}}));
    }
  };
  await Promise.all(
    Array.from({length: 6}, () =>
      one().catch(e => {
        stop = true;
        throw e;
      })
    )
  );
  // (a phone without space may say yes and keep nothing)
  for (const [p] of L) if (!(await to.match(key(p)))) throw new Error(`${p}: not kept`);
  await to.put(HOME + '__files', new Response(JSON.stringify({v: VERSION, label: LABEL, files: FILES})));
  if (!(await whole(MINE))) throw new Error('not kept');
}
async function clean(keep) {
  for (const k of await mine()) if (!keep.includes(k)) await caches.delete(k);
}
// the version that is shown now; when it is gone, any complete one
let shown = null;
async function current() {
  if (shown) return shown;
  const n = await readNote();
  if (n && (await whole(PRE + n))) return (shown = PRE + n);
  for (const k of (await mine()).reverse())
    if (await whole(k)) {
      await writeNote(k.slice(PRE.length));
      return (shown = k);
    }
  return null;
}
async function state() {
  const c = await current(),
    now = c && (await listOf(c)),
    next = (await whole(MINE)) && c !== MINE;
  return {now: now?.v || null, ready: next ? VERSION : null, label: next ? LABEL : null};
}

self.addEventListener('install', e =>
  e.waitUntil(
    download().then(async () => {
      await clean([MINE, await current()]); // an older one that waited and was never shown
      return self.skipWaiting(); // (only this file changes hands: the version shown stays the same)
    })
  )
);
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  const to = e.ports[0];
  const answer = async () => {
    if (e.data === 'update' && (await whole(MINE))) {
      await writeNote(VERSION);
      shown = MINE;
      await clean([MINE]);
    }
    if (e.data === 'again') shown = null;
    to?.postMessage(await state());
  };
  e.waitUntil(answer().catch(() => to?.postMessage(null)));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(HOME) || u.pathname.endsWith('/sw.js')) return;
  const p = decodeURIComponent(u.pathname.slice(DIR.length));
  // the page itself, whatever is written after the folder; every other address only when it is a file of the app
  const f =
    e.request.mode === 'navigate' ? (p === '' || p === 'index.html' ? 'index.html' : p === 'cal.html' ? p : null) : p;
  if (f === null) return;
  e.respondWith(
    (async () => {
      const c = await current(),
        r = c && (await (await caches.open(c)).match(key(f)));
      return r || fetch(e.request);
    })()
  );
});
