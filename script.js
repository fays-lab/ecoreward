/* EcoReward — prototype front-end.
   Data and transactions in this version are demo/local browser data.
   Belum terhubung ke ESP32, server, database, payment gateway, atau mitra nyata. */

// Load configuration if available
const CONFIG = window.EcoConfig || { isProduction: false, features: { localStorage: true } };

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const store = {
  read(key, fallback){ try{return JSON.parse(localStorage.getItem("ecoreward_"+key)) ?? fallback}catch{return fallback} },
  write(key, value){ localStorage.setItem("ecoreward_"+key, JSON.stringify(value)); }
};
const state = {
  page:"Beranda",
  user:store.read("user",{name:"Eco Warrior",role:"Pengguna",points:1250,weight:12.5,contributions:24}),
  deposits:store.read("deposits",[]),
  reports:store.read("reports",[]),
  posts:store.read("posts",[]),
  listings:store.read("listings",[]),
  dark:store.read("dark",false),
  language:store.read("language","id"),
  cameraStream:null,
  cameraTimer:null,
  communities:store.read("communities",[{id:"eco-warga",name:"Eco Warga Indonesia",description:"Komunitas warga untuk aksi lingkungan.",members:128,channel:"umum"}]),
  communityMessages:store.read("communityMessages",[{communityId:"eco-warga",channel:"umum",name:"Eco Moderator",body:"Selamat datang! Bagikan ide dan kegiatan lingkungan dengan tetap menjaga privasi.",time:new Date().toLocaleString("id-ID")}]),
  events:store.read("events",[]),
  demands:store.read("demands",[])
};
const menuNames = ["Beranda","EcoBin","EcoScan","EcoInsight","EcoImpact","EcoPoint","EcoRank","EcoGift","EcoAward","EcoMarket","EcoDemand","EcoMap","EcoCare","EcoSocial","EcoEvent","EcoNews","EcoPartner","EcoSchool","EcoInfluencer","EcoCommunity","Profil","Pengaturan"];
const pageTitles = {
  Beranda:"Beranda",EcoBin:"EcoBin Pintar",EcoScan:"EcoScan",EcoInsight:"EcoInsight",EcoImpact:"EcoImpact",EcoPoint:"EcoPoint",EcoRank:"EcoRank",EcoGift:"EcoGift",EcoAward:"EcoAward",
  EcoMarket:"EcoMarket",EcoDemand:"EcoDemand",EcoMap:"EcoMap",EcoCare:"EcoCare",EcoSocial:"EcoSocial",EcoEvent:"EcoEvent",EcoNews:"EcoNews",
  EcoPartner:"EcoPartner",EcoSchool:"EcoSchool",EcoInfluencer:"EcoInfluencer",EcoCommunity:"EcoCommunity",Profil:"Profil Saya",Pengaturan:"Pengaturan"
};
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600);}
function save(){
  if (!CONFIG.features.localStorage) return; // Skip saving if localStorage disabled
  store.write("user",state.user);
  store.write("deposits",state.deposits);
  store.write("reports",state.reports);
  store.write("posts",state.posts);
  store.write("listings",state.listings);
  store.write("usedCodes",state.usedCodes);
  store.write("background",state.background);
  store.write("loggedIn",state.loggedIn);
  store.write("communities",state.communities);
  store.write("communityMessages",state.communityMessages);
  store.write("events",state.events);
  store.write("demands",state.demands);
}
function pageHead(title,desc,action=""){return `<div class="page-heading"><div><div class="eyebrow">EcoReward ecosystem</div><h1>${title}</h1><p>${desc}</p></div><div class="heading-actions">${action}</div></div>`;}
function card(title,body,extra=""){return `<section class="card"><div class="card-head"><h2>${title}</h2>${extra}</div>${body}</section>`;}
function stat(icon,label,value,sub="",tone=""){return `<div class="card stat-card"><div class="stat-icon ${tone}">${icon}</div><div><label>${label}</label><strong>${value}</strong><small>${sub}</small></div></div>`;}
function status(text,kind="demo"){return `<span class="status ${kind}">${text}</span>`;}
function render(){
  $("#pageCrumb").textContent=pageTitles[state.page]||state.page;
  $("#sideName").textContent=state.user.name;$("#topName").textContent=state.user.name;$("#sideRole").textContent=state.user.role;
  $$(".nav-link").forEach(a=>a.classList.toggle("active",a.dataset.page===state.page));
  const views={
    Beranda:homePage,EcoBin:binPage,EcoScan:scanPage,EcoInsight:insightPage,EcoImpact:impactPage,EcoPoint:pointPage,EcoRank:rankPage,EcoGift:giftPage,EcoAward:awardPage,
    EcoMarket:marketPage,EcoDemand:demandPage,EcoMap:mapPage,EcoCare:carePage,EcoSocial:socialPage,EcoEvent:eventPage,EcoNews:newsPage,
    EcoPartner:partnerPage,EcoSchool:schoolPage,EcoInfluencer:influencerPage,EcoCommunity:communityPage,Profil:profilePage,Pengaturan:settingsPage
  };
  $("#pageContent").innerHTML=(views[state.page]||homePage)();
  translatePage();
}
function go(page){if(!menuNames.includes(page))return;if(state.page==="EcoScan"&&page!=="EcoScan")stopEcoScanCamera();state.page=page;render();$("#sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"});try{if(location.hash!=="#"+page)history.replaceState(null,"","#"+page);}catch(_){}}
function homePage(){
 const recent=state.deposits.slice(-3).reverse();
 return `<section class="hero"><div class="hero-content"><div class="eyebrow">Your impact matters</div><h1>Setiap kontribusi punya arti. 🌱</h1><p>EcoReward menghubungkan pemilahan sampah, pencatatan kontribusi, komunitas, dan mitra pemanfaatan material dalam satu ekosistem.</p><button class="btn" data-go="EcoBin">＋ Catat setoran demo</button><div class="hero-meta"><span>♻ Pemilahan terarah</span><span>◈ Kontribusi tercatat</span><span>🌏 Gerakan bersama</span></div></div></section>
 <div class="grid grid-4">${stat("◈","Total EcoPoint",state.user.points.toLocaleString("id-ID"),"Poin demo")}${stat("♻","Sampah tercatat",state.user.weight.toFixed(1)+" kg","Akumulasi demo","purple")}${stat("✓","Kontribusi",state.user.contributions+" kali","Aktivitas tercatat","orange")}${stat("♛","Peringkat", "#08","Peringkat contoh","purple")}</div>
 <div class="grid grid-2 section-gap">${card("Perjalanan Eco kamu",`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><div><strong style="font:800 18px Manrope">Eco Warrior 🌿</strong><p class="muted tiny" style="margin:5px 0 0">Level 12 · 2.450 / 3.500 XP</p></div>${status("LEVEL DEMO")}</div><div class="progress"><span style="width:70%"></span></div><p class="muted tiny" style="margin:9px 0 0">Terus berkontribusi untuk membuka pencapaian berikutnya.</p>`)}
 ${card("Papan peringkat contoh",`<div class="list-row"><span class="rank-number gold">1</span><div class="grow"><strong>GreenLegend</strong><small>Kontribusi terverifikasi (contoh)</small></div><b>5.200</b></div><div class="list-row"><span class="rank-number silver">2</span><div class="grow"><strong>EcoRanger</strong><small>Kontribusi terverifikasi (contoh)</small></div><b>4.850</b></div><div class="list-row"><span class="rank-number bronze">3</span><div class="grow"><strong>BumiSehat</strong><small>Kontribusi terverifikasi (contoh)</small></div><b>4.100</b></div><button class="btn btn-soft" data-go="EcoRank">Lihat EcoRank →</button>`)}
 </div>
 <div class="grid grid-3 section-gap"><div class="feature-tile"><div class="tile-icon">📦</div><div><strong>EcoMarket</strong><p>Ruang jual-beli dan pemanfaatan kembali barang layak pakai.</p></div></div><div class="feature-tile"><div class="tile-icon">🏭</div><div><strong>EcoDemand</strong><p>Informasi kebutuhan material dari mitra pengolah.</p></div></div><div class="feature-tile"><div class="tile-icon">🛠️</div><div><strong>EcoCare</strong><p>Pelaporan gangguan dan pemeliharaan EcoBin.</p></div></div></div>
 <div class="grid grid-2 section-gap">${card("Setoran terbaru",recent.length?recent.map(d=>`<div class="list-row"><span class="rank-number">♻</span><div class="grow"><strong>${esc(d.category)}</strong><small>${esc(d.date)}</small></div><b>${Number(d.weight).toFixed(2)} kg</b></div>`).join(""):`<div class="empty-state"><span>♻️</span><strong>Belum ada setoran</strong><p>Catat setoran demo melalui EcoBin.</p></div>`)}${card("Status ekosistem",`<div class="list-row"><div class="grow"><strong>EcoBin</strong><small>Perangkat sensor dan timbangan</small></div>${status("Menunggu ESP32","warn")}</div><div class="list-row"><div class="grow"><strong>Website</strong><small>Dashboard dan interaksi demo</small></div>${status("Aktif","active")}</div><div class="list-row"><div class="grow"><strong>Database online</strong><small>Penyimpanan lintas perangkat</small></div>${status("Belum tersedia","warn")}</div>`)}</div>`;
}
function binPage(){return `${pageHead("EcoBin Pintar","Simulasikan proses pemilahan dan pencatatan berat sampah. Integrasi sensor ESP32 belum aktif.",status("SIMULASI","demo"))}
 <div class="grid grid-4">${stat("📡","Perangkat","EcoBin 001","Identitas demo")}${stat("⚖","Penimbangan","Manual","Belum dari sensor","orange")}${stat("🟢","Koneksi","Offline","ESP32 belum terhubung","purple")}${stat("♻","Kategori","3 aliran","Basah · Kering · Kertas")}</div>
 <div class="grid grid-2 section-gap">${card("Catat setoran sampah",`<form id="depositForm"><div class="field"><label>Kategori sampah</label><select name="category" required><option value="">Pilih kategori</option><option>Sampah basah</option><option>Sampah kering</option><option>Sampah kertas</option></select></div><div class="field"><label>Berat (kg)</label><input name="weight" type="number" min="0.01" max="100" step="0.01" placeholder="Contoh: 0.50" required></div><div class="field"><label>Identitas pengguna (demo)</label><input value="${esc(state.user.name)}" disabled></div><button class="btn btn-primary" type="submit">＋ Simpan setoran demo</button></form><div class="notice">Data ini dimasukkan manual untuk demonstrasi. Nilai belum berasal dari load cell/HX711 atau ESP32.</div>`)}
 ${card("Alur kerja EcoBin",`<div class="list-row"><span class="rank-number">1</span><div class="grow"><strong>Identifikasi pengguna</strong><small>QR pengguna / akun EcoReward</small></div>${status("Rencana")}</div><div class="list-row"><span class="rank-number">2</span><div class="grow"><strong>Pilih kategori</strong><small>Basah, kering, atau kertas</small></div>${status("Demo","active")}</div><div class="list-row"><span class="rank-number">3</span><div class="grow"><strong>Penimbangan</strong><small>Load cell + HX711</small></div>${status("Belum terhubung","warn")}</div><div class="list-row"><span class="rank-number">4</span><div class="grow"><strong>Pencatatan EcoPoint</strong><small>Perhitungan berdasarkan aturan kategori</small></div>${status("Demo","active")}</div>`)}</div>
 ${card("Riwayat setoran",state.deposits.length?`<div class="table-wrap"><table><thead><tr><th>Kategori</th><th>Berat</th><th>EcoPoint</th><th>Waktu</th></tr></thead><tbody>${state.deposits.slice().reverse().map(d=>`<tr><td>${esc(d.category)}</td><td>${Number(d.weight).toFixed(2)} kg</td><td>+${d.points}</td><td>${esc(d.date)}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty-state"><span>📋</span><strong>Belum ada riwayat</strong><p>Setoran demo yang kamu catat akan muncul di sini.</p></div>`,"<span class='status demo'>LOCAL DEMO</span>")}`;
}
function scanPage(){return `${pageHead("EcoScan","Gunakan kamera untuk membaca QR atau barcode. Fitur ini membaca kode, bukan mengenali jenis sampah dengan AI.",status("KAMERA BROWSER"))}
 <div class="grid grid-2">${card("Pemindai kamera",`<div class="camera-box"><video id="scanVideo" autoplay playsinline muted></video><div id="cameraPlaceholder" class="camera-placeholder"><span>📷</span><strong>Kamera belum aktif</strong><small>Izinkan akses kamera jika browser memintanya.</small></div></div><div class="button-row"><button class="btn btn-primary" data-action="startCamera">Aktifkan kamera</button><button class="btn btn-outline" data-action="stopCamera">Matikan kamera</button></div><div class="notice">Pemindaian memerlukan browser yang mendukung Barcode Detection API dan izin kamera. Jika tidak didukung, gunakan input kode manual.</div>`)}
 ${card("Hasil pemindaian",`<div id="scanResult" class="empty-state"><span>⌕</span><strong>Belum ada kode</strong><p>Hasil QR/barcode akan muncul di sini.</p></div><form id="manualCodeForm"><div class="field"><label>Masukkan kode secara manual</label><input name="code" maxlength="120" placeholder="Contoh: ECOBIN-001 atau USER-001" required></div><button class="btn btn-soft">Periksa kode demo</button></form>`)}</div>
 <div class="notice orange">Pembacaan kode tidak otomatis membuktikan identitas pengguna atau keaslian perangkat. Verifikasi akun dan mesin membutuhkan server serta sistem keamanan.</div>`;}
function insightPage(){return `${pageHead("EcoInsight","Rekomendasi pemilahan berbasis aturan sederhana dari input pengguna. Ini bukan model AI yang telah dilatih.",status("RULE-BASED DEMO"))}
 <div class="grid grid-2">${card("Analisis material",`<form id="insightForm"><div class="field"><label>Jenis material</label><select name="material" required><option value="">Pilih material</option><option value="basah">Sisa makanan / daun</option><option value="pet">Botol plastik PET</option><option value="kertas">Kardus / kertas</option><option value="logam">Kaleng / logam</option><option value="elektronik">Baterai / elektronik</option><option value="tekstil">Pakaian / tekstil</option></select></div><div class="field"><label>Berat perkiraan (kg)</label><input name="weight" type="number" min="0.01" max="1000" step="0.01" placeholder="Contoh: 0.50" required></div><button class="btn btn-primary">Analisis material</button></form>`)}
 ${card("Hasil rekomendasi",`<div id="insightResult" class="empty-state"><span>✦</span><strong>Menunggu input</strong><p>Rekomendasi akan tampil setelah formulir dikirim.</p></div>`)}</div>
 <div class="notice orange">Rekomendasi ini berbasis aturan kategori yang ditulis di prototipe. Material berbahaya seperti baterai, lampu, dan limbah elektronik harus mengikuti jalur pengumpulan khusus setempat.</div>`;}
function impactPage(){return `${pageHead("EcoImpact","Kalkulator ilustratif untuk menunjukkan bagaimana data kontribusi dapat diubah menjadi estimasi dampak.",status("ESTIMASI DEMO"))}
 <div class="grid grid-2">${card("Hitung estimasi dampak",`<form id="impactForm"><div class="field"><label>Material</label><select name="material" required><option value="0.25">Kertas / kardus</option><option value="0.45">Plastik terpilah</option><option value="0.15">Sampah organik untuk kompos</option></select></div><div class="field"><label>Berat (kg)</label><input name="weight" type="number" min="0.01" max="10000" step="0.01" placeholder="Contoh: 2.5" required></div><button class="btn btn-primary">Hitung estimasi</button></form>`)}
 ${card("Estimasi hasil",`<div id="impactResult" class="empty-state"><span>🌍</span><strong>Belum dihitung</strong><p>Masukkan material dan berat untuk melihat estimasi demo.</p></div>`)}</div>
 <div class="notice orange">Faktor pada kalkulator adalah angka ilustratif internal untuk demonstrasi, bukan faktor emisi resmi atau hasil pengukuran. Dampak nyata bergantung pada jenis material, proses pengolahan, transportasi, dan kondisi setempat.</div>`;}
function pointPage(){return `${pageHead("EcoPoint","Ringkasan poin dari kontribusi yang dicatat dalam prototipe.",status("DEMO"))}<div class="grid grid-3">${stat("◈","Saldo EcoPoint",state.user.points.toLocaleString("id-ID"),"Poin simulasi")}${stat("↗","Poin bulan ini","320","Contoh data","purple")}${stat("🎁","Penukaran","0","Belum ada transaksi","orange")}</div><div class="grid grid-2 section-gap">${card("Riwayat poin",state.deposits.length?state.deposits.slice().reverse().map(d=>`<div class="list-row"><div class="grow"><strong>Setoran ${esc(d.category)}</strong><small>${esc(d.date)}</small></div><b style="color:var(--green)">+${d.points} poin</b></div>`).join(""):`<div class="empty-state"><span>◈</span><strong>Belum ada transaksi</strong><p>Setoran EcoBin demo akan tercatat di sini.</p></div>`)}${card("Rencana penukaran",`<div class="list-row"><span class="tile-icon">🎟️</span><div class="grow"><strong>Voucher mitra</strong><small>Hadiah dari mitra yang telah bekerja sama</small></div>${status("Roadmap")}</div><div class="list-row"><span class="tile-icon">🎁</span><div class="grow"><strong>Produk ramah lingkungan</strong><small>Penukaran poin sesuai ketentuan</small></div>${status("Roadmap")}</div><div class="notice orange">GoPay, transfer bank, dan pencairan uang belum tersedia. Tidak ada transaksi uang sungguhan di prototipe ini.</div>`)}</div>`;}
function rankPage(){return `${pageHead("EcoRank","Peringkat kontribusi yang dirancang berdasarkan setoran terukur dan tervalidasi.",status("DATA CONTOH"))}<div class="grid grid-3">${stat("🏙️","Wilayah","Kota/Kab.","Level pemeringkatan")}${stat("🌏","Cakupan","Nasional","Tahap pengembangan","purple")}${stat("⚖️","Dasar penilaian","Berat valid","Kategori dan verifikasi","orange")}</div><div class="grid grid-2 section-gap">${card("Peringkat pengguna",`<div class="list-row"><span class="rank-number gold">1</span><div class="grow"><strong>GreenLegend</strong><small>Contoh akun · 38 kontribusi</small></div><b>5.200</b></div><div class="list-row"><span class="rank-number silver">2</span><div class="grow"><strong>EcoRanger</strong><small>Contoh akun · 31 kontribusi</small></div><b>4.850</b></div><div class="list-row"><span class="rank-number bronze">3</span><div class="grow"><strong>BumiSehat</strong><small>Contoh akun · 27 kontribusi</small></div><b>4.100</b></div><div class="list-row"><span class="rank-number">8</span><div class="grow"><strong>${esc(state.user.name)}</strong><small>Akun demo saat ini</small></div><b>${state.user.points.toLocaleString("id-ID")}</b></div>`)}${card("Prinsip peringkat yang adil",`<p class="muted small" style="line-height:1.7">• Hanya setoran yang tercatat dan lolos validasi yang dihitung.<br>• Kategori dan berat material menjadi dasar kontribusi.<br>• Perbandingan antarkelompok perlu mempertimbangkan ukuran populasi dan akses fasilitas.<br>• Peringkat global merupakan rencana jangka panjang, bukan layanan aktif.</p>`)}</div>`;}
function awardPage(){
 const u=state.user;
 const badges=[
  ["🌱","Eco Starter","Konsisten memulai kebiasaan memilah.",u.contributions>=1,`${u.contributions}/1 setoran`],
  ["♻️","Active Recycler","Aktif memilah dan mencatat setoran.",u.contributions>=5,`${u.contributions}/5 setoran`],
  ["🏆","Community Champion","Terlibat dalam aksi komunitas.",u.contributions>=10||state.posts.length>0,`${Math.max(u.contributions,state.posts.length)}/10 aksi`],
  ["🌏","Impact Builder","Kontribusi besar untuk lingkungan.",u.points>=1000||u.weight>=5,`${u.points.toLocaleString("id-ID")}/1.000 poin`],
  ["⭐","Eco Legend","Kontributor luar biasa.",u.points>=3000||u.weight>=15,"Poin & berat tinggi"],
  ["📢","Eco Voice","Berbagi cerita dan menginspirasi.",state.posts.length>=3,`${state.posts.length}/3 unggahan`]
 ];
 const earned=badges.filter(b=>b[3]).length;
 return `${pageHead("EcoAward",`${earned} dari ${badges.length} lencana terbuka berdasarkan aktivitasmu.`,status("PROGRES LIVE"))}<div class="grid grid-3">${badges.map(b=>`<div class="card" style="${b[3]?"border-color:var(--green)":"opacity:.75"}"><div class="stat-icon ${b[3]?"":"purple"}" style="${b[3]?"":"filter:grayscale(1)"}">${b[0]}</div><h3 style="margin:12px 0 7px">${b[1]} ${b[3]?"✅":"🔒"}</h3><p class="muted small">${b[2]}</p><small class="muted" style="display:block;margin-top:8px">${b[4]}</small>${b[3]?status("TERBUKA"):status("Terkunci")}</div>`).join("")}</div>`;
}
function demandPage(){const items=[...state.demands,...[{material:"Botol PET terpilah",desc:"Bersih, kering, dipisah berdasarkan jenis",type:"Material plastik",by:"Contoh mitra"},{material:"Kardus dan kertas",desc:"Kering, tidak tercampur sisa makanan",type:"Material kertas",by:"Contoh mitra"},{material:"Tekstil layak olah",desc:"Dipilah menurut jenis dan kondisi",type:"Material tekstil",by:"Contoh mitra"}]];
 return `${pageHead("EcoDemand",`${state.demands.length} kebutuhan dipublikasikan · ${items.length-state.demands.length} contoh mitra.`,status("PASAR DEMO"))}<div class="grid grid-2">${card("Kebutuhan material",items.map(d=>`<div class="list-row"><div class="grow"><strong>${esc(d.material||d)}</strong><small>${esc(d.desc||"")} · oleh ${esc(d.by||"mitra")}</small></div><b>${esc(d.type||"")}</b></div>`).join(""))}${card("Publikasikan kebutuhan",`<form id="demandForm"><div class="field"><label>Jenis material</label><input name="material" placeholder="Contoh: Botol PET jernih" required maxlength="80"></div><div class="field"><label>Spesifikasi / catatan</label><textarea name="desc" maxlength="300" placeholder="Kualitas, volume, lokasi..." required></textarea></div><button class="btn btn-primary">Publikasikan kebutuhan</button></form><div class="notice orange">Hanya untuk demonstrasi — data tersimpan di browser ini.</div>`)}</div>`;
}
function mapPage(){const events=[{n:"EcoBin Simulasi",lat:-6.2088,lon:106.8456,st:"Aktif",c:"🟢"},{n:"Titik Komunitas",lat:-6.1754,lon:106.8272,st:"Aktif",c:"🟢"},{n:"EcoBin Penuh",lat:-6.2297,lon:106.8240,st:"Perlu pengangkutan",c:"🟠"},{n:"Titik Gangguan",lat:-6.1860,lon:106.8390,st:"Lapor via EcoCare",c:"🔴"}];
 return `${pageHead("EcoMap",`${events.length} titik contoh pada peta OpenStreetMap.`,status("PETA NYATA"))}<div class="card" style="padding:0;overflow:hidden"><iframe title="Peta lokasi EcoBin" src="https://www.openstreetmap.org/export/embed.html?bbox=106.79%2C-6.27%2C106.90%2C-6.15&layer=mapnik&marker=-6.2088%2C106.8456" style="width:100%;height:380px;border:0;display:block"></iframe></div><div class="grid grid-2 section-gap">${events.map(e=>`<div class="feature-tile"><div class="tile-icon">${e.c}</div><div class="grow"><strong>${e.n}</strong><p>${e.st} · ${e.lat}, ${e.lon}</p></div></div>`).join("")}</div><div class="notice orange">Titik adalah contoh data demo pada wilayah Jakarta — bukan lokasi EcoBin asli.</div>`;
}
function socialPage(){return `${pageHead("EcoSocial","Ruang komunitas untuk berbagi kegiatan, ide, dan kampanye lingkungan.",status("POST DEMO"))}<div class="grid grid-2">${card("Bagikan cerita lingkungan",`<form id="postForm"><div class="field"><label>Isi unggahan</label><textarea name="body" maxlength="500" placeholder="Ceritakan aksi positif yang kamu lakukan..." required></textarea></div><button class="btn btn-primary">Publikasikan demo</button></form>`)}${card("Panduan komunitas",`<p class="muted small" style="line-height:1.7">• Bagikan informasi yang benar dan bermanfaat.<br>• Hormati anggota komunitas.<br>• Jangan unggah alamat rumah, nomor pribadi, atau data sensitif.<br>• Konten perlu moderasi sebelum platform dibuka secara publik.</p>`)}</div>${card("Linimasa komunitas",state.posts.length?state.posts.slice().reverse().map(p=>`<div class="feed-post"><div class="feed-head"><div class="avatar">${esc(p.initials)}</div><div><strong>${esc(p.name)}</strong><small>${esc(p.date)} · Unggahan demo</small></div></div><p>${esc(p.body)}</p><div class="feed-actions"><span>♡ Suka (demo)</span><span>▢ Komentar (roadmap)</span></div></div>`).join(""):`<div class="empty-state"><span>♧</span><strong>Belum ada unggahan</strong><p>Jadilah yang pertama berbagi cerita.</p></div>`)}`;}
function eventPage(){const sample=[["🌳","Aksi tanam pohon","Agenda komunitas"],["🧹","Bersih lingkungan","Aksi warga"],["♻️","Hari pilah sampah","Edukasi sekolah"]];
 const all=[...state.events.map(e=>({t:e.title,d:e.date,by:e.by||"Komunitas",mine:true})),...sample.map(e=>({t:e[1],d:"TBD",by:e[2],mine:false}))];
 return `${pageHead("EcoEvent",`${state.events.length} acara dibuat pengguna · ${sample.length} contoh.`,status("LIVE"))}<div class="grid grid-2">${card("Agenda acara",all.map(e=>`<div class="list-row"><span class="tile-icon">📅</span><div class="grow"><strong>${esc(e.t)}</strong><small>${esc(e.d)} · ${esc(e.by)}${e.mine?" · <b style='color:var(--green)'>milikmu</b>":""}</small></div>${status(e.mine?"Milikmu":"Contoh")}</div>`).join(""))}${card("Buat acara",`<form id="eventForm"><div class="field"><label>Nama acara</label><input name="title" maxlength="80" placeholder="Contoh: Aksi tanam 100 pohon" required></div><div class="field"><label>Tanggal</label><input name="date" type="date" required></div><div class="field"><label>Lokasi / keterangan</label><input name="by" maxlength="80" placeholder="Contoh: Taman kota, Sabtu pagi" required></div><button class="btn btn-primary">Publikasikan acara</button></form>`)}${card("Panduan acara",`<p class="muted small" style="line-height:1.7">Acara yang kamu buat tersimpan di browser ini dan tampil di agenda. Untuk versi publik, data perlu disimpan di server agar terlihat semua pengguna.</p>`)}</div>`;
}
function newsPage(){return `${pageHead("EcoNews","Ruang edukasi tentang pemilahan, daur ulang, dan gaya hidup berkelanjutan.",status("KONTEN CONTOH"))}<div class="grid grid-3">${[["♻️","Kenali tiga aliran sampah","Sampah basah, kering, dan kertas membutuhkan penanganan berbeda."],["📦","Mengapa material harus bersih?","Kualitas dan kontaminasi memengaruhi proses pemanfaatan kembali."],["🌱","Mulai dari kebiasaan kecil","Pilah dari sumber dan ikuti ketentuan pengelola setempat."]].map(n=>`<div class="card"><div class="stat-icon purple">${n[0]}</div><h3 style="margin:12px 0 7px">${n[1]}</h3><p class="muted small" style="line-height:1.6">${n[2]}</p>${status("Artikel demo")}</div>`).join("")}</div>`;}
function partnerPage(){return `${pageHead("EcoPartner","Ruang kolaborasi untuk pengolah sampah, perusahaan, universitas, komunitas, dan pemerintah.",status("BELUM ADA MITRA TERVERIFIKASI"))}<div class="grid grid-3">${[["🏭","Pengolah material","Menerima material sesuai standar mutu."],["🏫","Sekolah & universitas","Edukasi, riset, dan pengembangan teknologi."],["🏢","Perusahaan","Menyampaikan kebutuhan dan program tanggung jawab lingkungan."],["🏛️","Pemerintah","Dukungan kebijakan dan pengelolaan wilayah."],["🤝","Komunitas","Pengumpulan dan kegiatan warga."],["🚚","Pengangkut","Pengangkutan material ke fasilitas yang sesuai."]].map(x=>`<div class="feature-tile"><div class="tile-icon">${x[0]}</div><div><strong>${x[1]}</strong><p>${x[2]}</p></div></div>`).join("")}</div><div class="notice orange">Belum ada perusahaan atau lembaga yang boleh dianggap sebagai mitra resmi tanpa persetujuan dan verifikasi nyata.</div>`;}
function schoolPage(){return `${pageHead("EcoSchool","Konsep dashboard untuk sekolah, kampus, dan lembaga pendidikan.",status("KONSEP"))}<div class="grid grid-2">${card("Fitur lembaga",`<div class="list-row"><div class="grow"><strong>Program pilah sampah</strong><small>Target dan laporan kegiatan sekolah</small></div>${status("Roadmap")}</div><div class="list-row"><div class="grow"><strong>EcoRank antar sekolah</strong><small>Perbandingan kontribusi yang tervalidasi</small></div>${status("Roadmap")}</div><div class="list-row"><div class="grow"><strong>Panitia kegiatan</strong><small>Pengelolaan event dan titik pengumpulan</small></div>${status("Roadmap")}</div>`)}${card("Manfaat",`<p class="muted small" style="line-height:1.7">EcoSchool dirancang untuk menghubungkan edukasi lingkungan dengan aktivitas nyata. Sekolah dapat mengelola kegiatan, memantau kontribusi, dan mengajak siswa berpartisipasi melalui program yang aman serta terukur.</p>`)}</div>`;}
function influencerPage(){return `${pageHead("EcoInfluencer","Program kolaborasi dengan kreator dan penggerak lingkungan.",status("KONSEP"))}<div class="grid grid-2">${card("Peran penggerak",`<p class="muted small" style="line-height:1.7">Mengedukasi masyarakat, mengajak komunitas ikut memilah, mendokumentasikan kegiatan, dan menyebarkan informasi yang telah diverifikasi.</p>`)}${card("Prinsip program",`<p class="muted small" style="line-height:1.7">Kolaborasi harus transparan, tidak membuat klaim dampak palsu, menjaga privasi peserta, dan mengungkapkan konten sponsor bila ada.</p>`)}</div>`;}


const translations = {
 "id": {},
 "en": {
  "WORKSPACE":"WORKSPACE","ECOSYSTEM":"ECOSYSTEM","ORGANISASI":"ORGANIZATION","AKUN":"ACCOUNT",
  "Beranda":"Home","EcoBin Pintar":"Smart EcoBin","Profil Saya":"My Profile","Pengaturan":"Settings",
  "Setiap kontribusi punya arti. 🌱":"Every contribution matters. 🌱",
  "EcoReward menghubungkan pemilahan sampah, pencatatan kontribusi, komunitas, dan mitra pemanfaatan material dalam satu ekosistem.":"EcoReward connects waste sorting, contribution records, communities, and material recovery partners in one ecosystem.",
  "＋ Catat setoran demo":"＋ Record demo deposit","♻ Pemilahan terarah":"♻ Guided sorting","◈ Kontribusi tercatat":"◈ Tracked contributions","🌏 Gerakan bersama":"🌏 Collective action",
  "Total EcoPoint":"Total EcoPoints","Sampah tercatat":"Waste recorded","Kontribusi":"Contributions","Peringkat":"Ranking",
  "Poin demo":"Demo points","Akumulasi demo":"Demo total","Aktivitas tercatat":"Recorded activity","Peringkat contoh":"Sample ranking",
  "Perjalanan Eco kamu":"Your Eco journey","Terus berkontribusi untuk membuka pencapaian berikutnya.":"Keep contributing to unlock the next achievement.",
  "Papan peringkat contoh":"Sample leaderboard","Lihat EcoRank →":"View EcoRank →","Setoran terbaru":"Recent deposits","Belum ada setoran":"No deposits yet",
  "Catat setoran demo melalui EcoBin.":"Record a demo deposit through EcoBin.","Status ekosistem":"Ecosystem status",
  "Perangkat sensor dan timbangan":"Sensor and weighing device","Menunggu ESP32":"Waiting for ESP32","Dashboard dan interaksi demo":"Dashboard and demo interactions",
  "Database online":"Online database","Belum tersedia":"Not available yet","Aktif":"Active",
  "Catat setoran sampah":"Record waste deposit","Kategori sampah":"Waste category","Pilih kategori":"Choose category",
  "Sampah basah":"Organic / wet waste","Sampah kering":"Dry waste","Sampah kertas":"Paper waste","Berat (kg)":"Weight (kg)",
  "Identitas pengguna (demo)":"User identity (demo)","Simpan setoran demo":"Save demo deposit","Riwayat setoran":"Deposit history",
  "EcoScan":"EcoScan","Area identifikasi":"Identification area","Contoh hasil identifikasi":"Sample identification result",
  "Belum ada hasil":"No result yet","Coba hasil identifikasi demo":"Try sample identification",
  "EcoInsight":"EcoInsight","EcoImpact":"EcoImpact","Analisis material":"Material analysis","Hasil rekomendasi":"Recommendation",
  "Hitung estimasi dampak":"Estimate impact","Estimasi hasil":"Estimated result","Belum dihitung":"Not calculated yet",
  "Masukkan material dan berat untuk melihat estimasi demo.":"Enter material and weight to view the demo estimate.",
  "Bahasa / Language":"Language","Ganti bahasa melalui tombol ID / EN di bagian atas.":"Switch language using the ID / EN button at the top.",
  "Tampilan":"Appearance","Tema gelap":"Dark theme","Ubah tampilan website di perangkat ini.":"Change the website appearance on this device.",
  "Data prototipe":"Prototype data","Reset seluruh data demo":"Reset all demo data",
  "Marketplace konsep untuk barang layak pakai dan material yang dapat dimanfaatkan kembali.":"A concept marketplace for reusable goods and recoverable materials.",
  "Ruang komunitas untuk berbagi kegiatan, ide, dan kampanye lingkungan.":"A community space for sharing activities, ideas, and environmental campaigns.",
  "Agenda aksi lingkungan yang dapat dikelola oleh sekolah dan komunitas.":"Environmental activities that can be managed by schools and communities.",
  "Ruang edukasi tentang pemilahan, daur ulang, dan gaya hidup berkelanjutan.":"An educational space about sorting, recycling, and sustainable living.",
  "Konsep peta lokasi EcoBin, titik pengumpulan, dan status layanan.":"A concept map of EcoBin locations, collection points, and service status.",
  "Laporkan kendala EcoBin agar dapat ditindaklanjuti oleh pengelola.":"Report EcoBin issues for administrators to follow up.",
  "Simpan profil demo":"Save demo profile","Nama tampilan":"Display name","Peran akun demo":"Demo account role",
  "Pengguna":"User","Panitia":"Organizer","Partner":"Partner","Admin":"Admin",
  "From Waste to Worth, From Community to Global Movement.":"From Waste to Worth, From Community to Global Movement."
 }
};
function translatePage(){
 const lang=state.language;
 document.documentElement.lang=lang==="en"?"en":"id";
 const dict=translations[lang]||{};
 const walker=document.createTreeWalker($("#pageContent"),NodeFilter.SHOW_TEXT);
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(node=>{const raw=node.nodeValue;const trimmed=raw.trim();if(dict[trimmed])node.nodeValue=raw.replace(trimmed,dict[trimmed]);});
 const labels={
  "Beranda":"Home","EcoBin Pintar":"Smart EcoBin","Profil Saya":"My Profile","Pengaturan":"Settings",
  "WORKSPACE":"WORKSPACE","ECOSYSTEM":"ECOSYSTEM","ORGANISASI":"ORGANIZATION","AKUN":"ACCOUNT"
 };
 if(lang==="en"){
  $$(".nav-link").forEach(a=>{const label=a.dataset.page==="Beranda"?"Home":a.dataset.page==="EcoBin"?"Smart EcoBin":a.dataset.page==="Profil"?"My Profile":a.dataset.page==="Pengaturan"?"Settings":a.dataset.page==="EcoInsight"?"EcoInsight":a.dataset.page==="EcoImpact"?"EcoImpact":a.dataset.page;const span=a.querySelector("span");a.childNodes.forEach(n=>{if(n.nodeType===Node.TEXT_NODE&&n.nodeValue.trim())n.nodeValue=" "+label;});});
  $$(".menu-label").forEach(el=>{el.textContent=labels[el.textContent]||el.textContent;});
 }
 $("#languageToggle").textContent=lang==="id"?"EN":"ID";
 $("#languageToggle").title=lang==="id"?"Switch to English":"Ganti ke Bahasa Indonesia";
}
function setLanguage(lang){state.language=lang;store.write("language",lang);render();}

document.addEventListener("click",e=>{
 const nav=e.target.closest("[data-page]");if(nav){e.preventDefault();go(nav.dataset.page);return;}
 const goBtn=e.target.closest("[data-go]");if(goBtn){go(goBtn.dataset.go);return;}
 const action=e.target.closest("[data-action]")?.dataset.action;if(!action)return;
 if(action==="theme"){state.dark=!state.dark;document.body.classList.toggle("dark",state.dark);store.write("dark",state.dark);render();}
 if(action==="startCamera"){startEcoScanCamera();}
 if(action==="stopCamera"){stopEcoScanCamera();}
 if(action==="gift")toast("Katalog hadiah ini masih berupa contoh.");
 if(action==="event")toast("Agenda ini masih berupa contoh kegiatan.");
 if(action==="scanDemo"){$("#scanResult").innerHTML=`<div class="stat-icon" style="margin:0 auto 10px">🧴</div><strong>Contoh: Botol plastik PET</strong><p>Material anorganik · perlu pemeriksaan manual.</p><span class="status demo">HASIL SIMULASI</span>`;}
 if(action==="reset"&&confirm("Hapus seluruh data demo yang tersimpan di browser ini?")){["user","deposits","reports","posts","listings","dark","usedCodes","background","loggedIn","communities","communityMessages","events","demands"].forEach(k=>localStorage.removeItem("ecoreward_"+k));location.reload();}
});
document.addEventListener("submit",e=>{
 e.preventDefault();const form=e.target,fd=new FormData(form);
 if(form.id==="depositForm"){
   const category=fd.get("category"),weight=Number(fd.get("weight"));if(!category||!Number.isFinite(weight)||weight<=0)return;
   const rate={"Sampah basah":10,"Sampah kering":20,"Sampah kertas":15};
   const points=Math.round(weight*rate[category]*10);
   state.deposits.push({category,weight,points,date:new Date().toLocaleString("id-ID")});
   state.user.points+=points;state.user.weight+=weight;state.user.contributions+=1;save();render();toast(`Setoran demo tercatat: +${points} EcoPoint.`);
 }
 if(form.id==="postForm"){
   const body=String(fd.get("body")||"").trim();if(!body)return;
   state.posts.push({name:state.user.name,initials:state.user.name.slice(0,2).toUpperCase(),body,date:new Date().toLocaleString("id-ID")});
   save();render();toast("Unggahan demo berhasil dibuat.");
 }
 if(form.id==="insightForm"){
   const material=fd.get("material"),weight=Number(fd.get("weight"));
   if(!material||!Number.isFinite(weight)||weight<=0)return;
   const recommendations={
     basah:"Komposkan di tumpukan kompos atau sediakan organik bin terpisah.",
     pet:"Rinse, remove labels, flatten, and separate by color type for recycling.",
     kertas:"Flatten cardboard boxes, keep dry, separate from wet waste.",
     logam:"Rinse if food-contaminated, check if recyclable locally.",
     elektronik:"Bring to e-waste collection point. Do not put in regular trash.",
     tekstil:"Donate if reusable, or cut into rags for cleaning if worn."
   };
   $("#insightResult").innerHTML=`<div class="stat-icon" style="margin:0 auto 10px">✦</div><strong>Rekomendasi: ${material.toUpperCase()}</strong><p>${recommendations[material]||"Ikuti panduan pemilahan setempat."}</p><p class="muted tiny">Berat: ${weight} kg</p><span class="status active">REKOMENDASI DEMO</span>`;
   toast("Analisis material selesai.");
 }
 if(form.id==="impactForm"){
   const material=Number(fd.get("material")),weight=Number(fd.get("weight"));
   if(!Number.isFinite(weight)||weight<=0)return;
   const co2Saved=Math.round(weight*material);
   const waterSaved=Math.round(weight*material*2.5);
   $("#impactResult").innerHTML=`<div class="stat-icon" style="margin:0 auto 10px">🌍</div><strong>Estimasi Dampak</strong><p>CO₂ terhindari: ~${co2Saved} kg</p><p>Air terhemat: ~${waterSaved} liter</p><p class="muted tiny">Berdasarkan ${weight} kg material</p><span class="status active">ESTIMASI DEMO</span>`;
   toast("Estimasi dampak dihitung.");
 }
 if(form.id==="manualCodeForm"){
   const code=String(fd.get("code")||"").trim();
   if(!code)return;
   $("#scanResult").innerHTML=`<div class="stat-icon" style="margin:0 auto 10px">✅</div><strong>${esc(code)}</strong><p>Kode dimasukkan secara manual. Validasi akun/mesin tetap memerlukan server.</p><span class="status active">KODE MANUAL</span>`;
   toast("Kode manual diterima.");
 }
});
async function startEcoScanCamera(){
  const video=$("#scanVideo"),placeholder=$("#cameraPlaceholder");
  if(!navigator.mediaDevices?.getUserMedia){toast("Browser ini tidak menyediakan akses kamera.");return;}
  if(!("BarcodeDetector" in window)){toast("Browser belum mendukung pembacaan QR/barcode otomatis. Gunakan input manual.");return;}
  try{
    state.cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
    video.srcObject=state.cameraStream;placeholder.style.display="none";
    const detector=new BarcodeDetector({formats:["qr_code","ean_13","ean_8","code_128","upc_a","upc_e"]});
    const scan=async()=>{
      if(!state.cameraStream)return;
      try{
        if(video.readyState>=2){
          const codes=await detector.detect(video);
          if(codes.length){
            const value=codes[0].rawValue;
            $("#scanResult").innerHTML=`<div class="stat-icon" style="margin:0 auto 10px">✅</div><strong>${esc(value)}</strong><p>Kode terdeteksi melalui kamera. Validasi akun/mesin tetap memerlukan server.</p><span class="status active">KODE TERBACA</span>`;
            stopEcoScanCamera();toast("Kode berhasil dibaca.");return;
          }
        }
      }catch(err){}
      state.cameraTimer=setTimeout(scan,450);
    };
    scan();toast("Kamera aktif. Arahkan ke QR atau barcode.");
  }catch(err){toast("Kamera tidak dapat diakses. Periksa izin browser dan gunakan HTTPS atau localhost.");}
}
function stopEcoScanCamera(){
  if(state.cameraTimer)clearTimeout(state.cameraTimer);
  state.cameraTimer=null;
  if(state.cameraStream){state.cameraStream.getTracks().forEach(track=>track.stop());state.cameraStream=null;}
  const video=$("#scanVideo");if(video)video.srcObject=null;
  const placeholder=$("#cameraPlaceholder");if(placeholder)placeholder.style.display="grid";
}
$("#languageToggle").addEventListener("click",()=>setLanguage(state.language==="id"?"en":"id"));
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#themeToggle").addEventListener("click",()=>{state.dark=!state.dark;document.body.classList.toggle("dark",state.dark);store.write("dark",state.dark);});
if(state.dark)document.body.classList.add("dark");

// Show demo banner if in demo mode
if(!CONFIG.isProduction && CONFIG.demoWarnings?.show){
  const demoBanner=document.createElement("div");
  demoBanner.className="demo-banner";
  demoBanner.innerHTML=`
    <span>⚠️ <strong>DEMO MODE</strong> - Data stored locally. Not connected to production database.</span>
    <button onclick="this.parentElement.remove()">✕</button>
  `;
  const bannerStyle=document.createElement("style");
  bannerStyle.textContent=`
    .demo-banner{
      position:fixed;top:0;left:0;right:0;
      background:linear-gradient(90deg,#ff9800,#f57c00);
      color:#fff;padding:12px 20px;
      display:flex;justify-content:space-between;align-items:center;
      font-size:13px;font-weight:600;z-index:9999;
      box-shadow:0 4px 12px rgba(0,0,0,0.15);
    }
    .demo-banner button{
      background:rgba(255,255,255,0.2);
      border:none;color:#fff;padding:4px 10px;
      border-radius:6px;cursor:pointer;font-weight:bold;
    }
    .demo-banner button:hover{background:rgba(255,255,255,0.3);}
  `;
  document.head.appendChild(bannerStyle);
  document.body.appendChild(demoBanner);
}

// State tambahan (harus diinisialisasi sebelum render pertama)
state.usedCodes = store.read("usedCodes", []);
state.background = store.read("background", "mint");
state.loggedIn = store.read("loggedIn", true);

// Buka halaman dari hash (dipakai shortcut PWA / deep link)
const hashPage=(location.hash||"").replace("#","");
if(menuNames.includes(hashPage))state.page=hashPage;

render();


/* ============================================================
   EcoReward extensions — local prototype only
   Foto, kode hadiah, tema, login demo, dan laporan perangkat
   disimpan di browser. Belum memakai server atau mitra nyata.
   ============================================================ */

function applyBackground(){
  const backgrounds={
    mint:"linear-gradient(135deg,#f1faf4,#f4f0ff)",
    sky:"linear-gradient(135deg,#edf7ff,#f2f0ff)",
    sunset:"linear-gradient(135deg,#fff4e9,#f9edff)",
    ocean:"linear-gradient(135deg,#e8f8f8,#edf1ff)",
    plain:"#f5f8f6"
  };
  document.body.style.background=backgrounds[state.background]||backgrounds.mint;
}

function marketPage(){
  const samples=[
    ["👕","Pakaian layak pakai","Rp25.000","Tekstil"],
    ["📚","Buku bacaan","Rp15.000","Buku"],
    ["🪑","Perabot bekas","Rp80.000","Rumah tangga"],
    ["🧴","Botol PET terpilah","Harga sesuai kualitas","Material"],
    ["💻","Elektronik berfungsi","Rp150.000","Elektronik"],
    ["📦","Kardus bersih","Harga sesuai berat","Kertas"]
  ];
  const sampleCards=samples.map(p=>`<div class="card product-card"><div class="product-art">${p[0]}</div><div class="product-info"><span class="tag">${p[3]}</span><strong style="margin-top:8px">${p[1]}</strong><p>Contoh listing prototipe. Kondisi dan ketersediaan perlu diverifikasi.</p><div class="product-price">${p[2]}</div></div></div>`).join("");
  const userCards=state.listings.slice().reverse().map(p=>`<div class="card product-card">${p.photo?`<img src="${p.photo}" alt="Foto ${esc(p.name)}" style="width:100%;height:150px;object-fit:cover">`:`<div class="product-art">📦</div>`}<div class="product-info"><span class="tag">Listing demo</span><strong style="margin-top:8px">${esc(p.name)}</strong><p>${esc(p.condition)}</p><div class="product-price">${esc(p.price)}</div><p>Kontak: ${esc(p.contact||"Belum dicantumkan")}</p></div></div>`).join("");
  return `${pageHead("EcoMarket","Tempat berbagi informasi barang layak pakai dan material yang dapat dimanfaatkan kembali.",status("TRANSAKSI DEMO"))}
    <div class="notice">Listing hanya tersimpan di browser ini. Belum ada transaksi, pembayaran, chat langsung, atau verifikasi penjual. Jangan masukkan alamat rumah atau data sensitif.</div>
    <div class="grid grid-2 section-gap">
      ${card("Buat listing baru",`<form id="listingForm"><div class="field"><label>Nama barang/material</label><input name="name" maxlength="70" required placeholder="Contoh: Buku pelajaran"></div><div class="field"><label>Kategori</label><select name="category"><option>Barang layak pakai</option><option>Plastik terpilah</option><option>Kertas/kardus</option><option>Logam</option><option>Tekstil</option><option>Lainnya</option></select></div><div class="field"><label>Kondisi dan keterangan</label><textarea name="condition" maxlength="300" required placeholder="Jelaskan kondisi barang..."></textarea></div><div class="field"><label>Harga/keterangan harga</label><input name="price" maxlength="50" placeholder="Contoh: Rp20.000 / negosiasi" required></div><div class="field"><label>Kontak opsional (hindari data pribadi sensitif)</label><input name="contact" maxlength="60" placeholder="Email khusus / kontak usaha"></div><div class="field"><label>Foto barang (maks. 500 KB)</label><input name="photo" type="file" accept="image/*"></div><button class="btn btn-primary" type="submit">＋ Simpan listing demo</button></form>`)}
      ${card("Panduan EcoMarket",`<div class="list-row"><div class="grow"><strong>Foto yang jelas</strong><small>Tampilkan kondisi barang dengan jujur.</small></div>📷</div><div class="list-row"><div class="grow"><strong>Informasi lengkap</strong><small>Tulis kategori, kondisi, dan harga.</small></div>📝</div><div class="list-row"><div class="grow"><strong>Verifikasi sebelum transaksi</strong><small>Pastikan penjual dan barang dapat dipercaya.</small></div>✓</div><div class="notice orange">Fitur chat, pembayaran, dan pengiriman aman memerlukan backend dan sistem perlindungan transaksi.</div>`)}</div>
    <div class="section-gap"><h2 style="font:800 15px Manrope;margin:0 0 12px">Listing contoh dan komunitas</h2><div class="grid grid-3">${sampleCards}${userCards}</div></div>`;
}

function carePage(){
  return `${pageHead("EcoCare","Catat gangguan EcoBin dengan kode perangkat, wilayah, detail masalah, dan foto pendukung.",status("LAPORAN LOKAL"))}
    <div class="grid grid-2">
      ${card("Buat laporan gangguan",`<form id="careForm"><div class="field"><label>Kode perangkat EcoBin</label><input name="machine" maxlength="40" placeholder="Contoh: ECO-SDA-001" required></div><div class="field"><label>Wilayah/lokasi umum</label><input name="location" maxlength="100" placeholder="Contoh: Sidoarjo, Jawa Timur" required></div><div class="field"><label>Jenis kendala</label><select name="type" required><option value="">Pilih kendala</option><option>Mesin tidak menyala</option><option>Layar tidak berfungsi</option><option>Sensor bermasalah</option><option>Penimbangan bermasalah</option><option>Tempat sampah penuh</option><option>Lainnya</option></select></div><div class="field"><label>Detail laporan</label><textarea name="detail" maxlength="500" placeholder="Jelaskan kondisi perangkat..." required></textarea></div><div class="field"><label>Foto kondisi perangkat (maks. 500 KB)</label><input name="photo" type="file" accept="image/*"></div><button class="btn btn-primary" type="submit">Kirim laporan demo</button></form><div class="notice orange">Laporan tersimpan di browser ini saja dan belum dikirim ke petugas. Jangan memotret orang, alamat pribadi, atau informasi sensitif.</div>`)}
      ${card("Riwayat laporan",state.reports.length?state.reports.slice().reverse().map(r=>`<div class="list-row" style="align-items:flex-start"><div class="grow"><strong>${esc(r.machine)} · ${esc(r.type)}</strong><small>${esc(r.location)} · ${esc(r.date)}</small><small>${esc(r.detail)}</small>${r.photo?`<img src="${r.photo}" alt="Foto laporan" style="display:block;width:100%;max-height:150px;object-fit:cover;border-radius:10px;margin-top:9px">`:""}</div>${status("Demo","warn")}</div>`).join(""):`<div class="empty-state"><span>🛠️</span><strong>Belum ada laporan</strong><p>Laporan perangkat akan tampil di sini.</p></div>`)}</div>
    </div><div class="notice green">Setiap EcoBin sebaiknya memiliki kode unik berdasarkan wilayah dan nomor perangkat, misalnya ECO-SDA-001. Format ini contoh rancangan, bukan kode perangkat yang sudah terdaftar.</div>`;
}

function giftPage(){
  return `${pageHead("EcoGift","Masukkan kode hadiah demo untuk melihat simulasi penambahan EcoPoint.",status("KODE DEMO"))}
    <div class="grid grid-2">${card("Tukarkan kode hadiah",`<form id="giftCodeForm"><div class="field"><label>Kode hadiah</label><input name="code" maxlength="40" autocomplete="off" placeholder="Masukkan kode dari penyelenggara" required></div><button class="btn btn-primary" type="submit">Periksa kode</button></form><div class="notice">Kode pada prototipe hanya simulasi. Kode mitra sungguhan harus diterbitkan dan diverifikasi oleh mitra melalui server.</div>`)}
    ${card("Program hadiah",`<div class="list-row"><div class="grow"><strong>EcoReward Welcome</strong><small>Contoh hadiah pengguna baru</small></div>${status("Konsep")}</div><div class="list-row"><div class="grow"><strong>Partner Campaign</strong><small>Bonus dari kampanye mitra yang disetujui</small></div>${status("Belum aktif","warn")}</div><div class="list-row"><div class="grow"><strong>Kode sudah digunakan</strong><small>${state.usedCodes.length} kode pada browser ini</small></div><b>${state.usedCodes.length}</b></div>`)}</div>`;
}

function settingsPage(){
  return `${pageHead("Pengaturan","Atur tampilan, latar belakang, dan sesi akun demo.",status("PREFERENSI LOKAL"))}
    <div class="grid grid-2">${card("Tampilan dan latar belakang",`<div class="list-row"><div class="grow"><strong>Tema gelap</strong><small>Ubah tampilan website.</small></div><button class="btn btn-soft" data-action="theme">${state.dark?"Nonaktifkan":"Aktifkan"}</button></div><div class="field" style="margin-top:14px"><label>Pilih latar belakang</label><select id="backgroundSelect"><option value="mint" ${state.background==="mint"?"selected":""}>Mint & Lavender</option><option value="sky" ${state.background==="sky"?"selected":""}>Sky Blue</option><option value="sunset" ${state.background==="sunset"?"selected":""}>Soft Sunset</option><option value="ocean" ${state.background==="ocean"?"selected":""}>Ocean Mist</option><option value="plain" ${state.background==="plain"?"selected":""}>Minimal White</option></select></div><div class="list-row"><div class="grow"><strong>Bahasa / Language</strong><small>Ganti bahasa melalui tombol ID / EN.</small></div><button class="btn btn-soft" data-action="language">${state.language==="id"?"Indonesia":"English"}</button></div>`)}
    ${card("Akun dan keamanan",`<div class="list-row"><div class="grow"><strong>Status sesi</strong><small>${state.loggedIn?"Masuk sebagai "+esc(state.user.name):"Belum masuk"}</small></div>${status("LOGIN DEMO")}</div><button class="btn btn-outline" data-action="logout">Keluar dari akun demo</button><div class="notice orange">Ini bukan autentikasi sungguhan. Jangan gunakan kata sandi asli. Login aman memerlukan server, penyimpanan password yang di-hash, dan pengelolaan sesi.</div>`)}
    ${card("Data prototipe",`<p class="muted small" style="line-height:1.7">Data tersimpan pada localStorage browser ini. Foto berukuran besar dapat memenuhi kapasitas penyimpanan.</p><button class="btn btn-danger" data-action="reset">Reset seluruh data demo</button>`)}</div>`;
}

function communityPage(){
  const active=state.communities.find(c=>c.id===(state.activeCommunity||state.communities[0]?.id));
  const messages=active?state.communityMessages.filter(m=>m.communityId===active.id):[];
  return `${pageHead("EcoCommunity","Ruang organisasi dan komunitas EcoReward. Buat organisasi, kelola channel, dan berdiskusi bersama anggota.",`<button class="btn btn-primary" data-action="communityCreate">＋ Buat organisasi</button>`)}
    <div class="community-layout">
      <aside class="community-servers card"><div class="community-title">ORGANISASIKU</div>${state.communities.map(c=>`<button class="community-server ${active&&c.id===active.id?"selected":""}" data-community="${esc(c.id)}"><span class="community-avatar">${esc(c.name.slice(0,1).toUpperCase())}</span><span><strong>${esc(c.name)}</strong><small>${Number(c.members)||1} anggota</small></span></button>`).join("")||`<p class="muted small">Belum bergabung dengan organisasi.</p>`}<div class="notice">Organisasi pada versi ini tersimpan lokal di browser. Sinkronisasi lintas pengguna menunggu integrasi database dan kebijakan akses.</div></aside>
      <section class="community-chat card"><div class="community-chat-head"><div><h2>${active?esc(active.name):"Belum ada organisasi"}</h2><small>${active?esc(active.description):"Buat organisasi untuk memulai."}</small></div>${status("PRATINJAU LOKAL","demo")}</div>
      ${active?`<div class="community-channel-row"><span class="channel-pill"># umum</span><span class="channel-pill"># kegiatan</span><span class="channel-pill"># pengumuman</span><span class="channel-pill"># ide-daur-ulang</span></div><div class="community-messages">${messages.map(m=>`<article class="community-message"><div class="avatar">${esc((m.name||"E").slice(0,2).toUpperCase())}</div><div><div class="community-message-meta"><strong>${esc(m.name)}</strong><small>${esc(m.time)}</small></div><p>${esc(m.body)}</p></div></article>`).join("")||`<div class="empty-state"><span>💬</span><strong>Belum ada pesan</strong><p>Mulai diskusi yang bermanfaat.</p></div>`}</div><form id="communityMessageForm" class="community-compose"><input name="message" maxlength="700" placeholder="Kirim pesan ke #umum..." required><button class="btn btn-primary">Kirim</button></form>`:`<div class="empty-state"><span>🌱</span><strong>Mulai komunitasmu</strong><p>Buat organisasi untuk mengundang anggota.</p></div>`}
      </section>
    </div><div class="notice orange">Keamanan: jangan membagikan kata sandi, alamat rumah, nomor pribadi, atau kode rahasia di chat. Chat ini belum real-time dan belum tersimpan di Supabase.</div>`;
}

function profilePage(){
  return `${pageHead("Profil Saya","Ubah nama tampilan dan peran untuk demonstrasi.",status("AKUN LOKAL"))}
    <div class="grid grid-2">${card("Profil dan sesi demo",`<form id="profileForm"><div class="field"><label>Nama tampilan</label><input name="name" value="${esc(state.user.name)}" maxlength="35" required></div><div class="field"><label>Peran akun demo</label><select name="role"><option ${state.user.role==="Pengguna"?"selected":""}>Pengguna</option><option ${state.user.role==="Panitia"?"selected":""}>Panitia</option><option ${state.user.role==="Partner"?"selected":""}>Partner</option><option ${state.user.role==="Admin"?"selected":""}>Admin</option></select></div><button class="btn btn-primary">Simpan profil demo</button></form><div class="notice orange">Peran hanya untuk simulasi tampilan, bukan izin akses yang aman.</div>`)}
    ${card("Ringkasan kontribusi",`<div class="list-row"><div class="grow"><strong>EcoPoint</strong><small>Total poin demo</small></div><b>${state.user.points.toLocaleString("id-ID")}</b></div><div class="list-row"><div class="grow"><strong>Berat tercatat</strong><small>Total setoran demo</small></div><b>${state.user.weight.toFixed(2)} kg</b></div><div class="list-row"><div class="grow"><strong>Kontribusi</strong><small>Jumlah aktivitas demo</small></div><b>${state.user.contributions}</b></div>`)}</div>`;
}

function readImageFile(file){
  return new Promise((resolve,reject)=>{
    if(!file){resolve("");return;}
    if(!file.type.startsWith("image/")){reject(new Error("File harus berupa gambar."));return;}
    if(file.size>500*1024){reject(new Error("Ukuran foto maksimal 500 KB."));return;}
    const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error("Foto gagal dibaca."));reader.readAsDataURL(file);
  });
}

// Interaksi tambahan untuk fitur yang baru ditambahkan.
document.addEventListener("change",e=>{
  if(e.target.id==="backgroundSelect"){
    state.background=e.target.value;store.write("background",state.background);applyBackground();toast("Latar belakang diperbarui.");
  }
});

document.addEventListener("click",e=>{
  const communityButton=e.target.closest("[data-community]");
  if(communityButton){state.activeCommunity=communityButton.dataset.community;render();return;}
  const action=e.target.closest("[data-action]")?.dataset.action;
  if(action==="communityCreate"){
    const name=prompt("Nama organisasi/komunitas?");if(!name||!name.trim())return;
    const description=prompt("Deskripsi singkat organisasi?")||"Komunitas EcoReward";
    const id="org-"+Date.now();state.communities.push({id,name:name.trim().slice(0,60),description:description.trim().slice(0,180),members:1,channel:"umum"});
    state.activeCommunity=id;store.write("communities",state.communities);render();toast("Organisasi demo berhasil dibuat.");return;
  }
  if(action==="language")setLanguage(state.language==="id"?"en":"id");
  if(action==="logout"){
    state.loggedIn=false;store.write("loggedIn",false);
    toast("Sesi demo ditutup. Untuk masuk kembali, buka Profil dan simpan nama tampilan.");
  }
});

document.addEventListener("submit",async e=>{
  const form=e.target;
  if(form.id==="communityMessageForm"){
    e.preventDefault();const message=String(new FormData(form).get("message")||"").trim();if(!message)return;
    const community=state.communities.find(c=>c.id===(state.activeCommunity||state.communities[0]?.id));if(!community){toast("Pilih atau buat organisasi dulu.");return;}
    state.communityMessages.push({communityId:community.id,channel:"umum",name:state.user.name,body:message,time:new Date().toLocaleString("id-ID")});
    store.write("communityMessages",state.communityMessages);render();toast("Pesan demo dikirim.");return;
  }
  if(form.id==="listingForm"){
    e.preventDefault();const fd=new FormData(form);
    try{
      const photo=await readImageFile(fd.get("photo"));
      state.listings.push({name:String(fd.get("name")).trim(),category:fd.get("category"),condition:String(fd.get("condition")).trim(),price:String(fd.get("price")).trim(),contact:String(fd.get("contact")||"").trim(),photo,date:new Date().toLocaleString("id-ID")});
      store.write("listings",state.listings);render();toast("Listing demo berhasil disimpan.");
    }catch(err){toast(err.message||"Listing gagal disimpan.");}
  }
  if(form.id==="careForm"){
    e.preventDefault();e.stopImmediatePropagation();const fd=new FormData(form);
    try{
      const photo=await readImageFile(fd.get("photo"));
      state.reports.push({machine:String(fd.get("machine")).trim().toUpperCase(),location:String(fd.get("location")).trim(),type:fd.get("type"),detail:String(fd.get("detail")).trim(),photo,date:new Date().toLocaleString("id-ID")});
      save();render();toast("Laporan demo tersimpan di browser.");
    }catch(err){toast(err.message||"Laporan gagal disimpan.");}
  }
  if(form.id==="profileForm"){
    e.preventDefault();e.stopImmediatePropagation();const fd=new FormData(form);
    state.user.name=String(fd.get("name")||"").trim()||"Eco Warrior";state.user.role=fd.get("role");state.loggedIn=true;store.write("loggedIn",true);save();render();toast("Profil demo disimpan dan sesi demo aktif.");
  }
  if(form.id==="demandForm"){
    e.preventDefault();e.stopImmediatePropagation();const f=new FormData(form);
    state.demands.push({material:String(f.get("material")||"").trim(),desc:String(f.get("desc")||"").trim(),by:state.user.name,time:new Date().toLocaleString("id-ID")});
    save();render();toast("Kebutuhan material dipublikasikan");
  }
  if(form.id==="eventForm"){
    e.preventDefault();e.stopImmediatePropagation();const f=new FormData(form);
    state.events.push({title:String(f.get("title")||"").trim(),date:String(f.get("date")||""),by:String(f.get("by")||"").trim(),time:new Date().toLocaleString("id-ID")});
    save();render();toast("Acara dipublikasikan");
  }
  if(form.id==="giftCodeForm"){
    e.preventDefault();e.stopImmediatePropagation();const code=String(new FormData(form).get("code")||"").trim().toUpperCase();
    const rewards={"ECOHEMAT2027":100,"MULAIHIJAU":50,"MITRAHIJAU":150};
    if(state.usedCodes.includes(code)){toast("Kode ini sudah pernah digunakan pada browser ini.");return;}
    if(!Object.prototype.hasOwnProperty.call(rewards,code)){toast("Kode tidak dikenal. Periksa kembali kode demo.");return;}
    state.user.points+=rewards[code];state.usedCodes.push(code);save();store.write("usedCodes",state.usedCodes);render();toast(`Kode demo berhasil: +${rewards[code]} EcoPoint.`);
  }
},true);

// Inisialisasi preferensi tampilan setelah seluruh fungsi lama tersedia.
applyBackground();
