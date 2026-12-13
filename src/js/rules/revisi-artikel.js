/*
 * revisi-artikel.js
 * Mesin aturan tambahan per artikel. Pengguna menambah aturan lewat UI;
 * setiap definisi diubah menjadi objek aturan lewat AC.buatAturanDariDefinisi().
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  var JENIS = [
    {
      jenis: "heading-tidak-boleh-ada",
      label: "Heading tidak boleh ada",
      penjelasan: "GAGAL jika heading dengan teks tersebut masih ditemukan.",
      butuh: ["teks"]
    },
    {
      jenis: "heading-minimal-subheading",
      label: "Heading minimal N sub-heading",
      penjelasan: "GAGAL jika heading tidak memiliki cukup sub-heading langsung.",
      butuh: ["teks", "jumlah"]
    },
    {
      jenis: "heading-tanpa-list",
      label: "Heading tanpa list",
      penjelasan: "GAGAL jika di bawah heading itu masih ada daftar <ul>/<ol>.",
      butuh: ["teks"]
    },
    {
      jenis: "heading-wajib-ada",
      label: "Heading wajib ada",
      penjelasan: "GAGAL jika heading tidak ditemukan atau levelnya tidak sesuai.",
      butuh: ["teks", "level-opsional"]
    },
    {
      jenis: "heading-harus-level",
      label: "Heading harus level tertentu",
      penjelasan: "GAGAL jika heading ditemukan dengan level yang berbeda.",
      butuh: ["teks", "level"]
    },
    {
      jenis: "kata-harus-ada-di-heading",
      label: "Kata keyword harus ada di heading",
      penjelasan: "PERINGATAN untuk heading yang tidak memuat kata keyword.",
      butuh: ["kata"]
    }
  ];

  function util() {
    return AC.aturanUtil || {};
  }

  function normal(nilai) {
    var u = util();
    return u.normalisasiHeading ? u.normalisasiHeading(nilai) : String(nilai || "").toLowerCase();
  }

  function teksBersih(nilai) {
    return String(nilai === undefined || nilai === null ? "" : nilai)
      .replace(/\s+/g, " ")
      .trim();
  }

  function parameter(def, kunci) {
    var p = def && def.parameter;
    if (p && typeof p === "object") {
      if (p[kunci] !== undefined && p[kunci] !== null) {
        return p[kunci];
      }
    } else if (kunci === "teks" && typeof p === "string") {
      return p;
    } else if (kunci === "kata" && typeof p === "string") {
      return p;
    }
    if (def && def[kunci] !== undefined) {
      return def[kunci];
    }
    return "";
  }

  function teksParameter(def) {
    return teksBersih(parameter(def, "teks"));
  }

  function jumlahParameter(def, cadangan) {
    var n = parseInt(parameter(def, "jumlah"), 10);
    return isNaN(n) ? cadangan : n;
  }

  function levelParameter(def) {
    var nilai = parameter(def, "level");
    if (typeof nilai === "number") {
      return nilai >= 2 && nilai <= 6 ? nilai : null;
    }
    var m = String(nilai || "").match(/[2-6]/);
    return m ? parseInt(m[0], 10) : null;
  }

  function daftarKata(def) {
    var nilai = parameter(def, "kata");
    if (!nilai) {
      nilai = parameter(def, "daftarKata");
    }
    var arr = Array.isArray(nilai) ? nilai : String(nilai || "").split(/[\n,;]+/);
    var hasil = [];
    var terlihat = {};
    for (var i = 0; i < arr.length; i++) {
      var kata = normal(arr[i]);
      if (!kata || terlihat[kata]) {
        continue;
      }
      terlihat[kata] = true;
      hasil.push(kata);
    }
    return hasil;
  }

  function cocokSebagian(teksHeading, teksDicari) {
    var dicari = normal(teksDicari);
    return !!dicari && normal(teksHeading).indexOf(dicari) !== -1;
  }

  function cariHeading(artikel, teks) {
    var hasil = [];
    var daftar = (artikel && artikel.heading) || [];
    for (var i = 0; i < daftar.length; i++) {
      if (cocokSebagian(daftar[i].teks, teks)) {
        hasil.push(daftar[i]);
      }
    }
    return hasil;
  }

  function namaLevel(level) {
    return level ? "H" + level : "";
  }

  function kumpulkanListBagian(bagian) {
    var hasil = [];
    if (!bagian) {
      return hasil;
    }
    var list = bagian.list || [];
    for (var i = 0; i < list.length; i++) {
      hasil.push(list[i]);
    }
    var sub = bagian.sub || [];
    for (var j = 0; j < sub.length; j++) {
      hasil = hasil.concat(kumpulkanListBagian(sub[j]));
    }
    return hasil;
  }

  function listDiBawahHeading(artikel, heading) {
    var u = util();
    var peta = u.petaBagian ? u.petaBagian(artikel) : {};
    var listBagian = kumpulkanListBagian(peta[heading.indeks]);
    if (listBagian.length) {
      return listBagian;
    }
    if (!artikel || !artikel.dom || !heading.elemen) {
      return [];
    }

    var berikut = null;
    var daftar = artikel.heading || [];
    for (var i = 0; i < daftar.length; i++) {
      var h = daftar[i];
      if (h.indeks > heading.indeks && h.level <= heading.level) {
        berikut = h;
        break;
      }
    }

    try {
      var body = artikel.dom;
      var range = body.ownerDocument.createRange();
      range.setStartAfter(heading.elemen);
      if (berikut && berikut.elemen) {
        range.setEndBefore(berikut.elemen);
      } else {
        range.setEnd(body, body.childNodes.length);
      }
      var frag = range.cloneContents();
      var daftarList = frag.querySelectorAll ? frag.querySelectorAll("ul,ol") : [];
      var keluaran = [];
      for (var j = 0; j < daftarList.length; j++) {
        keluaran.push({ elemen: daftarList[j], jenis: daftarList[j].tagName.toLowerCase() });
      }
      return keluaran;
    } catch (e) {
      return [];
    }
  }

  function headingStruktural(heading, config) {
    var t = normal(heading && heading.teks);
    var pola = (config && config.polaHeading) || {};
    var kunci = ["kesimpulan", "rekomendasi", "video", "faq"];
    for (var i = 0; i < kunci.length; i++) {
      var p = normal(pola[kunci[i]]);
      if (p && t.indexOf(p) === 0) {
        return true;
      }
    }
    return /^(pendahuluan|pembuka|pengantar|opening|penutup)\b/.test(t);
  }

  function hasil(status, ringkasan, detail) {
    return { status: status, ringkasan: ringkasan, detail: detail || [] };
  }

  // ---------- Implementasi tiap jenis aturan ----------

  function aturanTidakBolehAda(def) {
    var teks = teksParameter(def);
    return function (artikel) {
      if (!teks) {
        return hasil("lewati", "Teks heading belum diisi.");
      }
      var cocok = cariHeading(artikel, teks);
      if (!cocok.length) {
        return hasil("lulus", "Heading \"" + teks + "\" tidak ditemukan.");
      }
      var detail = [];
      for (var i = 0; i < cocok.length; i++) {
        detail.push({
          lokasi: namaLevel(cocok[i].level) + " " + cocok[i].teks,
          pesan: "Heading masih ada dan seharusnya dihapus.",
          saran: "Hapus heading ini beserta isinya atau gabungkan ke bagian lain."
        });
      }
      return hasil("gagal", cocok.length + " heading yang seharusnya dihapus masih ditemukan.", detail);
    };
  }

  function aturanMinimalSubheading(def) {
    var teks = teksParameter(def);
    var minimal = jumlahParameter(def, 1);
    return function (artikel) {
      if (!teks) {
        return hasil("lewati", "Teks heading belum diisi.");
      }
      var cocok = cariHeading(artikel, teks);
      if (!cocok.length) {
        return hasil("lewati", "Heading \"" + teks + "\" tidak ditemukan.");
      }
      var detail = [];
      var jumlahTotal = 0;
      for (var i = 0; i < cocok.length; i++) {
        var h = cocok[i];
        var jumlah = (h.anak || []).length;
        jumlahTotal += jumlah;
        if (jumlah < minimal) {
          detail.push({
            lokasi: namaLevel(h.level) + " " + h.teks,
            pesan: "Hanya memiliki " + jumlah + " sub-heading langsung, minimal " + minimal + ".",
            saran: "Tambahkan " + (minimal - jumlah) + " sub-heading H3 sebagai poin pembahasan."
          });
        }
      }
      if (detail.length) {
        return hasil("gagal", detail.length + " heading belum memiliki minimal " + minimal + " sub-heading.", detail);
      }
      return hasil("lulus", "Heading \"" + teks + "\" memiliki " + jumlahTotal + " sub-heading (minimal " + minimal + ").");
    };
  }

  function aturanTanpaList(def) {
    var teks = teksParameter(def);
    return function (artikel) {
      if (!teks) {
        return hasil("lewati", "Teks heading belum diisi.");
      }
      var cocok = cariHeading(artikel, teks);
      if (!cocok.length) {
        return hasil("lewati", "Heading \"" + teks + "\" tidak ditemukan.");
      }
      var detail = [];
      for (var i = 0; i < cocok.length; i++) {
        var h = cocok[i];
        var daftar = listDiBawahHeading(artikel, h);
        if (daftar.length) {
          detail.push({
            lokasi: namaLevel(h.level) + " " + h.teks,
            pesan: "Masih memiliki " + daftar.length + " daftar <ul>/<ol> di bawah heading.",
            saran: "Ubah poin daftar menjadi sub-heading H3 agar setiap poin punya pembahasan."
          });
        }
      }
      if (detail.length) {
        return hasil("gagal", "Bagian \"" + teks + "\" masih memakai list, bukan sub-heading.", detail);
      }
      return hasil("lulus", "Bagian \"" + teks + "\" tidak memakai list.");
    };
  }

  function aturanWajibAda(def) {
    var teks = teksParameter(def);
    var level = levelParameter(def);
    return function (artikel) {
      if (!teks) {
        return hasil("lewati", "Teks heading belum diisi.");
      }
      var cocok = cariHeading(artikel, teks);
      if (!cocok.length) {
        return hasil("gagal", "Heading \"" + teks + "\" tidak ditemukan.", [{
          lokasi: "Struktur heading",
          pesan: "Heading wajib tidak ditemukan.",
          saran: "Tambahkan heading \"" + teks + "\"" + (level ? " bertipe H" + level : "") + "."
        }]);
      }
      if (level) {
        var sesuai = [];
        for (var i = 0; i < cocok.length; i++) {
          if (cocok[i].level === level) {
            sesuai.push(cocok[i]);
          }
        }
        if (!sesuai.length) {
          return hasil("gagal", "Heading \"" + teks + "\" ditemukan, tetapi bukan H" + level + ".", [{
            lokasi: namaLevel(cocok[0].level) + " " + cocok[0].teks,
            pesan: "Level heading tidak sesuai, seharusnya H" + level + ".",
            saran: "Ubah level heading menjadi H" + level + "."
          }]);
        }
      }
      return hasil("lulus", "Heading wajib \"" + teks + "\" ditemukan.");
    };
  }

  function aturanHarusLevel(def) {
    var teks = teksParameter(def);
    var level = levelParameter(def);
    return function (artikel) {
      if (!teks) {
        return hasil("lewati", "Teks heading belum diisi.");
      }
      if (!level) {
        return hasil("lewati", "Level yang diminta belum dipilih.");
      }
      var cocok = cariHeading(artikel, teks);
      if (!cocok.length) {
        return hasil("lewati", "Heading \"" + teks + "\" tidak ditemukan.");
      }
      var detail = [];
      for (var i = 0; i < cocok.length; i++) {
        if (cocok[i].level !== level) {
          detail.push({
            lokasi: namaLevel(cocok[i].level) + " " + cocok[i].teks,
            pesan: "Heading bertipe H" + cocok[i].level + ", seharusnya H" + level + ".",
            saran: "Ubah level heading menjadi H" + level + "."
          });
        }
      }
      if (detail.length) {
        return hasil("gagal", "Heading \"" + teks + "\" belum bertipe H" + level + ".", detail);
      }
      return hasil("lulus", "Heading \"" + teks + "\" sudah bertipe H" + level + ".");
    };
  }

  function aturanKataDiHeading(def) {
    var kata = daftarKata(def);
    return function (artikel, meta, config) {
      if (!kata.length) {
        return hasil("lewati", "Daftar kata keyword belum diisi.");
      }
      var daftar = (artikel && artikel.heading) || [];
      var detail = [];
      var diperiksa = 0;
      for (var i = 0; i < daftar.length; i++) {
        var h = daftar[i];
        if (headingStruktural(h, config)) {
          continue;
        }
        diperiksa++;
        var t = normal(h.teks);
        var ada = false;
        for (var j = 0; j < kata.length; j++) {
          if (t.indexOf(kata[j]) !== -1) {
            ada = true;
            break;
          }
        }
        if (!ada) {
          detail.push({
            lokasi: namaLevel(h.level) + " " + h.teks,
            pesan: "Heading tidak memuat salah satu kata keyword.",
            saran: "Sesuaikan heading agar memuat kata: " + kata.join(", ") + "."
          });
        }
      }
      if (!diperiksa) {
        return hasil("lewati", "Tidak ada heading isi yang perlu diperiksa.");
      }
      if (detail.length) {
        return hasil("peringatan", detail.length + " heading tidak memuat kata keyword.", detail);
      }
      return hasil("lulus", "Semua heading isi memuat minimal satu kata keyword.");
    };
  }

  function namaAturan(def, teks) {
    var jenis = def && def.jenis;
    var label = jenis;
    for (var i = 0; i < JENIS.length; i++) {
      if (JENIS[i].jenis === jenis) {
        label = JENIS[i].label;
        break;
      }
    }
    return teks ? label + ": " + teks : label;
  }

  AC.jenisAturanArtikel = JENIS;

  AC.buatAturanDariDefinisi = function (def) {
    if (!def || !def.jenis) {
      return null;
    }
    def = def || {};
    var teks = teksParameter(def);
    var aturan;
    var jenis = def.jenis;

    if (jenis === "heading-tidak-boleh-ada") {
      aturan = aturanTidakBolehAda(def);
    } else if (jenis === "heading-minimal-subheading") {
      aturan = aturanMinimalSubheading(def);
    } else if (jenis === "heading-tanpa-list") {
      aturan = aturanTanpaList(def);
    } else if (jenis === "heading-wajib-ada") {
      aturan = aturanWajibAda(def);
    } else if (jenis === "heading-harus-level") {
      aturan = aturanHarusLevel(def);
    } else if (jenis === "kata-harus-ada-di-heading") {
      aturan = aturanKataDiHeading(def);
    } else {
      return null;
    }

    return {
      id: def.id || "A",
      nama: namaAturan(def, teks || daftarKata(def).join(", ")),
      jenis: "artikel",
      definisi: def,
      jalankan: aturan
    };
  };
})();
