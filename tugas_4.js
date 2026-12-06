// 1 Definisi data array of object (minimal 6 data transaksi)
const TransaksiBelanja = [
{ id: 1, barang: "Beras 5kg", harga: 65000, qty: 2, kategori: "_Sembako" },
{ id: 2, barang: "Minyak Goreng 2L",harga: 35000, qty: 1, kategori: "Sembako" },
{ id: 3, barang: "Sabun Mandi", harga: 5000, qty: 4, kategori: "Perlengkaoan Mandi" },
{ id: 4, barang: "Shampo", harga: 20000, qty: 2, kategori: "Perlengkapan Mandi" },
{ id: 5, barang: "Sikat Gigi", harga: 8000, qty: 3,kategori: "Perlengkapan Mandi" },
{ id: 6, barang: "Gula Pasir 1kg", harga: 15000, qty: 2, kategori: "Sembako" },
];

console.log("=== DAFTAR SELURUH TRANSAKSI ===");
console.log(TransaksiBelanja);

// 2 Menggunakan filter() untuk menyaring harga
console.log("=== DATA YANG SUDAH DIFILTER ===");

const filter = TransaksiBelanja.filter(i => i.harga > 8000);
console.log(filter);

// 3 Menggunakan map() untuk menghitung subtotal tiap barang
const hasilmap = TransaksiBekanja.map(({id, barang, harga, qty, kategori}) => ({id, barang, harga, qty, kategori, total: qty * harga}));

console.log("\n=== TRANSAKSI DENGAN SUBTOTAL ===");
console.table(TransaksiDenganSubtotal);

// 4 Menggunakan reduce() dengan arrow function dan destructuring untuk menghitung total keseluruhan
const totalBelanja = TransaksiDenganSubtotal.reduce((x, {total}) => {
    const hasil = x + total
    return hasil
}, 0)

console.log("\n=== TOTAL KESELURUHAN BELANJA ===");
console.log(totalBelanja);