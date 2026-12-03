/* Pravadh Labs — Early Access Program form (eap.html).
 *
 * Main route: Pravadh SI public intake
 *   GET  https://pravadhsi.pravadhlabs.com/api/public/eap/captcha       -> { question, token }
 *   POST https://pravadhsi.pravadhlabs.com/api/public/eap/applications  -> { ok, reference, duplicate? } | { ok:false, error, field }
 *   SI stores the application, creates/links the lead, and emails the super admin.
 *
 * Backup route: if SI can't be reached (network error, timeout, 5xx), the application is sent
 * to Netlify Forms as "eap-backup" (hidden form at the bottom of eap.html), which emails the
 * address set in Netlify → Forms → Form notifications. Validation errors from SI (4xx) are
 * shown to the visitor and never fall back.
 *
 * On success the details are kept in sessionStorage('pravadh-eap-thanks') and the visitor goes
 * to /eap-thank-you, which reads them.
 */
(function () {
  var SI = 'https://pravadhsi.pravadhlabs.com/api/public/eap';
  var TIMEOUT_MS = 15000;

  var form = document.getElementById('eapForm');
  if (!form) return;
  var status = document.getElementById('eapStatus');
  var qEl = document.getElementById('captchaQuestion');
  var answerEl = document.getElementById('captchaAnswer');
  var refreshBtn = document.getElementById('captchaRefresh');
  var submitBtn = form.querySelector('button[type="submit"]');

  var loadedAt = Date.now();
  var captcha = null;        // { token } from SI, or { local: n } when SI is down
  var busy = false;

  function setStatus(msg, isError) {
    status.textContent = msg || '';
    status.classList.toggle('is-error', !!isError);
  }

  function fetchWithTimeout(url, opts) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var t = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : null;
    opts = opts || {};
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(url, opts).then(function (r) { if (t) clearTimeout(t); return r; },
                                 function (e) { if (t) clearTimeout(t); throw e; });
  }

  // ---- Captcha ------------------------------------------------------------------
  function localSum() {
    var a = 1 + Math.floor(Math.random() * 9), b = 1 + Math.floor(Math.random() * 9);
    captcha = { local: a + b };
    qEl.textContent = 'What is ' + a + ' + ' + b + '?';
  }
  function loadCaptcha() {
    qEl.textContent = 'loading…';
    answerEl.value = '';
    return fetchWithTimeout(SI + '/captcha', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        if (!d || !d.token || !d.question) throw new Error('bad captcha');
        captcha = { token: d.token };
        qEl.textContent = d.question;
      })
      .catch(function () { localSum(); });   // SI down: local sum, application goes to the backup
  }
  if (refreshBtn) refreshBtn.addEventListener('click', function () { loadCaptcha(); answerEl.focus(); });

  // ---- Validation (SI checks again on the server) --------------------------------
  var NAME_RE = /^[\p{L}\s.'-]{2,80}$/u;
  function val(name) { var el = form.elements[name]; return el ? String(el.value || '').trim() : ''; }
  function products() {
    return Array.prototype.map.call(form.querySelectorAll('input[name="products"]:checked'), function (i) { return i.value; });
  }
  function clearInvalid() {
    Array.prototype.forEach.call(form.querySelectorAll('.is-invalid'), function (el) { el.classList.remove('is-invalid'); });
  }
  function invalid(fieldName, msg) {
    var el = fieldName === 'products' ? form.querySelector('input[name="products"]') : form.elements[fieldName];
    if (fieldName === 'products') {
      Array.prototype.forEach.call(form.querySelectorAll('input[name="products"]'), function (i) { i.classList.add('is-invalid'); });
    } else if (el && el.classList) {
      el.classList.add('is-invalid');
    }
    setStatus(msg, true);
    if (el && el.focus) el.focus();
    return false;
  }
  form.addEventListener('input', function (e) {
    if (e.target && e.target.classList) e.target.classList.remove('is-invalid');
    if (e.target && e.target.name === 'products') clearInvalid();
  });

  function validate() {
    clearInvalid();
    if (!NAME_RE.test(val('fullName'))) return invalid('fullName', 'Please enter your full name.');
    if (val('role').length < 2) return invalid('role', 'Please enter your role or title.');
    var email = val('email');
    if (!window.PravadhEmail || !window.PravadhEmail.isBusinessEmail(email)) {
      return invalid('email', window.PravadhEmail ? window.PravadhEmail.message : 'Please use a company email.');
    }
    if (val('company').length < 2) return invalid('company', 'Please enter your company name.');
    var site = val('website');
    if (site && !/^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(site)) return invalid('website', 'Please enter a valid website, or leave it empty.');
    if (!val('companySize')) return invalid('companySize', 'Choose a company size.');
    if (val('country').length < 2) return invalid('country', 'Please enter your country.');
    var phone = val('phone');
    if (phone && !/^\+?[0-9\s().-]{6,25}$/.test(phone)) return invalid('phone', 'Please enter a valid phone number, or leave it empty.');
    if (!products().length) return invalid('products', 'Choose at least one product.');
    var ch = val('challenge');
    if (ch.length < 20 || ch.split(/\s+/).length < 4) return invalid('challenge', 'Tell us a little more about the problem you want to solve (a few sentences).');
    if (!val('timeline')) return invalid('timeline', 'Choose when you would start.');
    if (!/^\d{1,3}$/.test(val('captchaAnswer'))) return invalid('captchaAnswer', 'Please answer the quick check.');
    if (!form.elements.consent.checked) return invalid('consent', 'Please confirm we can contact you about your application.');
    return true;
  }

  // ---- Sending --------------------------------------------------------------------
  function attribution() {
    try { return window.PravadhAttribution ? window.PravadhAttribution.get() : null; } catch (e) { return null; }
  }

  function payload() {
    var picked = products();
    var sent = picked.filter(function (p) { return p !== 'pravadh-ix'; });
    var tools = val('currentTools');
    // SI's intake doesn't list Pravadh IX yet: pass the interest along in the notes.
    if (picked.indexOf('pravadh-ix') !== -1) {
      tools = (tools ? tools + ' · ' : '') + 'Also interested in: Pravadh IX';
      if (!sent.length) sent = ['not-sure'];
    }
    var site = val('website');
    if (site && !/^https?:\/\//i.test(site)) site = 'https://' + site;
    var a = attribution();
    return {
      program: 'EAP',
      hp: val('companyFax'),
      captcha_token: captcha && captcha.token,
      captcha_answer: val('captchaAnswer'),
      source: a ? a.source : 'website',
      first_source: a ? a.first_source : 'website',
      attribution: a ? a.detail : null,
      applicant: {
        full_name: val('fullName'),
        email: val('email').toLowerCase(),
        company: val('company'),
        company_website: site,
        role: val('role'),
        company_size: val('companySize'),
        country: val('country'),
        phone: val('phone')
      },
      application: {
        products: sent,
        challenge: val('challenge'),
        current_tools: tools,
        timeline: val('timeline'),
        consent: form.elements.consent.checked === true
      },
      _picked: picked
    };
  }

  function sendToSI(body) {
    var clean = Object.assign({}, body); delete clean._picked;
    return fetchWithTimeout(SI + '/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(clean)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.status >= 500) { var e = new Error('HTTP ' + r.status); e.unreachable = true; throw e; }
        return { status: r.status, data: d || {} };
      });
    }, function (err) { err.unreachable = true; throw err; });
  }

  function sendToBackup(body) {
    var a = body.applicant, p = body.application;
    var lines = [
      'EAP application (backup route — Pravadh SI was unreachable)',
      '',
      'Name: ' + a.full_name,
      'Email: ' + a.email,
      'Role: ' + a.role,
      'Company: ' + a.company + (a.company_website ? ' — ' + a.company_website : ''),
      'Size: ' + a.company_size,
      'Country: ' + a.country,
      'Phone: ' + (a.phone || '—'),
      'Products: ' + body._picked.join(', '),
      'Timeline: ' + p.timeline,
      'Current tools: ' + (p.current_tools || '—'),
      'Source: ' + body.source + ' (first: ' + body.first_source + ')',
      '',
      'Challenge:',
      p.challenge
    ];
    var data = new URLSearchParams();
    data.append('form-name', 'eap-backup');
    data.append('subject', 'EAP application: ' + a.company + ' (backup)');
    data.append('name', a.full_name);
    data.append('email', a.email);
    data.append('company', a.company);
    data.append('message', lines.join('\n'));
    data.append('bot-field', '');
    return fetchWithTimeout('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: data.toString()
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return true; });
  }

  function done(body, ref, duplicate, route) {
    try { window.gtag && window.gtag('event', 'generate_lead', { send_to: 'G-47YMCNDQP0', app: 'website', form_name: 'eap', route: route }); } catch (e) { /* best-effort */ }
    try {
      sessionStorage.setItem('pravadh-eap-thanks', JSON.stringify({
        name: body.applicant.full_name, products: body._picked, ref: ref || '', duplicate: !!duplicate
      }));
    } catch (e) { /* ignore */ }
    try { var em = JSON.parse(localStorage.getItem('emie-v1') || '{}'); em.submitted = true; localStorage.setItem('emie-v1', JSON.stringify(em)); } catch (e) { /* ignore */ }
    window.location.href = '/eap-thank-you';
  }

  function finish() { busy = false; if (submitBtn) submitBtn.disabled = false; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    if (!validate()) return;
    var body = payload();

    // Honeypot / too-fast submit: pretend it worked, send nothing.
    if (body.hp || Date.now() - loadedAt < 3000) { setStatus('Thanks — your application has been received.'); form.reset(); return; }

    busy = true;
    if (submitBtn) submitBtn.disabled = true;
    setStatus('Sending your application…');

    // SI was down when the page loaded: check the local sum and go straight to the backup.
    if (!captcha || captcha.local != null) {
      if (!captcha || parseInt(body.captcha_answer, 10) !== captcha.local) {
        finish(); localSum();
        return invalid('captchaAnswer', "That answer isn't right. Here's a new question.");
      }
      return sendToBackup(body).then(function () { done(body, '', false, 'backup'); })
        .catch(function () { finish(); setStatus('Something went wrong sending your application. Please try again, or email inquire@pravadhlabs.com.', true); });
    }

    sendToSI(body).then(function (res) {
      var d = res.data;
      if (res.status >= 200 && res.status < 300 && d.ok) return done(body, d.reference, d.duplicate, 'si');
      finish();
      if (res.status === 429) return setStatus(d.error || 'Too many attempts. Please wait a few minutes and try again.', true);
      if (d.field === 'captcha' || /captcha/i.test(d.error || '')) {
        loadCaptcha();
        return invalid('captchaAnswer', d.error || "That answer isn't right. Here's a new question.");
      }
      // A field problem: show it next to the field; the captcha token is now used, so get a new one.
      loadCaptcha();
      var map = { fullName: 'fullName', email: 'email', company: 'company', website: 'website', role: 'role',
                  companySize: 'companySize', country: 'country', phone: 'phone', products: 'products',
                  challenge: 'challenge', timeline: 'timeline', consent: 'consent' };
      if (d.field && map[d.field]) return invalid(map[d.field], d.error || 'Please check this field.');
      setStatus(d.error || 'Please check the form and try again.', true);
    }).catch(function (err) {
      if (!err || !err.unreachable) { finish(); return setStatus('Something went wrong. Please try again, or email inquire@pravadhlabs.com.', true); }
      // SI unreachable: send the same application to the Netlify backup.
      sendToBackup(body).then(function () { done(body, '', false, 'backup'); })
        .catch(function () { finish(); setStatus('We could not send your application right now. Please try again in a minute, or email inquire@pravadhlabs.com.', true); });
    });
  });

  loadCaptcha();
})();
