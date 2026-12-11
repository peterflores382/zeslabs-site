(() => {
  if (location.protocol === 'http:' && /(^|\.)zeslabs\.com$/.test(location.hostname)) { location.replace('https:' + location.href.substring(5)); return; }
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('mobile-nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
    }));
  }
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  const SB_URL = 'https://zeaiasogdlheumxobltz.supabase.co/rest/v1/';
  const SB_KEY = 'sb_publishable_YUjE4PtpFSzXtDY-VoKp4Q_12cI3zjE'; // publishable key: insert-only on two tables, cannot read anything
  const TABLES = { waitlist: 'waitlist', partner: 'partner_inquiries' };
  // Record where a visitor came from (UTM tags, QR routes, referrer). Marketing data only, never health information.
  try {
    const q = new URLSearchParams(location.search);
    const src = ['utm_source','utm_medium','utm_campaign','code'].map(k => q.get(k) ? k + '=' + q.get(k) : '').filter(Boolean).join('&') || (document.referrer ? 'ref=' + document.referrer : 'direct');
    document.querySelectorAll('input[name=source]').forEach(i => { i.value = src.slice(0, 200); });
  } catch (e) {}
  document.querySelectorAll('form[data-form]').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const status = form.querySelector('.form-status');
      let ok = true;
      form.querySelectorAll('[required]').forEach(f => {
        const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
        f.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad) ok = false;
      });
      const phone = form.querySelector('[name=phone]'), sms = form.querySelector('[name=sms_consent]');
      if (phone && sms) {
        const digits = phone.value.replace(/\D/g, '');
        const badPhone = (sms.checked || digits) && !(digits.length === 10 || (digits.length === 11 && digits[0] === '1'));
        phone.setAttribute('aria-invalid', badPhone ? 'true' : 'false');
        if (badPhone) { ok = false; }
      }
      if (!ok) { status.textContent = 'Please fill in the highlighted fields.'; return; }
      if (form.querySelector('[name=_honey]').value) return;
      const submit = form.querySelector('[type=submit]');
      submit.disabled = true; status.textContent = 'Sending…';
      const raw = Object.fromEntries(new FormData(form));
      const kind = form.dataset.form;
      const clip = (v, n) => (v == null ? null : String(v).trim().slice(0, n) || null);
      let row;
      if (kind === 'partner') {
        row = { name: clip(raw.name, 150), company: clip(raw.company, 200), email: clip(raw.email, 254), partner_type: clip(raw.partner_type, 100), message: clip(raw.message, 4000), source: clip(raw.source, 200) };
      } else {
        const consent = !!form.querySelector('[name=sms_consent]:checked');
        const digits = (raw.phone || '').replace(/\D/g, '');
        const consentText = consent ? clip(form.querySelector('.consent span').textContent.replace(/\s+/g, ' '), 1000) : null;
        row = { first_name: clip(raw.first_name, 100), email: clip(raw.email, 254), state: clip(raw.state, 50), phone: digits ? clip(digits.length === 11 ? digits.slice(1) : digits, 30) : null,
                sms_consent: consent && !!digits, sms_consent_at: consent && digits ? new Date().toISOString() : null, sms_consent_text: consent && digits ? consentText : null, source: clip(raw.source, 200), form: 'waitlist' };
      }
      try {
        const res = await fetch(SB_URL + TABLES[kind === 'partner' ? 'partner' : 'waitlist'], { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) });
        if (!res.ok && res.status !== 409) throw new Error(res.status); // 409 = this email is already on the list
        form.reset();
        status.textContent = kind === 'partner'
          ? 'Thanks. Your inquiry is in, and we will reply within 2 business days.'
          : "You're in. We'll email your ZES Labs intake link and launch offer code ZESLAUNCH as soon as intake opens in your state.";
      } catch (err) {
        status.innerHTML = 'Something went wrong. Please email <a href="mailto:info@zeslabs.com">info@zeslabs.com</a>.';
      } finally { submit.disabled = false; }
    });
  });
})();
