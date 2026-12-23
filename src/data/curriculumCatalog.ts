// FUNCEL : Learn Excel with Fun — Single Source of Truth (20 Curated Modules)
// Includes Prerequisite DAG, Legacy Migration Map, PDF Links, 5-Q Mastery & 10-Q Challenge Banks

export type ModuleDifficulty = "Intermediate" | "Advanced";

export interface QuizQuestion {
  id: string;
  type: string;
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface CurriculumModule {
  id: string;
  title: string;
  category: string;
  difficulty: ModuleDifficulty;
  duration: string;
  description: string;
  objectives: string[];
  functions: string[];
  requiredPrerequisites: string[];
  recommendedPrerequisites: string[];
  concept: string;
  steps: string[];
  businessExample: string;
  syntaxList: { code: string; desc: string }[];
  mistakes: { bad: string; fix: string }[];
  practice: string[];
  pdfUrl: string;
  masteryQuestions: QuizQuestion[];
  challengeQuestions: QuizQuestion[];
}

export const CURRICULUM_MODULES: CurriculumModule[] = [
  {
    "id": "M01",
    "title": "Cell References, Excel Tables & Structured References",
    "category": "Foundations",
    "difficulty": "Intermediate",
    "duration": "25 mnt",
    "description": "Kuasai fondasi referensi sel yang kebal error saat disalin dan struktur tabel dinamis berbasis Excel Tables.",
    "objectives": [
      "Membedakan relative, absolute ($A$1), dan mixed reference ($A1 / A$1).",
      "Mengubah range mentah menjadi Excel Table (Ctrl+T) yang otomatis membesar.",
      "Menulis structured reference yang mudah dibaca seperti [@Qty]*[@Unit_Price]."
    ],
    "functions": [
      "Relative ($)",
      "Absolute ($A$1)",
      "Mixed ($A1)",
      "Excel Table",
      "[@Column]"
    ],
    "requiredPrerequisites": [],
    "recommendedPrerequisites": [],
    "concept": "Di Excel profesional, kesalahan paling sering terjadi bukan karena salah fungsi, melainkan karena referensi sel bergeser saat rumus ditarik ke bawah. Tanda dolar ($) mengunci baris, kolom, atau keduanya. Saat data diubah menjadi Excel Table, rumus memakai nama kolom (structured reference) yang otomatis mengikuti baris baru.",
    "steps": [
      "Ubah dataset mentah menjadi Excel Table dengan menekan Ctrl+T lalu beri nama tabel yang jelas (mis. TableSales).",
      "Letakkan tarif pajak/diskon di satu sel parameter khusus (contoh: H1) agar tidak di-hardcode di rumus.",
      "Tulis rumus dengan tanda $ (=D2*$H$1) atau structured reference (=[@Total]*$H$1) lalu tekan Enter.",
      "Periksa baris pertama dan baris paling bawah untuk memastikan tidak ada referensi yang bergeser."
    ],
    "businessExample": "Tim keuangan PT Pelita Retail menyalin rumus komisi sales ke 500 baris transaksi. Sebelum memakai $H$1, 499 baris terbawah bernilai nol karena referensi tarif bergeser turun. Setelah dikunci dengan absolute reference, seluruh laporan akurat dalam hitungan detik.",
    "syntaxList": [
      {
        "code": "=$A$1*B5",
        "desc": "Mengunci sel parameter pajak/diskon di A1 agar tidak ikut bergeser saat disalin."
      },
      {
        "code": "=TableSales[@Qty]*TableSales[@Price]",
        "desc": "Structured reference yang otomatis menghitung seluruh baris tabel."
      },
      {
        "code": "=$B5*C$4",
        "desc": "Mixed reference untuk membuat tabel perkalian atau proyeksi sensitivitas."
      }
    ],
    "mistakes": [
      {
        "bad": "Menulis angka hardcode (=D2*0.11)",
        "fix": "Jika tarif pajak berubah, ratusan rumus harus diedit satu per satu. Gunakan sel parameter terkunci."
      },
      {
        "bad": "Lupa menekan F4 saat mengunci range",
        "fix": "Referensi bergeser saat disalin ke kanan/bawah dan menghasilkan nilai keliru."
      },
      {
        "bad": "Menghapus baris header Excel Table",
        "fix": "Merusak structured reference di seluruh workbook."
      }
    ],
    "practice": [
      "Konversi 10 baris penjualan menjadi Excel Table bernama tblOrder.",
      "Tambahkan kolom Total dengan structured reference [@Qty]*[@Harga].",
      "Buat rumus pajak yang mengacu ke sel parameter $G$2 dan tarik ke seluruh baris."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M01.pdf",
    "masteryQuestions": [
      {
        "id": "M01-M1",
        "type": "Konsep",
        "prompt": "[M01] Apa tujuan utama penerapan kompetensi 'Cell References, Excel Tables & Structured References'?",
        "options": [
          "Membedakan relative, absolute ($A$1), dan mixed reference ($A1 / A$1).",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M01: Membedakan relative, absolute ($A$1), dan mixed reference ($A1 / A$1)."
      },
      {
        "id": "M01-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M01] Pada worksheet contoh di sel E2, rumus yang digunakan adalah: =D2*$H$1. Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Sel $H$1 (11%) terkunci sehingga rumus aman ditarik sampai baris terakhir.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Sel $H$1 (11%) terkunci sehingga rumus aman ditarik sampai baris terakhir."
      },
      {
        "id": "M01-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M01] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M01?",
        "options": [
          "=$A$1*B5",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =$A$1*B5 — Mengunci sel parameter pajak/diskon di A1 agar tidak ikut bergeser saat disalin."
      },
      {
        "id": "M01-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M01] Kesalahan umum 'Menulis angka hardcode (=D2*0.11)' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Jika tarif pajak berubah, ratusan rumus harus diedit satu per satu. Gunakan sel parameter terkunci.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Jika tarif pajak berubah, ratusan rumus harus diedit satu per satu. Gunakan sel parameter terkunci."
      },
      {
        "id": "M01-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M01] Berdasarkan konteks bisnis 'Tim keuangan PT Pelita Retail menyalin rumus komisi sales ke 500 baris transaksi. Sebelum memak...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Ubah dataset mentah menjadi Excel Table dengan menekan Ctrl+T lalu beri nama tabel yang jelas (mis. TableSales).",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Ubah dataset mentah menjadi Excel Table dengan menekan Ctrl+T lalu beri nama tabel yang jelas (mis. TableSales)."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M01-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M01] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Cell References, Excel Tables & Structured References?",
        "options": [
          "Relative ($), Absolute ($A$1), Mixed ($A1)",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M01 mencakup: Relative ($), Absolute ($A$1), Mixed ($A1), Excel Table, [@Column]."
      },
      {
        "id": "M01-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M01] Pernyataan manakah yang BENAR tentang contoh sintaks: =$A$1*B5?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Mengunci sel parameter pajak/diskon di A1 agar tidak ikut bergeser saat disalin.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Mengunci sel parameter pajak/diskon di A1 agar tidak ikut bergeser saat disalin."
      },
      {
        "id": "M01-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M01] Pada modul M01, kegunaan dari '=TableSales[@Qty]*TableSales[@Price]' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Structured reference yang otomatis menghitung seluruh baris tabel.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Structured reference yang otomatis menghitung seluruh baris tabel."
      },
      {
        "id": "M01-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M01] Agar solusi M01 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "Tidak ada",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M01: Tidak ada."
      },
      {
        "id": "M01-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M01] Setelah tahap 'Ubah dataset mentah menjadi Excel Table dengan menekan ...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Letakkan tarif pajak/diskon di satu sel parameter khusus (contoh: H1) agar tidak di-hardcode di rumus.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Letakkan tarif pajak/diskon di satu sel parameter khusus (contoh: H1) agar tidak di-hardcode di rumus."
      },
      {
        "id": "M01-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M01] Ketika meninjau workbook rekan kerja terkait Relative ($), kamu menemukan potensi error 'Menulis angka hardcode (=D2*0.11)'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Jika tarif pajak berubah, ratusan rumus harus diedit satu per satu. Gunakan sel parameter terkunci.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Jika tarif pajak berubah, ratusan rumus harus diedit satu per satu. Gunakan sel parameter terkunci."
      },
      {
        "id": "M01-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M01] Sebelum mengirim laporan M01 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Periksa baris pertama dan baris paling bawah untuk memastikan tidak ada referensi yang bergeser.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Periksa baris pertama dan baris paling bawah untuk memastikan tidak ada referensi yang bergeser."
      },
      {
        "id": "M01-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M01] Dalam ekosistem Cell References, Excel Tables & Structured References, fungsi/fitur 'Absolute ($A$1)' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama Relative ($) & Mixed ($A1)",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan Relative ($), Absolute ($A$1), dan Mixed ($A1) menghasilkan solusi M01 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M01-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M01] Mengapa pendekatan sistematis M01 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Menulis structured reference yang mudah dibaca seperti [@Qty]*[@Unit_Price].",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Menulis structured reference yang mudah dibaca seperti [@Qty]*[@Unit_Price]."
      },
      {
        "id": "M01-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M01] Jika dataset untuk 'Cell References, Excel Tables & Structured References' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M02",
    "title": "Core Calculations & Aggregations",
    "category": "Aggregation",
    "difficulty": "Intermediate",
    "duration": "20 mnt",
    "description": "Hitung ringkasan angka inti bisnis dengan akurat termasuk membedakan COUNT vs COUNTA dan AVERAGE vs MEDIAN.",
    "objectives": [
      "Memilih fungsi agregasi yang tepat (SUM, AVERAGE, MEDIAN, MIN, MAX).",
      "Membedakan COUNT (angka saja) dan COUNTA (sel tidak kosong).",
      "Membulatkan hasil laporan keuangan dengan ROUND secara terkontrol."
    ],
    "functions": [
      "SUM",
      "AVERAGE",
      "COUNT",
      "COUNTA",
      "MIN",
      "MAX",
      "MEDIAN",
      "ROUND"
    ],
    "requiredPrerequisites": [
      "M01"
    ],
    "recommendedPrerequisites": [],
    "concept": "Agregasi meringkas ratusan transaksi menjadi satu angka keputusan. Gunakan MEDIAN saat data memiliki outlier ekstrem (misalnya 1 transaksi korporat besar yang menaikkan AVERAGE secara semu), serta pastikan membedakan COUNT (hanya angka) dengan COUNTA (teks & angka).",
    "steps": [
      "Pastikan kolom nilai (Omzet) berformat angka asli, bukan teks.",
      "Pilih sel ringkasan di bawah atau di panel KPI sebelah kanan.",
      "Masukkan =SUM(D2:D5) untuk total, =AVERAGE(...) untuk rata-rata, dan =MEDIAN(...) untuk nilai tengah.",
      "Gunakan =ROUND(...,0) bila laporan direksi tidak menampilkan angka desimal."
    ],
    "businessExample": "Manajer HR melihat rata-rata gaji tim naik tajam akibat 1 bonus direktur. Dengan menambahkan MEDIAN, tim HR menampilkan gambaran penghasilan yang jauh lebih objektif bagi rapat anggaran.",
    "syntaxList": [
      {
        "code": "=SUM(D2:D100)",
        "desc": "Menjumlahkan seluruh nilai numerik dalam rentang D2:D100."
      },
      {
        "code": "=COUNTA(A2:A100)",
        "desc": "Menghitung total baris terisi (cocok untuk menghitung jumlah kode SKU/ID teks)."
      },
      {
        "code": "=ROUND(AVERAGE(D2:D100),0)",
        "desc": "Menghitung rata-rata lalu membulatkan ke bilangan bulat terdekat."
      }
    ],
    "mistakes": [
      {
        "bad": "Memakai COUNT pada kolom nama/ID teks",
        "fix": "COUNT hanya menghitung angka sehingga akan mengembalikan 0 pada kolom teks. Pakai COUNTA."
      },
      {
        "bad": "Mengandalkan AutoSum tanpa cek baris tersembunyi",
        "fix": "Baris subtotal di tengah tabel bisa ikut terjumlah dua kali."
      }
    ],
    "practice": [
      "Hitung Total, Rata-rata, Median, Min, dan Max dari 20 transaksi harian.",
      "Hitung jumlah transaksi unik terisi memakai COUNTA pada kolom Order_ID.",
      "Bulatkan rata-rata omzet ke ribuan terdekat dengan ROUND(nilai, -3)."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M02.pdf",
    "masteryQuestions": [
      {
        "id": "M02-M1",
        "type": "Konsep",
        "prompt": "[M02] Apa tujuan utama penerapan kompetensi 'Core Calculations & Aggregations'?",
        "options": [
          "Memilih fungsi agregasi yang tepat (SUM, AVERAGE, MEDIAN, MIN, MAX).",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M02: Memilih fungsi agregasi yang tepat (SUM, AVERAGE, MEDIAN, MIN, MAX)."
      },
      {
        "id": "M02-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M02] Pada worksheet contoh di sel D6, rumus yang digunakan adalah: =SUM(D2:D5). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Total = 6.370.000 · AVERAGE = 1.592.500 · MEDIAN = 585.000 (lebih representatif!).",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Total = 6.370.000 · AVERAGE = 1.592.500 · MEDIAN = 585.000 (lebih representatif!)."
      },
      {
        "id": "M02-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M02] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M02?",
        "options": [
          "=SUM(D2:D100)",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =SUM(D2:D100) — Menjumlahkan seluruh nilai numerik dalam rentang D2:D100."
      },
      {
        "id": "M02-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M02] Kesalahan umum 'Memakai COUNT pada kolom nama/ID teks' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "COUNT hanya menghitung angka sehingga akan mengembalikan 0 pada kolom teks. Pakai COUNTA.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "COUNT hanya menghitung angka sehingga akan mengembalikan 0 pada kolom teks. Pakai COUNTA."
      },
      {
        "id": "M02-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M02] Berdasarkan konteks bisnis 'Manajer HR melihat rata-rata gaji tim naik tajam akibat 1 bonus direktur. Dengan menambahkan ME...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Pastikan kolom nilai (Omzet) berformat angka asli, bukan teks.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Pastikan kolom nilai (Omzet) berformat angka asli, bukan teks."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M02-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M02] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Core Calculations & Aggregations?",
        "options": [
          "SUM, AVERAGE, COUNT",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M02 mencakup: SUM, AVERAGE, COUNT, COUNTA, MIN, MAX, MEDIAN, ROUND."
      },
      {
        "id": "M02-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M02] Pernyataan manakah yang BENAR tentang contoh sintaks: =SUM(D2:D100)?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Menjumlahkan seluruh nilai numerik dalam rentang D2:D100.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Menjumlahkan seluruh nilai numerik dalam rentang D2:D100."
      },
      {
        "id": "M02-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M02] Pada modul M02, kegunaan dari '=COUNTA(A2:A100)' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Menghitung total baris terisi (cocok untuk menghitung jumlah kode SKU/ID teks).",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Menghitung total baris terisi (cocok untuk menghitung jumlah kode SKU/ID teks)."
      },
      {
        "id": "M02-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M02] Agar solusi M02 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M01",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M02: M01."
      },
      {
        "id": "M02-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M02] Setelah tahap 'Pastikan kolom nilai (Omzet) berformat angka asli, buka...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Pilih sel ringkasan di bawah atau di panel KPI sebelah kanan.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Pilih sel ringkasan di bawah atau di panel KPI sebelah kanan."
      },
      {
        "id": "M02-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M02] Ketika meninjau workbook rekan kerja terkait SUM, kamu menemukan potensi error 'Memakai COUNT pada kolom nama/ID teks'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: COUNT hanya menghitung angka sehingga akan mengembalikan 0 pada kolom teks. Pakai COUNTA.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "COUNT hanya menghitung angka sehingga akan mengembalikan 0 pada kolom teks. Pakai COUNTA."
      },
      {
        "id": "M02-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M02] Sebelum mengirim laporan M02 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Gunakan =ROUND(...,0) bila laporan direksi tidak menampilkan angka desimal.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Gunakan =ROUND(...,0) bila laporan direksi tidak menampilkan angka desimal."
      },
      {
        "id": "M02-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M02] Dalam ekosistem Core Calculations & Aggregations, fungsi/fitur 'AVERAGE' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama SUM & COUNT",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan SUM, AVERAGE, dan COUNT menghasilkan solusi M02 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M02-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M02] Mengapa pendekatan sistematis M02 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Membulatkan hasil laporan keuangan dengan ROUND secara terkontrol.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Membulatkan hasil laporan keuangan dengan ROUND secara terkontrol."
      },
      {
        "id": "M02-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M02] Jika dataset untuk 'Core Calculations & Aggregations' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M03",
    "title": "Conditional Aggregations",
    "category": "Aggregation",
    "difficulty": "Intermediate",
    "duration": "30 mnt",
    "description": "Ringkas omzet, jumlah order, dan rata-rata berdasarkan satu atau banyak syarat sekaligus tanpa filter manual.",
    "objectives": [
      "Menyusun SUMIFS, COUNTIFS, dan AVERAGEIFS dengan urutan argumen benar.",
      "Menggunakan operator pembanding (>=, <, <>) dengan tanda kutip ganda.",
      "Menjaga konsistensi panjang range antara sum_range dan criteria_range."
    ],
    "functions": [
      "SUMIF",
      "SUMIFS",
      "COUNTIF",
      "COUNTIFS",
      "AVERAGEIF",
      "AVERAGEIFS"
    ],
    "requiredPrerequisites": [
      "M01",
      "M02"
    ],
    "recommendedPrerequisites": [],
    "concept": "SUMIF/COUNTIF dipakai untuk 1 syarat, sedangkan keluarga berakhiran 'S' (SUMIFS/COUNTIFS/AVERAGEIFS) mendukung banyak syarat sekaligus. Perbedaan penting: pada SUMIFS, range yang dijumlahkan (sum_range) selalu diletakkan paling depan!",
    "steps": [
      "Identifikasi kolom yang ingin dijumlahkan (D2:D5) sebagai sum_range paling depan.",
      "Tambahkan pasangan pertama: kolom kota (B2:B5) dan kriteria \"Jakarta\" (atau sel referensi).",
      "Tambahkan pasangan kedua: kolom status (E2:E5) dan kriteria \"Paid\".",
      "Cocokkan jumlah semua kota dengan Grand Total SUM() untuk memastikan selisih Rp0."
    ],
    "businessExample": "CV Sinar Elektronika harus memisahkan omzet lunas dari invoice pending di 5 kota setiap Senin pagi. Menggunakan SUMIFS otomatis memangkas waktu rekonsiliasi dari 2 jam menjadi 3 detik.",
    "syntaxList": [
      {
        "code": "=SUMIFS(D2:D50,B2:B50,\"Jakarta\",E2:E50,\"Paid\")",
        "desc": "Menjumlahkan omzet khusus Jakarta dengan status Paid."
      },
      {
        "code": "=COUNTIFS(B2:B50,\"Jakarta\",D2:D50,\">=500000\")",
        "desc": "Menghitung order Jakarta bernilai minimal 500.000."
      },
      {
        "code": "=AVERAGEIFS(D2:D50,E2:E50,\"Paid\")",
        "desc": "Rata-rata omzet hanya untuk transaksi lunas."
      }
    ],
    "mistakes": [
      {
        "bad": "Panjang range tidak sama (D2:D50 vs B2:B60)",
        "fix": "Akan menghasilkan error #VALUE!."
      },
      {
        "bad": "Lupa tanda kutip pada operator >=500000",
        "fix": "Operator perbandingan wajib ditulis \">=500000\"."
      },
      {
        "bad": "Menukar urutan sum_range di SUMIF vs SUMIFS",
        "fix": "Di SUMIFS, sum_range selalu berada di argumen pertama."
      }
    ],
    "practice": [
      "Hitung total omzet Surabaya berstatus Paid dengan SUMIFS.",
      "Hitung jumlah transaksi Pending bernilai di atas Rp2.000.000 dengan COUNTIFS.",
      "Hitung rata-rata nilai pesanan kategori Audio menggunakan AVERAGEIFS."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M03.pdf",
    "masteryQuestions": [
      {
        "id": "M03-M1",
        "type": "Konsep",
        "prompt": "[M03] Apa tujuan utama penerapan kompetensi 'Conditional Aggregations'?",
        "options": [
          "Menyusun SUMIFS, COUNTIFS, dan AVERAGEIFS dengan urutan argumen benar.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M03: Menyusun SUMIFS, COUNTIFS, dan AVERAGEIFS dengan urutan argumen benar."
      },
      {
        "id": "M03-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M03] Pada worksheet contoh di sel G2, rumus yang digunakan adalah: =SUMIFS(D2:D5,B2:B5,\"Jakarta\",E2:E5,\"Paid\"). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Hasil = 13.600.000 (IV-3 Pending otomatis diabaikan).",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Hasil = 13.600.000 (IV-3 Pending otomatis diabaikan)."
      },
      {
        "id": "M03-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M03] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M03?",
        "options": [
          "=SUMIFS(D2:D50,B2:B50,\"Jakarta\",E2:E50,\"Paid\")",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =SUMIFS(D2:D50,B2:B50,\"Jakarta\",E2:E50,\"Paid\") — Menjumlahkan omzet khusus Jakarta dengan status Paid."
      },
      {
        "id": "M03-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M03] Kesalahan umum 'Panjang range tidak sama (D2:D50 vs B2:B60)' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Akan menghasilkan error #VALUE!.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Akan menghasilkan error #VALUE!."
      },
      {
        "id": "M03-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M03] Berdasarkan konteks bisnis 'CV Sinar Elektronika harus memisahkan omzet lunas dari invoice pending di 5 kota setiap Senin p...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Identifikasi kolom yang ingin dijumlahkan (D2:D5) sebagai sum_range paling depan.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Identifikasi kolom yang ingin dijumlahkan (D2:D5) sebagai sum_range paling depan."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M03-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M03] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Conditional Aggregations?",
        "options": [
          "SUMIF, SUMIFS, COUNTIF",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M03 mencakup: SUMIF, SUMIFS, COUNTIF, COUNTIFS, AVERAGEIF, AVERAGEIFS."
      },
      {
        "id": "M03-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M03] Pernyataan manakah yang BENAR tentang contoh sintaks: =SUMIFS(D2:D50,B2:B50,\"Jakarta\",E2:E50,\"Paid\")?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Menjumlahkan omzet khusus Jakarta dengan status Paid.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Menjumlahkan omzet khusus Jakarta dengan status Paid."
      },
      {
        "id": "M03-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M03] Pada modul M03, kegunaan dari '=COUNTIFS(B2:B50,\"Jakarta\",D2:D50,\">=500000\")' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Menghitung order Jakarta bernilai minimal 500.000.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Menghitung order Jakarta bernilai minimal 500.000."
      },
      {
        "id": "M03-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M03] Agar solusi M03 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M01, M02",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M03: M01, M02."
      },
      {
        "id": "M03-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M03] Setelah tahap 'Identifikasi kolom yang ingin dijumlahkan (D2:D5) sebag...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Tambahkan pasangan pertama: kolom kota (B2:B5) dan kriteria \"Jakarta\" (atau sel referensi).",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Tambahkan pasangan pertama: kolom kota (B2:B5) dan kriteria \"Jakarta\" (atau sel referensi)."
      },
      {
        "id": "M03-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M03] Ketika meninjau workbook rekan kerja terkait SUMIF, kamu menemukan potensi error 'Panjang range tidak sama (D2:D50 vs B2:B60)'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Akan menghasilkan error #VALUE!.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Akan menghasilkan error #VALUE!."
      },
      {
        "id": "M03-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M03] Sebelum mengirim laporan M03 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Cocokkan jumlah semua kota dengan Grand Total SUM() untuk memastikan selisih Rp0.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Cocokkan jumlah semua kota dengan Grand Total SUM() untuk memastikan selisih Rp0."
      },
      {
        "id": "M03-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M03] Dalam ekosistem Conditional Aggregations, fungsi/fitur 'SUMIFS' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama SUMIF & COUNTIF",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan SUMIF, SUMIFS, dan COUNTIF menghasilkan solusi M03 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M03-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M03] Mengapa pendekatan sistematis M03 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Menjaga konsistensi panjang range antara sum_range dan criteria_range.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Menjaga konsistensi panjang range antara sum_range dan criteria_range."
      },
      {
        "id": "M03-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M03] Jika dataset untuk 'Conditional Aggregations' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M04",
    "title": "Logical Functions & Decision Making",
    "category": "Logic & Reliability",
    "difficulty": "Intermediate",
    "duration": "25 mnt",
    "description": "Otomatiskan keputusan bisnis (approval, diskon, status SLA, tier komisi) dengan logika kondisi yang bersih.",
    "objectives": [
      "Membangun uji logika benar/salah dengan IF dan banyak cabang rapi dengan IFS.",
      "Menggabungkan beberapa syarat sekaligus menggunakan AND, OR, dan NOT.",
      "Menerapkan ambang batas bisnis dari sel parameter tanpa hardcode."
    ],
    "functions": [
      "IF",
      "IFS",
      "AND",
      "OR",
      "NOT"
    ],
    "requiredPrerequisites": [
      "M01"
    ],
    "recommendedPrerequisites": [
      "M02"
    ],
    "concept": "Fungsi logika memungkinkan spreadsheet mengambil keputusan sendiri di setiap baris. IF menguji satu kondisi, AND mengharuskan semua syarat benar, OR cukup salah satu benar, dan IFS menggantikan tumpukan IF bersarang agar jauh lebih mudah dibaca.",
    "steps": [
      "Definisikan aturan bisnis tertulis terlebih dulu (mis. Margin >= 25%).",
      "Tulis argumen logical_test menggunakan operator =, >, >=, <, <=, atau <>.",
      "Isi value_if_true dan value_if_false (bungkus teks dengan tanda kutip ganda).",
      "Salin rumus ke bawah lalu uji nilai tepat di batas (25%) untuk memastikan >= vs > benar."
    ],
    "businessExample": "Departemen komersial menentukan bonus sales hanya jika pencapaian target >= 100% DAN tingkat retur < 2%. Rumus =IF(AND(Target>=1, Retur<0.02),\"Bonus\",\"Tidak\") mencegah salah bayar komisi.",
    "syntaxList": [
      {
        "code": "=IF(C2>=0.25,\"Tercapai\",\"Evaluasi\")",
        "desc": "Menampilkan Tercapai jika margin >= 25%."
      },
      {
        "code": "=IF(AND(B2>=10,C2=\"VIP\"),\"Diskon 15%\",\"Normal\")",
        "desc": "Syarat ganda wajib terpenuhi keduanya."
      },
      {
        "code": "=IFS(C2>=0.3,\"Tinggi\",C2>=0.2,\"Sedang\",TRUE,\"Rendah\")",
        "desc": "Multi-tier bersih dengan TRUE sebagai fallback."
      }
    ],
    "mistakes": [
      {
        "bad": "Menulis teks output tanpa tanda kutip",
        "fix": "Excel menganggapnya nama fungsi/range sehingga muncul #NAME?."
      },
      {
        "bad": "Membandingkan angka dengan teks \"0.25\"",
        "fix": "Di Excel, teks selalu dianggap berbeda dari angka."
      }
    ],
    "practice": [
      "Buat label status \"High Value\" jika Omzet >= 3.000.000 dan Status = \"Paid\".",
      "Gunakan IFS untuk membagi skor ke 3 band: A (>=85), B (>=70), C (<70).",
      "Gunakan OR untuk menandai order dengan keterlambatan > 3 hari atau komplain = \"Ya\"."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M04.pdf",
    "masteryQuestions": [
      {
        "id": "M04-M1",
        "type": "Konsep",
        "prompt": "[M04] Apa tujuan utama penerapan kompetensi 'Logical Functions & Decision Making'?",
        "options": [
          "Membangun uji logika benar/salah dengan IF dan banyak cabang rapi dengan IFS.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M04: Membangun uji logika benar/salah dengan IF dan banyak cabang rapi dengan IFS."
      },
      {
        "id": "M04-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M04] Pada worksheet contoh di sel E2, rumus yang digunakan adalah: =IF(C2>=0.25,\"Tercapai\",\"Evaluasi\"). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "FM-01 (30%) dan FM-03 (26%) otomatis mendapat label Tercapai.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "FM-01 (30%) dan FM-03 (26%) otomatis mendapat label Tercapai."
      },
      {
        "id": "M04-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M04] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M04?",
        "options": [
          "=IF(C2>=0.25,\"Tercapai\",\"Evaluasi\")",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =IF(C2>=0.25,\"Tercapai\",\"Evaluasi\") — Menampilkan Tercapai jika margin >= 25%."
      },
      {
        "id": "M04-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M04] Kesalahan umum 'Menulis teks output tanpa tanda kutip' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Excel menganggapnya nama fungsi/range sehingga muncul #NAME?.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Excel menganggapnya nama fungsi/range sehingga muncul #NAME?."
      },
      {
        "id": "M04-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M04] Berdasarkan konteks bisnis 'Departemen komersial menentukan bonus sales hanya jika pencapaian target >= 100% DAN tingkat re...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Definisikan aturan bisnis tertulis terlebih dulu (mis. Margin >= 25%).",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Definisikan aturan bisnis tertulis terlebih dulu (mis. Margin >= 25%)."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M04-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M04] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Logical Functions & Decision Making?",
        "options": [
          "IF, IFS, AND",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M04 mencakup: IF, IFS, AND, OR, NOT."
      },
      {
        "id": "M04-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M04] Pernyataan manakah yang BENAR tentang contoh sintaks: =IF(C2>=0.25,\"Tercapai\",\"Evaluasi\")?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Menampilkan Tercapai jika margin >= 25%.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Menampilkan Tercapai jika margin >= 25%."
      },
      {
        "id": "M04-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M04] Pada modul M04, kegunaan dari '=IF(AND(B2>=10,C2=\"VIP\"),\"Diskon 15%\",\"Normal\")' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Syarat ganda wajib terpenuhi keduanya.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Syarat ganda wajib terpenuhi keduanya."
      },
      {
        "id": "M04-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M04] Agar solusi M04 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M01",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M04: M01."
      },
      {
        "id": "M04-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M04] Setelah tahap 'Definisikan aturan bisnis tertulis terlebih dulu (mis. ...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Tulis argumen logical_test menggunakan operator =, >, >=, <, <=, atau <>.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Tulis argumen logical_test menggunakan operator =, >, >=, <, <=, atau <>."
      },
      {
        "id": "M04-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M04] Ketika meninjau workbook rekan kerja terkait IF, kamu menemukan potensi error 'Menulis teks output tanpa tanda kutip'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Excel menganggapnya nama fungsi/range sehingga muncul #NAME?.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Excel menganggapnya nama fungsi/range sehingga muncul #NAME?."
      },
      {
        "id": "M04-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M04] Sebelum mengirim laporan M04 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Salin rumus ke bawah lalu uji nilai tepat di batas (25%) untuk memastikan >= vs > benar.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Salin rumus ke bawah lalu uji nilai tepat di batas (25%) untuk memastikan >= vs > benar."
      },
      {
        "id": "M04-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M04] Dalam ekosistem Logical Functions & Decision Making, fungsi/fitur 'IFS' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama IF & AND",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan IF, IFS, dan AND menghasilkan solusi M04 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M04-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M04] Mengapa pendekatan sistematis M04 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Menerapkan ambang batas bisnis dari sel parameter tanpa hardcode.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Menerapkan ambang batas bisnis dari sel parameter tanpa hardcode."
      },
      {
        "id": "M04-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M04] Jika dataset untuk 'Logical Functions & Decision Making' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M05",
    "title": "Lookup Fundamentals: VLOOKUP, HLOOKUP & XLOOKUP",
    "category": "Lookup",
    "difficulty": "Intermediate",
    "duration": "30 mnt",
    "description": "Hubungkan tabel transaksi dengan tabel master secara otomatis menggunakan XLOOKUP modern maupun VLOOKUP/HLOOKUP.",
    "objectives": [
      "Memahami perbedaan VLOOKUP (vertikal kanan), HLOOKUP (horizontal), dan XLOOKUP (fleksibel).",
      "Selalu memilih exact match untuk pencarian ID/SKU.",
      "Menangani nilai tidak ditemukan langsung lewat parameter if_not_found pada XLOOKUP."
    ],
    "functions": [
      "VLOOKUP",
      "HLOOKUP",
      "XLOOKUP"
    ],
    "requiredPrerequisites": [
      "M01"
    ],
    "recommendedPrerequisites": [],
    "concept": "Dalam praktik kerja, data transaksi dan master produk disimpan di sheet terpisah. XLOOKUP adalah penerus modern VLOOKUP karena bisa mencari ke kiri maupun kanan, tidak rusak saat kolom baru disisipkan, dan punya pesan default ketika ID tidak ditemukan.",
    "steps": [
      "Tentukan kunci pencarian unik (mis. kode SKU di kolom A).",
      "Pastikan tidak ada spasi ekstra di awal/akhir SKU pada kedua tabel.",
      "Masukkan XLOOKUP dengan lookup_array & return_array yang dikunci memakai $.",
      "Uji 1 ID yang tidak ada di master untuk memverifikasi nilai fallback bekerja."
    ],
    "businessExample": "PT Kopi Nusantara Retail menarik 500 transaksi harian dari kasir. XLOOKUP mengambil harga pokok & kategori dari sheet Master Produk sehingga laba kotor selalu sinkron ketika harga berubah.",
    "syntaxList": [
      {
        "code": "=XLOOKUP(A2,Master!$A$2:$A$50,Master!$D$2:$D$50,0)",
        "desc": "Lookup fleksibel dengan fallback 0 jika tidak ada."
      },
      {
        "code": "=VLOOKUP(A2,Master!$A$2:$D$50,4,FALSE)",
        "desc": "Exact match vertikal (FALSE wajib untuk ID/SKU)."
      },
      {
        "code": "=HLOOKUP(B1,$A$1:$F$3,3,FALSE)",
        "desc": "Lookup horizontal pada baris header tabel."
      }
    ],
    "mistakes": [
      {
        "bad": "Lupa FALSE/0 pada VLOOKUP",
        "fix": "Default approximate match mengembalikan harga barang yang salah total!"
      },
      {
        "bad": "Tipe data teks vs angka berbeda pada ID",
        "fix": "Kode '00123' (teks) tidak cocok dengan 123 (angka) dan memunculkan #N/A."
      }
    ],
    "practice": [
      "Ambil Harga Satuan dari tabel master memakai XLOOKUP dengan fallback \"Cek SKU\".",
      "Ulangi soal yang sama memakai VLOOKUP(..., FALSE) untuk kompatibilitas Excel lama.",
      "Gunakan HLOOKUP untuk mengambil tarif pajak berdasarkan kode kuartal horizontal."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M05.pdf",
    "masteryQuestions": [
      {
        "id": "M05-M1",
        "type": "Konsep",
        "prompt": "[M05] Apa tujuan utama penerapan kompetensi 'Lookup Fundamentals: VLOOKUP, HLOOKUP & XLOOKUP'?",
        "options": [
          "Memahami perbedaan VLOOKUP (vertikal kanan), HLOOKUP (horizontal), dan XLOOKUP (fleksibel).",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M05: Memahami perbedaan VLOOKUP (vertikal kanan), HLOOKUP (horizontal), dan XLOOKUP (fleksibel)."
      },
      {
        "id": "M05-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M05] Pada worksheet contoh di sel D2, rumus yang digunakan adalah: =XLOOKUP(A2,Master!$A$2:$A$20,Master!$C$2:$C$20,0). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "SKU-999 mengembalikan 0 secara bersih tanpa menampilkan #N/A.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "SKU-999 mengembalikan 0 secara bersih tanpa menampilkan #N/A."
      },
      {
        "id": "M05-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M05] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M05?",
        "options": [
          "=XLOOKUP(A2,Master!$A$2:$A$50,Master!$D$2:$D$50,0)",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =XLOOKUP(A2,Master!$A$2:$A$50,Master!$D$2:$D$50,0) — Lookup fleksibel dengan fallback 0 jika tidak ada."
      },
      {
        "id": "M05-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M05] Kesalahan umum 'Lupa FALSE/0 pada VLOOKUP' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Default approximate match mengembalikan harga barang yang salah total!",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Default approximate match mengembalikan harga barang yang salah total!"
      },
      {
        "id": "M05-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M05] Berdasarkan konteks bisnis 'PT Kopi Nusantara Retail menarik 500 transaksi harian dari kasir. XLOOKUP mengambil harga pokok...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Tentukan kunci pencarian unik (mis. kode SKU di kolom A).",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Tentukan kunci pencarian unik (mis. kode SKU di kolom A)."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M05-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M05] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Lookup Fundamentals: VLOOKUP, HLOOKUP & XLOOKUP?",
        "options": [
          "VLOOKUP, HLOOKUP, XLOOKUP",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M05 mencakup: VLOOKUP, HLOOKUP, XLOOKUP."
      },
      {
        "id": "M05-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M05] Pernyataan manakah yang BENAR tentang contoh sintaks: =XLOOKUP(A2,Master!$A$2:$A$50,Master!$D$2:$D$50,0)?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Lookup fleksibel dengan fallback 0 jika tidak ada.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Lookup fleksibel dengan fallback 0 jika tidak ada."
      },
      {
        "id": "M05-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M05] Pada modul M05, kegunaan dari '=VLOOKUP(A2,Master!$A$2:$D$50,4,FALSE)' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Exact match vertikal (FALSE wajib untuk ID/SKU).",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Exact match vertikal (FALSE wajib untuk ID/SKU)."
      },
      {
        "id": "M05-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M05] Agar solusi M05 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M01",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M05: M01."
      },
      {
        "id": "M05-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M05] Setelah tahap 'Tentukan kunci pencarian unik (mis. kode SKU di kolom A...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Pastikan tidak ada spasi ekstra di awal/akhir SKU pada kedua tabel.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Pastikan tidak ada spasi ekstra di awal/akhir SKU pada kedua tabel."
      },
      {
        "id": "M05-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M05] Ketika meninjau workbook rekan kerja terkait VLOOKUP, kamu menemukan potensi error 'Lupa FALSE/0 pada VLOOKUP'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Default approximate match mengembalikan harga barang yang salah total!",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Default approximate match mengembalikan harga barang yang salah total!"
      },
      {
        "id": "M05-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M05] Sebelum mengirim laporan M05 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Uji 1 ID yang tidak ada di master untuk memverifikasi nilai fallback bekerja.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Uji 1 ID yang tidak ada di master untuk memverifikasi nilai fallback bekerja."
      },
      {
        "id": "M05-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M05] Dalam ekosistem Lookup Fundamentals: VLOOKUP, HLOOKUP & XLOOKUP, fungsi/fitur 'HLOOKUP' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama VLOOKUP & XLOOKUP",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan VLOOKUP, HLOOKUP, dan XLOOKUP menghasilkan solusi M05 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M05-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M05] Mengapa pendekatan sistematis M05 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Menangani nilai tidak ditemukan langsung lewat parameter if_not_found pada XLOOKUP.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Menangani nilai tidak ditemukan langsung lewat parameter if_not_found pada XLOOKUP."
      },
      {
        "id": "M05-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M05] Jika dataset untuk 'Lookup Fundamentals: VLOOKUP, HLOOKUP & XLOOKUP' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M06",
    "title": "Text Cleaning & Extraction",
    "category": "Text & Parsing",
    "difficulty": "Intermediate",
    "duration": "25 mnt",
    "description": "Bersihkan data teks hasil ekspor yang kotor dan ekstrak potongan kode penting seperti prefix SKU atau cabang.",
    "objectives": [
      "Menghapus spasi berlebih (TRIM) dan karakter tak terlihat (CLEAN).",
      "Mengganti pola teks berulang memakai SUBSTITUTE.",
      "Mengekstrak substring dengan LEFT, MID, RIGHT, serta menemukan posisi karakter (FIND/SEARCH)."
    ],
    "functions": [
      "TRIM",
      "CLEAN",
      "SUBSTITUTE",
      "LEFT",
      "MID",
      "RIGHT",
      "FIND",
      "SEARCH"
    ],
    "requiredPrerequisites": [
      "M01"
    ],
    "recommendedPrerequisites": [],
    "concept": "Spasi gaib di akhir nama kota membuat SUMIFS & XLOOKUP gagal total. Kombinasi TRIM/CLEAN membersihkan sampah ekspor, sementara LEFT/MID/RIGHT bersama FIND/SEARCH memotong kode transaksi menjadi atribut analisis yang rapi.",
    "steps": [
      "Salin kolom mentah ke kolom bantu baru agar data asli tetap aman sebagai audit trail.",
      "Jalankan =TRIM(CLEAN(A2)) untuk membersihkan karakter & spasi liar.",
      "Gunakan =LEFT(C2, FIND(\"-\", C2)-1) untuk memotong kode cabang dinamis.",
      "Periksa ulang dengan fungsi LEN() untuk memastikan panjang teks sudah seragam."
    ],
    "businessExample": "Tim HR menerima data absensi dari 4 mesin berbeda dengan spasi ekstra pada nama karyawan. Setelah dibersihkan dengan TRIM, akurasi pencocokan ID naik dari 72% menjadi 100%.",
    "syntaxList": [
      {
        "code": "=TRIM(CLEAN(A2))",
        "desc": "Menghapus spasi ganda/pinggir dan karakter kontrol non-cetak."
      },
      {
        "code": "=LEFT(A2,3)",
        "desc": "Mengambil 3 karakter paling kiri (mis. kode cabang 'JKT')."
      },
      {
        "code": "=SUBSTITUTE(A2,\"-\",\"/\")",
        "desc": "Mengganti seluruh tanda hubung menjadi garis miring."
      }
    ],
    "mistakes": [
      {
        "bad": "Menghapus teks manual dengan Find & Replace spasi",
        "fix": "Ikut menghapus spasi normal di antara nama depan dan belakang!"
      },
      {
        "bad": "Bingung FIND vs SEARCH",
        "fix": "FIND peka huruf besar/kecil (case-sensitive), SEARCH tidak peka."
      }
    ],
    "practice": [
      "Bersihkan 10 nama acak penuh spasi dengan kombinasi PROPER(TRIM()).",
      "Ekstrak kode kota dari format 'JKT-INV-0092' menggunakan LEFT & FIND.",
      "Hapus karakter simbol '#' dari kolom nomor pesanan memakai SUBSTITUTE."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M06.pdf",
    "masteryQuestions": [
      {
        "id": "M06-M1",
        "type": "Konsep",
        "prompt": "[M06] Apa tujuan utama penerapan kompetensi 'Text Cleaning & Extraction'?",
        "options": [
          "Menghapus spasi berlebih (TRIM) dan karakter tak terlihat (CLEAN).",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M06: Menghapus spasi berlebih (TRIM) dan karakter tak terlihat (CLEAN)."
      },
      {
        "id": "M06-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M06] Pada worksheet contoh di sel B2, rumus yang digunakan adalah: =TRIM(A2). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Seluruh spasi pinggir dan spasi ganda di tengah otomatis dirapikan.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Seluruh spasi pinggir dan spasi ganda di tengah otomatis dirapikan."
      },
      {
        "id": "M06-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M06] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M06?",
        "options": [
          "=TRIM(CLEAN(A2))",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =TRIM(CLEAN(A2)) — Menghapus spasi ganda/pinggir dan karakter kontrol non-cetak."
      },
      {
        "id": "M06-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M06] Kesalahan umum 'Menghapus teks manual dengan Find & Replace spasi' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Ikut menghapus spasi normal di antara nama depan dan belakang!",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Ikut menghapus spasi normal di antara nama depan dan belakang!"
      },
      {
        "id": "M06-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M06] Berdasarkan konteks bisnis 'Tim HR menerima data absensi dari 4 mesin berbeda dengan spasi ekstra pada nama karyawan. Setel...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Salin kolom mentah ke kolom bantu baru agar data asli tetap aman sebagai audit trail.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Salin kolom mentah ke kolom bantu baru agar data asli tetap aman sebagai audit trail."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M06-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M06] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Text Cleaning & Extraction?",
        "options": [
          "TRIM, CLEAN, SUBSTITUTE",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M06 mencakup: TRIM, CLEAN, SUBSTITUTE, LEFT, MID, RIGHT, FIND, SEARCH."
      },
      {
        "id": "M06-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M06] Pernyataan manakah yang BENAR tentang contoh sintaks: =TRIM(CLEAN(A2))?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Menghapus spasi ganda/pinggir dan karakter kontrol non-cetak.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Menghapus spasi ganda/pinggir dan karakter kontrol non-cetak."
      },
      {
        "id": "M06-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M06] Pada modul M06, kegunaan dari '=LEFT(A2,3)' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Mengambil 3 karakter paling kiri (mis. kode cabang 'JKT').",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Mengambil 3 karakter paling kiri (mis. kode cabang 'JKT')."
      },
      {
        "id": "M06-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M06] Agar solusi M06 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M01",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M06: M01."
      },
      {
        "id": "M06-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M06] Setelah tahap 'Salin kolom mentah ke kolom bantu baru agar data asli t...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Jalankan =TRIM(CLEAN(A2)) untuk membersihkan karakter & spasi liar.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Jalankan =TRIM(CLEAN(A2)) untuk membersihkan karakter & spasi liar."
      },
      {
        "id": "M06-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M06] Ketika meninjau workbook rekan kerja terkait TRIM, kamu menemukan potensi error 'Menghapus teks manual dengan Find & Replace spasi'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Ikut menghapus spasi normal di antara nama depan dan belakang!",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Ikut menghapus spasi normal di antara nama depan dan belakang!"
      },
      {
        "id": "M06-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M06] Sebelum mengirim laporan M06 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Periksa ulang dengan fungsi LEN() untuk memastikan panjang teks sudah seragam.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Periksa ulang dengan fungsi LEN() untuk memastikan panjang teks sudah seragam."
      },
      {
        "id": "M06-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M06] Dalam ekosistem Text Cleaning & Extraction, fungsi/fitur 'CLEAN' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama TRIM & SUBSTITUTE",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan TRIM, CLEAN, dan SUBSTITUTE menghasilkan solusi M06 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M06-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M06] Mengapa pendekatan sistematis M06 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Mengekstrak substring dengan LEFT, MID, RIGHT, serta menemukan posisi karakter (FIND/SEARCH).",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Mengekstrak substring dengan LEFT, MID, RIGHT, serta menemukan posisi karakter (FIND/SEARCH)."
      },
      {
        "id": "M06-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M06] Jika dataset untuk 'Text Cleaning & Extraction' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M07",
    "title": "Text Parsing & Combining",
    "category": "Text & Parsing",
    "difficulty": "Intermediate",
    "duration": "25 mnt",
    "description": "Pecah dan gabungkan string teks berbasis delimiter secara modern jauh lebih ringkas daripada rumus MID/FIND panjang.",
    "objectives": [
      "Mengambil teks sebelum/sesudah delimiter dengan TEXTBEFORE dan TEXTAFTER.",
      "Memecah 1 sel CSV menjadi banyak kolom/baris memakai TEXTSPLIT.",
      "Menggabungkan banyak sel sambil mengabaikan sel kosong memakai TEXTJOIN."
    ],
    "functions": [
      "TEXTBEFORE",
      "TEXTAFTER",
      "TEXTSPLIT",
      "CONCAT",
      "TEXTJOIN"
    ],
    "requiredPrerequisites": [
      "M06"
    ],
    "recommendedPrerequisites": [],
    "concept": "Di Excel 365, memecah email 'nama@perusahaan.com' atau alamat ber-koma tidak lagi membutuhkan rumus bersarang panjang. TEXTBEFORE, TEXTAFTER, dan TEXTSPLIT bekerja langsung dengan tanda pemisah (delimiter), sedangkan TEXTJOIN menggabungkan daftar dengan rapi.",
    "steps": [
      "Identifikasi delimiter konsisten pada data (mis. '@', '-', atau ', ').",
      "Gunakan TEXTBEFORE/TEXTAFTER jika hanya butuh 1 bagian di kiri atau kanan.",
      "Gunakan TEXTSPLIT jika ingin menyebar seluruh potongan teks ke kolom terpisah.",
      "Atur argumen ignore_empty = TRUE pada TEXTJOIN agar tidak muncul koma ganda."
    ],
    "businessExample": "Tim pemasaran mengekspor 1.200 email pelanggan B2B. Dengan TEXTAFTER(email,\"@\"), mereka langsung mengelompokkan prospek berdasarkan domain korporat dalam 10 detik.",
    "syntaxList": [
      {
        "code": "=TEXTBEFORE(A2,\"@\")",
        "desc": "Mengambil username di sebelah kiri tanda @."
      },
      {
        "code": "=TEXTAFTER(A2,\"@\")",
        "desc": "Mengambil domain perusahaan di sebelah kanan tanda @."
      },
      {
        "code": "=TEXTJOIN(\", \",TRUE,A2:D2)",
        "desc": "Menggabungkan rentang sel sambil melewati sel kosong (TRUE)."
      }
    ],
    "mistakes": [
      {
        "bad": "Memakai delimiter tanpa spasi yang konsisten",
        "fix": "Menyisakan spasi tersembunyi di hasil parsing — bungkus dengan TRIM bila perlu."
      },
      {
        "bad": "Lupa ignore_empty = TRUE di TEXTJOIN",
        "fix": "Muncul pemisah ganda seperti 'Jakarta, , Paid'."
      }
    ],
    "practice": [
      "Pisahkan nama depan dan belakang dari kolom Nama Lengkap menggunakan TEXTBEFORE/TEXTAFTER.",
      "Pecah string 'A|B|C|D' ke 4 kolom dengan TEXTSPLIT.",
      "Gabungkan alamat jalan, kota, dan kode pos dengan TEXTJOIN(\", \", TRUE, ...)."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M07.pdf",
    "masteryQuestions": [
      {
        "id": "M07-M1",
        "type": "Konsep",
        "prompt": "[M07] Apa tujuan utama penerapan kompetensi 'Text Parsing & Combining'?",
        "options": [
          "Mengambil teks sebelum/sesudah delimiter dengan TEXTBEFORE dan TEXTAFTER.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M07: Mengambil teks sebelum/sesudah delimiter dengan TEXTBEFORE dan TEXTAFTER."
      },
      {
        "id": "M07-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M07] Pada worksheet contoh di sel B2, rumus yang digunakan adalah: =TEXTBEFORE(A2,\"@\"). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Username & domain langsung terpisah tanpa menghitung posisi karakter.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Username & domain langsung terpisah tanpa menghitung posisi karakter."
      },
      {
        "id": "M07-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M07] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M07?",
        "options": [
          "=TEXTBEFORE(A2,\"@\")",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =TEXTBEFORE(A2,\"@\") — Mengambil username di sebelah kiri tanda @."
      },
      {
        "id": "M07-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M07] Kesalahan umum 'Memakai delimiter tanpa spasi yang konsisten' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Menyisakan spasi tersembunyi di hasil parsing — bungkus dengan TRIM bila perlu.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Menyisakan spasi tersembunyi di hasil parsing — bungkus dengan TRIM bila perlu."
      },
      {
        "id": "M07-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M07] Berdasarkan konteks bisnis 'Tim pemasaran mengekspor 1.200 email pelanggan B2B. Dengan TEXTAFTER(email,\"@\"), mereka langsun...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Identifikasi delimiter konsisten pada data (mis. '@', '-', atau ', ').",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Identifikasi delimiter konsisten pada data (mis. '@', '-', atau ', ')."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M07-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M07] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Text Parsing & Combining?",
        "options": [
          "TEXTBEFORE, TEXTAFTER, TEXTSPLIT",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M07 mencakup: TEXTBEFORE, TEXTAFTER, TEXTSPLIT, CONCAT, TEXTJOIN."
      },
      {
        "id": "M07-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M07] Pernyataan manakah yang BENAR tentang contoh sintaks: =TEXTBEFORE(A2,\"@\")?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Mengambil username di sebelah kiri tanda @.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Mengambil username di sebelah kiri tanda @."
      },
      {
        "id": "M07-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M07] Pada modul M07, kegunaan dari '=TEXTAFTER(A2,\"@\")' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Mengambil domain perusahaan di sebelah kanan tanda @.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Mengambil domain perusahaan di sebelah kanan tanda @."
      },
      {
        "id": "M07-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M07] Agar solusi M07 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M06",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M07: M06."
      },
      {
        "id": "M07-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M07] Setelah tahap 'Identifikasi delimiter konsisten pada data (mis. '@', '...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Gunakan TEXTBEFORE/TEXTAFTER jika hanya butuh 1 bagian di kiri atau kanan.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Gunakan TEXTBEFORE/TEXTAFTER jika hanya butuh 1 bagian di kiri atau kanan."
      },
      {
        "id": "M07-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M07] Ketika meninjau workbook rekan kerja terkait TEXTBEFORE, kamu menemukan potensi error 'Memakai delimiter tanpa spasi yang konsisten'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Menyisakan spasi tersembunyi di hasil parsing — bungkus dengan TRIM bila perlu.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Menyisakan spasi tersembunyi di hasil parsing — bungkus dengan TRIM bila perlu."
      },
      {
        "id": "M07-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M07] Sebelum mengirim laporan M07 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Atur argumen ignore_empty = TRUE pada TEXTJOIN agar tidak muncul koma ganda.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Atur argumen ignore_empty = TRUE pada TEXTJOIN agar tidak muncul koma ganda."
      },
      {
        "id": "M07-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M07] Dalam ekosistem Text Parsing & Combining, fungsi/fitur 'TEXTAFTER' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama TEXTBEFORE & TEXTSPLIT",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan TEXTBEFORE, TEXTAFTER, dan TEXTSPLIT menghasilkan solusi M07 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M07-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M07] Mengapa pendekatan sistematis M07 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Menggabungkan banyak sel sambil mengabaikan sel kosong memakai TEXTJOIN.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Menggabungkan banyak sel sambil mengabaikan sel kosong memakai TEXTJOIN."
      },
      {
        "id": "M07-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M07] Jika dataset untuk 'Text Parsing & Combining' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M08",
    "title": "Date & Time Analysis",
    "category": "Date & Time",
    "difficulty": "Intermediate",
    "duration": "30 mnt",
    "description": "Kelola tanggal jatuh tempo, umur piutang (aging), akhir bulan laporan, dan hitung hari kerja bersih tanpa akhir pekan.",
    "objectives": [
      "Mengekstrak tahun, bulan, dan hari dari tanggal transaksi.",
      "Menentukan akhir bulan otomatis dengan EOMONTH untuk periode penutupan buku.",
      "Menghitung hari kerja operasional menggunakan NETWORKDAYS dan tanggal target dengan WORKDAY."
    ],
    "functions": [
      "DATE",
      "TODAY",
      "NOW",
      "YEAR",
      "MONTH",
      "DAY",
      "EOMONTH",
      "WORKDAY",
      "NETWORKDAYS"
    ],
    "requiredPrerequisites": [
      "M01",
      "M02"
    ],
    "recommendedPrerequisites": [],
    "concept": "Excel menyimpan tanggal sebagai angka seri berurutan, sehingga kita bisa menjumlahkan atau mengurangkannya langsung. NETWORKDAYS sangat vital untuk mengukur SLA pengiriman & cuti karena otomatis melewati Sabtu dan Minggu (serta daftar hari libur nasional).",
    "steps": [
      "Pastikan tanggal berformat Date asli (bukan teks '01/10/2026' rata kiri).",
      "Gunakan YEAR/MONTH untuk mengelompokkan laporan bulanan secara konsisten.",
      "Gunakan NETWORKDAYS(start, end, [holidays]) untuk evaluasi SLA realistis.",
      "Terapkan format tanggal yang seragam (YYYY-MM-DD atau DD MMM YYYY)."
    ],
    "businessExample": "Perusahaan ekspedisi menghitung SLA pengiriman dengan mengurangkan tanggal terima dikurangi kirim biasa, sehingga kiriman Jumat→Senin terhitung terlambat 3 hari. Setelah pindah ke NETWORKDAYS, angka SLA akurat menjadi 2 hari kerja.",
    "syntaxList": [
      {
        "code": "=EOMONTH(A2,0)",
        "desc": "Tanggal terakhir pada bulan yang sama dengan A2."
      },
      {
        "code": "=NETWORKDAYS(A2,B2,Holidays!$A$2:$A$15)",
        "desc": "Jumlah hari kerja bersih antara tanggal mulai & selesai."
      },
      {
        "code": "=WORKDAY(A2,5)",
        "desc": "Tanggal jatuh tempo 5 hari kerja ke depan."
      }
    ],
    "mistakes": [
      {
        "bad": "Menulis tanggal manual seperti \"2026-10-01\" di dalam rumus",
        "fix": "Gunakan fungsi DATE(2026,10,1) atau referensi sel agar kebal perbedaan setting regional."
      },
      {
        "bad": "Lupa memasukkan daftar hari libur nasional",
        "fix": "Membuat perhitungan tenggat waktu meleset saat bulan libur panjang."
      }
    ],
    "practice": [
      "Hitung umur invoice hari ini menggunakan =TODAY()-A2.",
      "Cari tanggal jatuh tempo 10 hari kerja setelah tanggal invoice dengan WORKDAY.",
      "Ambil tanggal tutup buku akhir bulan depan memakai EOMONTH(A2,1)."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M08.pdf",
    "masteryQuestions": [
      {
        "id": "M08-M1",
        "type": "Konsep",
        "prompt": "[M08] Apa tujuan utama penerapan kompetensi 'Date & Time Analysis'?",
        "options": [
          "Mengekstrak tahun, bulan, dan hari dari tanggal transaksi.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M08: Mengekstrak tahun, bulan, dan hari dari tanggal transaksi."
      },
      {
        "id": "M08-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M08] Pada worksheet contoh di sel D2, rumus yang digunakan adalah: =NETWORKDAYS(B2,C2). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Akhir pekan (Sabtu–Minggu) otomatis tidak dihitung dalam durasi SLA.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Akhir pekan (Sabtu–Minggu) otomatis tidak dihitung dalam durasi SLA."
      },
      {
        "id": "M08-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M08] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M08?",
        "options": [
          "=EOMONTH(A2,0)",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =EOMONTH(A2,0) — Tanggal terakhir pada bulan yang sama dengan A2."
      },
      {
        "id": "M08-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M08] Kesalahan umum 'Menulis tanggal manual seperti \"2026-10-01\" di dalam rumus' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Gunakan fungsi DATE(2026,10,1) atau referensi sel agar kebal perbedaan setting regional.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Gunakan fungsi DATE(2026,10,1) atau referensi sel agar kebal perbedaan setting regional."
      },
      {
        "id": "M08-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M08] Berdasarkan konteks bisnis 'Perusahaan ekspedisi menghitung SLA pengiriman dengan mengurangkan tanggal terima dikurangi kir...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Pastikan tanggal berformat Date asli (bukan teks '01/10/2026' rata kiri).",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Pastikan tanggal berformat Date asli (bukan teks '01/10/2026' rata kiri)."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M08-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M08] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Date & Time Analysis?",
        "options": [
          "DATE, TODAY, NOW",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M08 mencakup: DATE, TODAY, NOW, YEAR, MONTH, DAY, EOMONTH, WORKDAY, NETWORKDAYS."
      },
      {
        "id": "M08-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M08] Pernyataan manakah yang BENAR tentang contoh sintaks: =EOMONTH(A2,0)?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Tanggal terakhir pada bulan yang sama dengan A2.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Tanggal terakhir pada bulan yang sama dengan A2."
      },
      {
        "id": "M08-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M08] Pada modul M08, kegunaan dari '=NETWORKDAYS(A2,B2,Holidays!$A$2:$A$15)' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Jumlah hari kerja bersih antara tanggal mulai & selesai.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Jumlah hari kerja bersih antara tanggal mulai & selesai."
      },
      {
        "id": "M08-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M08] Agar solusi M08 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M01, M02",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M08: M01, M02."
      },
      {
        "id": "M08-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M08] Setelah tahap 'Pastikan tanggal berformat Date asli (bukan teks '01/10...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Gunakan YEAR/MONTH untuk mengelompokkan laporan bulanan secara konsisten.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Gunakan YEAR/MONTH untuk mengelompokkan laporan bulanan secara konsisten."
      },
      {
        "id": "M08-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M08] Ketika meninjau workbook rekan kerja terkait DATE, kamu menemukan potensi error 'Menulis tanggal manual seperti \"2026-10-01\" di dalam rumus'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Gunakan fungsi DATE(2026,10,1) atau referensi sel agar kebal perbedaan setting regional.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Gunakan fungsi DATE(2026,10,1) atau referensi sel agar kebal perbedaan setting regional."
      },
      {
        "id": "M08-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M08] Sebelum mengirim laporan M08 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Terapkan format tanggal yang seragam (YYYY-MM-DD atau DD MMM YYYY).",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Terapkan format tanggal yang seragam (YYYY-MM-DD atau DD MMM YYYY)."
      },
      {
        "id": "M08-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M08] Dalam ekosistem Date & Time Analysis, fungsi/fitur 'TODAY' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama DATE & NOW",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan DATE, TODAY, dan NOW menghasilkan solusi M08 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M08-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M08] Mengapa pendekatan sistematis M08 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Menghitung hari kerja operasional menggunakan NETWORKDAYS dan tanggal target dengan WORKDAY.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Menghitung hari kerja operasional menggunakan NETWORKDAYS dan tanggal target dengan WORKDAY."
      },
      {
        "id": "M08-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M08] Jika dataset untuk 'Date & Time Analysis' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M09",
    "title": "Error Handling & Formula Reliability",
    "category": "Logic & Reliability",
    "difficulty": "Intermediate",
    "duration": "20 mnt",
    "description": "Rancang workbook yang tangguh, bersih dari error visual (#DIV/0!, #N/A), tanpa menyembunyikan bug logika penting.",
    "objectives": [
      "Membedakan kegunaan IFERROR (semua error) dan IFNA (khusus #N/A).",
      "Mencegah error #DIV/0! pada perhitungan rasio & margin.",
      "Mengetahui kapan error justru harus dibiarkan terlihat untuk audit."
    ],
    "functions": [
      "IFERROR",
      "IFNA",
      "ISERROR",
      "ISNA"
    ],
    "requiredPrerequisites": [
      "M04"
    ],
    "recommendedPrerequisites": [
      "M05"
    ],
    "concept": "Satu error #DIV/0! pada 1 baris dapat merusak seluruh SUM, AVERAGE, dan grafik dashboard manajemen. IFERROR menangkap error tersebut dengan rapi, sedangkan IFNA lebih aman untuk lookup karena hanya menangani #N/A tanpa menutupi typo nama fungsi (#NAME?) atau referensi putus (#REF!).",
    "steps": [
      "Bangun dan uji rumus utama terlebih dahulu TANPA IFERROR.",
      "Identifikasi jenis error yang memang wajar terjadi secara bisnis (mis. pembagi 0 atau SKU baru).",
      "Bungkus lookup dengan IFNA() dan rasio pembagian dengan IFERROR(..., 0).",
      "Hitung total sel error yang tersisa dengan =SUMPRODUCT(--ISERROR(range))."
    ],
    "businessExample": "Laporan SaaS bulanan PT Horizon menampilkan #DIV/0! pada grafik margin karena 3 pelanggan baru masih dalam masa free trial. Setelah memakai IFERROR(Profit/Revenue, 0), grafik langsung tampil utuh di rapat investor.",
    "syntaxList": [
      {
        "code": "=IFERROR(B2/A2,0)",
        "desc": "Mengubah #DIV/0! menjadi 0 saat pembagi kosong atau nol."
      },
      {
        "code": "=IFNA(VLOOKUP(A2,Master!A:C,3,0),\"Baru\")",
        "desc": "Hanya menangkap #N/A agar error #REF! tetap terdeteksi."
      },
      {
        "code": "=ISERROR(C2)",
        "desc": "Mengembalikan TRUE/FALSE untuk audit jumlah error di tabel."
      }
    ],
    "mistakes": [
      {
        "bad": "Membungkus semua rumus dengan IFERROR sejak awal",
        "fix": "Menyembunyikan bug fatal seperti #REF! atau #NAME? seolah-olah angkanya memang 0."
      }
    ],
    "practice": [
      "Lindungi kolom Margin (%) dari pembagian nol menggunakan IFERROR.",
      "Gunakan IFNA pada VLOOKUP agar kode pelanggan baru menampilkan \"Belum Terdaftar\".",
      "Buat sel indikator audit yang menghitung berapa #N/A ada di tabel memakai ISNA."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M09.pdf",
    "masteryQuestions": [
      {
        "id": "M09-M1",
        "type": "Konsep",
        "prompt": "[M09] Apa tujuan utama penerapan kompetensi 'Error Handling & Formula Reliability'?",
        "options": [
          "Membedakan kegunaan IFERROR (semua error) dan IFNA (khusus #N/A).",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M09: Membedakan kegunaan IFERROR (semua error) dan IFNA (khusus #N/A)."
      },
      {
        "id": "M09-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M09] Pada worksheet contoh di sel D4, rumus yang digunakan adalah: =IFERROR(C4/B4,0). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Baris Trial (Revenue 0) menghasilkan 0.0% tanpa merusak rata-rata dashboard.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Baris Trial (Revenue 0) menghasilkan 0.0% tanpa merusak rata-rata dashboard."
      },
      {
        "id": "M09-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M09] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M09?",
        "options": [
          "=IFERROR(B2/A2,0)",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =IFERROR(B2/A2,0) — Mengubah #DIV/0! menjadi 0 saat pembagi kosong atau nol."
      },
      {
        "id": "M09-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M09] Kesalahan umum 'Membungkus semua rumus dengan IFERROR sejak awal' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Menyembunyikan bug fatal seperti #REF! atau #NAME? seolah-olah angkanya memang 0.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Menyembunyikan bug fatal seperti #REF! atau #NAME? seolah-olah angkanya memang 0."
      },
      {
        "id": "M09-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M09] Berdasarkan konteks bisnis 'Laporan SaaS bulanan PT Horizon menampilkan #DIV/0! pada grafik margin karena 3 pelanggan baru ...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Bangun dan uji rumus utama terlebih dahulu TANPA IFERROR.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Bangun dan uji rumus utama terlebih dahulu TANPA IFERROR."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M09-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M09] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Error Handling & Formula Reliability?",
        "options": [
          "IFERROR, IFNA, ISERROR",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M09 mencakup: IFERROR, IFNA, ISERROR, ISNA."
      },
      {
        "id": "M09-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M09] Pernyataan manakah yang BENAR tentang contoh sintaks: =IFERROR(B2/A2,0)?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Mengubah #DIV/0! menjadi 0 saat pembagi kosong atau nol.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Mengubah #DIV/0! menjadi 0 saat pembagi kosong atau nol."
      },
      {
        "id": "M09-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M09] Pada modul M09, kegunaan dari '=IFNA(VLOOKUP(A2,Master!A:C,3,0),\"Baru\")' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Hanya menangkap #N/A agar error #REF! tetap terdeteksi.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Hanya menangkap #N/A agar error #REF! tetap terdeteksi."
      },
      {
        "id": "M09-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M09] Agar solusi M09 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M04",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M09: M04."
      },
      {
        "id": "M09-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M09] Setelah tahap 'Bangun dan uji rumus utama terlebih dahulu TANPA IFERRO...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Identifikasi jenis error yang memang wajar terjadi secara bisnis (mis. pembagi 0 atau SKU baru).",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Identifikasi jenis error yang memang wajar terjadi secara bisnis (mis. pembagi 0 atau SKU baru)."
      },
      {
        "id": "M09-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M09] Ketika meninjau workbook rekan kerja terkait IFERROR, kamu menemukan potensi error 'Membungkus semua rumus dengan IFERROR sejak awal'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Menyembunyikan bug fatal seperti #REF! atau #NAME? seolah-olah angkanya memang 0.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Menyembunyikan bug fatal seperti #REF! atau #NAME? seolah-olah angkanya memang 0."
      },
      {
        "id": "M09-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M09] Sebelum mengirim laporan M09 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Hitung total sel error yang tersisa dengan =SUMPRODUCT(--ISERROR(range)).",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Hitung total sel error yang tersisa dengan =SUMPRODUCT(--ISERROR(range))."
      },
      {
        "id": "M09-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M09] Dalam ekosistem Error Handling & Formula Reliability, fungsi/fitur 'IFNA' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama IFERROR & ISERROR",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan IFERROR, IFNA, dan ISERROR menghasilkan solusi M09 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M09-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M09] Mengapa pendekatan sistematis M09 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Mengetahui kapan error justru harus dibiarkan terlihat untuk audit.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Mengetahui kapan error justru harus dibiarkan terlihat untuk audit."
      },
      {
        "id": "M09-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M09] Jika dataset untuk 'Error Handling & Formula Reliability' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M10",
    "title": "Data Validation & Conditional Formatting",
    "category": "Data Quality",
    "difficulty": "Intermediate",
    "duration": "25 mnt",
    "description": "Cegah input data kotor sejak awal dengan drop-down list dan sorot anomali secara visual otomatis.",
    "objectives": [
      "Membuat drop-down list konsisten dari daftar master menggunakan Data Validation.",
      "Mendeteksi data ganda (duplicate) secara otomatis dengan Conditional Formatting.",
      "Menyorot satu baris penuh berdasarkan kondisi formula (mis. =$D2=\"CRITICAL\")."
    ],
    "functions": [
      "Drop-Down List",
      "Duplicate Rule",
      "Custom Formula CF"
    ],
    "requiredPrerequisites": [
      "M01"
    ],
    "recommendedPrerequisites": [
      "M04"
    ],
    "concept": "Mencegah typo jauh lebih murah daripada membersihkan data di akhir bulan. Data Validation membatasi apa yang boleh diketik user (contoh: status hanya Paid/Pending/Cancelled), sementara Conditional Formatting mengubah warna sel otomatis agar mata manajemen langsung tertuju ke masalah.",
    "steps": [
      "Siapkan daftar pilihan resmi (Paid, Pending, Cancelled) di sheet referensi.",
      "Blok kolom input → Data → Data Validation → List → arahkan ke daftar resmi.",
      "Blok tabel data → Conditional Formatting → New Rule → Use a formula.",
      "Pastikan tanda $ hanya mengunci kolom (=$E2), bukan barisnya, agar tiap baris dievaluasi sendiri."
    ],
    "businessExample": "Tim gudang sering salah ketik 'Jkt', 'Jakarta ', dan 'DKI Jakarta'. Setelah kolom Kota dikunci dengan Data Validation Drop-Down, rekap laporan bulanan tidak pernah lagi kehilangan angka.",
    "syntaxList": [
      {
        "code": "=$E2=\"CRITICAL\"",
        "desc": "Custom formula CF untuk menyorot seluruh baris berstatus kritis."
      },
      {
        "code": "=COUNTIF($A$2:$A$100,A2)>1",
        "desc": "Menandai nilai duplikat di kolom ID transaksi."
      },
      {
        "code": "=AND($C2>0,$C2<=$D2)",
        "desc": "Menyorot stok yang sudah menyentuh titik Reorder Point."
      }
    ],
    "mistakes": [
      {
        "bad": "Mengunci baris ($E$2) di rumus Conditional Formatting",
        "fix": "Membuat seluruh tabel berubah warna mengikuti baris pertama saja!"
      },
      {
        "bad": "Menumpuk terlalu banyak warna mencolok",
        "fix": "Pakai maksimal 2–3 warna semantik (hijau aman, kuning waspada, merah kritis)."
      }
    ],
    "practice": [
      "Buat drop-down list pilihan departemen di kolom B.",
      "Aktifkan sorotan otomatis untuk nomor invoice ganda.",
      "Sorot seluruh baris merah bila stok saat ini <= titik reorder."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M10.pdf",
    "masteryQuestions": [
      {
        "id": "M10-M1",
        "type": "Konsep",
        "prompt": "[M10] Apa tujuan utama penerapan kompetensi 'Data Validation & Conditional Formatting'?",
        "options": [
          "Membuat drop-down list konsisten dari daftar master menggunakan Data Validation.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M10: Membuat drop-down list konsisten dari daftar master menggunakan Data Validation."
      },
      {
        "id": "M10-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M10] Pada worksheet contoh di sel E3, rumus yang digunakan adalah: =$E2=\"CRITICAL\". Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Baris INV-02 & INV-04 otomatis berwarna merah muda sebagai sinyal restock.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Baris INV-02 & INV-04 otomatis berwarna merah muda sebagai sinyal restock."
      },
      {
        "id": "M10-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M10] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M10?",
        "options": [
          "=$E2=\"CRITICAL\"",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =$E2=\"CRITICAL\" — Custom formula CF untuk menyorot seluruh baris berstatus kritis."
      },
      {
        "id": "M10-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M10] Kesalahan umum 'Mengunci baris ($E$2) di rumus Conditional Formatting' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Membuat seluruh tabel berubah warna mengikuti baris pertama saja!",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Membuat seluruh tabel berubah warna mengikuti baris pertama saja!"
      },
      {
        "id": "M10-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M10] Berdasarkan konteks bisnis 'Tim gudang sering salah ketik 'Jkt', 'Jakarta ', dan 'DKI Jakarta'. Setelah kolom Kota dikunci ...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Siapkan daftar pilihan resmi (Paid, Pending, Cancelled) di sheet referensi.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Siapkan daftar pilihan resmi (Paid, Pending, Cancelled) di sheet referensi."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M10-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M10] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Data Validation & Conditional Formatting?",
        "options": [
          "Drop-Down List, Duplicate Rule, Custom Formula CF",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M10 mencakup: Drop-Down List, Duplicate Rule, Custom Formula CF."
      },
      {
        "id": "M10-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M10] Pernyataan manakah yang BENAR tentang contoh sintaks: =$E2=\"CRITICAL\"?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Custom formula CF untuk menyorot seluruh baris berstatus kritis.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Custom formula CF untuk menyorot seluruh baris berstatus kritis."
      },
      {
        "id": "M10-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M10] Pada modul M10, kegunaan dari '=COUNTIF($A$2:$A$100,A2)>1' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Menandai nilai duplikat di kolom ID transaksi.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Menandai nilai duplikat di kolom ID transaksi."
      },
      {
        "id": "M10-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M10] Agar solusi M10 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M01",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M10: M01."
      },
      {
        "id": "M10-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M10] Setelah tahap 'Siapkan daftar pilihan resmi (Paid, Pending, Cancelled)...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Blok kolom input → Data → Data Validation → List → arahkan ke daftar resmi.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Blok kolom input → Data → Data Validation → List → arahkan ke daftar resmi."
      },
      {
        "id": "M10-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M10] Ketika meninjau workbook rekan kerja terkait Drop-Down List, kamu menemukan potensi error 'Mengunci baris ($E$2) di rumus Conditional Formatting'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Membuat seluruh tabel berubah warna mengikuti baris pertama saja!",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Membuat seluruh tabel berubah warna mengikuti baris pertama saja!"
      },
      {
        "id": "M10-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M10] Sebelum mengirim laporan M10 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Pastikan tanda $ hanya mengunci kolom (=$E2), bukan barisnya, agar tiap baris dievaluasi sendiri.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Pastikan tanda $ hanya mengunci kolom (=$E2), bukan barisnya, agar tiap baris dievaluasi sendiri."
      },
      {
        "id": "M10-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M10] Dalam ekosistem Data Validation & Conditional Formatting, fungsi/fitur 'Duplicate Rule' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama Drop-Down List & Custom Formula CF",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan Drop-Down List, Duplicate Rule, dan Custom Formula CF menghasilkan solusi M10 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M10-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M10] Mengapa pendekatan sistematis M10 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Menyorot satu baris penuh berdasarkan kondisi formula (mis. =$D2=\"CRITICAL\").",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Menyorot satu baris penuh berdasarkan kondisi formula (mis. =$D2=\"CRITICAL\")."
      },
      {
        "id": "M10-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M10] Jika dataset untuk 'Data Validation & Conditional Formatting' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M11",
    "title": "Basic Charts & Business KPI Reporting",
    "category": "Reporting & Charts",
    "difficulty": "Intermediate",
    "duration": "25 mnt",
    "description": "Ubah angka mentah menjadi grafik bisnis yang jernih, mudah dipindai, dan siap dipresentasikan ke manajemen.",
    "objectives": [
      "Memilih jenis grafik yang tepat (Column untuk perbandingan, Line untuk tren, Combo untuk 2 skala).",
      "Menghitung KPI ringkas (Revenue, Margin %, YoY Growth %).",
      "Membersihkan elemen pengganggu (chartjunk) agar pesan utama langsung terbaca."
    ],
    "functions": [
      "Column Chart",
      "Line Chart",
      "Combo Chart",
      "KPI Card"
    ],
    "requiredPrerequisites": [
      "M02"
    ],
    "recommendedPrerequisites": [
      "M03"
    ],
    "concept": "Grafik bisnis bukan hiasan — tugasnya menjawab 1 pertanyaan secepat mungkin. Gunakan judul berupa kesimpulan (insight), mulai sumbu Y grafik batang dari 0 agar proporsi tidak menipu, dan pakai Combo Chart ketika menampilkan Rupiah (batang) dan Persentase Margin (garis) sekaligus.",
    "steps": [
      "Siapkan tabel ringkasan KPI yang rapi dan bebas subtotal ganda.",
      "Pilih Insert → Recommended Charts → pilih Column, Line, atau Combo.",
      "Hapus gridlines berlebih, tambahkan Data Labels secukupnya, dan tulis judul berbasis insight.",
      "Uji keterbacaan grafik pada layar kecil (1 pandangan harus langsung menangkap tren)."
    ],
    "businessExample": "Presentasi Q4 awalnya berisi 10 slide tabel penuh angka. Setelah diringkas menjadi 1 Combo Chart + 3 kartu KPI, rapat evaluasi direksi selesai setengah lebih cepat dengan keputusan yang lebih tajam.",
    "syntaxList": [
      {
        "code": "=(Curr-Prev)/Prev",
        "desc": "Rumus dasar pertumbuhan KPI (Growth % MoM / YoY)."
      },
      {
        "code": "=SUM(Profit)/SUM(Revenue)",
        "desc": "Blended Margin % yang benar (bukan rata-rata persentase!)."
      },
      {
        "code": "Combo Chart (Secondary Axis)",
        "desc": "Memisahkan sumbu Rp dan sumbu % agar garis tren terlihat jelas."
      }
    ],
    "mistakes": [
      {
        "bad": "Memakai Pie Chart untuk lebih dari 5 kategori",
        "fix": "Sulit membandingkan potongan kecil. Gunakan horizontal Bar Chart."
      },
      {
        "bad": "Menghitung rata-rata dari kolom persen (AVERAGE)",
        "fix": "Blended margin harus dihitung ulang dari Total Profit ÷ Total Revenue."
      }
    ],
    "practice": [
      "Buat tabel KPI 4 bulan berisi Actual, Target, dan Achievement %.",
      "Bangun Combo Chart dengan Actual sebagai batang & Achievement % sebagai garis.",
      "Ganti judul grafik default 'Chart Title' menjadi kalimat insight bisnis."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M11.pdf",
    "masteryQuestions": [
      {
        "id": "M11-M1",
        "type": "Konsep",
        "prompt": "[M11] Apa tujuan utama penerapan kompetensi 'Basic Charts & Business KPI Reporting'?",
        "options": [
          "Memilih jenis grafik yang tepat (Column untuk perbandingan, Line untuk tren, Combo untuk 2 skala).",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M11: Memilih jenis grafik yang tepat (Column untuk perbandingan, Line untuk tren, Combo untuk 2 skala)."
      },
      {
        "id": "M11-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M11] Pada worksheet contoh di sel D2, rumus yang digunakan adalah: =IFERROR(B2/C2,0). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Pasangkan Column (B–C) + Line (D) di sumbu sekunder untuk tampilan eksekutif.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Pasangkan Column (B–C) + Line (D) di sumbu sekunder untuk tampilan eksekutif."
      },
      {
        "id": "M11-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M11] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M11?",
        "options": [
          "=(Curr-Prev)/Prev",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =(Curr-Prev)/Prev — Rumus dasar pertumbuhan KPI (Growth % MoM / YoY)."
      },
      {
        "id": "M11-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M11] Kesalahan umum 'Memakai Pie Chart untuk lebih dari 5 kategori' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Sulit membandingkan potongan kecil. Gunakan horizontal Bar Chart.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Sulit membandingkan potongan kecil. Gunakan horizontal Bar Chart."
      },
      {
        "id": "M11-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M11] Berdasarkan konteks bisnis 'Presentasi Q4 awalnya berisi 10 slide tabel penuh angka. Setelah diringkas menjadi 1 Combo Char...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Siapkan tabel ringkasan KPI yang rapi dan bebas subtotal ganda.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Siapkan tabel ringkasan KPI yang rapi dan bebas subtotal ganda."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M11-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M11] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Basic Charts & Business KPI Reporting?",
        "options": [
          "Column Chart, Line Chart, Combo Chart",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M11 mencakup: Column Chart, Line Chart, Combo Chart, KPI Card."
      },
      {
        "id": "M11-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M11] Pernyataan manakah yang BENAR tentang contoh sintaks: =(Curr-Prev)/Prev?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Rumus dasar pertumbuhan KPI (Growth % MoM / YoY).",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Rumus dasar pertumbuhan KPI (Growth % MoM / YoY)."
      },
      {
        "id": "M11-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M11] Pada modul M11, kegunaan dari '=SUM(Profit)/SUM(Revenue)' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Blended Margin % yang benar (bukan rata-rata persentase!).",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Blended Margin % yang benar (bukan rata-rata persentase!)."
      },
      {
        "id": "M11-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M11] Agar solusi M11 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M02",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M11: M02."
      },
      {
        "id": "M11-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M11] Setelah tahap 'Siapkan tabel ringkasan KPI yang rapi dan bebas subtota...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Pilih Insert → Recommended Charts → pilih Column, Line, atau Combo.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Pilih Insert → Recommended Charts → pilih Column, Line, atau Combo."
      },
      {
        "id": "M11-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M11] Ketika meninjau workbook rekan kerja terkait Column Chart, kamu menemukan potensi error 'Memakai Pie Chart untuk lebih dari 5 kategori'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Sulit membandingkan potongan kecil. Gunakan horizontal Bar Chart.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Sulit membandingkan potongan kecil. Gunakan horizontal Bar Chart."
      },
      {
        "id": "M11-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M11] Sebelum mengirim laporan M11 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Uji keterbacaan grafik pada layar kecil (1 pandangan harus langsung menangkap tren).",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Uji keterbacaan grafik pada layar kecil (1 pandangan harus langsung menangkap tren)."
      },
      {
        "id": "M11-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M11] Dalam ekosistem Basic Charts & Business KPI Reporting, fungsi/fitur 'Line Chart' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama Column Chart & Combo Chart",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan Column Chart, Line Chart, dan Combo Chart menghasilkan solusi M11 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M11-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M11] Mengapa pendekatan sistematis M11 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Membersihkan elemen pengganggu (chartjunk) agar pesan utama langsung terbaca.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Membersihkan elemen pengganggu (chartjunk) agar pesan utama langsung terbaca."
      },
      {
        "id": "M11-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M11] Jika dataset untuk 'Basic Charts & Business KPI Reporting' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M12",
    "title": "PivotTable & Slicer",
    "category": "Reporting & Charts",
    "difficulty": "Advanced",
    "duration": "35 mnt",
    "description": "Ubah ribuan baris transaksi menjadi laporan silang interaktif dalam hitungan detik tanpa menulis satu rumus pun.",
    "objectives": [
      "Menyusun struktur Rows, Columns, Values, dan Filters dengan tepat.",
      "Mengelompokkan tanggal menjadi Kuartal/Bulan serta memakai % of Grand Total.",
      "Menghubungkan Slicer dan Timeline agar manajemen bisa memfilter laporan secara visual."
    ],
    "functions": [
      "PivotTable",
      "Grouping",
      "Slicer",
      "Timeline",
      "Show Values As"
    ],
    "requiredPrerequisites": [
      "M01"
    ],
    "recommendedPrerequisites": [
      "M03",
      "M11"
    ],
    "concept": "PivotTable adalah alat analisis paling produktif di Excel untuk eksplorasi cepat. Saat datanya berasal dari Excel Table (M01), kamu cukup menekan Refresh ketika data baru masuk tanpa mengatur ulang rentang sumber.",
    "steps": [
      "Pastikan dataset rapi (1 baris header, tanpa sel merge, tanpa baris kosong total).",
      "Klik di dalam Excel Table → Insert → PivotTable → New Worksheet.",
      "Tarik Kota ke Rows, Kategori ke Columns, dan Revenue ke Values.",
      "Tambahkan Insert Slicer & Insert Timeline lalu atur Report Connections."
    ],
    "businessExample": "Analisis tahunan 15.000 baris transaksi ritel yang biasanya memakan 1 hari kerja selesai hanya dalam 5 menit memakai PivotTable + Slicer regional.",
    "syntaxList": [
      {
        "code": "Insert → PivotTable",
        "desc": "Selalu pilih sumber berbasis nama Excel Table agar dinamis."
      },
      {
        "code": "Show Values As → % of Grand Total",
        "desc": "Melihat porsi kontribusi tiap kota/produk secara instan."
      },
      {
        "code": "Report Connections",
        "desc": "Menyambungkan 1 Slicer ke beberapa PivotTable sekaligus."
      }
    ],
    "mistakes": [
      {
        "bad": "Ada sel kosong di tengah kolom tanggal/angka",
        "fix": "Excel mengubah default agregasi menjadi Count alih-alih Sum!"
      },
      {
        "bad": "Lupa klik Refresh setelah mengedit data sumber",
        "fix": "PivotTable tidak otomatis ter-refresh seperti rumus biasa."
      }
    ],
    "practice": [
      "Buat PivotTable total penjualan per Kota × Kategori.",
      "Tambahkan kolom nilai kedua berisi '% of Grand Total'.",
      "Pasang 1 Slicer Status Pembayaran yang mengendalikan tampilan tabel."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M12.pdf",
    "masteryQuestions": [
      {
        "id": "M12-M1",
        "type": "Konsep",
        "prompt": "[M12] Apa tujuan utama penerapan kompetensi 'PivotTable & Slicer'?",
        "options": [
          "Menyusun struktur Rows, Columns, Values, dan Filters dengan tepat.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M12: Menyusun struktur Rows, Columns, Values, dan Filters dengan tepat."
      },
      {
        "id": "M12-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M12] Pada worksheet contoh di sel E2, rumus yang digunakan adalah: PivotTable Value: Sum of Revenue. Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Tambahkan Slicer 'Status' & Timeline 'Tanggal' untuk filter klik sekali.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Tambahkan Slicer 'Status' & Timeline 'Tanggal' untuk filter klik sekali."
      },
      {
        "id": "M12-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M12] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M12?",
        "options": [
          "Insert → PivotTable",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: Insert → PivotTable — Selalu pilih sumber berbasis nama Excel Table agar dinamis."
      },
      {
        "id": "M12-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M12] Kesalahan umum 'Ada sel kosong di tengah kolom tanggal/angka' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Excel mengubah default agregasi menjadi Count alih-alih Sum!",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Excel mengubah default agregasi menjadi Count alih-alih Sum!"
      },
      {
        "id": "M12-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M12] Berdasarkan konteks bisnis 'Analisis tahunan 15.000 baris transaksi ritel yang biasanya memakan 1 hari kerja selesai hanya ...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Pastikan dataset rapi (1 baris header, tanpa sel merge, tanpa baris kosong total).",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Pastikan dataset rapi (1 baris header, tanpa sel merge, tanpa baris kosong total)."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M12-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M12] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai PivotTable & Slicer?",
        "options": [
          "PivotTable, Grouping, Slicer",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M12 mencakup: PivotTable, Grouping, Slicer, Timeline, Show Values As."
      },
      {
        "id": "M12-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M12] Pernyataan manakah yang BENAR tentang contoh sintaks: Insert → PivotTable?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Selalu pilih sumber berbasis nama Excel Table agar dinamis.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Selalu pilih sumber berbasis nama Excel Table agar dinamis."
      },
      {
        "id": "M12-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M12] Pada modul M12, kegunaan dari 'Show Values As → % of Grand Total' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Melihat porsi kontribusi tiap kota/produk secara instan.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Melihat porsi kontribusi tiap kota/produk secara instan."
      },
      {
        "id": "M12-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M12] Agar solusi M12 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M01",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M12: M01."
      },
      {
        "id": "M12-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M12] Setelah tahap 'Pastikan dataset rapi (1 baris header, tanpa sel merge,...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Klik di dalam Excel Table → Insert → PivotTable → New Worksheet.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Klik di dalam Excel Table → Insert → PivotTable → New Worksheet."
      },
      {
        "id": "M12-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M12] Ketika meninjau workbook rekan kerja terkait PivotTable, kamu menemukan potensi error 'Ada sel kosong di tengah kolom tanggal/angka'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Excel mengubah default agregasi menjadi Count alih-alih Sum!",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Excel mengubah default agregasi menjadi Count alih-alih Sum!"
      },
      {
        "id": "M12-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M12] Sebelum mengirim laporan M12 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Tambahkan Insert Slicer & Insert Timeline lalu atur Report Connections.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Tambahkan Insert Slicer & Insert Timeline lalu atur Report Connections."
      },
      {
        "id": "M12-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M12] Dalam ekosistem PivotTable & Slicer, fungsi/fitur 'Grouping' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama PivotTable & Slicer",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan PivotTable, Grouping, dan Slicer menghasilkan solusi M12 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M12-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M12] Mengapa pendekatan sistematis M12 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Menghubungkan Slicer dan Timeline agar manajemen bisa memfilter laporan secara visual.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Menghubungkan Slicer dan Timeline agar manajemen bisa memfilter laporan secara visual."
      },
      {
        "id": "M12-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M12] Jika dataset untuk 'PivotTable & Slicer' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M13",
    "title": "Two-Way Lookup with INDEX & MATCH",
    "category": "Lookup",
    "difficulty": "Advanced",
    "duration": "35 mnt",
    "description": "Cari nilai di perpotongan baris DAN kolom dinamis pada tabel matriks harga, tarif ongkir, atau cohort.",
    "objectives": [
      "Memahami posisi relatif dari MATCH() dan pengambilan nilai oleh INDEX().",
      "Menggabungkan dua fungsi MATCH() untuk baris dan kolom sekaligus.",
      "Membungkus hasil dengan IFERROR() untuk ketahanan data baru."
    ],
    "functions": [
      "INDEX",
      "MATCH",
      "Two-Way Lookup",
      "IFERROR"
    ],
    "requiredPrerequisites": [
      "M05"
    ],
    "recommendedPrerequisites": [
      "M09"
    ],
    "concept": "INDEX(matriks, baris, kolom) mengambil nilai pada titik temu baris dan kolom. Ketika nomor baris dan kolom digantikan oleh fungsi MATCH(..., 0), kamu mendapatkan lookup dua arah sejati yang tidak pernah terganggu oleh penyisipan kolom baru.",
    "steps": [
      "Uji MATCH baris secara terpisah hingga menghasilkan angka posisi yang benar.",
      "Uji MATCH kolom secara terpisah hingga menghasilkan angka posisi kolom.",
      "Satukan kedua MATCH ke dalam INDEX(area_nilai_saja, match_baris, match_kolom).",
      "Bungkus dengan IFERROR(..., 0) dan pastikan semua range matriks dikunci dengan $."
    ],
    "businessExample": "PT Lintas Kilat Logistik memiliki matriks tarif untuk 30 kota × 4 jenis layanan. INDEX/MATCH dua arah mengotomatiskan biaya kirim tiap resi tanpa ratusan IF bersarang.",
    "syntaxList": [
      {
        "code": "=MATCH(C2,$A$2:$A$10,0)",
        "desc": "Menemukan nomor urut baris untuk Kota (exact match = 0)."
      },
      {
        "code": "=MATCH(D2,$B$1:$E$1,0)",
        "desc": "Menemukan nomor urut kolom untuk Layanan."
      },
      {
        "code": "=IFERROR(INDEX($B$2:$E$10,MATCH(C2,$A$2:$A$10,0),MATCH(D2,$B$1:$E$1,0)),0)",
        "desc": "Two-way lookup lengkap & aman."
      }
    ],
    "mistakes": [
      {
        "bad": "Area MATCH tidak sejajar dengan area INDEX",
        "fix": "Jika INDEX mulai baris 2 tetapi MATCH mulai baris 1, semua hasil meleset 1 baris!"
      },
      {
        "bad": "Lupa angka 0 (exact match) di fungsi MATCH",
        "fix": "Menghasilkan nomor posisi acak bila tabel tidak terurut alfabetis."
      }
    ],
    "practice": [
      "Cari tarif ongkir Medan × COLD dari matriks 4×3.",
      "Bungkus rumus dengan IFERROR agar kota baru menampilkan \"Cek Tarif\".",
      "Uji ketahanan rumus dengan menukar urutan kolom REG dan EXP."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M13.pdf",
    "masteryQuestions": [
      {
        "id": "M13-M1",
        "type": "Konsep",
        "prompt": "[M13] Apa tujuan utama penerapan kompetensi 'Two-Way Lookup with INDEX & MATCH'?",
        "options": [
          "Memahami posisi relatif dari MATCH() dan pengambilan nilai oleh INDEX().",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M13: Memahami posisi relatif dari MATCH() dan pengambilan nilai oleh INDEX()."
      },
      {
        "id": "M13-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M13] Pada worksheet contoh di sel G2, rumus yang digunakan adalah: =INDEX($B$2:$D$5,MATCH(\"Bandung\",$A$2:$A$5,0),MATCH(\"EXP\",$B$1:$D$1,0)). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Perpotongan baris Bandung (1) × kolom EXP (2) menghasilkan 28.000.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Perpotongan baris Bandung (1) × kolom EXP (2) menghasilkan 28.000."
      },
      {
        "id": "M13-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M13] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M13?",
        "options": [
          "=MATCH(C2,$A$2:$A$10,0)",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =MATCH(C2,$A$2:$A$10,0) — Menemukan nomor urut baris untuk Kota (exact match = 0)."
      },
      {
        "id": "M13-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M13] Kesalahan umum 'Area MATCH tidak sejajar dengan area INDEX' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Jika INDEX mulai baris 2 tetapi MATCH mulai baris 1, semua hasil meleset 1 baris!",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Jika INDEX mulai baris 2 tetapi MATCH mulai baris 1, semua hasil meleset 1 baris!"
      },
      {
        "id": "M13-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M13] Berdasarkan konteks bisnis 'PT Lintas Kilat Logistik memiliki matriks tarif untuk 30 kota × 4 jenis layanan. INDEX/MATCH du...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Uji MATCH baris secara terpisah hingga menghasilkan angka posisi yang benar.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Uji MATCH baris secara terpisah hingga menghasilkan angka posisi yang benar."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M13-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M13] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Two-Way Lookup with INDEX & MATCH?",
        "options": [
          "INDEX, MATCH, Two-Way Lookup",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M13 mencakup: INDEX, MATCH, Two-Way Lookup, IFERROR."
      },
      {
        "id": "M13-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M13] Pernyataan manakah yang BENAR tentang contoh sintaks: =MATCH(C2,$A$2:$A$10,0)?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Menemukan nomor urut baris untuk Kota (exact match = 0).",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Menemukan nomor urut baris untuk Kota (exact match = 0)."
      },
      {
        "id": "M13-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M13] Pada modul M13, kegunaan dari '=MATCH(D2,$B$1:$E$1,0)' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Menemukan nomor urut kolom untuk Layanan.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Menemukan nomor urut kolom untuk Layanan."
      },
      {
        "id": "M13-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M13] Agar solusi M13 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M05",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M13: M05."
      },
      {
        "id": "M13-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M13] Setelah tahap 'Uji MATCH baris secara terpisah hingga menghasilkan ang...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Uji MATCH kolom secara terpisah hingga menghasilkan angka posisi kolom.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Uji MATCH kolom secara terpisah hingga menghasilkan angka posisi kolom."
      },
      {
        "id": "M13-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M13] Ketika meninjau workbook rekan kerja terkait INDEX, kamu menemukan potensi error 'Area MATCH tidak sejajar dengan area INDEX'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Jika INDEX mulai baris 2 tetapi MATCH mulai baris 1, semua hasil meleset 1 baris!",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Jika INDEX mulai baris 2 tetapi MATCH mulai baris 1, semua hasil meleset 1 baris!"
      },
      {
        "id": "M13-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M13] Sebelum mengirim laporan M13 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Bungkus dengan IFERROR(..., 0) dan pastikan semua range matriks dikunci dengan $.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Bungkus dengan IFERROR(..., 0) dan pastikan semua range matriks dikunci dengan $."
      },
      {
        "id": "M13-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M13] Dalam ekosistem Two-Way Lookup with INDEX & MATCH, fungsi/fitur 'MATCH' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama INDEX & Two-Way Lookup",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan INDEX, MATCH, dan Two-Way Lookup menghasilkan solusi M13 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M13-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M13] Mengapa pendekatan sistematis M13 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Membungkus hasil dengan IFERROR() untuk ketahanan data baru.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Membungkus hasil dengan IFERROR() untuk ketahanan data baru."
      },
      {
        "id": "M13-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M13] Jika dataset untuk 'Two-Way Lookup with INDEX & MATCH' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M14",
    "title": "Nested Formulas & Multi-Condition Analysis",
    "category": "Logic & Reliability",
    "difficulty": "Advanced",
    "duration": "35 mnt",
    "description": "Susun logika evaluasi bertingkat untuk scoring kredit, tier komisi kompleks, dan kebijakan SLA multi-aturan.",
    "objectives": [
      "Merancang struktur nested IF yang terurut dari kondisi paling ketat ke paling longgar.",
      "Mengombinasikan IF dengan AND/OR secara bersih dan mudah diaudit.",
      "Mengenali kapan nested IF lebih baik diganti IFS atau tabel lookup."
    ],
    "functions": [
      "Nested IF",
      "IF + AND/OR",
      "Multi-Condition"
    ],
    "requiredPrerequisites": [
      "M04"
    ],
    "recommendedPrerequisites": [
      "M09"
    ],
    "concept": "Evaluasi nested IF berjalan berurutan dari kiri ke kanan dan langsung berhenti di kondisi pertama yang bernilai TRUE. Oleh sebab itu, urutan syarat (misal >=90 dulu baru >=80) sangat menentukan akurasi hasil.",
    "steps": [
      "Gambar pohon keputusan (decision tree) singkat sebelum mulai menulis rumus.",
      "Urutkan kondisi bertingkat dari ambang batas tertinggi (atau paling spesifik).",
      "Gunakan Alt+Enter di Formula Bar agar rumus panjang mudah dibaca bertingkat.",
      "Uji semua jalur keputusan dengan kasus ekstrem di batas angka."
    ],
    "businessExample": "Komite kredit membagi persetujuan pinjaman menjadi 4 kategori risiko berbasis skor riwayat bayar, rasio utang, dan masa aktif usaha dalam satu formula terstandar.",
    "syntaxList": [
      {
        "code": "=IF(A2>=90,\"A\",IF(A2>=80,\"B\",IF(A2>=70,\"C\",\"D\")))",
        "desc": "Berurutan dari ambang tertinggi ke terendah."
      },
      {
        "code": "=IF(OR(AND(B2=\"VIP\",C2>=500),D2=\"Urgent\"),\"Prioritas\",\"Reguler\")",
        "desc": "Kombinasi aturan bisnis berlapis."
      }
    ],
    "mistakes": [
      {
        "bad": "Salah urutan syarat (menaruh >=70 sebelum >=90)",
        "fix": "Nilai 95 akan langsung tertangkap di kondisi >=70 dan dilabeli 'C'!"
      },
      {
        "bad": "Kurung tutup tidak lengkap di akhir rumus",
        "fix": "Gunakan kode warna pasangan kurung Excel untuk memeriksa setiap level."
      }
    ],
    "practice": [
      "Susun grading otomatis A/B/C/D dari kolom Skor Akhir.",
      "Gabungkan IF + AND + OR untuk kebijakan persetujuan diskon bertingkat.",
      "Sederhanakan 1 rumus nested IF panjang menggunakan IFS()."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M14.pdf",
    "masteryQuestions": [
      {
        "id": "M14-M1",
        "type": "Konsep",
        "prompt": "[M14] Apa tujuan utama penerapan kompetensi 'Nested Formulas & Multi-Condition Analysis'?",
        "options": [
          "Merancang struktur nested IF yang terurut dari kondisi paling ketat ke paling longgar.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M14: Merancang struktur nested IF yang terurut dari kondisi paling ketat ke paling longgar."
      },
      {
        "id": "M14-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M14] Pada worksheet contoh di sel E2, rumus yang digunakan adalah: =IF(OR(AND(B2=\"VIP\",C2>=500),D2=\"Urgent\"),\"Prioritas\",\"Reguler\"). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "CS-01 & CS-02 mendapat jalur Prioritas berdasarkan aturan gabungan.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "CS-01 & CS-02 mendapat jalur Prioritas berdasarkan aturan gabungan."
      },
      {
        "id": "M14-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M14] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M14?",
        "options": [
          "=IF(A2>=90,\"A\",IF(A2>=80,\"B\",IF(A2>=70,\"C\",\"D\")))",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =IF(A2>=90,\"A\",IF(A2>=80,\"B\",IF(A2>=70,\"C\",\"D\"))) — Berurutan dari ambang tertinggi ke terendah."
      },
      {
        "id": "M14-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M14] Kesalahan umum 'Salah urutan syarat (menaruh >=70 sebelum >=90)' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Nilai 95 akan langsung tertangkap di kondisi >=70 dan dilabeli 'C'!",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Nilai 95 akan langsung tertangkap di kondisi >=70 dan dilabeli 'C'!"
      },
      {
        "id": "M14-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M14] Berdasarkan konteks bisnis 'Komite kredit membagi persetujuan pinjaman menjadi 4 kategori risiko berbasis skor riwayat baya...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Gambar pohon keputusan (decision tree) singkat sebelum mulai menulis rumus.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Gambar pohon keputusan (decision tree) singkat sebelum mulai menulis rumus."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M14-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M14] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Nested Formulas & Multi-Condition Analysis?",
        "options": [
          "Nested IF, IF + AND/OR, Multi-Condition",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M14 mencakup: Nested IF, IF + AND/OR, Multi-Condition."
      },
      {
        "id": "M14-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M14] Pernyataan manakah yang BENAR tentang contoh sintaks: =IF(A2>=90,\"A\",IF(A2>=80,\"B\",IF(A2>=70,\"C\",\"D\")))?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Berurutan dari ambang tertinggi ke terendah.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Berurutan dari ambang tertinggi ke terendah."
      },
      {
        "id": "M14-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M14] Pada modul M14, kegunaan dari '=IF(OR(AND(B2=\"VIP\",C2>=500),D2=\"Urgent\"),\"Prioritas\",\"Reguler\")' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Kombinasi aturan bisnis berlapis.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Kombinasi aturan bisnis berlapis."
      },
      {
        "id": "M14-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M14] Agar solusi M14 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M04",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M14: M04."
      },
      {
        "id": "M14-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M14] Setelah tahap 'Gambar pohon keputusan (decision tree) singkat sebelum ...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Urutkan kondisi bertingkat dari ambang batas tertinggi (atau paling spesifik).",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Urutkan kondisi bertingkat dari ambang batas tertinggi (atau paling spesifik)."
      },
      {
        "id": "M14-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M14] Ketika meninjau workbook rekan kerja terkait Nested IF, kamu menemukan potensi error 'Salah urutan syarat (menaruh >=70 sebelum >=90)'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Nilai 95 akan langsung tertangkap di kondisi >=70 dan dilabeli 'C'!",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Nilai 95 akan langsung tertangkap di kondisi >=70 dan dilabeli 'C'!"
      },
      {
        "id": "M14-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M14] Sebelum mengirim laporan M14 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Uji semua jalur keputusan dengan kasus ekstrem di batas angka.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Uji semua jalur keputusan dengan kasus ekstrem di batas angka."
      },
      {
        "id": "M14-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M14] Dalam ekosistem Nested Formulas & Multi-Condition Analysis, fungsi/fitur 'IF + AND/OR' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama Nested IF & Multi-Condition",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan Nested IF, IF + AND/OR, dan Multi-Condition menghasilkan solusi M14 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M14-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M14] Mengapa pendekatan sistematis M14 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Mengenali kapan nested IF lebih baik diganti IFS atau tabel lookup.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Mengenali kapan nested IF lebih baik diganti IFS atau tabel lookup."
      },
      {
        "id": "M14-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M14] Jika dataset untuk 'Nested Formulas & Multi-Condition Analysis' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M15",
    "title": "Dynamic Array Functions",
    "category": "Dynamic Arrays",
    "difficulty": "Advanced",
    "duration": "35 mnt",
    "description": "Gunakan mesin dynamic array Excel 365 agar satu rumus otomatis menumpahkan (spill) seluruh tabel laporan dinamis.",
    "objectives": [
      "Memahami perilaku spill range dan cara mengatasi error #SPILL!.",
      "Menyaring & mengurutkan tabel otomatis memakai FILTER, SORT, dan SORTBY.",
      "Mengambil daftar unik (UNIQUE) serta memotong Top-N baris dengan TAKE/DROP."
    ],
    "functions": [
      "FILTER",
      "SORT",
      "SORTBY",
      "UNIQUE",
      "SEQUENCE",
      "TAKE",
      "DROP"
    ],
    "requiredPrerequisites": [
      "M01"
    ],
    "recommendedPrerequisites": [
      "M03",
      "M05"
    ],
    "concept": "Dynamic Array mengubah cara kerja Excel: satu rumus di satu sel dapat menghasilkan banyak baris & kolom sekaligus secara live. Begitu data sumber ditambah atau diedit, hasil FILTER/UNIQUE langsung ikut berubah tanpa klik Refresh.",
    "steps": [
      "Kosongkan sel di bawah/kanan sel tujuan agar spill range memiliki ruang bebas.",
      "Mulai dengan =FILTER(area, kondisi, \"Kosong\") untuk menyaring baris relevan.",
      "Bungkus dengan SORT() atau SORTBY() untuk mengurutkan hasil otomatis.",
      "Gunakan operator # (contoh: E2#) jika rumus lain ingin mereferensikan seluruh hasil spill."
    ],
    "businessExample": "Daftar Top 10 pelanggan terbesar selalu diperbarui secara real-time di dashboard eksekutif dengan kombinasi =TAKE(SORT(UNIQUE(...)),10) tanpa perlu copy-paste ulang tiap pekan.",
    "syntaxList": [
      {
        "code": "=SORT(FILTER(A2:D50,B2:B50=\"Jakarta\"),4,-1)",
        "desc": "Saring Jakarta lalu urutkan kolom 4 menurun (Top sales)."
      },
      {
        "code": "=UNIQUE(B2:B50)",
        "desc": "Menghasilkan daftar kota unik otomatis tanpa duplikat."
      },
      {
        "code": "=TAKE(SORT(A2:D50,4,-1),5)",
        "desc": "Menampilkan tepat 5 baris transaksi terbesar."
      }
    ],
    "mistakes": [
      {
        "bad": "Error #SPILL! karena ada teks menghalangi area hasil",
        "fix": "Bersihkan sel yang menghalangi atau pindahkan rumus ke area kosong."
      },
      {
        "bad": "Memakai dynamic array di dalam Excel Table biasa",
        "fix": "Spill array tidak dapat diletakkan di dalam kolom Excel Table."
      }
    ],
    "practice": [
      "Buat daftar kategori unik yang terurut alfabetis memakai SORT(UNIQUE(...)).",
      "Saring semua transaksi Paid di Jakarta memakai FILTER().",
      "Ambil Top 3 transaksi terbesar menggunakan TAKE(SORT(..., -1), 3)."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M15.pdf",
    "masteryQuestions": [
      {
        "id": "M15-M1",
        "type": "Konsep",
        "prompt": "[M15] Apa tujuan utama penerapan kompetensi 'Dynamic Array Functions'?",
        "options": [
          "Memahami perilaku spill range dan cara mengatasi error #SPILL!.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M15: Memahami perilaku spill range dan cara mengatasi error #SPILL!."
      },
      {
        "id": "M15-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M15] Pada worksheet contoh di sel E2, rumus yang digunakan adalah: =TAKE(SORT(A2:D5,4,-1),2,1). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Satu rumus di E2 otomatis menumpahkan 2 transaksi terbesar (IV-4 & IV-2).",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Satu rumus di E2 otomatis menumpahkan 2 transaksi terbesar (IV-4 & IV-2)."
      },
      {
        "id": "M15-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M15] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M15?",
        "options": [
          "=SORT(FILTER(A2:D50,B2:B50=\"Jakarta\"),4,-1)",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =SORT(FILTER(A2:D50,B2:B50=\"Jakarta\"),4,-1) — Saring Jakarta lalu urutkan kolom 4 menurun (Top sales)."
      },
      {
        "id": "M15-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M15] Kesalahan umum 'Error #SPILL! karena ada teks menghalangi area hasil' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Bersihkan sel yang menghalangi atau pindahkan rumus ke area kosong.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Bersihkan sel yang menghalangi atau pindahkan rumus ke area kosong."
      },
      {
        "id": "M15-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M15] Berdasarkan konteks bisnis 'Daftar Top 10 pelanggan terbesar selalu diperbarui secara real-time di dashboard eksekutif deng...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Kosongkan sel di bawah/kanan sel tujuan agar spill range memiliki ruang bebas.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Kosongkan sel di bawah/kanan sel tujuan agar spill range memiliki ruang bebas."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M15-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M15] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Dynamic Array Functions?",
        "options": [
          "FILTER, SORT, SORTBY",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M15 mencakup: FILTER, SORT, SORTBY, UNIQUE, SEQUENCE, TAKE, DROP."
      },
      {
        "id": "M15-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M15] Pernyataan manakah yang BENAR tentang contoh sintaks: =SORT(FILTER(A2:D50,B2:B50=\"Jakarta\"),4,-1)?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Saring Jakarta lalu urutkan kolom 4 menurun (Top sales).",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Saring Jakarta lalu urutkan kolom 4 menurun (Top sales)."
      },
      {
        "id": "M15-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M15] Pada modul M15, kegunaan dari '=UNIQUE(B2:B50)' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Menghasilkan daftar kota unik otomatis tanpa duplikat.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Menghasilkan daftar kota unik otomatis tanpa duplikat."
      },
      {
        "id": "M15-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M15] Agar solusi M15 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M01",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M15: M01."
      },
      {
        "id": "M15-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M15] Setelah tahap 'Kosongkan sel di bawah/kanan sel tujuan agar spill rang...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Mulai dengan =FILTER(area, kondisi, \"Kosong\") untuk menyaring baris relevan.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Mulai dengan =FILTER(area, kondisi, \"Kosong\") untuk menyaring baris relevan."
      },
      {
        "id": "M15-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M15] Ketika meninjau workbook rekan kerja terkait FILTER, kamu menemukan potensi error 'Error #SPILL! karena ada teks menghalangi area hasil'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Bersihkan sel yang menghalangi atau pindahkan rumus ke area kosong.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Bersihkan sel yang menghalangi atau pindahkan rumus ke area kosong."
      },
      {
        "id": "M15-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M15] Sebelum mengirim laporan M15 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Gunakan operator # (contoh: E2#) jika rumus lain ingin mereferensikan seluruh hasil spill.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Gunakan operator # (contoh: E2#) jika rumus lain ingin mereferensikan seluruh hasil spill."
      },
      {
        "id": "M15-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M15] Dalam ekosistem Dynamic Array Functions, fungsi/fitur 'SORT' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama FILTER & SORTBY",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan FILTER, SORT, dan SORTBY menghasilkan solusi M15 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M15-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M15] Mengapa pendekatan sistematis M15 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Mengambil daftar unik (UNIQUE) serta memotong Top-N baris dengan TAKE/DROP.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Mengambil daftar unik (UNIQUE) serta memotong Top-N baris dengan TAKE/DROP."
      },
      {
        "id": "M15-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M15] Jika dataset untuk 'Dynamic Array Functions' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M16",
    "title": "Advanced Aggregation & Array Calculations",
    "category": "Dynamic Arrays",
    "difficulty": "Advanced",
    "duration": "35 mnt",
    "description": "Selesaikan kalkulasi rata-rata tertimbang (weighted average) dan agregasi yang tetap kebal baris tersembunyi/error.",
    "objectives": [
      "Menghitung total nilai & weighted average tanpa kolom bantu menggunakan SUMPRODUCT.",
      "Menggunakan SUBTOTAL agar angka mengikuti filter aktif dan mengabaikan subtotal lain.",
      "Mengabaikan error #DIV/0! / baris tersembunyi di tengah rentang memakai AGGREGATE."
    ],
    "functions": [
      "SUMPRODUCT",
      "SUBTOTAL",
      "AGGREGATE"
    ],
    "requiredPrerequisites": [
      "M03"
    ],
    "recommendedPrerequisites": [
      "M15"
    ],
    "concept": "SUMPRODUCT mengalikan array baris demi baris lalu menjumlahkannya — sempurna untuk weighted average atau syarat kompleks tanpa kolom bantu. Sementara itu, SUBTOTAL dan AGGREGATE menghormati filter serta mampu mengabaikan sel error di dalam dataset.",
    "steps": [
      "Pastikan semua array dalam SUMPRODUCT memiliki dimensi baris yang sama persis.",
      "Untuk nilai yang difilter, ganti SUM() menjadi SUBTOTAL(9, ...) atau SUBTOTAL(109, ...).",
      "Saat sumber data berpotensi mengandung error, gunakan AGGREGATE(9, 6, range)."
    ],
    "businessExample": "Tim keuangan menghitung nilai portofolio inventaris & rata-rata tertimbang harga beli langsung dari kolom Qty dan Unit Cost tanpa menambah kolom kalkulasi baru.",
    "syntaxList": [
      {
        "code": "=SUMPRODUCT(B2:B20,C2:C20)/SUM(B2:B20)",
        "desc": "Weighted average harga/skor tanpa kolom bantu."
      },
      {
        "code": "=SUBTOTAL(109,D2:D100)",
        "desc": "Menjumlahkan hanya baris yang terlihat saat tabel difilter."
      },
      {
        "code": "=AGGREGATE(9,6,D2:D100)",
        "desc": "SUM (9) sambil mengabaikan seluruh nilai error (opsi 6)."
      }
    ],
    "mistakes": [
      {
        "bad": "Ukuran range di SUMPRODUCT berbeda 1 baris",
        "fix": "Akan langsung menghasilkan #VALUE!."
      },
      {
        "bad": "Teks terselip di kolom angka pada SUMPRODUCT perkalian",
        "fix": "Gunakan pemisah koma (B2:B5,C2:C5) agar teks diperlakukan aman sebagai 0."
      }
    ],
    "practice": [
      "Hitung total penjualan langsung dengan SUMPRODUCT(Qty, Harga).",
      "Hitung weighted average margin berdasarkan kontribusi omzet.",
      "Gunakan AGGREGATE(1,6,range) untuk rata-rata yang melewati error #N/A."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M16.pdf",
    "masteryQuestions": [
      {
        "id": "M16-M1",
        "type": "Konsep",
        "prompt": "[M16] Apa tujuan utama penerapan kompetensi 'Advanced Aggregation & Array Calculations'?",
        "options": [
          "Menghitung total nilai & weighted average tanpa kolom bantu menggunakan SUMPRODUCT.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M16: Menghitung total nilai & weighted average tanpa kolom bantu menggunakan SUMPRODUCT."
      },
      {
        "id": "M16-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M16] Pada worksheet contoh di sel E6, rumus yang digunakan adalah: =SUMPRODUCT(B2:B5,C2:C5). Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Total omzet = 2.200.000 langsung tanpa membuat kolom bantu Qty×Harga!",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Total omzet = 2.200.000 langsung tanpa membuat kolom bantu Qty×Harga!"
      },
      {
        "id": "M16-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M16] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M16?",
        "options": [
          "=SUMPRODUCT(B2:B20,C2:C20)/SUM(B2:B20)",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: =SUMPRODUCT(B2:B20,C2:C20)/SUM(B2:B20) — Weighted average harga/skor tanpa kolom bantu."
      },
      {
        "id": "M16-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M16] Kesalahan umum 'Ukuran range di SUMPRODUCT berbeda 1 baris' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Akan langsung menghasilkan #VALUE!.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Akan langsung menghasilkan #VALUE!."
      },
      {
        "id": "M16-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M16] Berdasarkan konteks bisnis 'Tim keuangan menghitung nilai portofolio inventaris & rata-rata tertimbang harga beli langsung ...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Pastikan semua array dalam SUMPRODUCT memiliki dimensi baris yang sama persis.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Pastikan semua array dalam SUMPRODUCT memiliki dimensi baris yang sama persis."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M16-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M16] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Advanced Aggregation & Array Calculations?",
        "options": [
          "SUMPRODUCT, SUBTOTAL, AGGREGATE",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M16 mencakup: SUMPRODUCT, SUBTOTAL, AGGREGATE."
      },
      {
        "id": "M16-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M16] Pernyataan manakah yang BENAR tentang contoh sintaks: =SUMPRODUCT(B2:B20,C2:C20)/SUM(B2:B20)?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Weighted average harga/skor tanpa kolom bantu.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Weighted average harga/skor tanpa kolom bantu."
      },
      {
        "id": "M16-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M16] Pada modul M16, kegunaan dari '=SUBTOTAL(109,D2:D100)' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Menjumlahkan hanya baris yang terlihat saat tabel difilter.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Menjumlahkan hanya baris yang terlihat saat tabel difilter."
      },
      {
        "id": "M16-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M16] Agar solusi M16 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M03",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M16: M03."
      },
      {
        "id": "M16-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M16] Setelah tahap 'Pastikan semua array dalam SUMPRODUCT memiliki dimensi ...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Untuk nilai yang difilter, ganti SUM() menjadi SUBTOTAL(9, ...) atau SUBTOTAL(109, ...).",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Untuk nilai yang difilter, ganti SUM() menjadi SUBTOTAL(9, ...) atau SUBTOTAL(109, ...)."
      },
      {
        "id": "M16-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M16] Ketika meninjau workbook rekan kerja terkait SUMPRODUCT, kamu menemukan potensi error 'Ukuran range di SUMPRODUCT berbeda 1 baris'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Akan langsung menghasilkan #VALUE!.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Akan langsung menghasilkan #VALUE!."
      },
      {
        "id": "M16-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M16] Sebelum mengirim laporan M16 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Saat sumber data berpotensi mengandung error, gunakan AGGREGATE(9, 6, range).",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Saat sumber data berpotensi mengandung error, gunakan AGGREGATE(9, 6, range)."
      },
      {
        "id": "M16-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M16] Dalam ekosistem Advanced Aggregation & Array Calculations, fungsi/fitur 'SUBTOTAL' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama SUMPRODUCT & AGGREGATE",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan SUMPRODUCT, SUBTOTAL, dan AGGREGATE menghasilkan solusi M16 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M16-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M16] Mengapa pendekatan sistematis M16 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Mengabaikan error #DIV/0! / baris tersembunyi di tengah rentang memakai AGGREGATE.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Mengabaikan error #DIV/0! / baris tersembunyi di tengah rentang memakai AGGREGATE."
      },
      {
        "id": "M16-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M16] Jika dataset untuk 'Advanced Aggregation & Array Calculations' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M17",
    "title": "Power Query: Import, Clean & Transform Data",
    "category": "Automation & Strategy",
    "difficulty": "Advanced",
    "duration": "40 mnt",
    "description": "Otomatiskan seluruh pipeline pembersihan data bulanan sekali bangun — bulan depan tinggal klik Refresh!",
    "objectives": [
      "Mengimpor file CSV/Excel mentah lewat Data → Get Data.",
      "Mencatat langkah pembersihan otomatis (Trim, Change Type, Filter Rows, Unpivot).",
      "Menggabungkan banyak file (Append) dan menggabungkan tabel master (Merge)."
    ],
    "functions": [
      "Get Data",
      "Trim/Clean",
      "Merge Queries",
      "Append Queries",
      "Refresh All"
    ],
    "requiredPrerequisites": [
      "M01"
    ],
    "recommendedPrerequisites": [
      "M06",
      "M12"
    ],
    "concept": "Jika setiap bulan kamu mengulangi langkah pembersihan yang sama (hapus spasi, ubah format, gabung file cabang), Power Query merekam seluruh langkah itu menjadi resep otomatis. Bulan depan cukup timpa file mentahnya lalu tekan Refresh All.",
    "steps": [
      "Masuk ke tab Data → Get Data → From File → From Workbook / CSV.",
      "Rapikan tipe data, hapus baris kosong, dan Trim teks di Power Query Editor.",
      "Gunakan Append Queries untuk menyatukan beberapa sheet/cabang sejenis.",
      "Klik Close & Load To… → Table / PivotTable Report."
    ],
    "businessExample": "Seorang analis menggabungkan 12 file CSV cabang setiap akhir bulan. Sebelum Power Query butuh 4 jam copy-paste; setelah diotomatisasi hanya butuh 5 detik klik Refresh All.",
    "syntaxList": [
      {
        "code": "Data → From Text/CSV",
        "desc": "Membaca file mentah tanpa mengubah format aslinya."
      },
      {
        "code": "Transform → Merge Queries",
        "desc": "Pengganti VLOOKUP/XLOOKUP pada level pipeline data."
      },
      {
        "code": "Home → Append Queries",
        "desc": "Menumpuk 12 file bulanan menjadi 1 tabel gabungan rapi."
      }
    ],
    "mistakes": [
      {
        "bad": "Mengubah nama kolom di file sumber tanpa update Query",
        "fix": "Menyebabkan error langkah 'Column not found' saat Refresh."
      },
      {
        "bad": "Tidak mengecek tipe data tanggal regional (US vs ID)",
        "fix": "Gunakan 'Using Locale...' agar 03/10 terbaca konsisten."
      }
    ],
    "practice": [
      "Buat alur impor CSV sederhana lalu terapkan Trim & Change Type.",
      "Dokumentasikan 3 langkah transformasi di panel Applied Steps.",
      "Rancang skema Merge antara tabel Transaksi dan tabel Master Produk."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M17.pdf",
    "masteryQuestions": [
      {
        "id": "M17-M1",
        "type": "Konsep",
        "prompt": "[M17] Apa tujuan utama penerapan kompetensi 'Power Query: Import, Clean & Transform Data'?",
        "options": [
          "Mengimpor file CSV/Excel mentah lewat Data → Get Data.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M17: Mengimpor file CSV/Excel mentah lewat Data → Get Data."
      },
      {
        "id": "M17-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M17] Pada worksheet contoh di sel E2, rumus yang digunakan adalah: Power Query → Close & Load. Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Seluruh 12 langkah pembersihan tersimpan permanen di Applied Steps.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Seluruh 12 langkah pembersihan tersimpan permanen di Applied Steps."
      },
      {
        "id": "M17-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M17] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M17?",
        "options": [
          "Data → From Text/CSV",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: Data → From Text/CSV — Membaca file mentah tanpa mengubah format aslinya."
      },
      {
        "id": "M17-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M17] Kesalahan umum 'Mengubah nama kolom di file sumber tanpa update Query' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Menyebabkan error langkah 'Column not found' saat Refresh.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Menyebabkan error langkah 'Column not found' saat Refresh."
      },
      {
        "id": "M17-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M17] Berdasarkan konteks bisnis 'Seorang analis menggabungkan 12 file CSV cabang setiap akhir bulan. Sebelum Power Query butuh 4...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Masuk ke tab Data → Get Data → From File → From Workbook / CSV.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Masuk ke tab Data → Get Data → From File → From Workbook / CSV."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M17-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M17] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Power Query: Import, Clean & Transform Data?",
        "options": [
          "Get Data, Trim/Clean, Merge Queries",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M17 mencakup: Get Data, Trim/Clean, Merge Queries, Append Queries, Refresh All."
      },
      {
        "id": "M17-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M17] Pernyataan manakah yang BENAR tentang contoh sintaks: Data → From Text/CSV?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Membaca file mentah tanpa mengubah format aslinya.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Membaca file mentah tanpa mengubah format aslinya."
      },
      {
        "id": "M17-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M17] Pada modul M17, kegunaan dari 'Transform → Merge Queries' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Pengganti VLOOKUP/XLOOKUP pada level pipeline data.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Pengganti VLOOKUP/XLOOKUP pada level pipeline data."
      },
      {
        "id": "M17-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M17] Agar solusi M17 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M01",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M17: M01."
      },
      {
        "id": "M17-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M17] Setelah tahap 'Masuk ke tab Data → Get Data → From File → From Workboo...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Rapikan tipe data, hapus baris kosong, dan Trim teks di Power Query Editor.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Rapikan tipe data, hapus baris kosong, dan Trim teks di Power Query Editor."
      },
      {
        "id": "M17-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M17] Ketika meninjau workbook rekan kerja terkait Get Data, kamu menemukan potensi error 'Mengubah nama kolom di file sumber tanpa update Query'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Menyebabkan error langkah 'Column not found' saat Refresh.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Menyebabkan error langkah 'Column not found' saat Refresh."
      },
      {
        "id": "M17-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M17] Sebelum mengirim laporan M17 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Klik Close & Load To… → Table / PivotTable Report.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Klik Close & Load To… → Table / PivotTable Report."
      },
      {
        "id": "M17-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M17] Dalam ekosistem Power Query: Import, Clean & Transform Data, fungsi/fitur 'Trim/Clean' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama Get Data & Merge Queries",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan Get Data, Trim/Clean, dan Merge Queries menghasilkan solusi M17 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M17-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M17] Mengapa pendekatan sistematis M17 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Menggabungkan banyak file (Append) dan menggabungkan tabel master (Merge).",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Menggabungkan banyak file (Append) dan menggabungkan tabel master (Merge)."
      },
      {
        "id": "M17-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M17] Jika dataset untuk 'Power Query: Import, Clean & Transform Data' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M18",
    "title": "Interactive Dashboard & Pivot-Based Reporting",
    "category": "Reporting & Charts",
    "difficulty": "Advanced",
    "duration": "45 mnt",
    "description": "Rakit satu halaman dashboard interaktif yang menyatukan KPI card, PivotChart, Slicer, dan insight manajemen.",
    "objectives": [
      "Menata hierarki visual dashboard (KPI atas → Tren tengah → Rincian bawah).",
      "Menghubungkan satu set Slicer ke seluruh PivotTable dan PivotChart.",
      "Menyajikan navigasi bersih tanpa gridlines & distraksi."
    ],
    "functions": [
      "Dashboard Layout",
      "PivotChart",
      "Slicer Connections",
      "KPI Cards"
    ],
    "requiredPrerequisites": [
      "M11",
      "M12"
    ],
    "recommendedPrerequisites": [
      "M15"
    ],
    "concept": "Dashboard eksekutif terbaik memiliki 1 alur cerita: ringkasan performa (KPI Cards) di paling atas, tren & perbandingan utama (PivotCharts) di tengah, serta kontrol interaktif (Slicer + Timeline) yang langsung memperbarui semua visual sekaligus.",
    "steps": [
      "Pisahkan workbook menjadi 3 lapisan: Data Raw, Engine (PivotTable), dan Dashboard UI.",
      "Buat 3–4 KPI Cards di baris atas yang ditautkan langsung ke sel hasil PivotTable.",
      "Bangun 2–3 PivotChart berbeda fungsi (tren waktu, komposisi wilayah, top produk).",
      "Pasang Slicer & Timeline di panel samping/atas lalu hubungkan via Report Connections."
    ],
    "businessExample": "VP Sales bisa menjawab pertanyaan direksi ('Bagaimana performa kategori Audio di Surabaya kuartal 3?') langsung dalam 2 klik saat rapat berlangsung.",
    "syntaxList": [
      {
        "code": "Slicer → Report Connections",
        "desc": "Sinkronisasi filter ke semua PivotTable dalam 1 klik."
      },
      {
        "code": "View → Uncheck Gridlines",
        "desc": "Memberi tampilan laporan bersih bergaya aplikasi BI."
      },
      {
        "code": "Linked Text Box (=SheetKPI!B2)",
        "desc": "Membuat KPI card dinamis yang ikut berubah saat difilter."
      }
    ],
    "mistakes": [
      {
        "bad": "Memasukkan terlalu banyak grafik dalam 1 layar",
        "fix": "Batas ideal adalah 3–4 visual fokus agar mudah dipindai."
      },
      {
        "bad": "Lupa menghubungkan 1 PivotChart ke Slicer",
        "fix": "Membuat angka KPI dan grafik tidak sinkron saat difilter!"
      }
    ],
    "practice": [
      "Siapkan 3 lapisan sheet: Raw_Data, Engine_Pivot, dan Dashboard.",
      "Sambungkan 1 Slicer ke minimal 2 PivotChart berbeda.",
      "Rapikan gridlines, warna konsisten, dan tambahkan catatan tanggal Refresh terakhir."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M18.pdf",
    "masteryQuestions": [
      {
        "id": "M18-M1",
        "type": "Konsep",
        "prompt": "[M18] Apa tujuan utama penerapan kompetensi 'Interactive Dashboard & Pivot-Based Reporting'?",
        "options": [
          "Menata hierarki visual dashboard (KPI atas → Tren tengah → Rincian bawah).",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M18: Menata hierarki visual dashboard (KPI atas → Tren tengah → Rincian bawah)."
      },
      {
        "id": "M18-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M18] Pada worksheet contoh di sel D1, rumus yang digunakan adalah: Slicer → Report Connections → Centang Semua. Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Satu klik kota pada Slicer langsung menyegarkan seluruh KPI & grafik.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Satu klik kota pada Slicer langsung menyegarkan seluruh KPI & grafik."
      },
      {
        "id": "M18-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M18] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M18?",
        "options": [
          "Slicer → Report Connections",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: Slicer → Report Connections — Sinkronisasi filter ke semua PivotTable dalam 1 klik."
      },
      {
        "id": "M18-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M18] Kesalahan umum 'Memasukkan terlalu banyak grafik dalam 1 layar' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Batas ideal adalah 3–4 visual fokus agar mudah dipindai.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Batas ideal adalah 3–4 visual fokus agar mudah dipindai."
      },
      {
        "id": "M18-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M18] Berdasarkan konteks bisnis 'VP Sales bisa menjawab pertanyaan direksi ('Bagaimana performa kategori Audio di Surabaya kuart...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Pisahkan workbook menjadi 3 lapisan: Data Raw, Engine (PivotTable), dan Dashboard UI.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Pisahkan workbook menjadi 3 lapisan: Data Raw, Engine (PivotTable), dan Dashboard UI."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M18-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M18] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Interactive Dashboard & Pivot-Based Reporting?",
        "options": [
          "Dashboard Layout, PivotChart, Slicer Connections",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M18 mencakup: Dashboard Layout, PivotChart, Slicer Connections, KPI Cards."
      },
      {
        "id": "M18-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M18] Pernyataan manakah yang BENAR tentang contoh sintaks: Slicer → Report Connections?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Sinkronisasi filter ke semua PivotTable dalam 1 klik.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Sinkronisasi filter ke semua PivotTable dalam 1 klik."
      },
      {
        "id": "M18-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M18] Pada modul M18, kegunaan dari 'View → Uncheck Gridlines' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Memberi tampilan laporan bersih bergaya aplikasi BI.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Memberi tampilan laporan bersih bergaya aplikasi BI."
      },
      {
        "id": "M18-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M18] Agar solusi M18 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M11, M12",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M18: M11, M12."
      },
      {
        "id": "M18-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M18] Setelah tahap 'Pisahkan workbook menjadi 3 lapisan: Data Raw, Engine (...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Buat 3–4 KPI Cards di baris atas yang ditautkan langsung ke sel hasil PivotTable.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Buat 3–4 KPI Cards di baris atas yang ditautkan langsung ke sel hasil PivotTable."
      },
      {
        "id": "M18-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M18] Ketika meninjau workbook rekan kerja terkait Dashboard Layout, kamu menemukan potensi error 'Memasukkan terlalu banyak grafik dalam 1 layar'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Batas ideal adalah 3–4 visual fokus agar mudah dipindai.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Batas ideal adalah 3–4 visual fokus agar mudah dipindai."
      },
      {
        "id": "M18-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M18] Sebelum mengirim laporan M18 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Pasang Slicer & Timeline di panel samping/atas lalu hubungkan via Report Connections.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Pasang Slicer & Timeline di panel samping/atas lalu hubungkan via Report Connections."
      },
      {
        "id": "M18-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M18] Dalam ekosistem Interactive Dashboard & Pivot-Based Reporting, fungsi/fitur 'PivotChart' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama Dashboard Layout & Slicer Connections",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan Dashboard Layout, PivotChart, dan Slicer Connections menghasilkan solusi M18 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M18-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M18] Mengapa pendekatan sistematis M18 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Menyajikan navigasi bersih tanpa gridlines & distraksi.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Menyajikan navigasi bersih tanpa gridlines & distraksi."
      },
      {
        "id": "M18-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M18] Jika dataset untuk 'Interactive Dashboard & Pivot-Based Reporting' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M19",
    "title": "What-If Analysis & Scenario Tools",
    "category": "Automation & Strategy",
    "difficulty": "Advanced",
    "duration": "35 mnt",
    "description": "Simulasikan target harga, break-even point, dan skenario Pesimis–Moderat–Optimis secara terstruktur untuk direksi.",
    "objectives": [
      "Mencari nilai input yang dibutuhkan untuk target laba tertentu lewat Goal Seek.",
      "Membandingkan 3 skenario bisnis sekaligus memakai Scenario Manager.",
      "Membangun tabel sensitivitas 2 variabel memakai Data Table."
    ],
    "functions": [
      "Goal Seek",
      "Scenario Manager",
      "Data Table"
    ],
    "requiredPrerequisites": [
      "M02"
    ],
    "recommendedPrerequisites": [
      "M04",
      "M11"
    ],
    "concept": "Analisis What-If mengubah Excel dari alat pencatat masa lalu menjadi alat simulasi masa depan. Goal Seek bekerja mundur (tahu target, cari input), Scenario Manager menyimpan banyak asumsi sekaligus, dan Data Table menampilkan seluruh kombinasi 2 variabel (mis. Harga × Volume).",
    "steps": [
      "Pisahkan seluruh sel asumsi input (warna biru) dari sel rumus output (hitam).",
      "Pastikan sel Laba benar-benar terhubung dengan rumus ke seluruh asumsi input.",
      "Jalankan Goal Seek untuk menemukan minimal volume break-even (Laba = 0).",
      "Simpan 3 skenario di Scenario Manager lalu cetak Scenario Summary."
    ],
    "businessExample": "Sebelum meluncurkan produk baru, tim produk menguji sensitivitas laba terhadap kenaikan biaya bahan baku +10% dan penurunan volume -15% sehingga risiko kerugian langsung terlihat.",
    "syntaxList": [
      {
        "code": "Data → What-If → Goal Seek",
        "desc": "Set cell Laba ke 50.000.000 dengan mengubah Harga Jual."
      },
      {
        "code": "Data → What-If → Scenario Manager",
        "desc": "Membandingkan skenario Pesimis / Base / Optimis."
      },
      {
        "code": "Data → What-If → Data Table",
        "desc": "Matriks sensitivitas margin terhadap perubahan harga & biaya."
      }
    ],
    "mistakes": [
      {
        "bad": "Memakai sel hardcode pada Goal Seek",
        "fix": "By changing cell wajib berupa nilai input murni, bukan hasil rumus."
      },
      {
        "bad": "Tidak mendokumentasikan sumber asumsi skenario",
        "fix": "Rapat direksi sulit menilai apakah skenario realistis."
      }
    ],
    "practice": [
      "Bangun model laba sederhana: (Harga - Biaya) × Volume - Fixed Cost.",
      "Gunakan Goal Seek untuk mencari Volume tepat saat Laba = 0.",
      "Buat Scenario Summary membandingkan kondisi Pesimis, Moderat, dan Optimis."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M19.pdf",
    "masteryQuestions": [
      {
        "id": "M19-M1",
        "type": "Konsep",
        "prompt": "[M19] Apa tujuan utama penerapan kompetensi 'What-If Analysis & Scenario Tools'?",
        "options": [
          "Mencari nilai input yang dibutuhkan untuk target laba tertentu lewat Goal Seek.",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M19: Mencari nilai input yang dibutuhkan untuk target laba tertentu lewat Goal Seek."
      },
      {
        "id": "M19-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M19] Pada worksheet contoh di sel D5, rumus yang digunakan adalah: Data → What-If Analysis → Goal Seek. Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Goal Seek otomatis menemukan titik impas (Break-even) pada laba = Rp0.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Goal Seek otomatis menemukan titik impas (Break-even) pada laba = Rp0."
      },
      {
        "id": "M19-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M19] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M19?",
        "options": [
          "Data → What-If → Goal Seek",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: Data → What-If → Goal Seek — Set cell Laba ke 50.000.000 dengan mengubah Harga Jual."
      },
      {
        "id": "M19-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M19] Kesalahan umum 'Memakai sel hardcode pada Goal Seek' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "By changing cell wajib berupa nilai input murni, bukan hasil rumus.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "By changing cell wajib berupa nilai input murni, bukan hasil rumus."
      },
      {
        "id": "M19-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M19] Berdasarkan konteks bisnis 'Sebelum meluncurkan produk baru, tim produk menguji sensitivitas laba terhadap kenaikan biaya b...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Pisahkan seluruh sel asumsi input (warna biru) dari sel rumus output (hitam).",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Pisahkan seluruh sel asumsi input (warna biru) dari sel rumus output (hitam)."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M19-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M19] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai What-If Analysis & Scenario Tools?",
        "options": [
          "Goal Seek, Scenario Manager, Data Table",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M19 mencakup: Goal Seek, Scenario Manager, Data Table."
      },
      {
        "id": "M19-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M19] Pernyataan manakah yang BENAR tentang contoh sintaks: Data → What-If → Goal Seek?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Set cell Laba ke 50.000.000 dengan mengubah Harga Jual.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Set cell Laba ke 50.000.000 dengan mengubah Harga Jual."
      },
      {
        "id": "M19-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M19] Pada modul M19, kegunaan dari 'Data → What-If → Scenario Manager' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Membandingkan skenario Pesimis / Base / Optimis.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Membandingkan skenario Pesimis / Base / Optimis."
      },
      {
        "id": "M19-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M19] Agar solusi M19 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M02",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M19: M02."
      },
      {
        "id": "M19-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M19] Setelah tahap 'Pisahkan seluruh sel asumsi input (warna biru) dari sel...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Pastikan sel Laba benar-benar terhubung dengan rumus ke seluruh asumsi input.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Pastikan sel Laba benar-benar terhubung dengan rumus ke seluruh asumsi input."
      },
      {
        "id": "M19-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M19] Ketika meninjau workbook rekan kerja terkait Goal Seek, kamu menemukan potensi error 'Memakai sel hardcode pada Goal Seek'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: By changing cell wajib berupa nilai input murni, bukan hasil rumus.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "By changing cell wajib berupa nilai input murni, bukan hasil rumus."
      },
      {
        "id": "M19-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M19] Sebelum mengirim laporan M19 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Simpan 3 skenario di Scenario Manager lalu cetak Scenario Summary.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Simpan 3 skenario di Scenario Manager lalu cetak Scenario Summary."
      },
      {
        "id": "M19-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M19] Dalam ekosistem What-If Analysis & Scenario Tools, fungsi/fitur 'Scenario Manager' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama Goal Seek & Data Table",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan Goal Seek, Scenario Manager, dan Data Table menghasilkan solusi M19 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M19-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M19] Mengapa pendekatan sistematis M19 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Membangun tabel sensitivitas 2 variabel memakai Data Table.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Membangun tabel sensitivitas 2 variabel memakai Data Table."
      },
      {
        "id": "M19-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M19] Jika dataset untuk 'What-If Analysis & Scenario Tools' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  },
  {
    "id": "M20",
    "title": "Formula Auditing & Troubleshooting",
    "category": "Logic & Reliability",
    "difficulty": "Advanced",
    "duration": "30 mnt",
    "description": "Lacak sumber error di workbook raksasa secara sistematis memakai alat audit bawaan Excel.",
    "objectives": [
      "Melacak sel input (Trace Precedents) dan sel terdampak (Trace Dependents).",
      "Membongkar evaluasi rumus panjang selangkah demi selangkah dengan Evaluate Formula.",
      "Mendiagnosis arti dan akar penyebab #REF!, #VALUE!, #NAME?, #N/A, #DIV/0!, dan #SPILL!."
    ],
    "functions": [
      "Trace Precedents",
      "Trace Dependents",
      "Evaluate Formula",
      "Error Checking"
    ],
    "requiredPrerequisites": [
      "M04"
    ],
    "recommendedPrerequisites": [
      "M09",
      "M14"
    ],
    "concept": "Saat mewarisi workbook rumit milik rekan kerja, menebak-nebak letak bug memakan waktu berjam-jam. Tab Formulas → Formula Auditing menampilkan panah aliran data dan menjalankan rumus sepotong demi sepotong persis seperti yang dilihat Excel.",
    "steps": [
      "Tekan Ctrl + ` (grave accent) untuk melihat sekilas apakah ada angka hardcode tersembunyi.",
      "Klik sel bermasalah → Formulas → Trace Precedents untuk melihat semua inputnya.",
      "Jalankan Evaluate Formula berulang kali sampai bagian yang berubah menjadi error terlihat.",
      "Perbaiki akar masalah, lalu klik Remove Arrows dan jalankan Error Checking."
    ],
    "businessExample": "Laporan konsolidasi akhir tahun selisih Rp14 juta. Dengan Trace Precedents & Show Formulas, auditor menemukan 1 sel subtotal menimpa rumus dengan angka manual 6 bulan lalu.",
    "syntaxList": [
      {
        "code": "Trace Precedents",
        "desc": "Menunjukkan panah biru dari seluruh sel sumber menuju rumus aktif."
      },
      {
        "code": "Evaluate Formula",
        "desc": "Mengeksekusi sub-rumus satu per satu untuk menangkap titik error."
      },
      {
        "code": "Ctrl + ~ (Show Formulas)",
        "desc": "Membuka seluruh rumus dalam 1 sheet untuk inspeksi cepat."
      }
    ],
    "mistakes": [
      {
        "bad": "Langsung menimpa error dengan 0 atau menghapus baris",
        "fix": "Merusak integritas audit laporan dan bisa menyembunyikan selisih kas nyata."
      }
    ],
    "practice": [
      "Aktifkan Show Formulas (Ctrl + `) pada sebuah sheet latihan.",
      "Gunakan Evaluate Formula untuk membedah rumus nested IF + INDEX/MATCH.",
      "Lakukan pengecekan Trace Dependents sebelum menghapus kolom parameter apa pun."
    ],
    "pdfUrl": "/pdfs/FUNCEL_M20.pdf",
    "masteryQuestions": [
      {
        "id": "M20-M1",
        "type": "Konsep",
        "prompt": "[M20] Apa tujuan utama penerapan kompetensi 'Formula Auditing & Troubleshooting'?",
        "options": [
          "Melacak sel input (Trace Precedents) dan sel terdampak (Trace Dependents).",
          "Menyembunyikan seluruh formula dari auditor laporan",
          "Mengganti semua angka menjadi teks statis agar tidak berubah",
          "Menghapus data mentah setelah laporan selesai dicetak"
        ],
        "answer": 0,
        "explain": "Tujuan inti M20: Melacak sel input (Trace Precedents) dan sel terdampak (Trace Dependents)."
      },
      {
        "id": "M20-M2",
        "type": "Interpretasi Formula",
        "prompt": "[M20] Pada worksheet contoh di sel C2, rumus yang digunakan adalah: Formulas → Formula Auditing → Evaluate Formula. Apa fungsi utamanya?",
        "options": [
          "Menghapus baris header secara otomatis",
          "Panah audit + Evaluate Formula mempercepat debugging hingga 5× lipat.",
          "Mengubah tema warna worksheet menjadi gelap",
          "Membuat salinan backup file .csv"
        ],
        "answer": 1,
        "explain": "Panah audit + Evaluate Formula mempercepat debugging hingga 5× lipat."
      },
      {
        "id": "M20-M3",
        "type": "Penerapan Praktis",
        "prompt": "[M20] Manakah sintaks atau fitur resmi Excel yang PALING relevan untuk menyelesaikan tugas M20?",
        "options": [
          "Trace Precedents",
          "=RAND()*1000",
          "=LEN(\"STATIC\")",
          "Format Cells → Text Only"
        ],
        "answer": 0,
        "explain": "Penerapan benar: Trace Precedents — Menunjukkan panah biru dari seluruh sel sumber menuju rumus aktif."
      },
      {
        "id": "M20-M4",
        "type": "Identifikasi Kesalahan",
        "prompt": "[M20] Kesalahan umum 'Langsung menimpa error dengan 0 atau menghapus baris' pada modul ini berdampak apa?",
        "options": [
          "Mempercepat kalkulasi Excel hingga 10× lipat",
          "Membuat laporan otomatis terkoneksi ke database cloud",
          "Merusak integritas audit laporan dan bisa menyembunyikan selisih kas nyata.",
          "Tidak memberikan pengaruh apa pun pada hasil akhir"
        ],
        "answer": 2,
        "explain": "Merusak integritas audit laporan dan bisa menyembunyikan selisih kas nyata."
      },
      {
        "id": "M20-M5",
        "type": "Kasus Bisnis",
        "prompt": "[M20] Berdasarkan konteks bisnis 'Laporan konsolidasi akhir tahun selisih Rp14 juta. Dengan Trace Precedents & Show Formulas, aud...', langkah pertama yang tepat sebelum membangun solusi adalah:",
        "options": [
          "Tekan Ctrl + ` (grave accent) untuk melihat sekilas apakah ada angka hardcode tersembunyi.",
          "Langsung mengisi angka hasil secara manual di sel total",
          "Menggabungkan seluruh sel header memakai Merge & Center",
          "Mengabaikan format data karena Excel selalu menebak otomatis"
        ],
        "answer": 0,
        "explain": "Langkah terbaik: Tekan Ctrl + ` (grave accent) untuk melihat sekilas apakah ada angka hardcode tersembunyi."
      }
    ],
    "challengeQuestions": [
      {
        "id": "M20-C1",
        "type": "Konsep Lanjutan",
        "prompt": "[Challenge M20] Manakah kombinasi kompetensi/fungsi yang tepat untuk menguasai Formula Auditing & Troubleshooting?",
        "options": [
          "Trace Precedents, Trace Dependents, Evaluate Formula",
          "NOW, RAND, CODE",
          "UPPER, LOWER, ROMAN",
          "PI, SIN, COS"
        ],
        "answer": 0,
        "explain": "Fokus inti M20 mencakup: Trace Precedents, Trace Dependents, Evaluate Formula, Error Checking."
      },
      {
        "id": "M20-C2",
        "type": "Interpretasi Sintaks",
        "prompt": "[Challenge M20] Pernyataan manakah yang BENAR tentang contoh sintaks: Trace Precedents?",
        "options": [
          "Hanya bisa dipakai jika file disimpan sebagai .txt",
          "Menunjukkan panah biru dari seluruh sel sumber menuju rumus aktif.",
          "Wajib menghapus baris pertama agar tidak error",
          "Tidak mendukung data lebih dari 10 baris"
        ],
        "answer": 1,
        "explain": "Menunjukkan panah biru dari seluruh sel sumber menuju rumus aktif."
      },
      {
        "id": "M20-C3",
        "type": "Sintaks Kedua",
        "prompt": "[Challenge M20] Pada modul M20, kegunaan dari 'Evaluate Formula' adalah:",
        "options": [
          "Mengubah font menjadi cetak tebal otomatis",
          "Menghapus duplikat secara permanen dari file sumber",
          "Mengeksekusi sub-rumus satu per satu untuk menangkap titik error.",
          "Menonaktifkan perhitungan otomatis Excel"
        ],
        "answer": 2,
        "explain": "Mengeksekusi sub-rumus satu per satu untuk menangkap titik error."
      },
      {
        "id": "M20-C4",
        "type": "Prasyarat Kompetensi",
        "prompt": "[Challenge M20] Agar solusi M20 di kasus nyata tidak rapuh, prerequisite wajib modul ini adalah:",
        "options": [
          "M04",
          "Hanya M20",
          "Hanya M19",
          "Tidak boleh memakai modul lain"
        ],
        "answer": 0,
        "explain": "Prerequisite wajib M20: M04."
      },
      {
        "id": "M20-C5",
        "type": "Urutan Kerja",
        "prompt": "[Challenge M20] Setelah tahap 'Tekan Ctrl + ` (grave accent) untuk melihat sekilas apa...', langkah lanjutan yang benar adalah:",
        "options": [
          "Menghapus seluruh header kolom",
          "Klik sel bermasalah → Formulas → Trace Precedents untuk melihat semua inputnya.",
          "Menyimpan hasil sebagai gambar JPEG saja",
          "Mengunci workbook tanpa menguji kasus ekstrem"
        ],
        "answer": 1,
        "explain": "Klik sel bermasalah → Formulas → Trace Precedents untuk melihat semua inputnya."
      },
      {
        "id": "M20-C6",
        "type": "Troubleshooting",
        "prompt": "[Challenge M20] Ketika meninjau workbook rekan kerja terkait Trace Precedents, kamu menemukan potensi error 'Langsung menimpa error dengan 0 atau menghapus baris'. Tindakan audit terbaik adalah:",
        "options": [
          "Membiarkannya agar laporan cepat selesai",
          "Menimpa sel tersebut dengan angka 0",
          "Memperbaikinya karena: Merusak integritas audit laporan dan bisa menyembunyikan selisih kas nyata.",
          "Menghapus seluruh worksheet"
        ],
        "answer": 2,
        "explain": "Merusak integritas audit laporan dan bisa menyembunyikan selisih kas nyata."
      },
      {
        "id": "M20-C7",
        "type": "Validasi Akhir",
        "prompt": "[Challenge M20] Sebelum mengirim laporan M20 ke manajemen, tahap verifikasi manakah yang paling tepat?",
        "options": [
          "Perbaiki akar masalah, lalu klik Remove Arrows dan jalankan Error Checking.",
          "Menghapus semua rumus lalu Paste Values seluruh sheet",
          "Mengganti nama sheet menjadi 'Sheet99'",
          "Mengosongkan kolom catatan asumsi"
        ],
        "answer": 0,
        "explain": "Perbaiki akar masalah, lalu klik Remove Arrows dan jalankan Error Checking."
      },
      {
        "id": "M20-C8",
        "type": "Analisis Fungsi",
        "prompt": "[Challenge M20] Dalam ekosistem Formula Auditing & Troubleshooting, fungsi/fitur 'Trace Dependents' paling efektif dipasangkan dengan:",
        "options": [
          "Hardcode angka manual di setiap baris",
          "Alur kerja terstruktur bersama Trace Precedents & Evaluate Formula",
          "Menghindari penggunaan Excel Table sama sekali",
          "Menyalin tabel ke Notepad setiap pagi"
        ],
        "answer": 1,
        "explain": "Mengombinasikan Trace Precedents, Trace Dependents, dan Evaluate Formula menghasilkan solusi M20 yang dinamis dan mudah diaudit."
      },
      {
        "id": "M20-C9",
        "type": "Penerapan Bisnis",
        "prompt": "[Challenge M20] Mengapa pendekatan sistematis M20 lebih unggul dibanding cara manual di perusahaan?",
        "options": [
          "Mendiagnosis arti dan akar penyebab #REF!, #VALUE!, #NAME?, #N/A, #DIV/0!, dan #SPILL!.",
          "Karena otomatis menghapus kebutuhan cek data sumber",
          "Karena mengurangi ukuran layar laptop",
          "Karena menonaktifkan seluruh shortcut Excel"
        ],
        "answer": 0,
        "explain": "Mendiagnosis arti dan akar penyebab #REF!, #VALUE!, #NAME?, #N/A, #DIV/0!, dan #SPILL!."
      },
      {
        "id": "M20-C10",
        "type": "Skenario Kasus",
        "prompt": "[Challenge M20] Jika dataset untuk 'Formula Auditing & Troubleshooting' bertambah 200 baris baru bulan depan, desain terbaik harus memastikan:",
        "options": [
          "User harus menulis ulang seluruh rumus dari baris 1",
          "Seluruh angka lama otomatis terhapus",
          "Referensi/pipeline dinamis tetap menghitung baris baru tanpa error manual",
          "Laporan hanya menampilkan 10 baris pertama saja"
        ],
        "answer": 2,
        "explain": "Solusi Excel berstandar industri wajib skalabel saat baris data baru ditambahkan."
      }
    ]
  }
];

export const CURRICULUM_CATEGORIES: string[] = Array.from(
  new Set(CURRICULUM_MODULES.map((m) => m.category))
);

/** Safe migration map from old 6-module prototype (mod-1..mod-6).
 * Split modules do NOT auto-grant Mastery for both child modules — history is preserved cleanly.
 */
export const LEGACY_MODULE_MAP: Record<string, { label: string; mapsTo: string[]; autoMastery: boolean; note: string }> = {
  "mod-1": { label: "Lookup Modern (Legacy)", mapsTo: ["M05"], autoMastery: false, note: "Riwayat disimpan; selesaikan M05 Mastery/Challenge untuk status resmi." },
  "mod-2": { label: "SUMIFS & COUNTIFS (Legacy)", mapsTo: ["M03"], autoMastery: false, note: "Riwayat disimpan; tidak otomatis meluluskan M02/M03." },
  "mod-3": { label: "IF, IFS & IFERROR (Legacy)", mapsTo: ["M04", "M09"], autoMastery: false, note: "Modul lama dipecah menjadi M04 & M09; riwayat dipertahankan tanpa auto-mastery." },
  "mod-4": { label: "Text Cleaning (Legacy)", mapsTo: ["M06", "M07"], autoMastery: false, note: "Modul lama dipecah menjadi M06 & M07; riwayat dipertahankan tanpa auto-mastery." },
  "mod-5": { label: "Two-Way INDEX/MATCH (Legacy)", mapsTo: ["M13"], autoMastery: false, note: "Riwayat disimpan; verifikasi ulang lewat M13." },
  "mod-6": { label: "PivotTable & Slicer (Legacy)", mapsTo: ["M12", "M18"], autoMastery: false, note: "Modul lama dipecah menjadi M12 & M18; riwayat dipertahankan tanpa auto-mastery." },
};

export function getMissingRequiredPrereqs(mod: CurriculumModule, masteredIds: string[]): string[] {
  return mod.requiredPrerequisites.filter((req) => !masteredIds.includes(req));
}

export function isModuleAvailable(mod: CurriculumModule, masteredIds: string[]): boolean {
  return getMissingRequiredPrereqs(mod, masteredIds).length === 0;
}

export function buildMasteryAssessment(modId: string): QuizQuestion[] {
  const mod = CURRICULUM_MODULES.find((m) => m.id === modId) || CURRICULUM_MODULES[0];
  return mod.masteryQuestions.slice(0, 5);
}

export function buildChallengeAssessment(modId: string): QuizQuestion[] {
  const mod = CURRICULUM_MODULES.find((m) => m.id === modId) || CURRICULUM_MODULES[0];
  return mod.challengeQuestions.slice(0, 10);
}
