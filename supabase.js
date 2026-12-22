/* EcoReward Supabase connection + authentication.
   Browser-safe configuration: use Project URL + Publishable key only.
   Never place sb_secret or service_role keys in this file. */
(() => {
  // Use config if available, otherwise fallback to hardcoded values
  const CONFIG = window.EcoConfig || { supabase: { url: "https://tiknujhizfnmvywvhcsd.supabase.co", key: "sb_publishable_-5epX9OWdgjTHwiLXmqklw_aMMLVM5G" } };
  const SUPABASE_URL = CONFIG.supabase.url;
  const SUPABASE_PUBLISHABLE_KEY = CONFIG.supabase.key;
  const clientFactory = window.supabase?.createClient;
  if (!clientFactory) {
    console.error("Supabase JS gagal dimuat. Periksa koneksi internet/CDN.");
    return;
  }
  const client = clientFactory(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  window.ecoSupabase = client;

  const style = document.createElement("style");
  style.textContent = `.auth-state{font-size:11px;color:var(--muted,#6b7b70);max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`;
  document.head.appendChild(style);

  const modal = document.createElement("div");
  modal.className = "auth-modal-backdrop";
  modal.id = "ecoAuthModal";
  modal.innerHTML = `
    <section class="auth-modal" role="dialog" aria-modal="true" aria-labelledby="ecoAuthTitle">
      <button class="auth-modal-close" type="button" aria-label="Tutup" id="ecoAuthClose">×</button>
      <div class="eyebrow">ECОREWARD ACCOUNT</div>
      <h2 id="ecoAuthTitle">Masuk ke EcoReward</h2>
      <p id="ecoAuthDescription">Gunakan email untuk masuk atau membuat akun EcoReward.</p>
      <div id="ecoAuthProfile" style="display:none;padding:14px;border:1px solid var(--line,#dce5dc);border-radius:12px;margin:14px 0;">
        <strong id="ecoAuthProfileEmail"></strong>
        <div class="muted" style="font-size:12px;margin-top:5px">Kamu sedang masuk ke EcoReward.</div>
      </div>
      <form id="ecoAuthForm">
        <div class="field"><label for="ecoAuthEmail">Email</label><input id="ecoAuthEmail" name="email" type="email" autocomplete="email" placeholder="nama@email.com" required></div>
        <div class="field"><label for="ecoAuthPassword">Kata sandi</label><input id="ecoAuthPassword" name="password" type="password" minlength="6" autocomplete="current-password" placeholder="Minimal 6 karakter" required></div>
        <div class="auth-modal-actions">
          <button class="btn btn-primary" type="submit" id="ecoAuthSubmit">Masuk</button>
          <button class="btn btn-soft" type="button" id="ecoAuthSignup">Daftar</button>
        </div>
      </form>
      <div class="auth-modal-actions"><button class="btn btn-outline" type="button" id="ecoAuthLogout" style="display:none">Keluar</button></div>
      <div class="auth-session-label" id="ecoAuthStatus">Terhubung ke Supabase.</div>
    </section>`;
  document.body.appendChild(modal);

  const $ = (id) => document.getElementById(id);
  const open = () => modal.classList.add("show");
  const close = () => modal.classList.remove("show");
  const status = (message) => { $("ecoAuthStatus").textContent = message; };
  const notify = (message) => {
    const toast = document.getElementById("toast");
    if (toast) { toast.textContent = message; toast.classList.add("show"); clearTimeout(window.__ecoAuthToastTimer); window.__ecoAuthToastTimer = setTimeout(() => toast.classList.remove("show"), 3200); }
    else alert(message);
  };
  const updateSession = (session) => {
    const btn = $("authOpenBtn");
    const logout = $("ecoAuthLogout");
    const form = $("ecoAuthForm");
    const profile = $("ecoAuthProfile");
    const title = $("ecoAuthTitle");
    const description = $("ecoAuthDescription");
    const profileEmail = $("ecoAuthProfileEmail");
    const isLoggedIn = Boolean(session?.user);

    if (isLoggedIn) {
      const email = session.user.email || "Akun aktif";
      if (btn) btn.textContent = "Akun Saya";
      if (form) form.style.display = "none";
      if (profile) profile.style.display = "block";
      if (profileEmail) profileEmail.textContent = email;
      if (title) title.textContent = "Akun EcoReward";
      if (description) description.textContent = "Kelola sesi akunmu di sini.";
      if (logout) logout.style.display = "inline-flex";
      status("Masuk sebagai " + email);
    } else {
      if (btn) btn.textContent = "Masuk / Daftar";
      if (form) form.style.display = "block";
      if (profile) profile.style.display = "none";
      if (title) title.textContent = "Masuk ke EcoReward";
      if (description) description.textContent = "Gunakan email untuk masuk atau membuat akun EcoReward.";
      if (logout) logout.style.display = "none";
      status("Belum masuk. Project Supabase tersambung.");
    }
  };
  const showError = (error) => {
    const message = error?.message || "Terjadi kesalahan. Coba lagi.";
    status(message); notify(message);
  };

  $("authOpenBtn")?.addEventListener("click", open);
  $("ecoAuthClose").addEventListener("click", close);
  modal.addEventListener("click", (event) => { if (event.target === modal) close(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });

  $("ecoAuthForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    $("ecoAuthSubmit").disabled = true;
    status("Sedang masuk...");
    try {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      updateSession(data.session);
      notify("Berhasil masuk ke EcoReward.");
      close();
    } catch (error) { showError(error); }
    finally { $("ecoAuthSubmit").disabled = false; }
  });

  $("ecoAuthSignup").addEventListener("click", async () => {
    const email = $("ecoAuthEmail").value.trim();
    const password = $("ecoAuthPassword").value;
    if (!email || password.length < 6) { status("Isi email dan kata sandi minimal 6 karakter."); return; }
    $("ecoAuthSignup").disabled = true;
    status("Sedang membuat akun...");
    try {
      const { data, error } = await client.auth.signUp({ email, password });
      if (error) throw error;
      if (data.session) {
        updateSession(data.session);
        notify("Akun berhasil dibuat dan kamu sudah masuk.");
        close();
      } else {
        status("Pendaftaran berhasil. Periksa email untuk konfirmasi, lalu masuk.");
        notify("Akun dibuat. Silakan cek email untuk konfirmasi.");
      }
    } catch (error) { showError(error); }
    finally { $("ecoAuthSignup").disabled = false; }
  });

  $("ecoAuthLogout").addEventListener("click", async () => {
    const { error } = await client.auth.signOut();
    if (error) { showError(error); return; }
    updateSession(null); notify("Kamu sudah keluar dari akun.");
  });

  client.auth.getSession().then(({ data, error }) => {
    if (error) { showError(error); return; }
    updateSession(data.session);
  });
  client.auth.onAuthStateChange((_event, session) => updateSession(session));
})();
