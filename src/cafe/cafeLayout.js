// Tata letak meja makan cafe — satu sumber untuk tampilan, tabrakan,
// posisi pelanggan, buku menu, dan rute pengantaran.
// Ubah angka di sini kalau ingin jarak antar meja lebih lebar / rapat.
export const TABLES = [
    [-15.6, -2.2], // meja 1 (kanan-belakang)
    [-20.8, -2.2], // meja 2 (kiri-belakang)
    [-15.6, 3.4],  // meja 3 (kanan-depan)
    [-20.8, 3.4]   // meja 4 (kiri-depan)
];

// Jarak kursi dari pusat meja.
export const CHAIR_SIDE = 1.2;   // kursi kiri/kanan
export const CHAIR_FRONT = 1.6;  // kursi depan (tempat pelanggan duduk)

// Pusat karpet bundar = tengah keempat meja.
export const RUG_CENTER = [
    (TABLES[0][0] + TABLES[1][0]) / 2,
    (TABLES[0][1] + TABLES[2][1]) / 2
];
