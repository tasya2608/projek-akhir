import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

// Izinkan frontend (HTML/JS) mengakses API ini
app.use('/*', cors())

// Penyimpanan data sementara di memori server
let pelanggan = [
  { id: 1, nama: 'Tasya', noWa: '6281234567890',}
]

let transaksi = [
  {
    id: 101,
    pelangganId: 1,
    namaPelanggan: 'Tasya',
    noWa: '6281234567890',
    layanan: 'Cuci Komplit',
    berat: 3,
    totalHarga: 21000,
    status: 'Diproses',
    tanggal: new Date().toISOString().split('T')[0]
  }
]

// 1. Cek API aktif
app.get('/', (c) => c.json({ message: 'API Sistem Manajemen Laundry Aktif!' }))

// --- FITUR DATA PELANGGAN ---
app.get('/api/pelanggan', (c) => c.json({ status: 'success', data: pelanggan }))

app.post('/api/pelanggan', async (c) => {
  const body: any = await c.req.json()
  const pelangganBaru = {
    id: Date.now(),
    nama: body.nama,
    noWa: body.noWa,
  }
  pelanggan.push(pelangganBaru)
  return c.json({ status: 'success', data: pelangganBaru }, 201)
})

// --- FITUR TRANSAKSI LAUNDRY ---
app.get('/api/transaksi', (c) => c.json({ status: 'success', data: transaksi }))

app.post('/api/transaksi', async (c) => {
  const body: any = await c.req.json()
  const transaksiBaru = {
    id: Date.now(),
    pelangganId: body.pelangganId || null,
    namaPelanggan: body.namaPelanggan,
    noWa: body.noWa,
    layanan: body.layanan,
    berat: Number(body.berat),
    totalHarga: Number(body.totalHarga),
    status: body.status || 'Diproses',
    tanggal: new Date().toISOString().split('T')[0]
  }
  transaksi.push(transaksiBaru)
  return c.json({ status: 'success', data: transaksiBaru }, 201)
})

// --- FITUR STATUS PENGERJAAN & NOTIFIKASI PENGAMBILAN ---
app.patch('/api/transaksi/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const body: any = await c.req.json()

  const index = transaksi.findIndex((item) => item.id === id)
  if (index === -1) {
    return c.json({ status: 'error', message: 'Transaksi tidak ditemukan' }, 404)
  }

  transaksi[index].status = body.status

  let linkNotifikasiWa = null
  if (body.status === 'Selesai') {
    const pesan = `Halo ${transaksi[index].namaPelanggan}, cucian Anda (${transaksi[index].layanan} - ${transaksi[index].berat} kg) sudah SELESAI dan siap diambil. Total: Rp${transaksi[index].totalHarga.toLocaleString('id-ID')}. Terima kasih!`
   const urlWa = new URL('https://whatsapp.com')
    urlWa.pathname = 'send'
    urlWa.search = 'phone=' + transaksi[index].noWa + '&text=' + encodeURIComponent(pesan)
    linkNotifikasiWa = urlWa.href
  }

  return c.json({
    status: 'success',
    data: transaksi[index],
    linkNotifikasiWa
  })
})

// --- FITUR LAPORAN PENDAPATAN ---
app.get('/api/laporan', (c) => {
  const totalTransaksi = transaksi.length
  const totalPendapatan = transaksi.reduce((sum, item) => sum + item.totalHarga, 0)
  const cucianSelesai = transaksi.filter((item) => item.status === 'Selesai' || item.status === 'Diambil').length

  return c.json({
    status: 'success',
    ringkasan: {
      totalTransaksi,
      totalPendapatan,
      cucianSelesai
    }
  })
})

export default app