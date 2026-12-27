/* Trip Companion — service worker of the web app. Never part of the Android app: build-web.js writes it into the web build only.
   · the whole app is kept for use without internet, one cache per version: «tc-app|<folder>|<version>»
   · a new version is downloaded completely and checked (SHA-256 of every file) while the old one keeps working. Which version is shown
     is a note in the cache «tc-now|<folder>»; it changes only when the user taps «Ενημέρωση», even if the app was closed in between.
   · it deletes only its own caches of its own folder. The saved map (tc-map) and photos (tc-img) belong to the app and are not touched.
   · requests to other sites (map, times, weather, AI) do not pass through here. */
const VERSION = '0.5.10-7ea60b7001',
  LABEL = '0.5.10',
  FILES = {
 "app.js": "02bfb3731b80208432baa666e83f3c1e53f9e27837b1b4f22b995a64e3a4bfa7",
 "borders.js": "3f0bbb857c3fd5f1c175a32371b295563b2f2a75b1e5795028015038efb2cf34",
 "docs.js": "d533f47e71d33df06d036bd2f3672b7871a25526515466d4917b3ff64dc2a50a",
 "f-ai.js": "5f013f2ad7e582d3527111e1d48c8098a056c703fe378eae4126ae3aa2ed1eb7",
 "f-alerts.js": "9ed56abe52d79ec39374d96269e8117950558f669ce433fbcaa4d26a3df89ea1",
 "f-ask.js": "01e7e83904864076d5485544142767556661fbe7463e26e7213eae92eb77207a",
 "f-autojr.js": "d35208b5dac0e9b1748a9d2b22cc36774bf99aa81a1dfe1a9d40cf2437dad9c8",
 "f-booking.js": "1b6d60ec86397d0c31398a14b794d299ea33a6e91b9b1ac30e728ba21ad847a6",
 "f-cal.js": "612c093047b5d1a658608abcb53f78cedf6f0c78496d4f16c2334949ff5c7896",
 "f-cam.js": "f138c017893de780e571872ede9c7ae4b49330289990d9d3c33f2d18dc8beef3",
 "f-card.js": "5ec488c47adf8664ba5f68a2c622364409a5448d6e83ff3b98aac91670de75e1",
 "f-change.js": "3e78db0487b4513c68bf7fe4445e99e95b73253586bf4627c4f5c37c6603b087",
 "f-check.js": "53fe212bca1938046013a8025c1adb0aed9ce7f3aed09193005d8587f78b7446",
 "f-clock.js": "f9d3b5df41bae482edc66f9238e13745f4ca1b90bea9127730a08156146ddb25",
 "f-day.js": "0b2ac6a8614a4a047a585c0a6af8b777d52f33505e29978c42b390d48b97b731",
 "f-depart.js": "290181c2411f59446ccbda82eebe6bb6455303f6d0aab5af3e38e9bc14aa4579",
 "f-docs.js": "3e4ff03bc78c962a4915915d194722f0c0ac9e6fa6020b56edb6b4a3661947e0",
 "f-export.js": "84b8ff98eb88c2e6a05b744519ea48f5da90d2385034d4621ab884fc3f8d0301",
 "f-fill.js": "9e877bb2b509f98fa46e4f47c72ed17be0f792565953d1e51587e2f867a49f71",
 "f-focus.js": "dea2fa4ebd4ca10f5f3bfb2e63dcf35943c03e79c6aa72d49fdadc29a2c49817",
 "f-forecast.js": "19d2d4737a96dd5b9107a1f71f045e20a0129f5264ad43b9973ec7909a1915db",
 "f-group.js": "29253c63a666d1ff32f1de3e8e726d189075a91456c763229c189add871a3ea2",
 "f-hours.js": "6ba44aa58234ab10194588c882bf3356be6c53fa6e5af1f7ca9c71ce9b9257bf",
 "f-hub.js": "3645fef369e2a173ae8136b7b93906ddb2a6b6906b1180cd204bbfa4eab535fd",
 "f-journal.js": "852e2862ad151121de0b966451c7d745fed6531be006a7a77bc0608a31533665",
 "f-library.js": "ce8e2c217730774f716a99c67a3bd0d832839ffc982fce764d8560165121bd7e",
 "f-likes.js": "bf6d703a3d15d61662d81bb93644af87a085dca02d302205864946eb1e6bf6e2",
 "f-live.js": "fa218a795af2258b30f4a1680813d46877854f7c902a5d192fe4e7806c7ffd74",
 "f-maint.js": "da059c70bedb4823df5d171783411b5bad69c1c83748182908fdb593c3763b8a",
 "f-memories.js": "2e9977183f97976d068f1963331032087c1bae0121a397ab44c204822e612a6d",
 "f-money.js": "9572b23b8ea65f931057ae6a3a09bec0b31eefbe7b2a4b287a68551f42420279",
 "f-motion.js": "1f485d07746eb67875d0c37422afaf71f24f0e0ab8d1fd78e63f91600d98cfe2",
 "f-near.js": "0c43e557e3a53439b20b30d74be22e17f4619326761f86dfc2fb8b5ccde3afb3",
 "f-net.js": "1d8334f3dbe6d980f6effabe9025f32f4cb4369214f0385b16733c21d2bf05a7",
 "f-next.js": "cf59517fd5ada241a4b884aad6be0479c4c1d2e9a3060473149dfed6bc803e27",
 "f-onboard.js": "970d21138df6736d428ba6f30566adc8792528010cf4d6975115265b94e2a4af",
 "f-pass.js": "6854f799f8d59bd9ec4a2c2fc20cd77ab3b8f3f1b700006864d31560f3ac87a0",
 "f-passport.js": "f2812a8096e3269ed528938f290fbf4fb404ef19671d92bc0d88485beaed0759",
 "f-phrase.js": "6ece7b234a9ee68e8bccd72df764aeffaff37275ec8d801cb466939b3690781b",
 "f-pick.js": "e6f23f26fa9066fea7dc757d222654ed174c5515e1e0574180eb1e9b7332c3ee",
 "f-planb.js": "05cd0fb0860ce2b8a8ccf4786cd4ee3ab6e9c5a7140616ec23af08cce4e48e91",
 "f-privacy.js": "7822e2ea7237cf23598fd9b4727da48c936a5158a7ff9567fe72adda4292b0eb",
 "f-rehearse.js": "026b84418f328f9e31ecf2d15a3d73f8bb5a6c2205100c84e6c737356f5da4d6",
 "f-report.js": "9f1d37f1762d367a790079a3d0b5c6f10f2b5f3431cb3614ef5c9b71b52d452c",
 "f-say.js": "4172ed86a96e02189b84b32c8dcfd2955862386d66005723d6a7d7db1496de8f",
 "f-seats.js": "81799b47eefae8498fec9f44471069fe9f64a5355146d735210f9cc0cc222157",
 "f-secure.js": "b622c6e280398b74da7da6f4a298d6944b090406feb8fc03408952c89c54b715",
 "f-server.js": "2efee8be72e658c637cbc2405d217ba097a356cecb0ec710008aaadfd182469f",
 "f-smart.js": "b2567387129815e37bdfd23614502f40d920ec15e8769ea99002648435cb7bef",
 "f-start.js": "59425d29f3acd79c284f134d99047c1cd2b942255d0be32e3675fabfe82b9c4f",
 "f-swipe.js": "cc7050f351b997232356de26ab67f829f962a22de49d4226efe901fc0a1f5eae",
 "f-sync.js": "3b55c6e88b1dd29136f0d58631159c484a764c79c09a33fb6f4b2e8e4eb8506b",
 "f-sys.js": "b6fc0b994d72aa4da7c67a52d632e8f6a199bce8ea4b03fd5b5b5ea1c57c077d",
 "f-times.js": "b5d793a3bfade95be70bf31acac4b95b31a3a100aedad8a261fa231baf27fb27",
 "f-today.js": "4f947d323afde33a4d40c8a2be0f063187009c54d20ec0dfaf21c39ba121b103",
 "f-tools.js": "af07575b0d69f692c58e56ed07750e6c583d18d151a96807ffa413ca6eb9c63e",
 "f-tripgen.js": "ffa8a562e04789747145f952f92eea4ad67feb0efe8cc9047c99f92db597a37a",
 "f-update.js": "918ca3d591d0afe777facc5ac806499c8e5fdde176bf1ba5b9818fb32100591d",
 "f-weather.js": "bc74fe0815745197a0f88c5ab5f0b41ddb0ea3d7a7986a6ea3c2b1655c899c5c",
 "f-web.js": "92286d890589939abcd939168dacd613521031e81f95e1e0515f1f7a9aa21075",
 "f-win.js": "d82ac266053f0440875173f32ec44774291c40c4833d71a58291d15ab89f5b28",
 "f-wish.js": "59967af8b013cd78450abe8b66919d7f2b6fa5a66368d18e1be45dcf08f9443d",
 "f-wizard.js": "5168e408dab690ebff379d9b732d1504bea8fe691fb37eb1919edca568154fa2",
 "files.js": "7f47282a8a85c45e23e33a184849d45e397384ce010e639fc1b9485ca223f297",
 "fonts/archivo.woff2": "6bfc889db9c719a12d301168c98520a888b2f43c8ac7986ce4b3221d2131bd66",
 "fonts/greek.woff2": "15dbe35dfe184bee67416cdd560cf03512a706677f63f93e3124081dff1619e6",
 "i18n-de.js": "56415029147382627a2a69dfef9456aa12a7bbff30fc6c12ccc3712c1e471d25",
 "i18n-es.js": "7931fa3de37f2499c2d279129b4b94f0c7ba19ee513f8c51426bb489fb2455ea",
 "i18n-it.js": "1c6b09a4002310a7e4a2eed02b11b18cb9c61145e8089697ee6eee8c2892ceb0",
 "i18n.js": "0a96056dc7ac9fee3ff9022dcf0ec034f598f266b7c9b26730fd9bcd9e219fbe",
 "index.html": "5f664d616912cb91639b2c5d028992a5d0707c0f0c1167e184f56f88b1c7feca",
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
 "map.js": "21803e69d8c9daaf4bf178058ef60218a1ae0232e495f8b6bf9565edaf168949",
 "photos.js": "53c3dfa099f035ba905096b1a4eb99ebf1b90018b0583bd94204a1b0d77200ce",
 "rail-rules.js": "783389ec6ed6569ce3e44a379256b3014d7f6f120f8e97cc92c3d68df7f3ff02",
 "sources.js": "2b013d2cba55a49917bc48552be71dc0ea7ae60c5183e96757a52175b29a5c6f",
 "style.css": "6c523bd213bb8be359e35d798eacf734e8f5cce0923cc6f826ecf63e8ea6611d",
 "version.js": "343e7220568c6fd5960ea072febc96e8371e64b6c499c33cdf6ecf824ca5ce14",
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
