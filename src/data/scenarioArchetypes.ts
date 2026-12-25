/**
 * FUNCEL — Scenario Archetype Library & Anti-Repeat Engine
 * Layer 2 & Layer 3 of the Business Scenario Generation Engine.
 * Grounded in Business Process & Reporting Reference Pack v1.0.
 */

export interface ScenarioArchetype {
  id: string;
  tag: string;
  role: string;
  period: string;
  cutOff: string;
  background: string;
  situation: string;
  problem: string;
  assignment: string;
  rules: string;
  dataNotes: string;
  kpis: string[];
  hints: string[];
  tasks: Record<string, string>;
}

export const SCENARIO_ARCHETYPES: Record<string, ScenarioArchetype[]> = {
  "PRJ-INT-RETAIL-001": [
    {
      "id": "RET-PROMO-MARGIN",
      "tag": "Promo Margin Erosion",
      "role": "Retail Sales Analyst",
      "period": "Q4 2026 (Okt–Des 2026)",
      "cutOff": "2026-12-31",
      "background": "Perusahaan mengoperasikan jaringan ritel multi-kota yang menjual berbagai kategori produk konsumen. Tim komersial rutin menjalankan promo diskon untuk mendorong volume transaksi menjelang akhir tahun.",
      "situation": "Pada penutupan kuartal terakhir, omset penjualan memang tumbuh signifikan, namun margin kotor gabungan justru tergerus tajam di beberapa kota besar.",
      "problem": "Manajemen belum memiliki visibilitas jelas apakah penurunan margin disebabkan oleh besaran diskon promo, pergeseran bauran produk, atau struktur biaya per wilayah.",
      "assignment": "Sebagai Retail Sales Analyst, siapkan evaluasi performa penjualan per kota dan kategori agar manajemen dapat membedakan pertumbuhan yang sehat dari promo yang menggerus margin.",
      "rules": "Gunakan seluruh transaksi selesai sesuai tanggal cut-off. Order dikategorikan High Value apabila nilai penjualan bersih mencapai ambang Rp3.000.000.",
      "dataNotes": "Tab data berisi satu baris per transaksi penjualan ritel beserta kota, produk/SKU, kuantitas, harga, dan diskon. Pastikan tidak ada sel error pada rekap wilayah.",
      "kpis": [
        "Gross Margin per wilayah",
        "Share order High Value",
        "Kontribusi omset per kota"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "IFERROR",
        "XLOOKUP",
        "INDEX",
        "MATCH"
      ],
      "tasks": {
        "t1": "Lengkapi harga dan biaya acuan produk secara konsisten tanpa error referensi.",
        "t2": "Hitung pendapatan bersih, beban pokok, dan laba kotor untuk setiap transaksi.",
        "t3": "Susun ringkasan performa penjualan dan margin berdasarkan wilayah.",
        "t4": "Identifikasi transaksi High Value dan sorot area dengan margin di bawah target."
      }
    },
    {
      "id": "RET-STOCKOUT-LOSS",
      "tag": "Stock-Out Lost Sales",
      "role": "Commercial Operations Analyst",
      "period": "Q3 2026 (Jul–Sep 2026)",
      "cutOff": "2026-09-30",
      "background": "Perusahaan distributor ritel melayani permintaan toko cabang di beberapa kota dengan variasi perputaran produk yang cepat.",
      "situation": "Sejumlah cabang melaporkan tren penurunan penjualan pada SKU unggulan meskipun trafik pelanggan tetap stabil.",
      "problem": "Tim komersial perlu mengidentifikasi pola kontribusi SKU dan wilayah mana yang paling terdampak oleh ketidaktersediaan barang atau penurunan volume.",
      "assignment": "Susun tinjauan transaksi per wilayah dan produk untuk memetakan area prioritas pemulihan stok dan potensi pendapatan yang berisiko hilang.",
      "rules": "Semua nilai uang dalam Rupiah. Tandai order bernilai tinggi (≥ Rp3.000.000) sebagai transaksi prioritas evaluasi layanan.",
      "dataNotes": "Data transaksi merepresentasikan penjualan aktual yang berhasil dibukukan. Bandingkan frekuensi transaksi antar wilayah untuk melihat ketimpangan.",
      "kpis": [
        "Volume transaksi per wilayah",
        "Rata-rata nilai order",
        "Kontribusi SKU utama"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "AVERAGEIFS",
        "IF",
        "IFERROR",
        "INDEX",
        "MATCH"
      ],
      "tasks": {
        "t1": "Pastikan atribut harga dan biaya setiap SKU terhubung akurat ke tabel transaksi.",
        "t2": "Tentukan nilai penjualan dan laba kotor setiap baris transaksi.",
        "t3": "Rekap jumlah transaksi dan omset per kota untuk menemukan titik penurunan.",
        "t4": "Tandai transaksi prioritas bernilai besar untuk pemantauan ketersediaan stok."
      }
    },
    {
      "id": "RET-RETURN-SPIKE",
      "tag": "Category Return Pressure",
      "role": "Merchandising Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Perusahaan memasarkan lini produk konsumen melalui kanal toko fisik dan distribusi regional dengan standar kualitas tertentu.",
      "situation": "Dalam evaluasi bulanan, kepala merchandising menemukan lonjakan penyesuaian dan potongan nilai yang mengurangi kualitas pendapatan di kategori tertentu.",
      "problem": "Belum ada pemetaan konsisten mengenai wilayah dan SKU mana yang menghasilkan margin bersih terendah setelah potongan.",
      "assignment": "Tinjau catatan penjualan dan susun ringkasan margin bersih untuk mendukung evaluasi kualitas assortment produk.",
      "rules": "Abaikan baris duplikat bila ada dan tangani nilai kosong atau pembagian nol secara aman agar ringkasan tetap bersih.",
      "dataNotes": "Satu baris merepresentasikan satu order. Perhatikan kolom status, wilayah, dan potongan/diskon sebelum menarik kesimpulan.",
      "kpis": [
        "Net Revenue per wilayah",
        "Margin bersih per kategori",
        "Proporsi order terdiskon"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "IFERROR",
        "XLOOKUP",
        "VLOOKUP"
      ],
      "tasks": {
        "t1": "Tarik data referensi harga dan biaya produk secara akurat.",
        "t2": "Hitung pendapatan dan kontribusi laba kotor per order.",
        "t3": "Ringkas performa per wilayah untuk melihat konsentrasi margin rendah.",
        "t4": "Klasifikasikan order bernilai tinggi dan sorot kategori yang perlu ditinjau."
      }
    },
    {
      "id": "RET-REGIONAL-MIX",
      "tag": "Regional Assortment Gap",
      "role": "Regional Planning Analyst",
      "period": "H2 2026",
      "cutOff": "2026-12-31",
      "background": "Perusahaan berkembang pesat di Jakarta, Bandung, Surabaya, dan Medan dengan karakteristik daya beli pelanggan yang berbeda-beda.",
      "situation": "Performa antar wilayah menunjukkan kesenjangan tajam: beberapa kota tumbuh kuat sementara kota lain stagnan pada produk yang sama.",
      "problem": "VP Commercial membutuhkan perbandingan performa regional yang objektif untuk menyusun ulang alokasi produk dan target promosi semester depan.",
      "assignment": "Buat laporan perbandingan regional yang memuat pendapatan, volume transaksi, dan kualitas margin untuk rapat komite komersial.",
      "rules": "Gunakan definisi High Value yang seragam (≥ Rp3.000.000) di semua kota agar perbandingan tetap adil.",
      "dataNotes": "Setiap baris mewakili satu transaksi penjualan pada satu kota. Gunakan agregasi bersyarat agar total antar kota dapat direkonsiliasi ke grand total.",
      "kpis": [
        "Distribusi omset antar kota",
        "Blended margin regional",
        "Jumlah order High Value"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "IFERROR",
        "INDEX",
        "MATCH"
      ],
      "tasks": {
        "t1": "Lengkapi nilai harga jual dan biaya per unit pada setiap transaksi.",
        "t2": "Hitung total pendapatan, biaya pokok, dan laba kotor per baris.",
        "t3": "Bandingkan total omset dan jumlah transaksi antar keempat kota.",
        "t4": "Berikan penandaan untuk order bernilai tinggi guna mendukung segmentasi regional."
      }
    },
    {
      "id": "RET-BASKET-SHIFT",
      "tag": "Basket Size Contraction",
      "role": "Retail Performance Analyst",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Jaringan toko mengandalkan kombinasi transaksi reguler dan pembelian bernilai besar untuk memenuhi target bulanan.",
      "situation": "Jumlah transaksi tetap ramai, tetapi rata-rata nilai keranjang belanja menurun dibanding bulan sebelumnya.",
      "problem": "Manajemen ingin memahami apakah penurunan dipicu berkurangnya order High Value atau melemahnya kontribusi dari SKU bermargin tinggi.",
      "assignment": "Analisis komposisi order dan laba kotor sehingga tim operasional dapat merancang ulang strategi bundling dan upselling.",
      "rules": "Klasifikasikan setiap transaksi secara konsisten dengan batas High Value Rp3.000.000.",
      "dataNotes": "Sumber data berada di tab utama pada grain transaksi. Pastikan hasil rekap wilayah sama persis dengan total transaksi.",
      "kpis": [
        "Average Transaction Value",
        "Rasio order High Value",
        "Gross Profit total"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "AVERAGEIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Pastikan atribut harga dan biaya pokok tersedia di setiap baris order.",
        "t2": "Hitung pendapatan dan laba kotor tiap transaksi secara akurat.",
        "t3": "Susun ringkasan nilai dan volume transaksi per wilayah.",
        "t4": "Tandai transaksi High Value untuk memantau pergeseran ukuran keranjang belanja."
      }
    }
  ],
  "PRJ-INT-HR-002": [
    {
      "id": "HR-OVERTIME-OVERRUN",
      "tag": "Overtime Budget Overrun",
      "role": "HR Operations Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Departemen HR mengelola data kehadiran dan jam kerja seluruh karyawan lintas divisi sebagai dasar perhitungan payroll bulanan.",
      "situation": "Biaya lembur bulan ini melampaui anggaran operasional sementara beberapa divisi tidak memiliki laporan keterlambatan yang rapi.",
      "problem": "Inkonsistensi penulisan nama divisi membuat rekap jam lembur terpecah dan menyulitkan HR mengidentifikasi unit penyebab pembengkakan biaya.",
      "assignment": "Rapikan data absensi, hitung ulang keterlambatan serta jam lembur per divisi, lalu siapkan ringkasan untuk tinjauan payroll.",
      "rules": "Standarisasi nama departemen (tanpa spasi berlebih dan huruf kapital konsisten). Pisahkan status hadir, izin, dan terlambat sesuai ketentuan perusahaan.",
      "dataNotes": "Setiap baris mewakili satu catatan absensi karyawan. Periksa spasi tersembunyi pada kolom divisi sebelum melakukan agregasi.",
      "kpis": [
        "Total jam lembur per divisi",
        "Jumlah keterlambatan",
        "Rasio lembur terhadap target"
      ],
      "hints": [
        "TRIM",
        "PROPER",
        "COUNTIFS",
        "SUMIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Standarisasi format teks nama departemen agar pengelompokan akurat.",
        "t2": "Ringkas jumlah kehadiran, izin, dan keterlambatan per divisi.",
        "t3": "Tetapkan status lembur atau potongan berdasarkan aturan kehadiran.",
        "t4": "Rekonsiliasi total jam lembur seluruh divisi terhadap batas anggaran."
      }
    },
    {
      "id": "HR-SHIFT-ABSENT",
      "tag": "Shift Absenteeism Cluster",
      "role": "People Analytics Specialist",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Perusahaan beroperasi dengan beberapa divisi operasional yang membutuhkan tingkat kehadiran stabil setiap hari kerja.",
      "situation": "Manajer operasional mencatat lonjakan ketidakhadiran dan keterlambatan pada minggu-minggu tertentu.",
      "problem": "Tanpa data yang bersih dan ringkasan per divisi, HR sulit membedakan apakah masalah bersifat merata atau terkonsentrasi pada unit tertentu.",
      "assignment": "Susun laporan audit absensi untuk memetakan tingkat keterlambatan dan ketidakhadiran lintas divisi.",
      "rules": "Gunakan nama divisi yang sudah dibersihkan untuk semua ringkasan agar tidak ada kategori ganda.",
      "dataNotes": "Data bersifat sintetis tanpa informasi pribadi sensitif. Satu baris mewakili catatan absensi satu karyawan.",
      "kpis": [
        "Tingkat kehadiran per divisi",
        "Frekuensi telat",
        "Distribusi status izin"
      ],
      "hints": [
        "TRIM",
        "PROPER",
        "COUNTIFS",
        "SUMIFS",
        "IF"
      ],
      "tasks": {
        "t1": "Bersihkan penulisan nama departemen agar konsisten di seluruh tabel.",
        "t2": "Hitung distribusi hadir, izin, dan keterlambatan per divisi.",
        "t3": "Buat indikator status tindak lanjut bagi karyawan yang melewati batas telat.",
        "t4": "Susun rekap lembur untuk memvalidasi dampak terhadap beban kerja tim."
      }
    },
    {
      "id": "HR-PAYROLL-AUDIT",
      "tag": "Pre-Payroll Reconciliation",
      "role": "Payroll Control Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-25",
      "background": "Sebelum payroll bulanan dicairkan, tim HR harus memverifikasi bahwa input kehadiran dan lembur bebas dari kesalahan klasifikasi.",
      "situation": "Audit internal periode sebelumnya menemukan beberapa catatan lembur yang tidak sesuai dengan kategori divisi resminya.",
      "problem": "Kesalahan label divisi dan status berpotensi memicu salah bayar tunjangan maupun potongan karyawan.",
      "assignment": "Lakukan audit pra-payroll terhadap seluruh catatan kehadiran dan hasilkan ringkasan siap verifikasi untuk HR Lead.",
      "rules": "Pastikan setiap baris memiliki status yang jelas serta total lembur per divisi dapat ditelusuri ke total keseluruhan.",
      "dataNotes": "Periksa potensi ketidaksesuaian huruf besar/kecil dan spasi ganda pada teks departemen.",
      "kpis": [
        "Akurasi klasifikasi divisi",
        "Total jam lembur valid",
        "Jumlah kasus potongan"
      ],
      "hints": [
        "TRIM",
        "PROPER",
        "COUNTIFS",
        "SUMIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Rapikan teks nama divisi sebagai kunci pengelompokan laporan.",
        "t2": "Hitung jumlah catatan hadir, izin, dan telat pada setiap divisi.",
        "t3": "Terapkan klasifikasi otomatis untuk status lembur/potongan.",
        "t4": "Validasi total jam lembur terhadap alokasi anggaran bulanan."
      }
    },
    {
      "id": "HR-WORKLOAD-IMBALANCE",
      "tag": "Division Workload Imbalance",
      "role": "Workforce Planning Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Perusahaan sedang mengevaluasi kapasitas tenaga kerja menjelang penyusunan rencana rekrutmen tahun berikutnya.",
      "situation": "Beberapa divisi terlihat sangat padat lembur sementara divisi lain masih berada jauh di bawah kapasitas normal.",
      "problem": "HR membutuhkan bukti kuantitatif untuk menentukan divisi mana yang benar-benar membutuhkan tambahan personel.",
      "assignment": "Analisis data absensi dan lembur untuk menyusun dasar rekomendasi penyeimbangan beban kerja antar divisi.",
      "rules": "Seluruh perhitungan harus berbasis nama divisi yang telah distandarisasi.",
      "dataNotes": "Grain tabel adalah catatan per karyawan. Gunakan agregasi bersyarat untuk membandingkan antar unit secara objektif.",
      "kpis": [
        "Rata-rata lembur per divisi",
        "Total ketidakhadiran",
        "Proporsi karyawan telat"
      ],
      "hints": [
        "TRIM",
        "PROPER",
        "SUMIFS",
        "COUNTIFS",
        "AVERAGEIFS",
        "IF"
      ],
      "tasks": {
        "t1": "Lakukan pembersihan teks pada kolom departemen.",
        "t2": "Hitung rekap kehadiran, izin, dan keterlambatan setiap divisi.",
        "t3": "Tandai divisi atau baris dengan jam lembur tinggi sesuai aturan.",
        "t4": "Bandingkan total jam lembur terhadap batas anggaran per divisi."
      }
    }
  ],
  "PRJ-INT-INV-003": [
    {
      "id": "INV-STOCKOUT-ALERT",
      "tag": "Critical Stock-Out Alert",
      "role": "Inventory Control Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Tim gudang mengelola persediaan multi-SKU untuk mendukung pemenuhan pesanan pelanggan tepat waktu.",
      "situation": "Beberapa SKU mengalami kekosongan stok mendadak meskipun laporan agregat gudang tampak cukup tinggi.",
      "problem": "Ketidakjelasan selisih antara stok akhir dan safety stock membuat tim pembelian terlambat menerbitkan order ulang.",
      "assignment": "Siapkan monitor stok per SKU dengan peringatan dini sehingga tim procurement dapat bertindak sebelum terjadi stock-out.",
      "rules": "SKU berstatus Reorder Now apabila stok akhir berada di bawah atau sama dengan ambang safety stock.",
      "dataNotes": "Satu baris merepresentasikan satu SKU. Pastikan barang masuk dan barang keluar diperhitungkan sesuai arah pergerakannya.",
      "kpis": [
        "Jumlah SKU kritis",
        "Total nilai persediaan",
        "Rata-rata stok akhir"
      ],
      "hints": [
        "XLOOKUP",
        "INDEX",
        "MATCH",
        "SUMIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Hubungkan atribut safety stock dan lead time dari data referensi SKU.",
        "t2": "Hitung saldo stok akhir berdasarkan pergerakan masuk dan keluar.",
        "t3": "Buat status keputusan reorder otomatis untuk setiap SKU.",
        "t4": "Sorot SKU berstatus kritis agar langsung terlihat oleh tim gudang."
      }
    },
    {
      "id": "INV-SLOW-MOVING",
      "tag": "Slow-Moving Excess Stock",
      "role": "Supply Chain Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Gudang regional menyimpan beragam SKU dengan tingkat permintaan dan biaya simpan yang berbeda.",
      "situation": "Modal kerja perusahaan tertahan akibat menumpuknya SKU lambat terjual sementara ruang gudang semakin padat.",
      "problem": "Manajemen membutuhkan pemetaan SKU mana yang kelebihan stok dan mana yang tetap memerlukan replenishment segera.",
      "assignment": "Tinjau saldo akhir dan nilai persediaan setiap SKU untuk membantu tim menyusun prioritas pengurangan stok berlebih.",
      "rules": "Hitung status reorder berdasarkan perbandingan stok akhir terhadap safety stock. Tangani nilai kosong dengan aman.",
      "dataNotes": "Pastikan perhitungan saldo akhir konsisten di seluruh baris SKU dan bebas dari angka negatif tanpa penjelasan.",
      "kpis": [
        "Nilai persediaan berlebih",
        "SKU di atas/bawah safety stock",
        "Total unit tersedia"
      ],
      "hints": [
        "XLOOKUP",
        "INDEX",
        "MATCH",
        "SUMIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Lengkapi parameter safety stock dan lead time tiap SKU.",
        "t2": "Tentukan posisi stok akhir dari transaksi masuk dan keluar.",
        "t3": "Klasifikasikan SKU yang membutuhkan reorder versus yang aman/berlebih.",
        "t4": "Berikan penandaan visual jelas untuk SKU yang berada pada kondisi kritis."
      }
    },
    {
      "id": "INV-LEADTIME-SPIKE",
      "tag": "Lead-Time Escalation Risk",
      "role": "Demand & Inventory Planner",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Perusahaan mengandalkan pemasok dengan waktu pengiriman bervariasi untuk menjaga kelancaran operasional gudang.",
      "situation": "Kenaikan lead time dari beberapa pemasok meningkatkan risiko kehabisan stok pada produk yang memiliki buffer tipis.",
      "problem": "Perencana persediaan perlu menilai SKU mana yang paling rentan terhadap keterlambatan pasokan.",
      "assignment": "Susun daftar pemantauan stok berbasis saldo akhir, safety stock, dan lead time untuk mendukung keputusan pemesanan ulang.",
      "rules": "Gunakan aturan peringatan dini untuk memisahkan SKU aman dari SKU yang harus segera dipesan ulang.",
      "dataNotes": "Perhatikan konsistensi kode SKU saat mencocokkan dengan tabel referensi.",
      "kpis": [
        "SKU rentan keterlambatan",
        "Nilai stok kritis",
        "Lead time rata-rata"
      ],
      "hints": [
        "XLOOKUP",
        "VLOOKUP",
        "SUMIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Ambil informasi safety stock dan lead time untuk setiap SKU.",
        "t2": "Hitung posisi persediaan akhir secara akurat.",
        "t3": "Tetapkan status pemesanan ulang berbasis logika stok.",
        "t4": "Tandai secara visual seluruh SKU berisiko tinggi."
      }
    },
    {
      "id": "INV-COUNT-VARIANCE",
      "tag": "Warehouse Accuracy Audit",
      "role": "Warehouse Operations Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-20",
      "background": "Audit akhir tahun mengharuskan rekonsiliasi antara catatan pergerakan stok sistem dan posisi stok siap jual.",
      "situation": "Ditemukan indikasi ketidaksesuaian saldo di beberapa kategori produk berkecepatan tinggi.",
      "problem": "Tanpa rekap saldo akhir yang akurat, laporan nilai persediaan berisiko menyesatkan penutupan buku.",
      "assignment": "Hitung ulang saldo persediaan akhir setiap SKU dan beri penanda pada item yang memerlukan perhatian segera.",
      "rules": "Setiap SKU wajib memiliki status stok yang jelas untuk keperluan tinjauan stock opname.",
      "dataNotes": "Periksa seluruh nilai masuk, keluar, dan saldo awal agar total rekonsiliasi akurat.",
      "kpis": [
        "Akurasi saldo akhir",
        "Jumlah SKU kritis",
        "Total nilai stok"
      ],
      "hints": [
        "XLOOKUP",
        "INDEX",
        "MATCH",
        "SUMIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Lengkapi atribut referensi stok untuk setiap SKU.",
        "t2": "Hitung saldo persediaan akhir per item.",
        "t3": "Tentukan status Reorder Now sesuai ambang batas.",
        "t4": "Terapkan format peringatan pada item yang perlu ditindaklanjuti."
      }
    }
  ],
  "PRJ-ADV-FREIGHT-001": [
    {
      "id": "FRT-SURCHARGE-MARGIN",
      "tag": "Surcharge Margin Compression",
      "role": "Logistics Margin Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Perusahaan logistik regional mengelola pengiriman darat dan layanan khusus (Express, Cold Chain, Standard) lintas kota.",
      "situation": "Biaya tambahan bahan bakar dan penanganan khusus menekan margin di sejumlah rute meskipun volume pengiriman naik.",
      "problem": "Manajemen membutuhkan pencocokan tarif rute dua arah dan pemisahan kinerja antar jenis layanan untuk melindungi profitabilitas.",
      "assignment": "Evaluasi tarif, biaya, dan SLA seluruh pengiriman untuk merekomendasikan penyesuaian rute atau strategi harga.",
      "rules": "Pencarian tarif harus mempertimbangkan rute asal-tujuan secara dinamis dan aman dari error apabila kombinasi tidak ditemukan.",
      "dataNotes": "Satu baris merepresentasikan satu pengiriman. Perhatikan kode layanan yang mengandung pola EXP, COLD, atau STD.",
      "kpis": [
        "Margin per rute",
        "Tingkat pencapaian SLA",
        "Jumlah Critical Delay"
      ],
      "hints": [
        "INDEX",
        "MATCH",
        "IFERROR",
        "SUMIFS",
        "COUNTIFS",
        "IF"
      ],
      "tasks": {
        "t1": "Tarik tarif pengiriman berdasarkan matriks dua arah asal dan tujuan secara aman.",
        "t2": "Klasifikasikan setiap pengiriman berdasarkan kategori layanan (EXP/COLD/STD).",
        "t3": "Identifikasi pengiriman Critical Delay dan hitung dampak penalti SLA.",
        "t4": "Susun ringkasan margin per rute/layanan beserta rekomendasi bisnis."
      }
    },
    {
      "id": "FRT-SLA-BREACH",
      "tag": "Carrier SLA Breach Cluster",
      "role": "Freight Operations Lead",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Kinerja pengiriman diukur berdasarkan ketepatan waktu tiba terhadap komitmen SLA kepada pelanggan korporat.",
      "situation": "Keluhan keterlambatan meningkat tajam pada segmen layanan ekspres dan rantai dingin.",
      "problem": "Tim operasional perlu mengidentifikasi rute dan kategori layanan mana yang menjadi penyumbang penalti terbesar.",
      "assignment": "Lakukan audit SLA pengiriman dan petakan eksposur penalti untuk negosiasi ulang dengan mitra kurir.",
      "rules": "Semua kegagalan pencocokan tarif harus ditangani rapi tanpa memunculkan error mentah.",
      "dataNotes": "Pastikan klasifikasi layanan konsisten meski teks kode mengandung prefiks atau sufiks berbeda.",
      "kpis": [
        "SLA Attainment (%)",
        "Total penalti keterlambatan",
        "Rute paling bermasalah"
      ],
      "hints": [
        "INDEX",
        "MATCH",
        "IFERROR",
        "COUNTIFS",
        "SUMIFS",
        "IF"
      ],
      "tasks": {
        "t1": "Cocokkan tarif dasar pengiriman dari matriks asal-tujuan.",
        "t2": "Kelompokkan tipe layanan pengiriman secara konsisten.",
        "t3": "Temukan pengiriman yang melanggar SLA berat (Critical Delay).",
        "t4": "Ringkas performa margin serta SLA untuk tinjauan manajemen."
      }
    },
    {
      "id": "FRT-RATE-LEAKAGE",
      "tag": "Contract vs Billed Rate Gap",
      "role": "Transport Finance Analyst",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Setiap rute pengiriman diatur oleh kartu tarif kontrak yang menentukan biaya dasar per pengiriman.",
      "situation": "Beberapa tagihan pengiriman terindikasi tidak sejalan dengan tarif kontrak yang berlaku.",
      "problem": "Selisih tarif yang tidak terdeteksi menyebabkan kebocoran biaya logistik bulanan.",
      "assignment": "Rekonsiliasi tarif kontrak terhadap data pengiriman untuk mengukur deviasi biaya dan dampaknya pada margin rute.",
      "rules": "Gunakan pencocokan dua arah (asal & tujuan) agar setiap perubahan rute terbaca akurat.",
      "dataNotes": "Perhatikan jenis layanan dan durasi keterlambatan sebelum menyimpulkan kelayakan biaya.",
      "kpis": [
        "Total deviasi tarif",
        "Margin bersih per layanan",
        "Frekuensi pelanggaran SLA"
      ],
      "hints": [
        "INDEX",
        "MATCH",
        "IFERROR",
        "SUMIFS",
        "IF"
      ],
      "tasks": {
        "t1": "Ambil tarif kontrak rute secara dua arah dan tangani potensi error.",
        "t2": "Klasifikasikan setiap order ke segmen layanan EXP/COLD/STD.",
        "t3": "Identifikasi pengiriman dengan keterlambatan kritis dan penaltinya.",
        "t4": "Susun ringkasan profitabilitas dan rekomendasi efisiensi rute."
      }
    },
    {
      "id": "FRT-CLAIMS-SURGE",
      "tag": "Delay & Claims Surge",
      "role": "Network Performance Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Lonjakan volume pengiriman akhir tahun menguji keandalan jaringan logistik lintas kota.",
      "situation": "Pengiriman berisiko tinggi (seperti COLD dan EXP) mengalami peningkatan klaim keterlambatan.",
      "problem": "Manajemen membutuhkan evaluasi menyeluruh atas trade-off antara biaya, waktu tempuh, dan margin bersih.",
      "assignment": "Siapkan paket analisis kinerja logistik untuk mendukung keputusan penjadwalan kapasitas kuartal berikutnya.",
      "rules": "Laporkan seluruh metrik margin dan SLA secara aman dari error pembagian nol.",
      "dataNotes": "Gunakan agregasi lintas layanan dan rute untuk memudahkan pembacaan eksekutif.",
      "kpis": [
        "Claims & penalty impact",
        "Margin per kategori layanan",
        "SLA pass rate"
      ],
      "hints": [
        "INDEX",
        "MATCH",
        "IFERROR",
        "SUMIFS",
        "COUNTIFS",
        "IF"
      ],
      "tasks": {
        "t1": "Tarik tarif pengiriman dari tabel referensi dua arah.",
        "t2": "Pisahkan pengiriman ke dalam kategori EXP, COLD, dan STD.",
        "t3": "Sorot pengiriman Critical Delay beserta estimasi penalti.",
        "t4": "Sajikan ringkasan margin, SLA, dan rekomendasi operasional."
      }
    }
  ],
  "PRJ-ADV-SAAS-002": [
    {
      "id": "SAAS-CHURN-MASKED",
      "tag": "MRR Growth Masking Churn",
      "role": "SaaS Revenue Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Perusahaan SaaS B2B mengelola pendapatan berlangganan bulanan (MRR) lintas paket layanan dengan dinamika upgrade, downgrade, dan pembatalan.",
      "situation": "MRR total terlihat tumbuh, tetapi tim keuangan khawatir ekspansi akun besar sedang menutupi kenaikan churn di segmen menengah.",
      "problem": "Belum ada pemisahan pergerakan MRR yang jelas antara New, Expansion, Contraction, dan Churn.",
      "assignment": "Bangun analisis pergerakan MRR dan tingkat churn per cohort/segmen untuk memaparkan kesehatan retensi sesungguhnya.",
      "rules": "Churn Rate dan ARPU wajib terlindung dari error pembagian nol ketika ada segmen tanpa akun aktif.",
      "dataNotes": "Satu baris merepresentasikan satu akun pelanggan dengan nilai MRR periode sebelumnya dan berjalan.",
      "kpis": [
        "Net Revenue Retention",
        "Gross Churn Rate",
        "Expansion vs Churned MRR"
      ],
      "hints": [
        "IF",
        "IFS",
        "SUMIFS",
        "IFERROR",
        "INDEX",
        "MATCH"
      ],
      "tasks": {
        "t1": "Klasifikasikan pergerakan MRR setiap akun (New, Expansion, Retained, Churn).",
        "t2": "Hitung total Expansion, Contraction, dan Churned MRR bulanan.",
        "t3": "Tentukan ARPU dan Churn Rate yang aman dari error perhitungan.",
        "t4": "Rangkum tiga temuan retensi utama untuk manajemen."
      }
    },
    {
      "id": "SAAS-COHORT-WEAK",
      "tag": "Weak Cohort Retention",
      "role": "Growth & Retention Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Produk SaaS melayani berbagai segmen pelanggan yang bergabung pada bulan/cohort berbeda.",
      "situation": "Cohort terbaru menunjukkan penurunan aktivasi dan tingkat retensi lebih cepat dibanding cohort tahun lalu.",
      "problem": "Tim produk dan customer success perlu mengetahui di bulan mana penurunan terbesar terjadi.",
      "assignment": "Susun ringkasan retensi berbasis cohort dan pergerakan MRR untuk mengarahkan prioritas onboarding.",
      "rules": "Pastikan perhitungan persentase retensi memperlakukan nilai pembagi nol secara rapi.",
      "dataNotes": "Perhatikan kolom status/tag akun dan perbandingan nilai langganan antar periode.",
      "kpis": [
        "Retensi per cohort",
        "Churn Rate",
        "ARPU per segmen"
      ],
      "hints": [
        "INDEX",
        "MATCH",
        "SUMIFS",
        "IFERROR",
        "IF"
      ],
      "tasks": {
        "t1": "Kategorikan perubahan MRR per pelanggan secara akurat.",
        "t2": "Susun matriks atau ringkasan retensi cohort dinamis.",
        "t3": "Hitung metrik ARPU dan Churn Rate aman error.",
        "t4": "Identifikasi segmen paling berisiko dan usulan intervensinya."
      }
    },
    {
      "id": "SAAS-DOWNGRADE-WAVE",
      "tag": "Plan Downgrade Wave",
      "role": "FP&A SaaS Analyst",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Pendapatan perusahaan sangat bergantung pada kestabilan paket langganan Enterprise dan Business.",
      "situation": "Terjadi gelombang penurunan paket (contraction) dari akun yang masih aktif berlangganan.",
      "problem": "Penurunan MRR akibat contraction sering terlewat apabila manajemen hanya memantau jumlah logo yang berhenti.",
      "assignment": "Pisahkan dampak Contraction MRR dari Churn penuh dan tampilkan ringkasan eksekutif untuk tim komersial.",
      "rules": "Klasifikasi pergerakan akun harus saling lepas (tidak ada akun dihitung dua kali).",
      "dataNotes": "Gunakan perbandingan MRR periode lalu vs berjalan untuk memastikan konsistensi status.",
      "kpis": [
        "Contraction MRR",
        "Net MRR Growth",
        "Logo Churn vs Revenue Churn"
      ],
      "hints": [
        "IF",
        "SUMIFS",
        "COUNTIFS",
        "IFERROR",
        "INDEX",
        "MATCH"
      ],
      "tasks": {
        "t1": "Identifikasi akun Expansion, Contraction, Retained, dan Churn.",
        "t2": "Agregasi total nilai pergerakan MRR untuk setiap kategori.",
        "t3": "Hitung rasio churn dan rata-rata pendapatan per akun.",
        "t4": "Sorot tiga insight utama bagi strategi retensi."
      }
    },
    {
      "id": "SAAS-BILLING-RECON",
      "tag": "Subscription Billing Gap",
      "role": "RevOps Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Tim RevOps melakukan rekonsiliasi bulanan antara catatan perubahan langganan dan realisasi MRR.",
      "situation": "Ditemukan perbedaan kecil namun berulang pada akun trial, reaktivasi, dan perubahan paket di tengah bulan.",
      "problem": "Angka laporan manajemen berpotensi tidak sinkron dengan kondisi langganan aktual.",
      "assignment": "Lakukan klasifikasi ulang pergerakan akun dan sajikan rekonsiliasi MRR yang siap diaudit.",
      "rules": "Akun Trial dengan MRR nol tidak boleh dihitung sebagai Churn.",
      "dataNotes": "Pastikan seluruh kategori pergerakan akun terjumlah kembali ke total MRR akhir.",
      "kpis": [
        "Akurasi bridge MRR",
        "Net Retention",
        "Active Paying Accounts"
      ],
      "hints": [
        "IF",
        "IFS",
        "SUMIFS",
        "IFERROR",
        "COUNTIFS"
      ],
      "tasks": {
        "t1": "Tentukan kategori pergerakan MRR sesuai aturan bisnis.",
        "t2": "Rekonsiliasi total Expansion, Contraction, dan Churn.",
        "t3": "Hitung ARPU dan Churn Rate bebas #DIV/0!.",
        "t4": "Buat catatan eksekutif atas anomali yang ditemukan."
      }
    }
  ],
  "PRJ-ADV-BUDGET-003": [
    {
      "id": "BVA-DEPT-OVERSPEND",
      "tag": "Department Cost Overspend",
      "role": "FP&A Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Kantor CFO secara berkala mengevaluasi realisasi anggaran setiap departemen terhadap rencana keuangan tahunan.",
      "situation": "Realisasi biaya operasional pada beberapa departemen melampaui pagu anggaran secara signifikan.",
      "problem": "Varians biaya harus dipisahkan secara benar antara Favorable dan Unfavorable berdasarkan jenis akun (Revenue vs Cost).",
      "assignment": "Susun paket Budget vs Actual untuk membantu CFO meninjau deviasi terbesar di atas 10%.",
      "rules": "Untuk akun Revenue, Actual > Budget bersifat Favorable. Untuk akun Cost, Actual > Budget bersifat Unfavorable.",
      "dataNotes": "Satu baris mewakili kombinasi akun GL dan departemen beserta nilai Budget dan Actual.",
      "kpis": [
        "Variance (Rp & %)",
        "Jumlah akun deviasi >10%",
        "Total Unfavorable Variance"
      ],
      "hints": [
        "INDEX",
        "MATCH",
        "XLOOKUP",
        "IF",
        "IFERROR",
        "SUMIFS"
      ],
      "tasks": {
        "t1": "Petakan kode akun GL ke departemen secara presisi.",
        "t2": "Hitung selisih nominal dan persentase varians secara aman.",
        "t3": "Tetapkan label Favorable atau Unfavorable sesuai sifat akun.",
        "t4": "Rangkum deviasi terbesar (>10%) untuk rapat direksi."
      }
    },
    {
      "id": "BVA-REVENUE-MISS",
      "tag": "Fixed Cost Under Revenue Miss",
      "role": "Senior Financial Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Perusahaan menyusun rencana biaya tetap berdasarkan proyeksi pendapatan awal tahun.",
      "situation": "Pendapatan berada di bawah target sementara biaya tetap departemen tidak turun sebanding.",
      "problem": "Manajemen membutuhkan gambaran jelas mengenai departemen mana yang paling memperlebar gap laba operasi.",
      "assignment": "Analisis deviasi Revenue dan Cost terhadap anggaran untuk mendukung rekomendasi penyesuaian biaya.",
      "rules": "Gunakan definisi Favorable/Unfavorable sesuai tipe akun; hindari error bila Budget bernilai nol.",
      "dataNotes": "Perhatikan kolom Type (Revenue/Cost) agar arah tanda varians tidak terbalik.",
      "kpis": [
        "Net Profit Variance",
        "Revenue Shortfall",
        "Top Cost Overruns"
      ],
      "hints": [
        "INDEX",
        "MATCH",
        "IF",
        "IFERROR",
        "SUMIFS"
      ],
      "tasks": {
        "t1": "Verifikasi pemetaan akun GL ke departemen terkait.",
        "t2": "Hitung varians absolut dan persentase terhadap anggaran.",
        "t3": "Klasifikasikan dampak varians (Favorable vs Unfavorable).",
        "t4": "Susun ringkasan deviasi material untuk review eksekutif."
      }
    },
    {
      "id": "BVA-MAPPING-AUDIT",
      "tag": "GL Account Mapping Audit",
      "role": "Management Reporting Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Laporan kinerja manajemen disusun dengan mengonsolidasikan akun-akun General Ledger ke masing-masing cost center.",
      "situation": "Manajer departemen mempertanyakan adanya pos biaya yang tampak melonjak akibat potensi salah pemetaan akun.",
      "problem": "Kesalahan pemetaan GL mengganggu akurasi evaluasi kinerja anggaran antar unit.",
      "assignment": "Pastikan seluruh akun terpetakan benar, hitung varians, dan tampilkan pos dengan deviasi mencolok.",
      "rules": "Semua nilai varians persentase wajib aman dari #DIV/0!.",
      "dataNotes": "Rekonsiliasi total Budget dan Actual sebelum menarik kesimpulan per departemen.",
      "kpis": [
        "Akurasi mapping GL",
        "Variance % per unit",
        "Deviasi Unfavorable terbesar"
      ],
      "hints": [
        "XLOOKUP",
        "INDEX",
        "MATCH",
        "IFERROR",
        "IF",
        "SUMIFS"
      ],
      "tasks": {
        "t1": "Hubungkan kode GL dengan informasi departemen yang tepat.",
        "t2": "Hitung selisih Budget vs Actual dalam Rupiah dan persen.",
        "t3": "Tentukan status Favorable/Unfavorable per baris akun.",
        "t4": "Rangkum item dengan deviasi >10% beserta catatan."
      }
    },
    {
      "id": "BVA-REFORECAST",
      "tag": "Mid-Quarter Cost Re-Forecast",
      "role": "Business Partner FP&A",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Tim FP&A membantu setiap pimpinan departemen memperbarui proyeksi belanja kuartalan berdasarkan laju realisasi.",
      "situation": "Perubahan volume bisnis menuntut pembaruan prioritas pengeluaran di sisa periode berjalan.",
      "problem": "Direksi memerlukan daftar pos yang paling meleset dari anggaran untuk memutuskan realokasi dana.",
      "assignment": "Evaluasi capaian anggaran aktual dan sorot deviasi yang memerlukan revisi forecast segera.",
      "rules": "Pisahkan dengan tegas akun pendapatan dan akun biaya dalam penilaian Favorable/Unfavorable.",
      "dataNotes": "Pastikan tidak ada baris yang tertinggal dari ringkasan total departemen.",
      "kpis": [
        "Spend Utilization %",
        "Total Favorable vs Unfavorable",
        "Prioritas realokasi"
      ],
      "hints": [
        "INDEX",
        "MATCH",
        "IF",
        "IFERROR",
        "SUMIFS",
        "COUNTIFS"
      ],
      "tasks": {
        "t1": "Validasi relasi kode GL dengan departemen.",
        "t2": "Hitung varians nominal dan persentase secara konsisten.",
        "t3": "Labeli dampak varians sesuai jenis akun.",
        "t4": "Susun ikhtisar deviasi >10% sebagai bahan re-forecast."
      }
    }
  ],
  "PRJ-INT-ACC-004": [
    {
      "id": "ACC-TB-BALANCE",
      "tag": "Trial Balance Discrepancy Check",
      "role": "Junior Accountant",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Departemen akuntansi mengelola pencatatan jurnal umum (General Ledger) lintas departemen sebelum disusun menjadi Neraca Saldo (Trial Balance).",
      "situation": "Pada pemeriksaan pra-tutup buku, manajer akuntansi ingin memastikan seluruh jurnal Debit dan Credit benar-benar seimbang.",
      "problem": "Selisih sekecil apa pun antara Debit dan Credit akan menghambat penyusunan laporan keuangan akhir bulan.",
      "assignment": "Tinjau baris jurnal GL, validasi keseimbangan Debit/Credit, dan susun ringkasan saldo per kode akun.",
      "rules": "Total Debit dan Credit wajib sama (selisih = 0). Ikuti aturan saldo normal akun (Debit untuk Aset/Beban, Credit untuk Liabilitas/Ekuitas/Pendapatan).",
      "dataNotes": "Satu baris merepresentasikan satu baris jurnal (debit atau kredit) dengan Account Code dan Departemen.",
      "kpis": [
        "Total Debit vs Credit",
        "Selisih Trial Balance",
        "Saldo akhir per akun"
      ],
      "hints": [
        "SUMIFS",
        "IF",
        "ABS",
        "ROUND",
        "SUM"
      ],
      "tasks": {
        "t1": "Verifikasi keseimbangan total Debit dan Credit pada seluruh jurnal.",
        "t2": "Agregasi total mutasi Debit dan Credit untuk setiap kode akun.",
        "t3": "Hitung saldo akhir akun sesuai saldo normalnya.",
        "t4": "Tampilkan indikator status apabila ditemukan selisih neraca saldo."
      }
    },
    {
      "id": "ACC-EXP-MISCLASS",
      "tag": "Account Misclassification Audit",
      "role": "General Ledger Analyst",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Seluruh transaksi operasional dicatat ke dalam kode akun sesuai bagan akun standar perusahaan (Chart of Accounts).",
      "situation": "Terdapat keluhan dari tim pelaporan bahwa sebagian beban operasional tampak tidak wajar pada beberapa kode akun.",
      "problem": "Perlu dilakukan peninjauan mutasi per akun dan departemen untuk memastikan konsistensi klasifikasi jurnal.",
      "assignment": "Susun ringkasan mutasi GL per akun dan verifikasi keseimbangan saldo agar siap ditinjau Accounting Manager.",
      "rules": "Pastikan setiap jurnal seimbang dan tidak ada mutasi tanpa kode akun yang jelas.",
      "dataNotes": "Gunakan seluruh baris jurnal periode berjalan. Hindari menghitung baris yang sama dua kali.",
      "kpis": [
        "Mutasi per kode akun",
        "Saldo akhir terverifikasi",
        "Status keseimbangan GL"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "ABS",
        "ROUND"
      ],
      "tasks": {
        "t1": "Periksa apakah seluruh mutasi jurnal seimbang antara Debit dan Credit.",
        "t2": "Rekap total Debit dan Credit untuk masing-masing kode akun.",
        "t3": "Tentukan saldo akhir berdasarkan sifat normal akun.",
        "t4": "Berikan penanda kontrol apabila terdapat selisih pencatatan."
      }
    },
    {
      "id": "ACC-PERIOD-CUTOFF",
      "tag": "Period-End Cut-Off Review",
      "role": "Financial Accounting Staff",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Pada akhir periode pelaporan, perusahaan wajib memastikan setiap transaksi dicatat pada periode yang benar.",
      "situation": "Volume transaksi akhir tahun meningkat tinggi sehingga berisiko memicu ketidakseimbangan pencatatan.",
      "problem": "Manajer akuntansi meminta pemeriksaan cepat terhadap total mutasi dan saldo akun sebelum buku ditutup.",
      "assignment": "Lakukan pengecekan menyeluruh atas buku besar dan siapkan status Trial Balance akhir periode.",
      "rules": "Gunakan tanggal cut-off yang tertera sebagai acuan seluruh transaksi periode ini.",
      "dataNotes": "Nilai Debit dan Credit dinyatakan dalam Rupiah penuh. Periksa tanda selisih memakai nilai absolut.",
      "kpis": [
        "Keseimbangan jurnal",
        "Saldo penutupan per akun",
        "Total mutasi periode"
      ],
      "hints": [
        "SUMIFS",
        "IF",
        "ABS",
        "ROUND",
        "SUM"
      ],
      "tasks": {
        "t1": "Pastikan jumlah keseluruhan Debit sama dengan jumlah keseluruhan Credit.",
        "t2": "Susun ringkasan mutasi Debit dan Credit per akun.",
        "t3": "Hitung saldo penutupan sesuai karakter akun.",
        "t4": "Laporkan status Balanced atau Out of Balance secara otomatis."
      }
    },
    {
      "id": "ACC-DEPT-MOVEMENT",
      "tag": "Departmental Posting Control",
      "role": "Accounting Control Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Setiap unit bisnis memasukkan transaksi ke jurnal pusat yang dikonsolidasikan oleh tim Accounting.",
      "situation": "Perbedaan volume posting antar departemen membutuhkan kontrol saldo berkala guna mencegah kesalahan entri.",
      "problem": "Tanpa rekap mutasi otomatis, rekonsiliasi buku besar memakan waktu lama setiap bulan.",
      "assignment": "Bangun kontrol keseimbangan jurnal dan ringkasan saldo per akun untuk mendukung penutupan buku yang cepat.",
      "rules": "Selisih keseimbangan harus nol (dengan toleransi pembulatan Rupiah penuh).",
      "dataNotes": "Kolom Dept membantu melacak sumber unit bisnis dari setiap baris jurnal.",
      "kpis": [
        "Mutasi Debit/Credit",
        "Kontribusi posting per akun",
        "Integritas Trial Balance"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "ABS"
      ],
      "tasks": {
        "t1": "Validasi keseimbangan jurnal umum pada level total.",
        "t2": "Hitung mutasi Debit dan Credit setiap akun.",
        "t3": "Susun saldo akhir akun sesuai aturan saldo normal.",
        "t4": "Tandai setiap anomali keseimbangan pada lembar kontrol."
      }
    }
  ],
  "PRJ-INT-ARAP-005": [
    {
      "id": "AR-OVERDUE-CONC",
      "tag": "Overdue Concentration Risk",
      "role": "Accounts Receivable Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Perusahaan distributor melayani pelanggan retail dan bisnis dengan fasilitas pembayaran kredit sehingga tim Finance rutin memantau piutang usaha.",
      "situation": "Evaluasi terakhir menunjukkan peningkatan saldo jatuh tempo yang terkonsentrasi pada sebagian pelanggan bernilai besar.",
      "problem": "Tim penagihan belum memiliki gambaran tajam mengenai kelompok umur piutang dan akun mana yang menyumbang eksposur terbesar.",
      "assignment": "Tinjau catatan invoice dan pembayaran, susun analisis aging, lalu tandai akun prioritas untuk tindak lanjut segera.",
      "rules": "Gunakan bucket aging: Current (≤0 hari), 1–30 hari, 31–60 hari, dan >60 hari. Invoice lunas tidak dihitung sebagai eksposur overdue.",
      "dataNotes": "Satu baris mewakili satu faktur pelanggan beserta jumlah pembayaran dan hari keterlambatan terhadap cut-off.",
      "kpis": [
        "Total piutang overdue",
        "Distribusi per aging bucket",
        "Daftar akun prioritas"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "IFS",
        "IFERROR",
        "MAX"
      ],
      "tasks": {
        "t1": "Tentukan jumlah hari keterlambatan yang valid tanpa nilai negatif.",
        "t2": "Kelompokkan setiap faktur ke kategori aging sesuai aturan cut-off.",
        "t3": "Susun ringkasan total nilai piutang berdasarkan bucket aging.",
        "t4": "Tandai faktur yang memenuhi kriteria prioritas penagihan."
      }
    },
    {
      "id": "AR-DISPUTED-INV",
      "tag": "Disputed Invoices Reconciliation",
      "role": "Credit Control Analyst",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Tim Credit Control bertanggung jawab memisahkan piutang yang siap ditagih dari invoice yang masih memiliki kendala administrasi atau dispute.",
      "situation": "Sejumlah invoice jatuh tempo dilaporkan sedang dalam proses sengketa harga atau pengiriman.",
      "problem": "Jika invoice dispute dicampur begitu saja dengan piutang normal, prioritas telepon penagihan menjadi tidak akurat.",
      "assignment": "Rapikan status faktur, kelompokkan aging secara objektif, dan siapkan daftar akun yang harus segera ditindaklanjuti.",
      "rules": "Perlakukan pembayaran sebagian secara akurat agar sisa piutang mencerminkan tagihan sebenarnya.",
      "dataNotes": "Perhatikan kolom status pembayaran dan hari lewat jatuh tempo pada setiap baris invoice.",
      "kpis": [
        "Outstanding balance akurat",
        "Aging bucket >60 hari",
        "Prioritas follow-up"
      ],
      "hints": [
        "SUMIFS",
        "IF",
        "IFS",
        "IFERROR",
        "MAX",
        "COUNTIFS"
      ],
      "tasks": {
        "t1": "Verifikasi keterlambatan setiap faktur terhadap tanggal cut-off.",
        "t2": "Klasifikasikan seluruh faktur ke dalam bucket umur piutang.",
        "t3": "Rekap eksposur piutang pada tiap kategori aging.",
        "t4": "Identifikasi invoice berisiko tinggi yang perlu eskalasi tim penagihan."
      }
    },
    {
      "id": "AR-CASH-ALLOC",
      "tag": "Partial Cash Allocation Review",
      "role": "AR & Cash Application Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Pelanggan sering melakukan pembayaran bertahap sehingga tim Finance harus memperbarui sisa tagihan secara presisi.",
      "situation": "Beberapa pembayaran parsial belum tercermin jelas dalam daftar prioritas penagihan mingguan.",
      "problem": "Saldo overdue berisiko terlihat lebih besar atau lebih kecil dari kondisi kas sesungguhnya.",
      "assignment": "Evaluasi invoice dan pembayaran yang masuk untuk menghasilkan daftar aging dan follow-up yang dapat dipercaya.",
      "rules": "Invoice berstatus Paid wajib memiliki keterlambatan 0 hari dan tidak masuk daftar prioritas tagih.",
      "dataNotes": "Bandingkan nilai tagihan terhadap jumlah yang sudah dibayar pada setiap baris faktur.",
      "kpis": [
        "Sisa tagihan bersih",
        "Rasio pembayaran parsial",
        "Saldo overdue >60 hari"
      ],
      "hints": [
        "SUMIFS",
        "IF",
        "IFERROR",
        "MAX",
        "COUNTIFS"
      ],
      "tasks": {
        "t1": "Pastikan perhitungan hari lewat jatuh tempo konsisten dan tidak negatif.",
        "t2": "Masukkan setiap invoice ke dalam kelompok aging yang sesuai.",
        "t3": "Hitung akumulasi saldo piutang di setiap kelompok umur.",
        "t4": "Tandai akun prioritas berdasarkan kombinasi umur dan nilai tagihan."
      }
    },
    {
      "id": "AR-CREDIT-LIMIT",
      "tag": "Credit Exposure Monitoring",
      "role": "Trade Credit Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Setiap pelanggan bisnis memperoleh batas kredit guna mengendalikan risiko gagal bayar.",
      "situation": "Penjualan akhir tahun mendorong eksposur piutang beberapa pelanggan mendekati bahkan melewati batas yang aman.",
      "problem": "Tim keuangan memerlukan pemetaan cepat mengenai invoice lama dan bernilai tinggi sebelum menyetujui pengiriman baru.",
      "assignment": "Susun ringkasan umur piutang dan daftar prioritas penagihan untuk mendukung review batas kredit.",
      "rules": "Gunakan kriteria faktur prioritas (>60 hari dan nilai tinggi) sebagai sinyal peninjauan kredit.",
      "dataNotes": "Segmentasi pelanggan (Enterprise/SME/Retail) dapat digunakan untuk memahami sumber eksposur.",
      "kpis": [
        "Total eksposur per bucket",
        "Faktur prioritas review",
        "Distribusi per segmen"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "IFS",
        "MAX"
      ],
      "tasks": {
        "t1": "Hitung keterlambatan tiap faktur dari tanggal cut-off.",
        "t2": "Kelompokkan faktur berdasarkan bucket umur piutang.",
        "t3": "Ringkas saldo piutang per kategori aging.",
        "t4": "Tandai faktur yang membutuhkan penahanan kredit atau penagihan prioritas."
      }
    },
    {
      "id": "AR-COLLECT-QUEUE",
      "tag": "Collector Prioritization Queue",
      "role": "Collections Operations Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Tim collector memiliki kapasitas waktu terbatas setiap minggu untuk menghubungi pelanggan yang menunggak.",
      "situation": "Daftar tunggakan saat ini diurutkan secara acak sehingga tagihan kecil sering menyita waktu dibanding eksposur besar.",
      "problem": "Diperlukan penyaringan berbasis nilai tagihan dan umur keterlambatan agar upaya penagihan berdampak maksimal pada arus kas.",
      "assignment": "Bangun pandangan aging dan antrean prioritas penagihan yang siap dipakai oleh tim collector.",
      "rules": "Prioritaskan faktur dengan keterlambatan di atas 60 hari dan nilai tagihan material.",
      "dataNotes": "Kolom Collector membantu melihat pembagian beban kerja antar petugas penagihan.",
      "kpis": [
        "Nilai piutang prioritas",
        "Jumlah invoice >60 hari",
        "Total outstanding"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "IFS",
        "IFERROR",
        "MAX"
      ],
      "tasks": {
        "t1": "Validasi nilai hari keterlambatan untuk seluruh invoice.",
        "t2": "Tetapkan aging bucket setiap faktur sesuai kebijakan.",
        "t3": "Rekap total outstanding pada setiap bucket umur.",
        "t4": "Hasilkan daftar prioritas follow-up bagi tim collector."
      }
    }
  ],
  "PRJ-INT-PROC-006": [
    {
      "id": "PROC-PPV-DRIFT",
      "tag": "Purchase Price Variance Drift",
      "role": "Procurement Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Departemen pengadaan menerbitkan Purchase Order (PO) untuk bahan baku, kemasan, dan kebutuhan operasional pabrik.",
      "situation": "Harga realisasi pembelian pada beberapa kategori mulai merangkak naik di atas harga kontrak acuan.",
      "problem": "Manajemen membutuhkan pemisahan jelas antara kategori barang dan pemasok penyumbang deviasi harga terbesar.",
      "assignment": "Analisis seluruh catatan PO, ukur deviasi harga, dan evaluasi keandalan waktu kirim setiap pemasok.",
      "rules": "Pengiriman dinyatakan Late apabila hari keterlambatan lebih besar dari 0.",
      "dataNotes": "Satu baris merepresentasikan satu PO lengkap dengan pemasok, kategori, nilai, dan keterlambatan kirim.",
      "kpis": [
        "Total spend per kategori",
        "Price Variance",
        "On-Time Delivery %"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "AVERAGEIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Ringkas total nilai belanja PO berdasarkan kategori dan pemasok.",
        "t2": "Hitung selisih antara harga realisasi dan harga acuan kontrak.",
        "t3": "Klasifikasikan ketepatan waktu pengiriman setiap PO.",
        "t4": "Hitung rasio On-Time Delivery sebagai kartu skor pemasok."
      }
    },
    {
      "id": "PROC-LATE-VENDOR",
      "tag": "Chronic Late-Delivery Supplier",
      "role": "Vendor Management Analyst",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Kelancaran produksi dan distribusi sangat bergantung pada disiplin jadwal kirim dari para pemasok utama.",
      "situation": "Beberapa PO penting datang terlambat dan mengganggu jadwal penerimaan gudang.",
      "problem": "Tim pengadaan memerlukan bukti kuantitatif mengenai pemasok mana yang paling sering melanggar jadwal.",
      "assignment": "Evaluasi catatan pengiriman PO dan susun rasio ketepatan waktu per supplier untuk bahan tinjauan kontrak.",
      "rules": "Tangani potensi pembagian nol ketika menghitung persentase On-Time Delivery.",
      "dataNotes": "Perhatikan kolom Delay_Days untuk memisahkan PO tepat waktu dan terlambat.",
      "kpis": [
        "On-Time Delivery Rate",
        "Jumlah PO terlambat",
        "Total nilai PO terdampak"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Rekap total nilai PO per kategori barang.",
        "t2": "Evaluasi deviasi harga pada setiap transaksi pembelian.",
        "t3": "Tetapkan status On-Time atau Late untuk seluruh PO.",
        "t4": "Hitung rasio ketepatan waktu pengiriman per pemasok."
      }
    },
    {
      "id": "PROC-SPEND-CONC",
      "tag": "Spend Concentration Risk",
      "role": "Strategic Sourcing Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Perusahaan mengawasi ketergantungan belanja terhadap pemasok tertentu guna menjaga daya tawar dan kesinambungan pasokan.",
      "situation": "Mayoritas nilai pembelian kuartal ini terpusat pada segelintir vendor saja.",
      "problem": "Tanpa peta belanja per kategori dan vendor, sulit menentukan prioritas diversifikasi pemasok.",
      "assignment": "Siapkan ringkasan belanja PO dan performa pengiriman sebagai dasar strategi pengadaan tahun depan.",
      "rules": "Pastikan jumlah seluruh kategori kembali sama dengan total nilai PO keseluruhan.",
      "dataNotes": "Gunakan seluruh PO aktif pada periode pelaporan tanpa mengabaikan PO bernilai kecil.",
      "kpis": [
        "Konsentrasi belanja vendor",
        "Varians harga pembelian",
        "Rasio ketepatan kirim"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "AVERAGEIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Hitung total nilai PO berdasarkan kategori dan supplier.",
        "t2": "Tentukan besarnya selisih harga terhadap anggaran kontrak.",
        "t3": "Kelompokkan setiap PO ke status On-Time atau Late.",
        "t4": "Susun metrik On-Time Delivery keseluruhan dan per supplier."
      }
    },
    {
      "id": "PROC-PO-COMPLIANCE",
      "tag": "PO Price & Timing Compliance",
      "role": "Procurement Control Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Audit pengadaan akhir tahun menekankan kepatuhan harga dan waktu pengiriman terhadap kesepakatan PO.",
      "situation": "Manajemen ingin memastikan tidak ada penyimpangan harga yang lolos tanpa dokumentasi.",
      "problem": "Laporan PO mentah belum menampilkan indikator varians maupun status ketepatan kirim secara jelas.",
      "assignment": "Bangun lembar evaluasi kepatuhan PO untuk mendukung audit internal departemen Procurement.",
      "rules": "Semua nilai uang dalam Rupiah dan persentase harus bebas dari error perhitungan.",
      "dataNotes": "Grain tabel adalah satu baris per PO. Periksa setiap supplier terhadap batas toleransi keterlambatan.",
      "kpis": [
        "Tingkat kepatuhan PO",
        "Price Variance total",
        "OTD %"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Agregasi belanja PO menurut kategori dan pemasok.",
        "t2": "Hitung varians harga realisasi dibandingkan acuan.",
        "t3": "Labeli ketepatan waktu kirim tiap PO.",
        "t4": "Sajikan rasio On-Time Delivery yang tervalidasi."
      }
    }
  ],
  "PRJ-INT-MKT-007": [
    {
      "id": "MKT-MARGIN-EROSION",
      "tag": "GMV Growth vs Margin Drop",
      "role": "E-Commerce Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Perusahaan menjual produk melalui beberapa channel marketplace besar dengan skema komisi dan promosi berbeda.",
      "situation": "Penjualan kotor (GMV) tumbuh pesat selama festival belanja, tetapi profit bersih setelah biaya platform dan voucher justru tipis.",
      "problem": "Manajemen belum tahu channel mana yang benar-benar menghasilkan keuntungan bersih tertinggi.",
      "assignment": "Hitung pendapatan bersih, beban komisi, dan margin kontribusi setiap order untuk memandu alokasi promo berikutnya.",
      "rules": "Contribution Margin dihitung terhadap nilai penjualan kotor dan wajib aman dari pembagian nol.",
      "dataNotes": "Satu baris mewakili satu order marketplace beserta potongan voucher dan biaya komisi.",
      "kpis": [
        "Net Revenue per channel",
        "Contribution Margin (%)",
        "Total biaya komisi"
      ],
      "hints": [
        "SUMIFS",
        "IF",
        "IFERROR",
        "COUNTIFS"
      ],
      "tasks": {
        "t1": "Hitung pendapatan bersih setelah potongan voucher dan biaya.",
        "t2": "Rekap total beban komisi untuk masing-masing channel marketplace.",
        "t3": "Tentukan Contribution Margin (%) secara aman.",
        "t4": "Bandingkan profitabilitas bersih antar channel."
      }
    },
    {
      "id": "MKT-VOUCHER-BURN",
      "tag": "Campaign Voucher Burn",
      "role": "Marketplace Growth Analyst",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Tim marketing agresif mendistribusikan voucher potongan harga untuk mengejar pertumbuhan volume order.",
      "situation": "Sebagian transaksi terlihat memiliki rasio potongan voucher terlalu tinggi sehingga memakan margin produk.",
      "problem": "Diperlukan evaluasi bersih per order dan per channel guna menghentikan subsidi yang tidak efektif.",
      "assignment": "Susun laporan profitabilitas pasca-voucher untuk meninjau efektivitas biaya promosi di setiap platform.",
      "rules": "Pastikan perhitungan bersih tetap memasukkan komponen biaya admin marketplace.",
      "dataNotes": "Bandingkan Gross Sales, Voucher, dan Fee untuk setiap channel.",
      "kpis": [
        "Rasio voucher terhadap GMV",
        "Margin bersih",
        "Profit per channel"
      ],
      "hints": [
        "SUMIFS",
        "IFERROR",
        "IF",
        "AVERAGEIFS"
      ],
      "tasks": {
        "t1": "Tentukan nilai pendapatan bersih per transaksi.",
        "t2": "Akumulasikan total biaya platform per channel.",
        "t3": "Hitung persentase margin kontribusi tiap order.",
        "t4": "Ringkas total profit bersih untuk setiap marketplace."
      }
    },
    {
      "id": "MKT-FEE-AUDIT",
      "tag": "Platform Fee Reconciliation",
      "role": "Commercial Finance Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Setiap platform marketplace memotong komisi dan biaya layanan berbeda sebelum mencairkan dana ke penjual.",
      "situation": "Laporan pencairan dana dirasakan lebih kecil dibanding perkiraan awal tim penjualan.",
      "problem": "Tanpa rekap komisi dan margin yang akurat, proyeksi arus kas dari channel digital berisiko meleset.",
      "assignment": "Audit beban komisi dan kontribusi bersih dari setiap order lintas platform.",
      "rules": "Hindari error #DIV/0! pada order bernilai kecil atau nol.",
      "dataNotes": "Perhatikan nama channel agar pengelompokan agregasi akurat.",
      "kpis": [
        "Take rate efektif",
        "Total fee per platform",
        "Net profit channel"
      ],
      "hints": [
        "SUMIFS",
        "IFERROR",
        "IF"
      ],
      "tasks": {
        "t1": "Hitung Net Revenue setiap pesanan.",
        "t2": "Jumlahkan total komisi marketplace per channel.",
        "t3": "Ukur margin kontribusi (%) secara presisi.",
        "t4": "Susun rekap profitabilitas per channel."
      }
    },
    {
      "id": "MKT-CHANNEL-MIX",
      "tag": "Channel Mix Optimization",
      "role": "Digital Operations Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Portofolio penjualan online perusahaan terbagi di Tokopedia, Shopee, dan TikTok Shop.",
      "situation": "Ketiga channel menunjukkan kombinasi GMV, diskon, dan biaya layanan yang sangat berbeda.",
      "problem": "Tim pertumbuhan membutuhkan perbandingan net margin yang adil untuk menetapkan fokus stok dan kampanye.",
      "assignment": "Evaluasi ekonomi per channel dan sajikan rekomendasi penyesuaian bauran channel.",
      "rules": "Seluruh metrik profitabilitas dihitung menggunakan definisi Net Revenue yang sama.",
      "dataNotes": "Pastikan jumlah seluruh channel sama dengan total keseluruhan order.",
      "kpis": [
        "Share GMV vs Share Profit",
        "Margin kontribusi",
        "Total beban promosi"
      ],
      "hints": [
        "SUMIFS",
        "COUNTIFS",
        "IFERROR",
        "IF"
      ],
      "tasks": {
        "t1": "Hitung pendapatan bersih tiap order setelah diskon dan fee.",
        "t2": "Rekap total komisi masing-masing channel.",
        "t3": "Tentukan persentase margin kontribusi tiap transaksi.",
        "t4": "Bandingkan hasil bersih antar channel marketplace."
      }
    }
  ],
  "PRJ-ADV-FIN-004": [
    {
      "id": "FIN-MONTHEND-CLOSE",
      "tag": "Month-End Adjustment Close",
      "role": "Financial Controller Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Pada penutupan buku bulanan, tim Finance harus membukukan jurnal penyesuaian (accruals, prepayments, depresiasi) atas neraca saldo awal.",
      "situation": "Controller membutuhkan kepastian bahwa seluruh jurnal penyesuaian seimbang sebelum laporan Laba Rugi dan Neraca dirilis.",
      "problem": "Jika satu sisi penyesuaian tidak seimbang, saldo akhir laporan keuangan tidak akan cocok.",
      "assignment": "Validasi keseimbangan jurnal penyesuaian, hitung Adjusted Balance setiap akun, dan susun subtotal per kelompok laporan.",
      "rules": "Total Adj_Debit wajib sama dengan Adj_Credit. Aset & Beban bertambah di Debit; Liabilitas, Ekuitas & Pendapatan bertambah di Credit.",
      "dataNotes": "Tabel berisi 14 akun utama dengan saldo awal dan kolom penyesuaian Debit/Credit.",
      "kpis": [
        "Adj Debit vs Adj Credit",
        "Adjusted Balance",
        "Subtotal per Statement Group"
      ],
      "hints": [
        "SUMIFS",
        "IF",
        "OR",
        "AND",
        "ROUND"
      ],
      "tasks": {
        "t1": "Validasi keseimbangan total penyesuaian Debit dan Credit.",
        "t2": "Hitung saldo disesuaikan (Adjusted Balance) sesuai tipe akun.",
        "t3": "Susun subtotal untuk kelompok Revenue, Expense, Assets, Liabilities, dan Equity.",
        "t4": "Tetapkan status audit otomatis bagi akun yang direview atau disesuaikan."
      }
    },
    {
      "id": "FIN-ACCRUAL-REVIEW",
      "tag": "Accrual & Cut-Off Review",
      "role": "Senior Reporting Accountant",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Menjelang tutup buku tahunan, perusahaan meninjau kewajiban akrual dan pengakuan pendapatan agar sesuai prinsip akuntansi.",
      "situation": "Beberapa akun utama menerima penyesuaian signifikan yang perlu diverifikasi dampaknya pada laba bersih.",
      "problem": "Kesalahan arah penyesuaian dapat mendistorsi laba usaha maupun posisi neraca.",
      "assignment": "Siapkan Adjusted Trial Balance lengkap dengan kontrol keseimbangan dan pengelompokan laporan keuangan.",
      "rules": "Gunakan aturan saldo normal secara konsisten untuk seluruh 14 akun.",
      "dataNotes": "Perhatikan kolom Statement_Group untuk membedakan akun Laba Rugi dan Neraca.",
      "kpis": [
        "Net Income impact",
        "Keseimbangan penyesuaian",
        "Audit status akun"
      ],
      "hints": [
        "SUMIFS",
        "IF",
        "OR",
        "ROUND",
        "AND"
      ],
      "tasks": {
        "t1": "Pastikan jumlah penyesuaian Debit sama dengan Credit.",
        "t2": "Tentukan saldo akhir setelah penyesuaian per akun.",
        "t3": "Agregasi subtotal masing-masing kelompok laporan keuangan.",
        "t4": "Tandai akun dengan penyesuaian aktif untuk keperluan jejak audit."
      }
    },
    {
      "id": "FIN-TIEOUT-CHECK",
      "tag": "Statement Tie-Out Verification",
      "role": "Financial Reporting Lead",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Kualitas laporan keuangan bergantung pada rekonsiliasi ketat antara neraca saldo dan ringkasan eksekutif.",
      "situation": "Auditor eksternal meminta pembuktian bahwa setiap penyesuaian akhir bulan telah masuk ke subtotal laporan yang benar.",
      "problem": "Rekonsiliasi manual rawan salah rumus arah Debit/Credit pada akun campuran.",
      "assignment": "Bangun jadwal Adjusted TB yang transparan dan siap diverifikasi auditor.",
      "rules": "Selisih penyesuaian harus tepat 0 sebelum penutupan dinyatakan selesai.",
      "dataNotes": "Semua nominal disajikan dalam Rupiah penuh.",
      "kpis": [
        "Zero adjustment variance",
        "Total Revenue & Expense",
        "Status review akun"
      ],
      "hints": [
        "SUMIFS",
        "IF",
        "OR",
        "AND",
        "ROUND"
      ],
      "tasks": {
        "t1": "Periksa keseimbangan total penyesuaian Debit/Credit.",
        "t2": "Hitung saldo disesuaikan untuk seluruh akun.",
        "t3": "Rekap subtotal per kelompok laporan.",
        "t4": "Berikan label status Review vs Adjustment secara otomatis."
      }
    },
    {
      "id": "FIN-OPEX-CAPEX",
      "tag": "OpEx vs Asset Adjustment",
      "role": "Corporate Accounting Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Selama periode tutup buku, tim akuntansi memeriksa apakah transaksi tertentu perlu direklasifikasi antara biaya dan aset.",
      "situation": "Ditemukan jurnal penyesuaian yang memengaruhi akun beban dan neraca secara bersamaan.",
      "problem": "Diperlukan ringkasan cepat agar VP Finance dapat mengecek dampak reklasifikasi sebelum rapat direksi.",
      "assignment": "Validasi keseimbangan jurnal dan sajikan subtotal tiap kelompok laporan keuangan setelah penyesuaian.",
      "rules": "Aset dan Beban dihitung Debit menambah; akun lainnya Credit menambah.",
      "dataNotes": "Pastikan tidak ada akun yang terlewat dari pengelompokan.",
      "kpis": [
        "Adjusted Assets & Equity",
        "Adjusted Net Income",
        "Status keseimbangan"
      ],
      "hints": [
        "SUMIFS",
        "IF",
        "OR",
        "AND",
        "ROUND"
      ],
      "tasks": {
        "t1": "Verifikasi keseimbangan total Debit dan Credit penyesuaian.",
        "t2": "Kalkulasi saldo disesuaikan untuk setiap akun.",
        "t3": "Kelompokkan subtotal laporan berdasarkan Statement_Group.",
        "t4": "Tandai akun mana yang mengalami penyesuaian."
      }
    }
  ],
  "PRJ-ADV-BANK-005": [
    {
      "id": "BANK-NPL-MONITOR",
      "tag": "Segment NPL Deterioration",
      "role": "Credit Risk Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Bank mengelola portofolio kredit lintas segmen (SME, Retail, Corporate) yang wajib dipantau tingkat kolektibilitasnya secara berkala.",
      "situation": "Pembayaran cicilan pada sebagian portofolio mulai tersendat sehingga meningkatkan eksposur kredit bermasalah.",
      "problem": "Komite risiko memerlukan perhitungan rasio NPL dan estimasi cadangan kerugian (CKPN/Provision) yang akurat.",
      "assignment": "Klasifikasikan kualitas seluruh fasilitas kredit berdasarkan DPD, hitung rasio NPL, dan susun kebutuhan pencadangan risiko.",
      "rules": "Kol 1 (0 hari), Kol 2 (1–30), Kol 3 (31–90), Kol 4 (91–120), Kol 5 (>120). NPL mencakup Kol 3 sampai Kol 5. Simulasi bersifat edukatif, bukan kebijakan underwriting nyata.",
      "dataNotes": "Satu baris mewakili satu fasilitas pinjaman dengan segmen, baki debet, dan hari tunggakan (DPD).",
      "kpis": [
        "Rasio NPL (%)",
        "Total CKPN / Provision",
        "Eksposur per kolektibilitas"
      ],
      "hints": [
        "IF",
        "IFS",
        "SUMIFS",
        "COUNTIFS",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Tentukan klasifikasi kolektibilitas (Kol 1–5) berdasarkan DPD.",
        "t2": "Hitung rasio NPL (Kol 3–5 / Total Outstanding) secara aman.",
        "t3": "Estimasi nilai pencadangan risiko sesuai bobot tiap kolektibilitas.",
        "t4": "Identifikasi konsentrasi risiko bermasalah pada segmen tertentu."
      }
    },
    {
      "id": "BANK-SME-CONC",
      "tag": "SME Portfolio Concentration",
      "role": "Portfolio Monitoring Analyst",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Unit manajemen risiko meninjau sebaran eksposur pinjaman di seluruh cabang dan segmen usaha.",
      "situation": "Eksposur kredit macet tampak terkonsentrasi di segmen SME dengan tunggakan di atas 90 hari.",
      "problem": "Manajemen membutuhkan pemetaan risiko per segmen agar alokasi tim penagihan tepat sasaran.",
      "assignment": "Evaluasi kualitas seluruh pinjaman dan hitung total eksposur bermasalah di segmen prioritas.",
      "rules": "Gunakan definisi kolektibilitas Kol 1–5 standar untuk seluruh perhitungan.",
      "dataNotes": "Pastikan perhitungan persentase NPL bebas dari #DIV/0!.",
      "kpis": [
        "Eksposur SME >90 hari",
        "NPL Ratio portofolio",
        "Total pencadangan"
      ],
      "hints": [
        "IF",
        "IFS",
        "SUMIFS",
        "IFERROR",
        "COUNTIFS"
      ],
      "tasks": {
        "t1": "Kelompokkan pinjaman ke peringkat Kol 1 sampai Kol 5.",
        "t2": "Kalkulasi persentase NPL dari total portofolio.",
        "t3": "Hitung estimasi kebutuhan CKPN tiap fasilitas.",
        "t4": "Rekap eksposur kredit bermasalah untuk segmen SME."
      }
    },
    {
      "id": "BANK-PROVISION-ADEQ",
      "tag": "Provisioning Adequacy Review",
      "role": "Regulatory Risk Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Setiap akhir kuartal, tim risiko mengevaluasi kecukupan cadangan kerugian berdasarkan pergeseran tunggakan.",
      "situation": "Kenaikan pinjaman pada kategori kurang lancar dan diragukan meningkatkan kebutuhan pencadangan.",
      "problem": "Laporan risiko harus konsisten menghubungkan peringkat kolektibilitas dengan nilai pencadangan.",
      "assignment": "Susun ringkasan kualitas kredit, NPL, dan total estimasi CKPN untuk komite risiko.",
      "rules": "Bobot simulasi: Kol 1 (1%), Kol 2 (5%), Kol 3 (15%), Kol 4 (50%), Kol 5 (100%).",
      "dataNotes": "Seluruh ID dan angka pinjaman bersifat sintetis untuk latihan analitis.",
      "kpis": [
        "Total Provision (Rp)",
        "NPL Ratio",
        "Distribusi Kol 1–5"
      ],
      "hints": [
        "IF",
        "IFS",
        "SUMIFS",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Tentukan kolektibilitas setiap pinjaman berdasarkan DPD.",
        "t2": "Hitung rasio NPL keseluruhan secara presisi.",
        "t3": "Kalkulasi cadangan risiko per pinjaman berdasarkan bobot.",
        "t4": "Ringkas eksposur risiko pada segmen berisiko tinggi."
      }
    },
    {
      "id": "BANK-DELINQ-SHIFT",
      "tag": "Early Delinquency Signal",
      "role": "Credit Analytics Specialist",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Pemantauan dini tunggakan membantu bank mencegah pinjaman berpindah dari lancar ke macet.",
      "situation": "Beberapa fasilitas menunjukkan tanda awal keterlambatan antara 1 hingga 90 hari.",
      "problem": "Diperlukan pandangan terstruktur untuk memisahkan kredit dalam perhatian khusus dari kredit bermasalah.",
      "assignment": "Bangun monitor portofolio pinjaman dan sorot area yang memerlukan intervensi restrukturisasi.",
      "rules": "Pisahkan dengan tegas Kol 2 (DPD 1–30) dari NPL (Kol 3–5).",
      "dataNotes": "Pastikan jumlah seluruh kolektibilitas sama dengan total baki debet.",
      "kpis": [
        "Total Kol 2 watch list",
        "NPL Ratio",
        "Nilai CKPN"
      ],
      "hints": [
        "IF",
        "IFS",
        "SUMIFS",
        "COUNTIFS",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Tetapkan peringkat kolektibilitas Kol 1–5 per fasilitas.",
        "t2": "Hitung rasio NPL portofolio dengan aman.",
        "t3": "Hitung pencadangan risiko untuk setiap baris.",
        "t4": "Analisis konsentrasi eksposur bermasalah menurut segmen."
      }
    }
  ],
  "PRJ-ADV-MFG-006": [
    {
      "id": "MFG-MAT-VARIANCE",
      "tag": "Material Usage Overrun",
      "role": "Plant Cost Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Pabrik manufaktur memantau efisiensi pemakaian bahan baku setiap batch produksi dibandingkan standar BOM.",
      "situation": "Beberapa batch pada lini produksi tertentu mengonsumsi bahan baku jauh di atas standar.",
      "problem": "Plant Controller membutuhkan pemisahan biaya standar vs aktual untuk mengukur dampak pemborosan bahan.",
      "assignment": "Analisis seluruh batch produksi, hitung Material Usage Variance dan Yield Efficiency, lalu tandai batch yang boros.",
      "rules": "Batch ditandai boros (Check Waste) apabila Actual_Qty melebihi Std_Qty lebih dari 3%.",
      "dataNotes": "Satu baris merepresentasikan satu batch produksi dengan kuantitas standar, aktual, dan biaya satuan.",
      "kpis": [
        "Total biaya standar",
        "Material Usage Variance",
        "Yield Efficiency (%)"
      ],
      "hints": [
        "SUMPRODUCT",
        "SUMIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Hitung total biaya standar lintas seluruh batch produksi.",
        "t2": "Tentukan Material Usage Variance untuk setiap batch.",
        "t3": "Hitung rasio Yield Efficiency (%) aman dari pembagian nol.",
        "t4": "Tandai batch dengan pemborosan di atas batas toleransi 3%."
      }
    },
    {
      "id": "MFG-YIELD-DROP",
      "tag": "Production Line Yield Drop",
      "role": "Manufacturing Controller",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Kinerja pabrik sangat dipengaruhi oleh stabilitas efisiensi bahan pada setiap lini mesin.",
      "situation": "Terjadi penurunan yield yang tidak merata antar lini produksi bulan ini.",
      "problem": "Tim operasional perlu mengetahui lini mana yang menjadi sumber pemborosan terbesar.",
      "assignment": "Evaluasi seluruh batch untuk mengidentifikasi deviasi bahan dan prioritas perbaikan proses.",
      "rules": "Toleransi kelebihan pemakaian bahan adalah 3% dari kuantitas standar.",
      "dataNotes": "Bandingkan kolom Line dengan variasi Actual_Qty terhadap Std_Qty.",
      "kpis": [
        "Jumlah batch Check Waste",
        "Efisiensi per lini",
        "Nilai varians bahan"
      ],
      "hints": [
        "SUMPRODUCT",
        "SUMIFS",
        "AVERAGEIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Kalkulasi total biaya standar batch secara akurat.",
        "t2": "Ukur varians pemakaian bahan per batch.",
        "t3": "Tentukan persentase efisiensi yield tiap batch.",
        "t4": "Identifikasi batch dan lini yang membutuhkan investigasi."
      }
    },
    {
      "id": "MFG-PRICE-COST",
      "tag": "Unit Cost Pressure",
      "role": "Cost Accounting Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Biaya pokok produksi (COGS) dipengaruhi oleh kombinasi kuantitas pemakaian dan biaya per unit bahan.",
      "situation": "Kenaikan biaya satuan mendorong biaya produksi per batch melonjak meskipun volume stabil.",
      "problem": "Manajemen membutuhkan hitungan biaya standar dan varians pemakaian agar dapat menyusun harga jual yang sehat.",
      "assignment": "Susun laporan evaluasi biaya batch produksi dan sorot batch dengan efisiensi terendah.",
      "rules": "Pastikan perhitungan persentase efisiensi bebas dari #DIV/0!.",
      "dataNotes": "Semua biaya dinyatakan dalam Rupiah penuh.",
      "kpis": [
        "Total biaya standar",
        "Varians pemakaian bahan",
        "Persentase batch efisien"
      ],
      "hints": [
        "SUMPRODUCT",
        "IF",
        "IFERROR",
        "COUNTIFS"
      ],
      "tasks": {
        "t1": "Hitung total biaya standar seluruh batch.",
        "t2": "Hitung Material Usage Variance tiap batch.",
        "t3": "Tentukan rasio Yield Efficiency (%).",
        "t4": "Klasifikasikan batch Efficient vs Check Waste."
      }
    },
    {
      "id": "MFG-WASTE-CONTROL",
      "tag": "Scrap & Waste Control",
      "role": "Production Efficiency Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Program pengendalian limbah pabrik menargetkan penurunan konsumsi bahan baku berlebih di setiap shift.",
      "situation": "Beberapa batch berulang kali melewati batas toleransi 3% pemakaian bahan.",
      "problem": "Tanpa daftar pemantauan terstruktur, potensi penghematan biaya bahan sulit diprioritaskan.",
      "assignment": "Identifikasi batch penyumbang varians terbesar untuk bahan rapat efisiensi produksi.",
      "rules": "Batas efisiensi adalah Actual_Qty ≤ 103% dari Std_Qty.",
      "dataNotes": "Gunakan seluruh baris batch untuk perbandingan menyeluruh.",
      "kpis": [
        "Nilai pemborosan bahan",
        "Yield Efficiency rata-rata",
        "Jumlah batch melebihi batas"
      ],
      "hints": [
        "SUMPRODUCT",
        "SUMIFS",
        "IF",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Tentukan total biaya standar seluruh batch.",
        "t2": "Hitung varians pemakaian bahan setiap batch.",
        "t3": "Hitung efisiensi yield secara aman.",
        "t4": "Beri penanda pada batch yang membutuhkan kontrol limbah."
      }
    }
  ],
  "PRJ-ADV-HOSP-007": [
    {
      "id": "HOSP-REVPAR-GAP",
      "tag": "Occupancy vs RevPAR Gap",
      "role": "Hotel Revenue Analyst",
      "period": "Nov 2026",
      "cutOff": "2026-11-30",
      "background": "Hotel mengelola inventaris kamar lintas tipe (Standard, Deluxe, Suite) dengan dinamika harga harian yang berubah-ubah.",
      "situation": "Tingkat hunian kamar meningkat, tetapi pendapatan per kamar tersedia (RevPAR) belum bergerak naik sebanding.",
      "problem": "Manajemen perlu memantau Occupancy Rate, ADR, dan RevPAR secara terpisah untuk menemukan tipe kamar penyumbang gap.",
      "assignment": "Hitung ketiga KPI utama perhotelan dan bandingkan rata-rata pendapatan antar tipe kamar.",
      "rules": "Seluruh rasio hunian, ADR, dan RevPAR wajib aman dari pembagian nol.",
      "dataNotes": "Satu baris merepresentasikan catatan harian satu tipe kamar.",
      "kpis": [
        "Occupancy Rate (%)",
        "ADR",
        "RevPAR"
      ],
      "hints": [
        "AVERAGEIFS",
        "SUMIFS",
        "IFERROR",
        "IF"
      ],
      "tasks": {
        "t1": "Hitung tingkat hunian (Occupancy Rate) secara aman.",
        "t2": "Hitung Average Daily Rate (ADR) untuk tiap baris.",
        "t3": "Hitung Revenue per Available Room (RevPAR).",
        "t4": "Evaluasi rata-rata pendapatan harian pada tipe kamar utama."
      }
    },
    {
      "id": "HOSP-WEEKEND-MIX",
      "tag": "Weekday vs Weekend Imbalance",
      "role": "Revenue Management Specialist",
      "period": "Okt 2026",
      "cutOff": "2026-10-31",
      "background": "Strategi penetapan tarif hotel mengandalkan keseimbangan permintaan hari kerja dan akhir pekan.",
      "situation": "Pendapatan kamar berfluktuasi tajam sehingga menyulitkan pencapaian target bulanan.",
      "problem": "Tim revenue membutuhkan ringkasan KPI akurat per tipe kamar untuk menyusun promo weekday.",
      "assignment": "Analisis data kamar harian guna mendukung penyesuaian harga per segmen.",
      "rules": "Gunakan definisi baku: Occupancy = Sold/Available, ADR = Revenue/Sold, RevPAR = Revenue/Available.",
      "dataNotes": "Perhatikan kolom tanggal dan tipe kamar pada setiap catatan.",
      "kpis": [
        "Rata-rata ADR Suite vs Deluxe",
        "Occupancy Rate",
        "RevPAR"
      ],
      "hints": [
        "AVERAGEIFS",
        "SUMIFS",
        "IFERROR",
        "IF"
      ],
      "tasks": {
        "t1": "Kalkulasi Occupancy Rate harian tiap tipe kamar.",
        "t2": "Tentukan ADR secara aman dari error.",
        "t3": "Tentukan RevPAR per tipe kamar.",
        "t4": "Bandingkan rata-rata pendapatan harian kamar Suite."
      }
    },
    {
      "id": "HOSP-RATE-PRESSURE",
      "tag": "ADR Discounting Pressure",
      "role": "Hospitality Finance Analyst",
      "period": "Des 2026",
      "cutOff": "2026-12-31",
      "background": "Menjelang akhir tahun, hotel bersaing ketat melalui berbagai penawaran paket kamar.",
      "situation": "Kekhawatiran muncul bahwa tarif rata-rata (ADR) turun terlalu dalam pada tipe kamar unggulan.",
      "problem": "Tanpa perhitungan RevPAR yang tepat, manajemen sulit menilai apakah diskon benar-benar meningkatkan pendapatan total.",
      "assignment": "Susun tinjauan Occupancy, ADR, dan RevPAR untuk mengevaluasi efektivitas tarif kamar.",
      "rules": "Hindari #DIV/0! pada hari dengan kamar terjual atau tersedia bernilai nol.",
      "dataNotes": "Pendapatan kamar tercatat dalam Rupiah penuh.",
      "kpis": [
        "Occupancy Rate",
        "ADR per tipe kamar",
        "RevPAR total"
      ],
      "hints": [
        "AVERAGEIFS",
        "SUMIFS",
        "IFERROR"
      ],
      "tasks": {
        "t1": "Hitung Occupancy Rate setiap catatan harian.",
        "t2": "Hitung ADR untuk memantau pergerakan tarif.",
        "t3": "Hitung RevPAR sebagai indikator utama pendapatan kamar.",
        "t4": "Ringkas performa rata-rata pendapatan kamar Suite."
      }
    },
    {
      "id": "HOSP-SUITE-UTIL",
      "tag": "Premium Room Utilization",
      "role": "Commercial Revenue Analyst",
      "period": "Q4 2026",
      "cutOff": "2026-12-31",
      "background": "Tipe kamar premium (Suite) memberi kontribusi margin tinggi namun memerlukan pemantauan tingkat hunian ketat.",
      "situation": "Kontribusi kamar Suite belum konsisten dibandingkan kamar Standard dan Deluxe.",
      "problem": "Direksi memerlukan evaluasi performa menyeluruh lintas tipe kamar untuk strategi penjualan kuartal depan.",
      "assignment": "Lakukan kalkulasi KPI pendapatan hotel dan sorot peluang peningkatan utilitas kamar premium.",
      "rules": "Gunakan rumus aman error untuk seluruh rasio persentase dan rata-rata.",
      "dataNotes": "Satu baris per tanggal dan tipe kamar.",
      "kpis": [
        "RevPAR per tipe kamar",
        "Suite Avg Revenue",
        "Occupancy Rate"
      ],
      "hints": [
        "AVERAGEIFS",
        "SUMIFS",
        "IFERROR",
        "IF"
      ],
      "tasks": {
        "t1": "Tentukan Occupancy Rate per baris.",
        "t2": "Hitung ADR secara konsisten.",
        "t3": "Hitung RevPAR untuk setiap tipe kamar.",
        "t4": "Hitung rata-rata pendapatan harian khusus kamar Suite."
      }
    }
  ]
};

/** Functions available strictly by Excel version (no syntax, names only). */
const VERSION_DISALLOWED_FUNCS: Record<string, Set&lt;string&gt;> = {
  "Microsoft 365": new Set(),
  "Excel 2024 (Office LTSC 2024)": new Set(["GROUPBY", "PIVOTBY", "REGEXTEST", "REGEXEXTRACT", "REGEXREPLACE"]),
  "Excel 2021": new Set(["GROUPBY", "PIVOTBY", "REGEXTEST", "REGEXEXTRACT", "REGEXREPLACE", "TEXTSPLIT", "VSTACK", "HSTACK", "LAMBDA"]),
  "Excel 2019": new Set(["XLOOKUP", "FILTER", "UNIQUE", "SORT", "SORTBY", "LET", "LAMBDA", "TEXTSPLIT", "VSTACK", "HSTACK", "GROUPBY", "PIVOTBY", "REGEXTEST"]),
  "Excel 2016 / Older": new Set(["XLOOKUP", "IFS", "SWITCH", "MAXIFS", "MINIFS", "TEXTJOIN", "FILTER", "UNIQUE", "SORT", "SORTBY", "LET", "LAMBDA", "TEXTSPLIT", "VSTACK", "HSTACK", "GROUPBY", "PIVOTBY", "REGEXTEST"]),
};

const FUNC_FALLBACKS: Record<string, string[]> = {
  XLOOKUP: ["INDEX", "MATCH"],
  IFS: ["IF"],
  SWITCH: ["IF"],
  FILTER: ["SUMIFS", "COUNTIFS"],
  UNIQUE: ["COUNTIFS"],
  MAXIFS: ["MAX", "IF"],
  MINIFS: ["MIN", "IF"],
};

/** Returns version-compatible function names ONLY (zero syntax, zero examples). */
export function filterCompatibleFunctionHints(hints: string[], excelVer: string = "Microsoft 365"): string[] {
  const blocked = VERSION_DISALLOWED_FUNCS[excelVer] || VERSION_DISALLOWED_FUNCS["Microsoft 365"];
  const out: string[] = [];
  const seen = new Set&lt;string&gt;();
  const add = (fn: string) => {
    const u = fn.toUpperCase();
    if (!seen.has(u) && !blocked.has(u)) {
      seen.add(u);
      out.push(u);
    }
  };
  for (const h of hints) {
    const u = h.toUpperCase();
    if (blocked.has(u)) {
      for (const alt of FUNC_FALLBACKS[u] || []) add(alt);
    } else {
      add(u);
    }
  }
  return out;
}

/** Deterministic anti-repeat archetype selection per user & project. */
export function selectScenarioArchetype(
  projectId: string,
  rng: () => number,
  recentArchetypeIds: string[] = []
): ScenarioArchetype | null {
  const pool = SCENARIO_ARCHETYPES[projectId];
  if (!pool || pool.length === 0) return null;
  const recentSet = new Set(recentArchetypeIds);
  const fresh = pool.filter((a) => !recentSet.has(a.id));
  const candidates = fresh.length > 0 ? fresh : pool;
  return candidates[Math.floor(rng() * candidates.length)];
}

export function getArchetypeCount(projectId: string): number {
  return (SCENARIO_ARCHETYPES[projectId] || []).length;
}

/** Concise mathematical/business concept hints (displayed as Excel red-flag comments on task headers). */
export const PROJECT_CONCEPT_HINTS: Record<string, Record<string, string>> = {
  "PRJ-INT-RETAIL-001": {
    "t1": "Konsep Pencocokan Data:\nAmbil Harga Jual & Biaya Satuan dari tabel master berdasarkan kode SKU yang sama.",
    "t2": "Rumus Keuangan Dasar:\n• Revenue = Jumlah Unit × Harga Jual\n• COGS = Jumlah Unit × Biaya Satuan\n• Gross Profit = Revenue − COGS",
    "t3": "Konsep Rekap Wilayah:\nJumlahkan omset atau hitung banyaknya transaksi khusus untuk baris yang termasuk wilayah tersebut.",
    "t4": "Konsep Segmentasi:\nBandingkan nilai transaksi terhadap ambang batas High Value (≥ Rp3.000.000)."
  },
  "PRJ-INT-HR-002": {
    "t1": "Konsep Standarisasi Teks:\nHilangkan spasi berlebih di awal/akhir dan seragamkan huruf kapital nama divisi.",
    "t2": "Konsep Frekuensi:\nHitung jumlah catatan per kombinasi divisi dan status kehadiran (Hadir / Izin / Telat).",
    "t3": "Konsep Aturan Logika:\nTentukan status potongan atau lembur berdasarkan kondisi keterlambatan atau jumlah jam lembur.",
    "t4": "Rumus Kontrol Anggaran:\nSelisih Anggaran = Total Jam Lembur Aktual − Batas Jam Lembur Anggaran."
  },
  "PRJ-INT-INV-003": {
    "t1": "Konsep Referensi SKU:\nTarik nilai Safety Stock dan Lead Time dari tabel master sesuai kode SKU.",
    "t2": "Rumus Saldo Stok:\nStok Akhir = Stok Awal + Barang Masuk − Barang Keluar.",
    "t3": "Konsep Peringatan Dini:\nJika Stok Akhir ≤ Safety Stock → Reorder Now; selain itu → Aman.",
    "t4": "Konsep Pemantauan Kritis:\nTandai item berstatus Reorder Now atau dengan selisih (Stok Akhir − Safety Stock) ≤ 0."
  },
  "PRJ-ADV-FREIGHT-001": {
    "t1": "Konsep Pencocokan Dua Arah:\nCari tarif pengiriman berdasarkan perpotongan Kota Asal (baris) dan Kota Tujuan (kolom).",
    "t2": "Konsep Pola Teks:\nCek apakah kode layanan mengandung kata kunci EXP, COLD, atau STD.",
    "t3": "Rumus Keterlambatan SLA:\nSelisih Hari = Waktu Tiba Aktual − Target SLA. Jika melewati batas kritis, kenakan penalti.",
    "t4": "Rumus Margin Pengiriman:\nMargin = Pendapatan Pengiriman − (Tarif/Biaya + Penalti SLA)."
  },
  "PRJ-ADV-SAAS-002": {
    "t1": "Konsep Pergerakan MRR:\n• Baru: MRR Lalu = 0 & MRR Kini > 0\n• Churn: MRR Kini = 0 & MRR Lalu > 0\n• Expansion: MRR Kini > MRR Lalu\n• Contraction: MRR Kini < MRR Lalu",
    "t2": "Rumus Agregasi MRR:\nNet MRR Movement = New + Expansion − Contraction − Churn.",
    "t3": "Rumus Retensi & ARPU:\n• Churn Rate = Churned MRR ÷ MRR Awal Periode\n• ARPU = Total MRR ÷ Jumlah Akun Berbayar Aktif",
    "t4": "Konsep Cohort:\nPersentase Retensi = Nilai/Akun Bertahan di Bulan ke-n ÷ Nilai/Akun Awal Cohort."
  },
  "PRJ-ADV-BUDGET-003": {
    "t1": "Konsep Pemetaan Akun:\nHubungkan Kode Akun GL ke Departemen terkait dari tabel referensi.",
    "t2": "Rumus Varians:\n• Variance (Rp) = Actual − Budget\n• Variance (%) = (Actual − Budget) ÷ Budget",
    "t3": "Logika Favorable vs Unfavorable:\n• Revenue: Actual ≥ Budget → Favorable\n• Cost: Actual ≤ Budget → Favorable",
    "t4": "Konsep Deviasi Material:\nSorot akun dengan nilai mutlak Variance (%) > 10%."
  },
  "PRJ-INT-ACC-004": {
    "t1": "Konsep Keseimbangan Jurnal:\nSelisih Kontrol = Total Debit − Total Credit (harus sama dengan 0).",
    "t2": "Konsep Mutasi Akun:\nJumlahkan kolom Debit dan kolom Credit secara terpisah untuk masing-masing Kode Akun.",
    "t3": "Rumus Saldo Normal Akun:\n• Aset & Beban: Debit − Credit\n• Liabilitas, Ekuitas & Pendapatan: Credit − Debit",
    "t4": "Konsep Kontrol Neraca Saldo:\nStatus Balanced jika |Total Debit − Total Credit| = 0; selain itu Out of Balance."
  },
  "PRJ-INT-ARAP-005": {
    "t1": "Rumus Keterlambatan:\nDays Overdue = MAX(0, Tanggal Cut-Off − Tanggal Jatuh Tempo).",
    "t2": "Konsep Bucket Aging:\n• ≤ 0 hari: Current\n• 1–30 hari: 1–30\n• 31–60 hari: 31–60\n• > 60 hari: >60",
    "t3": "Rumus Sisa Piutang:\nOutstanding = Nilai Tagihan − Jumlah Sudah Dibayar. Jumlahkan per bucket aging.",
    "t4": "Konsep Prioritas Penagihan:\nTandai Prioritas apabila Days Overdue > 60 hari DAN Outstanding bernilai material."
  },
  "PRJ-INT-PROC-006": {
    "t1": "Konsep Rekap Belanja:\nJumlahkan seluruh Nilai PO berdasarkan Kategori Barang atau Nama Supplier.",
    "t2": "Rumus Price Variance:\nPrice Variance = Harga Realisasi − Harga Kontrak Acuan (positif berarti lebih mahal).",
    "t3": "Konsep Ketepatan Kirim:\nJika Delay Days ≤ 0 → On-Time; jika > 0 → Late.",
    "t4": "Rumus On-Time Delivery (OTD):\nOTD (%) = Jumlah PO On-Time ÷ Total PO."
  },
  "PRJ-INT-MKT-007": {
    "t1": "Rumus Net Revenue:\nNet Revenue = Gross Sales − Diskon/Voucher − Retur/Biaya Komisi.",
    "t2": "Konsep Beban Platform:\nTotal Komisi Channel = Jumlah seluruh biaya fee pada platform terkait.",
    "t3": "Rumus Contribution Margin:\nContribution Margin (%) = Profit Bersih (Net Revenue − Fee/Biaya) ÷ Gross Sales.",
    "t4": "Konsep Profitabilitas Channel:\nJumlahkan seluruh profit bersih per platform marketplace untuk membandingkan kinerja."
  },
  "PRJ-ADV-FIN-004": {
    "t1": "Konsep Keseimbangan Penyesuaian:\nSelisih Penyesuaian = Total Adj_Debit − Total Adj_Credit (wajib 0).",
    "t2": "Rumus Adjusted Balance:\n• Assets & Expense: Opening + Adj_Debit − Adj_Credit\n• Liabilities, Equity & Revenue: Opening + Adj_Credit − Adj_Debit",
    "t3": "Konsep Subtotal Laporan:\nJumlahkan Adjusted Balance per kelompok (Assets, Liabilities, Equity, Revenue, Expense).",
    "t4": "Konsep Status Audit:\nJika Adj_Debit = 0 DAN Adj_Credit = 0 → Reviewed; selain itu → Adjustment."
  },
  "PRJ-ADV-BANK-005": {
    "t1": "Aturan Kolektibilitas (DPD):\n• 0 hari: Kol 1\n• 1–30: Kol 2\n• 31–90: Kol 3\n• 91–120: Kol 4\n• >120: Kol 5",
    "t2": "Rumus NPL Ratio:\nNPL (%) = Total Outstanding (Kol 3 + Kol 4 + Kol 5) ÷ Total Outstanding Portofolio.",
    "t3": "Rumus CKPN / Provision:\nProvision = Outstanding × Bobot Risiko (Kol1 1%, Kol2 5%, Kol3 15%, Kol4 50%, Kol5 100%).",
    "t4": "Konsep Konsentrasi Risiko:\nJumlahkan Outstanding kredit bermasalah berdasarkan segmen (misal SME dengan DPD > 90)."
  },
  "PRJ-ADV-MFG-006": {
    "t1": "Rumus Biaya Standar Total:\nTotal Standard Cost = Σ (Standard Qty × Standard Unit Cost).",
    "t2": "Rumus Material Usage Variance:\nMUV = (Actual Qty − Standard Qty) × Standard Unit Cost (positif = boros/unfavorable).",
    "t3": "Rumus Yield Efficiency:\nYield Efficiency (%) = Standard Qty ÷ Actual Qty (amankan jika Actual Qty = 0).",
    "t4": "Konsep Kontrol Limbah:\nBatas toleransi 3%: jika Actual Qty > Standard Qty × 1,03 → Check Waste."
  },
  "PRJ-ADV-HOSP-007": {
    "t1": "Rumus Occupancy Rate:\nOccupancy (%) = Jumlah Kamar Terjual ÷ Jumlah Kamar Tersedia.",
    "t2": "Rumus ADR (Average Daily Rate):\nADR = Pendapatan Kamar ÷ Jumlah Kamar Terjual.",
    "t3": "Rumus RevPAR:\nRevPAR = Pendapatan Kamar ÷ Jumlah Kamar Tersedia (setara Occupancy × ADR).",
    "t4": "Konsep Rata-Rata Tipe Kamar:\nHitung rata-rata pendapatan harian khusus untuk tipe kamar yang diminta (misal Suite)."
  }
};

export function getTaskConceptHint(projectId: string, taskId: string): string {
  return PROJECT_CONCEPT_HINTS[projectId]?.[taskId] || "";
}
