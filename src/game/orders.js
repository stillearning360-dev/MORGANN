// Daftar hidangan. `region` dan `fact` dipakai untuk info budaya di kuis & buku menu.
// `cookGame` = jenis mini-game saat memasak (stir / grind / flip), lihat cookGames.js.
export const recipes = [
    {
        name: 'Nasi Goreng',
        cookGame: 'stir',
        price: 25000,
        icon: '🍳',
        prep: 'Cincang bumbu dan siapkan nasi',
        cook: 'Masak nasi dan bumbu di wajan',
        reward: 120,
        color: '#d98b55',
        region: 'Seluruh Indonesia',
        fact: 'Nasi goreng ada di hampir setiap daerah di Indonesia, dengan bumbu dan lauk pelengkap yang berbeda-beda.'
    },
    {
        name: 'Mie Goreng',
        cookGame: 'stir',
        price: 23000,
        icon: '🍜',
        prep: 'Siapkan mie dan iris sayuran',
        cook: 'Tumis mie bersama bumbu',
        reward: 140,
        color: '#d9ad58',
        region: 'Seluruh Indonesia',
        fact: 'Mie goreng populer sebagai makanan jalanan, biasanya ditumis dengan kecap, bawang, dan sayuran.'
    },
    {
        name: 'Sup Sayur',
        cookGame: 'stir',
        price: 20000,
        icon: '🥣',
        prep: 'Potong wortel dan sayuran',
        cook: 'Rebus sayuran hingga matang',
        reward: 130,
        color: '#8fa878',
        region: 'Rumahan',
        fact: 'Sup sayur adalah menu rumahan yang kaya serat karena memakai beragam sayuran.'
    },
    {
        name: 'Sate Ayam',
        cookGame: 'flip',
        price: 30000,
        icon: '🍢',
        prep: 'Potong ayam dan siapkan tusuk sate',
        cook: 'Panggang sate hingga matang',
        reward: 160,
        color: '#b9774d',
        region: 'Seluruh Indonesia',
        fact: 'Sate ayam dibakar di atas bara dan sering disajikan dengan bumbu kacang atau bumbu kecap.'
    },
    {
        name: 'Salad Buah',
        cookGame: 'stir',
        price: 18000,
        icon: '🥗',
        prep: 'Potong buah menjadi bagian kecil',
        cook: 'Campur buah dan saus segar',
        reward: 110,
        color: '#d68d91',
        region: 'Hidangan penutup',
        fact: 'Salad buah menggabungkan beberapa buah segar dengan saus, cocok sebagai makanan penutup.'
    },
    {
        name: 'Soto Ayam',
        cookGame: 'stir',
        price: 22000,
        icon: '🍵',
        prep: 'Suwir ayam dan iris pelengkap',
        cook: 'Rebus kuah kuning berbumbu kunyit',
        reward: 140,
        color: '#e3b64f',
        region: 'Berbagai daerah',
        fact: 'Soto punya banyak versi daerah. Kuah kuning pada soto ayam umumnya mendapat warna dari kunyit.'
    },
    {
        name: 'Gado-Gado',
        cookGame: 'grind',
        price: 21000,
        icon: '🥜',
        prep: 'Rebus sayuran dan siapkan bumbu kacang',
        cook: 'Tata sayuran lalu siram bumbu kacang',
        reward: 130,
        color: '#b98a4e',
        region: 'Jakarta',
        fact: 'Gado-gado adalah sayuran rebus dengan bumbu kacang, sering disebut salad khas Indonesia.'
    },
    {
        name: 'Pisang Epe',
        cookGame: 'flip',
        price: 17000,
        icon: '🍌',
        prep: 'Kupas pisang lalu pipihkan',
        cook: 'Panggang lalu siram saus gula merah',
        reward: 120,
        color: '#e0b04c',
        region: 'Makassar, Sulawesi Selatan',
        fact: 'Pisang epe adalah pisang bakar yang dipipihkan lalu disiram saus gula merah, jajanan khas Makassar.'
    },
    {
        name: 'Coto Makassar',
        cookGame: 'grind',
        price: 28000,
        icon: '🍲',
        prep: 'Iris daging dan siapkan bumbu rempah',
        cook: 'Rebus perlahan dengan kuah kacang dan rempah',
        reward: 170,
        color: '#8a5a3c',
        region: 'Makassar, Sulawesi Selatan',
        fact: 'Coto Makassar berkuah rempah dengan campuran kacang tanah, biasa disantap bersama ketupat atau burasa.'
    },
    {
        name: 'Rendang',
        cookGame: 'stir',
        price: 35000,
        icon: '🍖',
        prep: 'Potong daging dan haluskan bumbu',
        cook: 'Masak dengan santan hingga bumbu mengental',
        reward: 180,
        color: '#6e3b2a',
        region: 'Sumatera Barat',
        fact: 'Rendang berasal dari masyarakat Minangkabau, dimasak lama dengan santan dan rempah hingga kuahnya menyusut.'
    }
];
