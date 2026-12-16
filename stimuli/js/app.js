/* Tendwell therapist profile + digital human sample session.
   The page shell sets <body data-therapist="ethan|olivia">. URL parameters:
     ?DH=0  conventional profile (default)       ?DH=1  profile + "Talk to my digital human"
     ?APIkey, ?meta_participant_id, ?conversational_context  (from Qualtrics; used only by the DH session)
   With DH=1 the sample session is the #session view of the same page; with DH=0 it cannot be opened.
   Key events are posted to a parent window (e.g. Qualtrics) as {source:'tendwell', event, therapist, DH}. */
(function () {
  'use strict';

  const { brand, SHARED, DH: DH_SERVICE, THERAPISTS } = window.TENDWELL;
  const therapistId = document.body.dataset.therapist;
  const t = THERAPISTS[therapistId];
  if (!t) { document.body.textContent = 'Unknown therapist: ' + therapistId; return; }

  const params = new URLSearchParams(location.search);
  const getParam = k => params.get(k) ?? params.get(k.toLowerCase()) ?? params.get(k.toUpperCase());
  const dhEnabled = getParam('DH') === '1';
  const n = t.first;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = id => document.getElementById(id);
  const list = (items, cls) => '<ul class="' + cls + '">' + items.map(i => '<li>' + esc(i) + '</li>').join('') + '</ul>';

  function emit(event, extra) {
    if (window.parent === window) return;
    window.parent.postMessage(Object.assign({ source: 'tendwell', event, therapist: therapistId, DH: dhEnabled ? 1 : 0 }, extra || {}), '*');
  }

  /* ---------- Availability (relative to today, identical for both therapists) ---------- */
  const fmtDay = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const days = SHARED.slots.map((times, i) => {
    const d = new Date(); d.setDate(d.getDate() + 1 + i);
    return { label: fmtDay(d), times };
  });

  /* ---------- Icons ---------- */
  const I = {
    logo: '<svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="var(--accent)"/><path d="M9 23c0-8 6-13 15-13 0 8-6 13-15 13z" fill="#F4EFE6"/><path d="M9.5 22.5L18 14" stroke="var(--accent)" stroke-width="1.5" stroke-linecap="round"/></svg>',
    video: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
    sparkle: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    user: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
    chevron: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
  };

  /* ---------- Markup ---------- */
  const header = `
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="#" data-action="home" aria-label="${esc(brand.name)} home">${I.logo}<span>${esc(brand.name.toLowerCase())}</span></a>
      <nav class="nav" aria-label="Main">
        <a href="#" data-action="noop">Find a therapist</a>
        <a href="#" data-action="noop">How it works</a>
        <a href="#" data-action="noop">Insurance</a>
        <a href="#" data-action="noop">For providers</a>
      </nav>
      <button type="button" class="login" data-action="noop">Log in ${I.user}</button>
    </div>
  </header>`;

  const dhCard = !dhEnabled ? '' : `
      <section class="dh-card" aria-labelledby="dhTitle">
        <div class="dh-card-text">
          <p class="eyebrow">${I.sparkle} AI preview · about 3 minutes</p>
          <h2 id="dhTitle">Talk to my digital human</h2>
          <p>I’ve created an AI-powered digital version of myself so you can get a feel for what talking with me is like before you book. It’s modeled on my therapeutic approach and the way I communicate, and I’ve personally reviewed it. It isn’t me and it isn’t therapy, just a short sample conversation to help you decide whether we’d be a good fit.</p>
          <div class="dh-actions">
            <button type="button" class="btn btn-primary btn-attention" data-action="open-dh">${I.video} Talk to my digital human</button>
            <span class="fine">Your browser may ask for microphone access.</span>
          </div>
        </div>
      </section>`;

  const booking = `
        <div class="booking" id="booking" aria-labelledby="bookingTitle">
          <p class="booking-label" id="bookingTitle">Schedule ${SHARED.sessionMinutes}-minute session</p>
          <p class="price"><strong>$${SHARED.price}</strong> per session</p>
          <p class="booking-sub">${I.video} Video session · Next available ${esc(days[0].label)}</p>
          <label class="field-label" for="insurance">Insurance</label>
          <div class="select-wrap">
            <select id="insurance">
              <option value="" selected>Select your insurance</option>
              ${SHARED.insurance.map(i => '<option>' + esc(i) + '</option>').join('')}
              <option>I’ll pay out of pocket</option>
            </select>${I.chevron}
          </div>
          <div class="slots" id="slots">
            ${days.map((d, di) => `
            <p class="slot-day">${esc(d.label)}</p>
            <div class="slot-row">${d.times.map((tm, ti) => `<button type="button" class="slot" data-slot="${di}-${ti}">${esc(tm)}</button>`).join('')}</div>`).join('')}
          </div>
          <p class="tz">${esc(SHARED.timeZoneLabel)}</p>
          <button type="button" class="btn btn-primary btn-block" data-action="book">Book session</button>
          <p class="booking-hint" id="bookingHint" role="status"></p>
        </div>`;

  const profile = `
  <main id="profileView" class="wrap profile">
    <div class="profile-main">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#" data-action="noop">Therapists</a><span>›</span><a href="#" data-action="noop">${esc(SHARED.state)}</a><span>›</span><span>${esc(t.name)}</span></nav>
      <h1 class="name">${esc(t.name)}</h1>
      <p class="meta">
        <span>${esc(SHARED.credentials)} (${esc(t.pronouns)})</span>
        <span>${esc(SHARED.experience)}</span>
        <span class="meta-icon">${I.video} Virtual sessions</span>
      </p>
      <section class="block" aria-labelledby="aboutTitle">
        <h2 id="aboutTitle">About me</h2>
        ${t.about.map(p => '<p>' + esc(p) + '</p>').join('')}
      </section>
      ${dhCard}
      <section class="block" aria-labelledby="specTitle">
        <h2 id="specTitle">Specialties</h2>
        ${list(SHARED.specialties, 'chips')}
      </section>
      <div class="facts">
        <section aria-labelledby="servesTitle"><h2 id="servesTitle">Serves</h2>${list(SHARED.serves, 'plain')}</section>
        <section aria-labelledby="licTitle"><h2 id="licTitle">Licensed in</h2>
          <ul class="plain"><li>${esc(SHARED.state)}<span class="sub">${esc(SHARED.credentialLong)}<br>License ${esc(t.license)}</span></li></ul></section>
        <section aria-labelledby="insTitle"><h2 id="insTitle">Accepted insurance</h2>${list(SHARED.insurance.concat('Self-pay: $' + SHARED.price + ' per session'), 'plain')}</section>
      </div>
    </div>
    <aside class="profile-side">
      <figure class="portrait"><img src="${esc(t.photo)}" alt="Photo of ${esc(t.name)}"></figure>
      ${booking}
    </aside>
  </main>
  <div class="mobile-bar" aria-hidden="true">
    <div><strong>$${SHARED.price}</strong> per session<span>${SHARED.sessionMinutes}-minute video session</span></div>
    <button type="button" class="btn btn-primary" data-action="scroll-book" tabindex="-1">Book session</button>
  </div>`;

  const session = !dhEnabled ? '' : `
  <main id="sessionView" class="wrap session" hidden>
    <button type="button" class="back-link" data-action="back">${I.back} Back to ${esc(n)}’s profile</button>
    <div class="session-head">
      <h1>Sample conversation with ${esc(n)}’s digital human</h1>
      <p class="muted">A short AI preview of ${esc(n)}’s approach and communication style.</p>
    </div>
    <div class="session-grid">
      <section class="stage-card" aria-label="Digital human">
        <div class="stage-bar">
          <span class="status" id="dhStatus"><i></i><span id="dhStatusText">Connecting…</span></span>
          <span class="timer" aria-live="off"><span class="timer-label">Sample session</span> <span id="dhTimer">${Math.floor(DH_SERVICE.sessionSeconds / 60)}:${String(DH_SERVICE.sessionSeconds % 60).padStart(2, '0')}</span></span>
        </div>
        <div class="stage" id="dhStage"></div>
      </section>
      <aside class="session-side">
        <div class="mini">
          <img src="${esc(t.photo)}" alt="">
          <div><p class="mini-name">${esc(t.name)}</p><p class="mini-sub">${esc(SHARED.credentials)} · <span class="ai-pill">AI digital human</span></p></div>
        </div>
        <p class="disclosure">This is an AI representation of ${esc(n)}, not ${esc(n)} in person. ${esc(n)} created and reviewed it to give you a brief demonstration of ${esc(n)}’s approach and communication style. It can’t provide therapy or clinical advice, and this conversation isn’t shared with ${esc(n)}.</p>
        <div id="sidePrompts">
          <h2 class="side-title">Things you could ask</h2>
          ${list(SHARED.dhQuestions, 'prompts')}
        </div>
        <div id="sideEnd" class="side-end" hidden>
          <h2 class="side-title">${I.check} Your sample session has ended</h2>
          <p>Thanks for trying a conversation with ${esc(n)}’s digital human. If it felt like a good fit, you can book a ${SHARED.sessionMinutes}-minute session with ${esc(n)}.</p>
          <button type="button" class="btn btn-primary btn-block" data-action="book-from-session">Book a session with ${esc(n)}</button>
          <button type="button" class="btn btn-ghost btn-block" data-action="back">Back to profile</button>
        </div>
        <button type="button" class="btn btn-outline btn-block" id="endBtn" data-action="end">End sample session</button>
        <p class="fine">If you’re in crisis, call or text 988 or dial 911.</p>
      </aside>
    </div>
  </main>`;

  const footer = `
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <span>© ${new Date().getFullYear()} ${esc(brand.company)}</span>
      <span class="footer-links"><a href="#" data-action="noop">Privacy</a><a href="#" data-action="noop">Terms</a><a href="#" data-action="noop">Help</a></span>
      <span>If you’re in crisis, call or text 988 or dial 911.</span>
    </div>
  </footer>`;

  const modal = `
  <dialog id="bookDialog" class="dialog" aria-labelledby="bookDialogTitle">
    <form method="dialog">
      <img class="dialog-photo" src="${esc(t.photo)}" alt="">
      <h2 id="bookDialogTitle">Book a session with ${esc(n)}</h2>
      <p class="dialog-when" id="bookDialogWhen"></p>
      <p class="dialog-sub">${SHARED.sessionMinutes}-minute video session · $${SHARED.price}</p>
      <p class="dialog-note">Online booking isn’t available in this preview. No appointment has been made.</p>
      <button class="btn btn-primary btn-block" value="close">Done</button>
    </form>
  </dialog>`;

  document.title = t.name + ', ' + SHARED.credentials + ' | ' + brand.name;
  document.body.innerHTML = header + profile + session + footer + modal;
  document.body.dataset.dh = dhEnabled ? '1' : '0';

  /* ---------- Booking ---------- */
  let selectedSlot = null;
  $('slots').addEventListener('click', e => {
    const b = e.target.closest('.slot'); if (!b) return;
    document.querySelectorAll('.slot[aria-pressed="true"]').forEach(x => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    const [di, ti] = b.dataset.slot.split('-').map(Number);
    selectedSlot = days[di].label + ' at ' + days[di].times[ti];
    $('bookingHint').textContent = '';
  });
  function book(origin) {
    if (!selectedSlot) {
      showView('profile');
      $('booking').scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('bookingHint').textContent = 'Select a time to continue.';
      emit('book_click', { origin, slot: null });
      return;
    }
    $('bookDialogWhen').textContent = selectedSlot + ' (CT)';
    $('bookDialog').showModal();
    emit('book_click', { origin, slot: selectedSlot });
  }

  /* ---------- Digital human session (DH=1 only) ---------- */
  let timerId = null, endedState = null;

  function buildDhUrl() {
    const apiKey = (getParam('APIkey') || '').trim();
    if (!t.dhPersona) { console.error('Digital Human: no persona configured for ' + therapistId); return null; }
    if (!apiKey) { console.error('Digital Human: URL parameter "APIkey" is missing.'); return null; }
    const url = new URL(DH_SERVICE.base);
    url.searchParams.set('persona', t.dhPersona);
    url.searchParams.set('api_key', apiKey);
    DH_SERVICE.forward.forEach(k => {
      const v = params.get(k);
      if (v !== null && v.trim() !== '') url.searchParams.set(k, v);
      else console.warn('Digital Human: URL parameter "' + k + '" is missing; not forwarded.');
    });
    return url.toString();
  }

  function setStatus(state, text) { $('dhStatus').dataset.state = state; $('dhStatusText').textContent = text; }
  const fmtTime = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  function startSession() {
    stopSession();
    endedState = null;
    $('sidePrompts').hidden = false; $('sideEnd').hidden = true; $('endBtn').hidden = false;
    $('dhTimer').textContent = fmtTime(DH_SERVICE.sessionSeconds);
    const stage = $('dhStage'); stage.innerHTML = '';
    const src = buildDhUrl();
    if (!src) {
      setStatus('error', 'Unavailable');
      stage.innerHTML = '<p class="stage-msg">The digital human is not available right now. Please try again later.</p>';
      $('endBtn').hidden = true;
      return;
    }
    setStatus('connecting', 'Connecting…');
    const f = document.createElement('iframe');
    f.id = 'dhFrame';
    f.title = 'Digital human of ' + t.name;
    f.allow = 'camera; microphone; autoplay; fullscreen';
    f.allowFullscreen = true;
    f.addEventListener('load', () => { if (!endedState && timerId === null) startTimer(); }, { once: true });
    f.src = src;
    stage.appendChild(f);
    emit('dh_open');
  }

  function startTimer() {
    setStatus('live', 'Live');
    let left = DH_SERVICE.sessionSeconds;
    timerId = setInterval(() => {
      left -= 1;
      $('dhTimer').textContent = fmtTime(Math.max(left, 0));
      if (left <= 0) { clearInterval(timerId); timerId = null; finishSession('timeup'); }
    }, 1000);
  }

  // timeup: the service ends the conversation itself, so the stream is left in place.
  // user: the participant ended early, so the embed is unloaded (closes microphone/camera).
  function finishSession(reason) {
    if (endedState) return;
    endedState = reason;
    if (timerId !== null) { clearInterval(timerId); timerId = null; }
    setStatus('ended', 'Session ended');
    if (reason === 'user') {
      $('dhStage').innerHTML = '<div class="stage-msg"><p class="stage-msg-title">Sample session ended</p><p>Thanks for talking with ' + esc(n) + '’s digital human.</p></div>';
    }
    $('sidePrompts').hidden = true; $('sideEnd').hidden = false; $('endBtn').hidden = true;
    emit('dh_end', { reason });
  }

  function stopSession() {
    if (timerId !== null) { clearInterval(timerId); timerId = null; }
    const stage = $('dhStage'); if (stage) stage.innerHTML = '';
  }

  /* ---------- Views (profile <-> #session) ---------- */
  let current = null;
  function showView(view) {
    if (view === 'session' && !dhEnabled) view = 'profile';
    if (view === current) return;
    const leaving = current;
    current = view;
    $('profileView').hidden = view !== 'profile';
    document.querySelector('.mobile-bar').hidden = view !== 'profile';
    if (dhEnabled) $('sessionView').hidden = view !== 'session';
    if (view === 'session') startSession();
    else if (leaving === 'session') { if (!endedState) emit('dh_leave'); stopSession(); }
    window.scrollTo(0, 0);
  }
  function route() { showView(location.hash === '#session' ? 'session' : 'profile'); }
  function navigate(view) {
    const url = location.pathname + location.search + (view === 'session' ? '#session' : '');
    history.pushState(null, '', url);
    route();
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-action]'); if (!a) return;
    const action = a.dataset.action;
    if (action === 'noop' || action === 'home') { e.preventDefault(); return; }
    if (action === 'open-dh') navigate('session');
    else if (action === 'back') navigate('profile');
    else if (action === 'end') finishSession('user');
    else if (action === 'book') book('profile');
    else if (action === 'book-from-session') { navigate('profile'); book('session'); }
    else if (action === 'scroll-book') $('booking').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  window.addEventListener('popstate', route);

  if (!dhEnabled && location.hash === '#session') history.replaceState(null, '', location.pathname + location.search);
  route();
  emit('view', { view: current });
})();
