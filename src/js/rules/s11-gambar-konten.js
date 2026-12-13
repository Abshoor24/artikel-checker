/*
 * s11-gambar-konten.js
 * S11 - Gambar dalam konten minimal 3, maksimal 5, dan maksimal 150KB.
 * Ukuran dicocokkan dengan file gambar yang diunggah pengguna.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  function formatUkuranKB(nilai) {
    var n = Number(nilai);
    if (!isFinite(n) || n < 0) {
      return "–";
    }
    return n.toFixed(1).replace(/\.0$/, "").replace(".", ",") + " KB";
  }

  function normalisasiNamaFile(nama) {
    var teks = String(nama === undefined || nama === null ? "" : nama)
      .split(/[\\/]/)
      .pop()
      .split(/[?#]/)[0]
      .trim()
      .toLowerCase();
    if (!teks) {
      return "";
    }
    var ekstensi = "";
    var titik = teks.lastIndexOf(".");
    if (titik > 0) {
      ekstensi = teks.slice(titik);
      teks = teks.slice(0, titik);
    }
    teks = teks
      .replace(/-\d+x\d+/g, "")
      .replace(/-scaled/g, "")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");
    return teks + ekstensi;
  }

  function cocokNamaFile(a, b) {
    var na = normalisasiNamaFile(a);
    var nb = normalisasiNamaFile(b);
    return !!na && !!nb && na === nb;
  }

  function daftarFile(meta) {
    var daftar = meta && Array.isArray(meta.gambarFile) ? meta.gambarFile : [];
    var hasil = [];
    for (var i = 0; i < daftar.length; i++) {
      var file = daftar[i];
      if (file && typeof file === "object" && file.nama) {
        hasil.push(file);
      }
    }
    return hasil;
  }

  function cocokkanGambar(artikel, meta, config) {
    var g = (config && config.gambar) || {};
    var maksKB = typeof g.maksKB === "number" ? g.maksKB : 150;
    var min = typeof g.minDalamKonten === "number" ? g.minDalamKonten : 3;
    var maks = typeof g.maksDalamKonten === "number" ? g.maksDalamKonten : 5;
    var gambar = (artikel && Array.isArray(artikel.gambar)) ? artikel.gambar : [];
    var files = daftarFile(meta);

    var peta = {};
    for (var i = 0; i < files.length; i++) {
      var kunci = normalisasiNamaFile(files[i].nama);
      if (kunci && !peta[kunci]) {
        peta[kunci] = files[i];
      }
    }

    var daftar = [];
    var cocok = 0;
    var tidakCocok = 0;
    var kebesaran = 0;
    var ukuranTidakTerbaca = 0;

    for (var j = 0; j < gambar.length; j++) {
      var gambarIni = gambar[j] || {};
      var nama = String(gambarIni.namaFile || "").trim();
      var file = nama ? peta[normalisasiNamaFile(nama)] : null;
      var ukuran = file ? Number(file.ukuranKB) : NaN;
      var status = "belum";
      var alasan = "";

      if (!files.length) {
        status = "belum";
        alasan = "Belum ada file gambar yang diunggah.";
      } else if (!file) {
        status = "peringatan";
        alasan = "File belum diunggah atau nama file tidak cocok.";
        tidakCocok++;
      } else if (!isFinite(ukuran) || ukuran < 0) {
        status = "peringatan";
        alasan = "Ukuran file tidak terbaca.";
        ukuranTidakTerbaca++;
      } else if (ukuran > maksKB) {
        status = "gagal";
        alasan = "Ukuran " + formatUkuranKB(ukuran) + " melebihi " + formatUkuranKB(maksKB) + ".";
        kebesaran++;
      } else {
        status = "lulus";
        alasan = "Ukuran " + formatUkuranKB(ukuran) + " aman.";
        cocok++;
      }

      daftar.push({
        indeks: j + 1,
        gambar: gambarIni,
        namaFile: nama,
        file: file || null,
        fileNama: file ? file.nama : "",
        ukuranKB: isFinite(ukuran) ? ukuran : null,
        lebar: file && isFinite(Number(file.lebar)) ? Number(file.lebar) : null,
        tinggi: file && isFinite(Number(file.tinggi)) ? Number(file.tinggi) : null,
        status: status,
        alasan: alasan
      });
    }

    return {
      daftar: daftar,
      files: files,
      jumlahGambar: gambar.length,
      jumlahFile: files.length,
      min: min,
      maks: maks,
      maksKB: maksKB,
      adaFile: files.length > 0,
      cocok: cocok,
      tidakCocok: tidakCocok,
      kebesaran: kebesaran,
      ukuranTidakTerbaca: ukuranTidakTerbaca
    };
  }

  AC.gambarUtil = {
    normalisasiNamaFile: normalisasiNamaFile,
    cocokNamaFile: cocokNamaFile,
    cocokkanGambar: cocokkanGambar,
    formatUkuranKB: formatUkuranKB
  };

  AC.rules.push({
    id: "S11",
    nama: "Jumlah dan ukuran gambar dalam konten (maks 150KB)",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var hasil = cocokkanGambar(artikel, meta, config);
      var detail = [];
      var jumlah = hasil.jumlahGambar;
      var jumlahBermasalah = jumlah < hasil.min || jumlah > hasil.maks;

      if (jumlahBermasalah) {
        detail.push({
          lokasi: "Jumlah gambar",
          pesan: "Jumlah gambar " + jumlah + ", harus " + hasil.min + "-" + hasil.maks + ".",
          saran: jumlah < hasil.min
            ? "Tambahkan " + (hasil.min - jumlah) + " gambar pendukung di dalam konten."
            : "Kurangi " + (jumlah - hasil.maks) + " gambar agar maksimal " + hasil.maks + "."
        });
      }

      for (var i = 0; i < hasil.daftar.length; i++) {
        var item = hasil.daftar[i];
        if (item.status === "gagal") {
          detail.push({
            lokasi: "Gambar " + item.indeks + (item.namaFile ? " (" + item.namaFile + ")" : ""),
            pesan: "Ukuran file " + item.fileNama + " " + AC.gambarUtil.formatUkuranKB(item.ukuranKB) +
              " melebihi batas " + AC.gambarUtil.formatUkuranKB(hasil.maksKB) + ".",
            saran: "Kompres " + item.fileNama + " hingga maksimal " + AC.gambarUtil.formatUkuranKB(hasil.maksKB) +
              " sebelum diunggah."
          });
        } else if (item.status === "peringatan" && hasil.adaFile) {
          detail.push({
            lokasi: "Gambar " + item.indeks + (item.namaFile ? " (" + item.namaFile + ")" : ""),
            pesan: item.alasan,
            saran: "Seret file gambar yang sesuai ke panel Gambar Artikel agar ukurannya bisa dicek."
          });
        }
      }

      if (!hasil.adaFile) {
        detail.push({
          lokasi: "Ukuran gambar",
          pesan: "Ukuran file belum dicek karena belum ada file gambar yang diunggah.",
          saran: "Seret semua gambar artikel ke panel Gambar Artikel, lalu periksa ulang."
        });
      }

      var status;
      if (jumlahBermasalah || hasil.kebesaran > 0) {
        status = "gagal";
      } else if (!hasil.adaFile) {
        status = "lewati";
      } else if (hasil.tidakCocok > 0 || hasil.ukuranTidakTerbaca > 0) {
        status = "peringatan";
      } else {
        status = "lulus";
      }

      var ringkasan = jumlah + " gambar (target " + hasil.min + "-" + hasil.maks + ").";
      if (!hasil.adaFile) {
        ringkasan += " Ukuran file belum dicek.";
      } else {
        var bagian = [];
        if (hasil.kebesaran > 0) {
          bagian.push(hasil.kebesaran + " melebihi " + AC.gambarUtil.formatUkuranKB(hasil.maksKB));
        }
        if (hasil.tidakCocok > 0) {
          bagian.push(hasil.tidakCocok + " belum cocok");
        }
        if (hasil.ukuranTidakTerbaca > 0) {
          bagian.push(hasil.ukuranTidakTerbaca + " ukuran tidak terbaca");
        }
        if (!bagian.length) {
          bagian.push("semua ukuran aman");
        }
        ringkasan += " " + bagian.join(", ") + ".";
      }

      return { status: status, ringkasan: ringkasan, detail: detail };
    }
  });
})();
