(() => {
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

  const ENDPOINT = 'https://formsubmit.co/ajax/info@zeslabs.com';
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
      const data = Object.fromEntries(new FormData(form));
      data.form = form.dataset.form;
      if (form.querySelector('[name=sms_consent]') && !data.sms_consent) data.sms_consent = 'No';
      if (data.sms_consent && data.sms_consent !== 'No') data.sms_consent_time = new Date().toISOString();
      try {
        const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        status.textContent = form.dataset.form === 'partner'
          ? 'Thanks. Your inquiry is in, and we will reply within 2 business days.'
          : "You're on the list. We'll email you when ZES Labs opens in your state.";
      } catch (err) {
        status.innerHTML = 'Something went wrong. Please email <a href="mailto:info@zeslabs.com">info@zeslabs.com</a>.';
      } finally { submit.disabled = false; }
    });
  });
})();
