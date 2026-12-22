# EcoCommunity — status dan rancangan integrasi

## Yang sudah ditambahkan pada paket ini
- Menu EcoCommunity ditambahkan tanpa menghapus 21 menu lama.
- Tampilan organisasi dan ruang chat bergaya server/channel.
- Bisa membuat organisasi demo dan mengirim pesan demo.
- Data demo disimpan di localStorage browser ini.
- Output pengguna ditampilkan melalui fungsi escape HTML untuk mengurangi risiko XSS pada teks pesan.

## Batasan yang harus dinyatakan dengan jujur
Fitur di atas BELUM merupakan chat online. Organisasi dan pesan belum tersinkron antarperangkat, belum menggunakan Supabase Realtime, belum ada undangan aman, belum ada role organisasi yang ditegakkan server, dan belum ada moderasi/reporting server-side.

## Rencana skema online
Sebelum mengaktifkan organisasi online, buat tabel:
- organizations: id, name, description, owner_id, created_at
- organization_members: organization_id, user_id, role, joined_at
- organization_channels: id, organization_id, name, channel_type, created_at
- organization_messages: id, channel_id, sender_id, body, created_at
- organization_invites: id, organization_id, token_hash, expires_at, max_uses, uses, created_by

Keamanan wajib:
- RLS aktif pada semua tabel.
- Hanya anggota organisasi dapat membaca channel dan pesan.
- Hanya anggota yang berwenang dapat mengirim pesan.
- Hanya owner/admin organisasi dapat mengelola channel dan undangan.
- Pengguna tidak boleh menaikkan role sendiri.
- Token undangan disimpan sebagai hash dan ditukarkan melalui RPC/server-side transaction dengan batas pemakaian.
- Tambahkan batas panjang pesan, rate limiting, moderasi, dan audit log.

Jangan mengaktifkan akses publik luas atau menaruh Supabase Secret/service_role key di browser.
