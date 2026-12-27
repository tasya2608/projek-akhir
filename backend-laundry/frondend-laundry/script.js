const API_URL = 'http://localhost:3000/api';

// Elemen Form & Kalkulasi Otomatis
const layananSelect = document.getElementById('layanan');
const beratInput = document.getElementById('berat');
const totalHargaInput = document.getElementById('totalHarga');
const formTransaksi = document.getElementById('form-transaksi');

// Hitung otomatis total harga berdasarkan layanan & berat
function hitungTotalHarga() {
  const opsiTerpilih = layananSelect.options[layananSelect.selectedIndex];
  const hargaPerKg = Number(opsiTerpilih.getAttribute('data-harga'));
  const berat = Number(beratInput.value) || 0;
  totalHargaInput.value = hargaPerKg * berat;
}

layananSelect.addEventListener('change', hitungTotalHarga);
beratInput.addEventListener('input', hitungTotalHarga);

// Jalankan saat halaman selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
  hitungTotalHarga();
  muatSemuaData();
});

function muatSemuaData() {
  muatTransaksi();
  muatPelanggan();
  muatLaporan();
}

// 1. Ambil & Tampilkan Daftar Transaksi
async function muatTransaksi() {
  try {
    const response = await fetch(`${API_URL}/transaksi`);
    const result = await response.json();
    const tbody = document.getElementById('tabel-transaksi');

    if (result.data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Belum ada transaksi.</td></tr>';
      return;
    }

    tbody.innerHTML = '';
    result.data.forEach((item) => {
      let badgeClass = 'badge-diproses';
      if (item.status === 'Selesai') badgeClass = 'badge-selesai';
      if (item.status === 'Diambil') badgeClass = 'badge-diambil';

      // Tombol aksi menyesuaikan status cucian
      let tombolAksi = '';
      if (item.status === 'Diproses') {
        tombolAksi = `<button class="btn-action btn-selesai" onclick="ubahStatus(${item.id}, 'Selesai')">Tandai Selesai</button>`;
      } else if (item.status === 'Selesai') {
        const pesanWa = `Halo ${item.namaPelanggan}, cucian Anda (${item.layanan} - ${item.berat} kg) sudah SELESAI dan siap diambil. Total: Rp${item.totalHarga.toLocaleString('id-ID')}. Terima kasih!`;
        linkNotifikasiWa = 'https://wa.me' + transaksi[index].noWa + '?text=' + encodeURIComponent(pesan)
        tombolAksi = `
          <a href="${linkWa}" target="_blank" class="btn-action btn-wa">Kirim WA</a>
          <button class="btn-action btn-diambil" onclick="ubahStatus(${item.id}, 'Diambil')">Sudah Diambil</button>
        `;
      } else {
        tombolAksi = '<span style="color:#888; font-size:0.85rem;">Selesai & Diambil</span>';
      }

      tbody.innerHTML += `
        <tr>
          <td>
            <strong>${item.namaPelanggan}</strong><br>
            <small style="color:#666;">${item.noWa}</small>
          </td>
          <td>${item.layanan}<br><small>${item.berat} kg</small></td>
          <td>Rp${item.totalHarga.toLocaleString('id-ID')}</td>
          <td><span class="badge ${badgeClass}">${item.status}</span></td>
          <td>${tombolAksi}</td>
        </tr>
      `;
    });
  } catch (error) {
    console.error('Gagal memuat transaksi:', error);
    document.getElementById('tabel-transaksi').innerHTML =
      '<tr><td colspan="5" style="color:red; text-align:center;">Gagal terhubung ke server backend (Pastikan npm run dev menyala).</td></tr>';
  }
}

// 2. Simpan Transaksi Baru & Daftarkan Pelanggan
formTransaksi.addEventListener('submit', async (event) => {
  event.preventDefault();

  const namaPelanggan = document.getElementById('namaPelanggan').value.trim();
  const noWa = document.getElementById('noWa').value.trim();
  const alamat = document.getElementById('alamat').value.trim(); // 
  const layanan = layananSelect.value;
  const berat = Number(beratInput.value);
  const totalHarga = Number(totalHargaInput.value);

  try {
    // Simpan transaksi ke backend
    const resTransaksi = await fetch(`${API_URL}/transaksi`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ namaPelanggan, noWa, layanan, berat, totalHarga })
    });

    // Simpan data pelanggan beserta alamatnya ke backend
    await fetch(`${API_URL}/pelanggan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nama: namaPelanggan, noWa, alamat }) // <-- Kirim alamat ke server
    });

    if (resTransaksi.ok) {
      alert('Transaksi berhasil disimpan!');
      formTransaksi.reset();
      hitungTotalHarga();
      muatSemuaData();
    }
  } catch (error) {
    alert('Gagal menyimpan data. Pastikan server Hono berjalan di port 3000.');
    console.error(error);
  }
});

// 3. Ubah Status Cucian & Kirim Notifikasi WA Otomatis
async function ubahStatus(id, statusBaru) {
  try {
    const response = await fetch(`${API_URL}/transaksi/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: statusBaru })
    });

    const result = await response.json();

    if (response.ok) {
      muatSemuaData();

      if (statusBaru === 'Selesai' && result.linkNotifikasiWa) {
        if (confirm('Status diubah menjadi Selesai! Buka WhatsApp untuk mengirim info pengambilan ke pelanggan?')) {
          window.open(result.linkNotifikasiWa, '_blank');
        }
      }
    }
  } catch (error) {
    console.error('Gagal memperbarui status:', error);
  }
}

// 4. Ambil & Tampilkan Data Pelanggan
async function muatPelanggan() {
  try {
    const response = await fetch(`${API_URL}/pelanggan`);
    const result = await response.json();
    const tbody = document.getElementById('tabel-pelanggan');

    tbody.innerHTML = '';
    result.data.forEach((p) => {
      tbody.innerHTML += `
        <tr>
          <td>${p.nama}</td>
          <td>${p.noWa}</td>
          <td>${p.alamat}</td>
        </tr>
      `;
    });
  } catch (error) {
    console.error('Gagal memuat pelanggan:', error);
  }
}

// 5. Ambil & Tampilkan Laporan Pendapatan
async function muatLaporan() {
  try {
    const response = await fetch(`${API_URL}/laporan`);
    const result = await response.json();

    document.getElementById('total-transaksi').textContent = result.ringkasan.totalTransaksi;
    document.getElementById('cucian-selesai').textContent = result.ringkasan.cucianSelesai;
    document.getElementById('total-pendapatan').textContent =
      `Rp${result.ringkasan.totalPendapatan.toLocaleString('id-ID')}`;
  } catch (error) {
    console.error('Gagal memuat laporan:', error);
  }
}