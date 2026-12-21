// ====== TUKAR 2 NILAI NI ======
const SUPABASE_URL = 'https://eauyuzfqmirmmbbyzuzy.supabase.co';
const SUPABASE_KEY = 'sb_publishable_yLGbs6HPgadAtmyRdreEpw_IYl2KZWu';
// ==============================

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const app = document.getElementById('app');
let midmen = [];

const esc = s => String(s ?? '').replace(/[&<>"']/g,
  c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---------- UI helpers ----------
 // Tukar huruf hiasan Unicode kepada huruf biasa supaya rupa sama di semua telefon
const cleanName = s => String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').trim();
const svg = (inner, cls = 'w-5 h-5') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const ICON = {
    crown: '<path d="M3 18h18l-1.5-9-4.5 4-3-7-3 7-4.5-4L3 18z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    hash: '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>',
};
const FIELD = 'field w-full';
const VERIFIED = 
`<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#1d9bf0"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><rect x="3.5" y="3.5" width="17" height="17" rx="5" transform="rotate(45 12 12)"/></g><path d="M8.2 12.4l2.5 2.5 5.1-5.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function avatar(m, size = 'w-24 h-24', text = 'text-3xl'){
  const inner = m.image_url
    ? `<img src="${esc(m.image_url)}" alt="${esc(m.name)}" class="${size} rounded-full object-cover block bg-[#0a1020]">`
    : `<div class="${size} rounded-full bg-[#0a1020] flex items-center justify-center ${text} font-extrabold gradient-text">${esc(cleanName(m.name)[0]?.toUpperCase() || '?')}
    </div>`;
  return `<div class="avatar-ring">${inner}</div>`;
}
 const ROLE = {
  'Leader':    { label: 'Leader',    cls: 'rank-leader', icon: ICON.crown,  order: 0 },
  'Co-Leader': { label: 'Co-Leader', cls: 'rank-co',     icon: ICON.shield, order: 1 },
  'Member':    { label: 'Member',    cls: 'rank-member', icon: ICON.user,   order: 2 }
};

function card(m, i){
  const r = ROLE[m.role] || ROLE['Member'];
  return `<div class="card glass fade h-full flex flex-col items-center text-center p-6" style="animation-delay:${i*50}ms">
    ${avatar(m, 'w-24 h-24', 'text-3xl')}
    <h3 class="mt-4 w-full flex items-center justify-center gap-1.5 font-bold text-lg" title="${esc(m.name)}">
      <span class="name-fancy min-w-0 break-words">${esc(cleanName(m.name))}</span>
      <span class="verified verified-sm" title="Disahkan" aria-label="Disahkan">${VERIFIED}</span>
    </h3>
    <div class="rank-pill">
      <span class="rank-code">#${esc(m.undercode)}</span>
      <span class="rank-role ${r.cls}">${svg(r.icon, 'w-3.5 h-3.5')}${r.label}</span>
    </div>
    <div class="mt-auto pt-5 w-full">
      <a href="#/profile/${esc(m.undercode)}" class="btn btn-primary w-full py-2.5 text-sm">LIHAT PROFIL</a>
    </div>
  </div>`;
}

function skeletons(){
  return Array.from({length: 4}, () =>
    `<div class="card glass skeleton animate-pulse"></div>`).join('');
}

function drawCards(q = ''){
  q = q.trim().toLowerCase().replace('#','');
  const list = midmen.filter(m =>
    m.name.toLowerCase().includes(q) || m.undercode.toLowerCase().includes(q));
  const box = document.getElementById('grid');
  box.innerHTML = list.length
    ? list.map(card).join('')
    : `<div class="col-span-full text-center text-slate-400 py-16">
        <div class="mx-auto w-14 h-14 rounded-2xl glass grid place-items-center text-blue-400">${svg(ICON.users, 'w-7 h-7')}</div>
        <p class="mt-4">${midmen.length ? 'No midman matches your search.' : 'No midmen listed yet.'}</p>
      </div>`;
  const info = document.getElementById('resultInfo');
  if (info) info.textContent = midmen.length ? `Showing ${list.length} of ${midmen.length}` : '';
}

const homeStat = (label, valueHtml) =>
  `<div class="stat"><p class="stat-label">${label}</p><p class="stat-value">${valueHtml}</p></div>`;

async function renderHome(){
  app.innerHTML = `
  <section class="relative overflow-hidden">
    <div class="blob blob-a"></div><div class="blob blob-b"></div>
    <div class="relative max-w-6xl mx-auto px-4 pt-14 sm:pt-24 pb-10 text-center">
      <span class="badge fade">HI GUYS ! WELCOME TO</span>
      <h1 class="fade mt-6 text-[2.5rem] leading-[1.05] sm:text-6xl font-extrabold tracking-tight" style="animation-delay:60ms">
        UNDERCODE <span class="gradient-text block sm:inline">STARCODE MY</span>
      </h1>
      <p class="fade mt-5 text-slate-400 max-w-xl mx-auto text-base sm:text-lg leading-relaxed" style="animation-delay:120ms">
        Direktori midman pilihan di bawah Undercode STRMY. Cari mengikut nama atau undercode, kemudian hubungi terus melalui WhatsApp.
      </p>

      <div class="fade search-wrap mt-9 max-w-xl mx-auto" style="animation-delay:180ms">
        <span class="search-icon">${svg(ICON.search, 'w-5 h-5')}</span>
        <input id="search" placeholder="Search name or undercode (e.g. STRMY_00)" autocomplete="off"
          class="field field-search w-full">
      </div>

      <div class="fade mt-8 max-w-md mx-auto grid grid-cols-3 gap-3" style="animation-delay:240ms">
        ${homeStat('Jumlah Tersenarai', '<span id="count" class="gradient-text">&ndash;</span>')}
        ${homeStat('Platform', 'WhatsApp')}
        ${homeStat('Penyenaraian', 'Dipilih')}
      </div>
    </div>
  </section>

  <section class="max-w-6xl mx-auto px-4 pb-20">
    <div class="flex items-center justify-between mb-5">
      <h2 class="text-lg font-bold">Jumlah Seller</h2>
      <span id="resultInfo" class="text-xs text-slate-400"></span>
    </div>
    <div id="grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      ${skeletons()}
    </div>
  </section>`;

  const { data, error } = await db.from('midmen')
    .select('id,name,undercode,image_url,role').order('created_at');
  if (error){
    document.getElementById('grid').innerHTML =
      `<p class="col-span-full text-center text-red-400 py-16">Failed to load data. Please refresh.</p>`;
    console.error(error); return;
  }
    midmen = data.slice().sort((a, b) =>
    (ROLE[a.role]?.order ?? 2) - (ROLE[b.role]?.order ?? 2));
  document.getElementById('count').textContent = midmen.length;
  drawCards();
  document.getElementById('search').addEventListener('input', e => drawCards(e.target.value));
}

function renderNotFound(){
  app.innerHTML = `<div class="fade max-w-xl mx-auto px-4 py-32 text-center">
    <p class="text-8xl font-extrabold gradient-text">404</p>
    <p class="mt-4 text-slate-400">Page not found.</p>
    <a href="#/" class="btn btn-primary mt-8 px-8 py-3 text-sm">BACK TO DIRECTORY</a></div>`;
}

const specRow = (iconPath, label, valueHtml) => `
  <div class="spec-row">
    <span class="spec-icon">${svg(iconPath, 'w-4 h-4')}</span>
    <span class="spec-label">${label}</span>
    <span class="spec-value">${valueHtml}</span>
  </div>`;

async function renderProfile(code){
  app.innerHTML = `<div class="max-w-xl mx-auto px-4 py-16"><div class="card glass animate-pulse" style="min-height:26rem"></div></div>`;

  const { data: m, error } = await db.from('midmen')
    .select('name,undercode,phone,image_url,description,language,occupation,experience,availability,specialty')
    .eq('undercode', code).maybeSingle();

  if (location.hash !== '#/profile/' + encodeURIComponent(code) &&
      location.hash !== '#/profile/' + code) return;

  if (error){
    app.innerHTML = `<div class="max-w-xl mx-auto px-4 py-32 text-center">
      <p class="text-red-400">Gagal memuatkan profil. Sila cuba lagi.</p>
      <a href="#/" class="btn btn-primary mt-6 px-8 py-3 text-sm">KEMBALI</a></div>`;
    console.error(error); return;
  }
  if (!m) return renderNotFound();

  const phone = String(m.phone).replace(/\D/g, '');
  const rows = [
        specRow(ICON.hash, 'Codename', '<span class="code-val">' + esc(m.undercode) + '</span>'),
    specRow(ICON.phone, 'Telefon', '+' + esc(phone)),
    specRow(ICON.chat, 'Platform', '<span class="dot-green"></span>WhatsApp'),
    m.language ? specRow(ICON.globe, 'Bahasa', esc(m.language).replace(/\//g, '/<wbr>')) : '',
        specRow(ICON.briefcase, 'Status', esc(m.occupation || '-')),
      specRow(ICON.award, 'Pengalaman', esc(m.experience || '-')),
    m.availability ? specRow(ICON.clock, 'Waktu Layan', esc(m.availability)) : '',
    m.specialty ? specRow(ICON.star, 'Bidang', esc(m.specialty)) : ''
  ].join('');

  app.innerHTML = `
  <section class="max-w-xl mx-auto px-4 py-8 sm:py-14 fade">
    <a href="#/" class="back-btn">${svg(ICON.back)} Kembali</a>

    <div class="glass-strong relative overflow-hidden mt-5 rounded-3xl p-6 sm:p-10 text-center">
      <div class="blob" style="width:16rem;height:16rem;background:#2563eb;top:-8rem;left:50%;transform:translateX(-50%);opacity:.35"></div>
      <div class="relative">
        <div class="flex justify-center">${avatar(m, 'w-28 h-28 sm:w-32 sm:h-32', 'text-5xl')}</div>

        <h1 class="mt-5 flex items-center justify-center gap-2 text-3xl sm:text-4xl font-extrabold tracking-tight">
          <span class="name-fancy min-w-0 break-words">${esc(cleanName(m.name))}</span>
          <span class="verified" title="Disahkan" aria-label="Disahkan">${VERIFIED}</span>
        </h1>

        <div class="glass-black mt-7 text-left overflow-hidden">
          <div class="panel-head"><span class="dot-blue"></span>MAKLUMAT MIDMAN</div>
          ${rows}
          <div class="about">
            <p class="spec-label mb-2">Tentang</p>
            <p class="text-slate-200 leading-relaxed whitespace-pre-line break-words">${esc(m.description) || 'Tiada penerangan.'}</p>
          </div>
        </div>

        <a href="https://wa.me/${phone}" target="_blank" rel="noopener noreferrer"
          class="btn btn-wa mt-6 w-full py-3.5 text-sm">
          ${svg(ICON.chat, 'w-5 h-5')} HUBUNGI MELALUI WHATSAPP</a>
      </div>
    </div>
  </section>`;
  window.scrollTo(0, 0);
}

// ================= ADMIN =================
let adminList = [];

function avatarSm(m){
  return m.image_url
    ? `<img src="${esc(m.image_url)}" alt="" class="w-12 h-12 rounded-full object-cover ring-2 ring-blue-500/60">`
    : `<div class="w-12 h-12 rounded-full bg-blue-600/20 ring-2 ring-blue-500/60 flex items-center justify-center font-bold text-blue-400">${esc(cleanName(m.name)[0]?.toUpperCase() || '?')}
    </div>`;
}

async function renderAdmin(){
  app.innerHTML = `<p class="text-center text-slate-400 py-32 animate-pulse">Loading...</p>`;
  const { data: { session } } = await db.auth.getSession();
  if (!session) return renderLogin();

  const { data: ok, error } = await db.rpc('is_admin');
  if (error || !ok){
    await db.auth.signOut();
    return renderLogin('This account is not authorized as admin.');
  }
  renderDashboard(session.user.email);
}

function renderLogin(msg = ''){
  app.innerHTML = `
  <section class="max-w-sm mx-auto px-4 py-20 fade">
    <div class="glass-strong rounded-3xl p-6 sm:p-8">
      <h1 class="text-2xl font-extrabold text-center">Admin <span class="gradient-text">Login</span></h1>
      <input id="email" type="email" placeholder="Email" autocomplete="username"
        class="${FIELD} mt-6">
      <input id="password" type="password" placeholder="Password" autocomplete="current-password"
        class="${FIELD} mt-3">
      <p id="loginMsg" class="text-sm text-red-400 mt-3 min-h-[1.25rem]">${esc(msg)}</p>
      <button id="loginBtn" class="btn btn-primary mt-2 w-full py-3 text-sm">LOGIN</button>
    </div>
  </section>`;

  const btn = document.getElementById('loginBtn');
  const note = document.getElementById('loginMsg');

  async function doLogin(){
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    if (!email || !password){ note.textContent = 'Please enter email and password.'; return; }
    btn.disabled = true; btn.textContent = 'Signing in...'; note.textContent = '';
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error){
      note.textContent = 'Invalid email or password.';
      btn.disabled = false; btn.textContent = 'LOGIN';
      return;
    }
    renderAdmin();
  }
  btn.addEventListener('click', doLogin);
  document.getElementById('password').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
}

async function renderDashboard(email){
  app.innerHTML = `
  <section class="max-w-4xl mx-auto px-4 py-8 fade">
    <div class="flex items-center justify-between gap-3">
      <div class="min-w-0">
        <h1 class="text-2xl font-extrabold">Admin <span class="gradient-text">Dashboard</span></h1>
        <p class="text-xs text-slate-400 break-all">${esc(email)}</p>
      </div>
      <button id="logoutBtn" class="btn btn-ghost px-4 py-2 text-sm">Logout</button>
    </div>

    <div id="stats" class="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3"></div>

    <button onclick="openForm()" class="btn btn-primary mt-6 w-full py-3 text-sm">+ ADD NEW MIDMAN</button>

    <div class="mt-6 flex flex-col sm:flex-row gap-3">
      <input id="aSearch" placeholder="Search name, undercode or phone"
        class="${FIELD} flex-1">
      <select id="aFilter" class="field sm:w-44">
        <option value="all" class="bg-black">All</option>
        <option value="published" class="bg-black">Published</option>
        <option value="hidden" class="bg-black">Hidden</option>
      </select>
    </div>

    <div id="aList" class="mt-4 space-y-3">
      <p class="text-center text-slate-400 py-12 animate-pulse">Loading...</p>
    </div>
  </section>`;

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await db.auth.signOut();
    location.hash = '#/';
  });

  const { data, error } = await db.from('midmen').select('*')
    .order('created_at', { ascending: false });
  if (error){
    document.getElementById('aList').innerHTML =
      `<p class="text-center text-red-400 py-12">Failed to load data. Please refresh.</p>`;
    console.error(error); return;
  }
  adminList = data;

  const pub = adminList.filter(m => m.is_published).length;
  const stat = (label, val) => `<div class="glass rounded-2xl p-4">
    <p class="text-xs text-slate-400">${label}</p><p class="mt-1 text-xl font-extrabold text-blue-400 break-all">${esc(val)}</p></div>`;
  document.getElementById('stats').innerHTML =
    stat('Total midmen', adminList.length) +
    stat('Published', pub) +
    stat('Hidden', adminList.length - pub) +
    stat('Latest code', adminList[0]?.undercode || '-');

  drawAdminList();
  document.getElementById('aSearch').addEventListener('input', drawAdminList);
  document.getElementById('aFilter').addEventListener('change', drawAdminList);
}

function drawAdminList() {
  const q = document.getElementById('aSearch').value.trim().toLowerCase().replace('#', '');
  const f = document.getElementById('aFilter').value;
  const list = adminList.filter(m =>
    (f === 'all' || (f === 'published') === m.is_published) &&
    (m.name.toLowerCase().includes(q) ||
      m.undercode.toLowerCase().includes(q) ||
      String(m.phone).includes(q)));

  document.getElementById('aList').innerHTML = list.length ?
    list.map(m => `
      <div class="card glass p-3">
        <div class="flex items-center gap-3">
          ${avatarSm(m)}
          <div class="min-w-0 flex-1">
            <p class="font-semibold truncate">${esc(m.name)}</p>
            <p class="text-sm text-blue-400">${esc(m.undercode)}</p>
            <p class="text-xs text-slate-400">+${esc(m.phone)}</p>
          </div>
          ${m.is_published ? '' : '<span class="text-xs rounded-full bg-yellow-500/20 text-yellow-300 px-2 py-1">Hidden</span>'}
        </div>
        <div class="mt-3 grid grid-cols-2 gap-2">
          <button onclick="openForm('${m.id}')" class="btn btn-ghost py-2 text-sm">Edit</button>
          <button onclick="deleteMidman('${m.id}')" class="btn btn-danger py-2 text-sm">Delete</button>
        </div>
      </div>`).join('') :
    `<p class="text-center text-slate-400 py-12">${adminList.length ? 'No results.' : 'No midmen yet.'}</p>`;
}
// ---------- Add / Edit / Delete ----------
async function refreshDash(){
  const { data: { session } } = await db.auth.getSession();
  if (!session) return renderLogin();
  renderDashboard(session.user.email);
}

function closeForm(){ document.getElementById('modal')?.remove(); }

function openForm(id = ''){
  const m = adminList.find(x => x.id === id) || null;
  closeForm();
  const box = document.createElement('div');
  box.id = 'modal';
  box.className = 'fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center sm:p-4';
  const inp = FIELD + ' mt-1';
  box.innerHTML = `
  <div class="fade glass-strong w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-extrabold">${m ? 'Edit' : 'Add'} <span class="gradient-text">Midman</span></h2>
      <button type="button" onclick="closeForm()" class="text-slate-400 text-3xl leading-none px-2">&times;</button>
    </div>
    <p class="text-sm mt-1 ${m ? 'text-blue-400 font-semibold' : 'text-slate-400'}">
      ${m ? esc(m.undercode) : 'Undercode will be generated automatically.'}</p>

    <div class="mt-4 flex items-center gap-3">
      <img id="pv" src="${esc(m?.image_url || '')}" alt=""
        class="w-16 h-16 rounded-full object-cover ring-2 ring-blue-500/60 bg-white/5">
      <div class="flex-1">
        <label class="text-xs text-slate-400">Profile picture (JPG/PNG/WEBP, max 2MB)</label>
        <input id="fFile" type="file" accept="image/jpeg,image/png,image/webp" class="mt-1 block w-full text-sm text-slate-300">
      </div>
    </div>

    <label class="block mt-4 text-xs text-slate-400">Name
      <input id="fName" value="${esc(m?.name || '')}" maxlength="60" class="${inp}"></label>
    <label class="block mt-3 text-xs text-slate-400">Phone (international format, no + or spaces)
      <input id="fPhone" value="${esc(m?.phone || '')}" inputmode="numeric" placeholder="60123456789" class="${inp}"></label>
    <label class="block mt-3 text-xs text-slate-400">Description
      <textarea id="fDesc" rows="4" maxlength="600" class="${inp}">${esc(m?.description || '')}</textarea></label>
          <label class="block mt-3 text-xs text-slate-400">Jawatan
      <select id="fRole" class="${inp}">
        <option value="Member" class="bg-black" ${(!m || !m.role || m.role === 'Member') ? 'selected' : ''}>Member</option>
        <option value="Co-Leader" class="bg-black" ${m?.role === 'Co-Leader' ? 'selected' : ''}>Co-Leader</option>
        <option value="Leader" class="bg-black" ${m?.role === 'Leader' ? 'selected' : ''}>Leader</option>
      </select></label>
    <label class="block mt-3 text-xs text-slate-400">Bahasa
      <input id="fLang" value="${esc(m?.language || '')}" maxlength="60" placeholder="Melayu / English" class="${inp}"></label>
    <label class="block mt-3 text-xs text-slate-400">Status
      <select id="fOcc" class="${inp}">
        <option value="" class="bg-black">- Tiada -</option>
        <option value="Bekerja" class="bg-black" ${m?.occupation === 'Bekerja' ? 'selected' : ''}>Bekerja</option>
        <option value="Pelajar" class="bg-black" ${m?.occupation === 'Pelajar' ? 'selected' : ''}>Pelajar</option>
      </select></label>
    <label class="block mt-3 text-xs text-slate-400">Pengalaman
      <input id="fExp" value="${esc(m?.experience || '')}" maxlength="60" placeholder="Sejak 2024" class="${inp}"></label>
    <label class="block mt-3 text-xs text-slate-400">Waktu Layan
      <input id="fAvail" value="${esc(m?.availability || '')}" maxlength="60" placeholder="24/7" class="${inp}"></label>
    <label class="block mt-3 text-xs text-slate-400">Bidang
      <input id="fSpec" value="${esc(m?.specialty || '')}" maxlength="60" placeholder="Account Trading" class="${inp}"></label>
    <label class="mt-3 flex items-center gap-2 text-sm">
      <input id="fPub" type="checkbox" ${(!m || m.is_published) ? 'checked' : ''} class="w-4 h-4"> Published (visible to public)</label>

    <p id="fErr" class="text-sm text-red-400 mt-3 min-h-[1.25rem]"></p>
    <button id="fSave" onclick="saveMidman('${m ? m.id : ''}')"
      class="btn btn-primary mt-2 w-full py-3 text-sm">SAVE</button>
  </div>`;
  document.body.appendChild(box);
  document.getElementById('fFile').addEventListener('change', e => {
    const f = e.target.files[0];
    if (f) document.getElementById('pv').src = URL.createObjectURL(f);
  });
}

async function removeImage(url){
  const marker = '/avatars/';
  const i = url.indexOf(marker);
  if (i < 0) return;
  const path = decodeURIComponent(url.slice(i + marker.length).split('?')[0]);
  await db.storage.from('avatars').remove([path]);
}

async function saveMidman(id){
  const err = document.getElementById('fErr');
  const btn = document.getElementById('fSave');
  const name = document.getElementById('fName').value.trim();
  const phone = document.getElementById('fPhone').value.replace(/\D/g, '');
  const description = document.getElementById('fDesc').value.trim();
  const is_published = document.getElementById('fPub').checked;
  const language = document.getElementById('fLang').value.trim() || null;
  const occupation = document.getElementById('fOcc').value || null;
  const experience = document.getElementById('fExp').value.trim() || null;
  const availability = document.getElementById('fAvail').value.trim() || null;
  const specialty = document.getElementById('fSpec').value.trim() || null;
  const role = document.getElementById('fRole').value || 'Member';
  const file = document.getElementById('fFile').files[0];
  err.textContent = '';

  if (!name){ err.textContent = 'Name is required.'; return; }
  if (!/^[0-9]{8,15}$/.test(phone)){
    err.textContent = 'Phone must be 8-15 digits, e.g. 60123456789.'; return; }
  if (phone.startsWith('0')){
    err.textContent = 'Use country code, not a leading 0 (e.g. 60123456789).'; return; }
  if (file){
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)){
      err.textContent = 'Image must be JPG, PNG or WEBP.'; return; }
    if (file.size > 2 * 1024 * 1024){
      err.textContent = 'Image is too large (max 2MB).'; return; }
  }

  btn.disabled = true; btn.textContent = 'Saving...';
  let uploadedPath = null;
  try {
    const old = id ? adminList.find(x => x.id === id) : null;
    let image_url = old?.image_url || null;

    if (file){
      const ext = { 'image/jpeg':'jpg', 'image/png':'png', 'image/webp':'webp' }[file.type];
      const path = `${crypto.randomUUID()}.${ext}`;
      const up = await db.storage.from('avatars').upload(path, file, { contentType: file.type });
      if (up.error) throw up.error;
      uploadedPath = path;
      image_url = db.storage.from('avatars').getPublicUrl(path).data.publicUrl;
    }

    const row = { name, phone, description, is_published, image_url, language, occupation, experience, availability, specialty, role };
    const res = id
      ? await db.from('midmen').update(row).eq('id', id)
      : await db.from('midmen').insert(row);
    if (res.error) throw res.error;

    if (file && old?.image_url) await removeImage(old.image_url);
    closeForm();
    refreshDash();
  } catch (e){
    console.error(e);
    if (uploadedPath) await db.storage.from('avatars').remove([uploadedPath]);
    err.textContent = 'Failed to save: ' + (e.message || 'unknown error');
    btn.disabled = false; btn.textContent = 'SAVE';
  }
}

async function deleteMidman(id){
  const m = adminList.find(x => x.id === id);
  if (!m) return;
  if (!confirm(`Delete ${m.name} (${m.undercode})?\nThis cannot be undone. The code will never be reused.`)) return;
  const { error } = await db.from('midmen').delete().eq('id', id);
  if (error){ alert('Failed to delete: ' + error.message); return; }
  if (m.image_url) await removeImage(m.image_url);
  refreshDash();
}
// =========================================

// ---------- Mobile navigation ----------
const navToggle = document.getElementById('navToggle');
const mobileNav = document.getElementById('mobileNav');
navToggle.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('hidden') === false;
  navToggle.setAttribute('aria-expanded', String(open));
});
mobileNav.addEventListener('click', e => {
  if (e.target.closest('a')) closeMobileNav();
});
function closeMobileNav(){
  mobileNav.classList.add('hidden');
  navToggle.setAttribute('aria-expanded', 'false');
}

function route(){
  closeMobileNav();
  const h = location.hash || '#/';
  if (h === '#/') renderHome();
  else if (h.startsWith('#/profile/'))
    renderProfile(decodeURIComponent(h.slice('#/profile/'.length)));
  else if (h === '#/admin') renderAdmin();
  else renderNotFound();
}
window.addEventListener('hashchange', route);
route();

 // ---------- Latar: zarah terapung ----------
(function(){
  const cv = document.getElementById('particles');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, dpr = 1, parts = [], raf = 0, timer;

  function make(anywhere){
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: Math.random() * 1.8 + 0.5,
      vy: Math.random() * 0.25 + 0.08,
      vx: (Math.random() - 0.5) * 0.12,
      a: Math.random() * 0.5 + 0.25,
      ph: Math.random() * Math.PI * 2,
      sp: Math.random() * 0.012 + 0.004
    };
  }

  function fit(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = cv.clientHeight || window.innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seed(){
    const n = Math.round(Math.min(48, Math.max(24, (w * h) / 24000)));
    parts = Array.from({ length: n }, () => make(true));
  }

  function draw(){
    ctx.clearRect(0, 0, w, h);
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(96,165,250,.8)';
    for (const p of parts){
      p.y -= p.vy;
      p.x += p.vx + Math.sin(p.ph) * 0.15;
      p.ph += p.sp;
      if (p.y < -10 || p.x < -10 || p.x > w + 10) Object.assign(p, make(false));
      const twinkle = 0.6 + 0.4 * Math.sin(p.ph * 3);
      ctx.beginPath();
      ctx.fillStyle = `rgba(147,197,253,${p.a * twinkle})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(){ draw(); raf = requestAnimationFrame(loop); }
  function start(){ if (!raf && !reduce) loop(); }
  function stop(){ cancelAnimationFrame(raf); raf = 0; }

  fit(); seed();
  if (reduce) draw(); else start();

  let lastW = w;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const widthChanged = window.innerWidth !== lastW;
      fit();
      if (widthChanged){ lastW = w; seed(); }
      if (reduce) draw();
    }, 200);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop(); else start();
  });
})();
