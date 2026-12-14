// Login, registration and the valuation form, connected to Supabase.
// Replace the two values below with your own project's URL and public (anon) key if you move to another project.
const SUPABASE_URL = 'https://gjdpjrcejbdfkrfxfgaa.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdqZHBqcmNlamJkZmtyZnhmZ2FhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4NTM4MjgsImV4cCI6MjExMjQyOTgyOH0.hkHlMpvwjD57pNo38-puhz3Sv1_bGVmFdzrmAiF1sG8';

const $ = (s) => document.querySelector(s);
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const msg = (el, text, ok) => { if (!el) return; el.textContent = text || ''; el.style.display = text ? 'block' : 'none'; el.dataset.ok = ok ? '1' : ''; };
const err = (form, name, text) => { const s = form.querySelector('[data-err="' + name + '"]'); if (s) s.textContent = text || ''; };
const friendly = (e) => {
  const m = (e && e.message) || '';
  const c = e && e.code;
  if (!e || /failed to fetch|networkerror|load failed|network request failed/i.test(m) || e.status === 0 || e.status >= 500) return 'We could not reach the account service. Please try again in a moment.';
  if (/invalid login credentials/i.test(m)) return 'Incorrect email or password.';
  if (/email not confirmed/i.test(m)) return 'Please confirm your email address first. Check your inbox for the confirmation link.';
  if (c === 'over_email_send_rate_limit' || /rate limit|too many/i.test(m)) return 'Too many attempts. Please wait a few minutes and try again.';
  if (/not authorized|cannot be used|not allowed/i.test(m)) return 'The account service cannot send email to this address yet. Please contact us.';
  if (/already registered|already been registered|already exists/i.test(m)) return 'This email is already registered. Please sign in.';
  return m || 'Something went wrong. Please try again.';
};

const guest = $('#m-guest'), user = $('#m-user'), vs = $('#val-send');
let sb = null;
if (guest || vs) {
  try {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
    sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch (e) { sb = null; }
}
if (guest) {
  const fin = $('#f-in'), fup = $('#f-up'), tin = $('#tab-in'), tup = $('#tab-up'), out = $('#m-msg');
  const showUser = (session) => {
    const u = session && session.user;
    guest.hidden = !!u; user.hidden = !u;
    if (u) $('#m-email').textContent = u.email;
  };
  const tab = (w) => {
    const up = w === 'up';
    fin.hidden = up; fup.hidden = !up;
    tin.className = up ? 'taboff' : 'tabon'; tup.className = up ? 'tabon' : 'taboff';
    msg(out, '');
  };
  tin.onclick = () => tab('in'); tup.onclick = () => tab('up');
  const run = async (btn, job) => {
    btn.disabled = true;
    try {
      if (!sb) throw new Error('Failed to fetch');
      await job();
    } catch (e) { msg(out, friendly(e), false); }
    btn.disabled = false;
  };
  fin.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = fin.elements, email = f.email.value.trim(), password = f.password.value;
    let ok = true; err(fin, 'email'); err(fin, 'password');
    if (!emailRe.test(email)) { err(fin, 'email', 'Enter a valid email address.'); ok = false; }
    if (password.length < 8) { err(fin, 'password', 'Password must be at least 8 characters.'); ok = false; }
    if (!ok) return;
    await run(fin.querySelector('button[type=submit]'), async () => {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      msg(out, ''); showUser(data.session);
    });
  });
  fup.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = fup.elements, name = f.name.value.trim(), email = f.email.value.trim(), password = f.password.value;
    let ok = true; ['name', 'email', 'password', 'confirm', 'agree'].forEach((k) => err(fup, k));
    if (name.length < 2) { err(fup, 'name', 'Enter your full name.'); ok = false; }
    if (!emailRe.test(email)) { err(fup, 'email', 'Enter a valid email address.'); ok = false; }
    if (password.length < 8) { err(fup, 'password', 'Password must be at least 8 characters.'); ok = false; }
    if (f.confirm.value !== password || !f.confirm.value) { err(fup, 'confirm', 'Passwords do not match.'); ok = false; }
    if (!f.agree.checked) { err(fup, 'agree', 'Please accept the terms to continue.'); ok = false; }
    if (!ok) return;
    await run(fup.querySelector('button[type=submit]'), async () => {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      if (data.user && data.user.identities && data.user.identities.length === 0) { tab('in'); msg(out, 'This email is already registered. Please sign in.', false); return; }
      if (data.session) { showUser(data.session); return; }
      tab('in'); msg(out, 'Account created. Check your email to confirm your address, then sign in.', true);
    });
  });
  $('#m-out').onclick = async () => { try { await sb.auth.signOut(); } catch (e) {} showUser(null); };
  if (sb) {
    sb.auth.getSession().then(({ data }) => showUser(data.session)).catch(() => {});
    sb.auth.onAuthStateChange((_e, s) => showUser(s));
  }
}
if (vs) {
  vs.onclick = async () => {
    const g = (id) => document.getElementById(id).value.trim(), vm = $('#val-msg');
    const row = { name: g('n'), email: g('e'), phone: g('p') || null, address: g('a') || null, message: g('m') || null };
    if (!row.name || !emailRe.test(row.email)) { msg(vm, 'Please enter your name and a valid email address.', false); return; }
    vs.disabled = true;
    try {
      if (!sb) throw new Error('Failed to fetch');
      const { error } = await sb.from('enquiries').insert(row);
      if (error) throw error;
      ['n', 'e', 'p', 'a', 'm'].forEach((i) => { document.getElementById(i).value = ''; });
      msg(vm, 'Thank you. We will be in touch shortly.', true);
    } catch (e) { msg(vm, 'Sorry, we could not send your request. Please try again in a moment.', false); }
    vs.disabled = false;
  };
}
