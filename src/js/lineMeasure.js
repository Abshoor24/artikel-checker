/*
 * lineMeasure.js
 * Mengukur jumlah baris visual per paragraf memakai Range.getClientRects().
 * Inilah inti penyelesaian masalah "di kode 2 baris, di website 1 baris".
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  var kontainer = null;

  function ambilGaya(gaya) {
    gaya = gaya || {};
    var f = (AC.config && AC.config.fontArtikel) || {};
    return {
      keluarga: gaya.keluarga || f.keluarga || "system-ui, Arial, sans-serif",
      ukuran: typeof gaya.ukuran === "number" ? gaya.ukuran : (typeof f.ukuran === "number" ? f.ukuran : 16),
      lineHeight: gaya.lineHeight || f.lineHeight || 1.7,
      wordBreak: gaya.wordBreak || "normal",
      overflowWrap: gaya.overflowWrap || "break-word"
    };
  }

  function ambilHtml(paragraf) {
    if (typeof paragraf === "string") {
      return paragraf;
    }
    if (!paragraf) {
      return "";
    }
    if (typeof paragraf.html === "string") {
      return paragraf.html;
    }
    if (paragraf.elemen && typeof paragraf.elemen.innerHTML === "string") {
      return paragraf.elemen.innerHTML;
    }
    if (typeof paragraf.innerHTML === "string") {
      return paragraf.innerHTML;
    }
    return "";
  }

  function ambilLebar(config) {
    config = config || AC.config || {};
    var lk = config.lebarKolom || {};
    var desktop = typeof lk.desktop === "number"
      ? lk.desktop
      : (typeof config.lebarDesktop === "number" ? config.lebarDesktop : 700);
    var hp = typeof lk.hp === "number"
      ? lk.hp
      : (typeof config.lebarHP === "number" ? config.lebarHP : 340);
    return { desktop: desktop, hp: hp };
  }

  function buatKontainer() {
    var k = document.createElement("div");
    k.className = "ac-pengukur-baris";
    document.body.appendChild(k);
    return k;
  }

  function pastikanKontainer() {
    if (!kontainer || !kontainer.parentNode) {
      kontainer = buatKontainer();
    }
    return kontainer;
  }

  function hapusKontainer() {
    if (kontainer && kontainer.parentNode) {
      kontainer.parentNode.removeChild(kontainer);
    }
    kontainer = null;
  }

  function terapkanGayaKontainer(k, lebarPx, gaya) {
    var st = k.style;
    st.position = "absolute";
    st.left = "-99999px";
    st.top = "0";
    st.visibility = "hidden";
    st.boxSizing = "content-box";
    st.width = lebarPx + "px";
    st.padding = "0";
    st.margin = "0";
    st.border = "0";
    st.fontFamily = gaya.keluarga;
    st.fontSize = gaya.ukuran + "px";
    st.lineHeight = String(gaya.lineHeight);
    st.wordBreak = gaya.wordBreak;
    st.overflowWrap = gaya.overflowWrap;
    st.whiteSpace = "normal";
  }

  // Ukur satu paragraf pada lebar tertentu. Kembalikan { n, fill, barisEfektif }.
  function sumberLokal(nilai) {
    return /^(data:|blob:)/i.test(String(nilai || "").trim());
  }

  function cegahMuatJaringan(root) {
    if (!root || !root.querySelectorAll) {
      return;
    }
    var daftar = root.querySelectorAll("img,iframe,embed,object,video,audio,source,track");
    for (var i = 0; i < daftar.length; i++) {
      var elemen = daftar[i];
      ["src", "srcset", "data-src", "data-srcset", "poster", "data"].forEach(function (nama) {
        var nilai = elemen.getAttribute && elemen.getAttribute(nama);
        if (nilai && !sumberLokal(nilai)) {
          elemen.removeAttribute(nama);
        }
      });
      var gaya = elemen.getAttribute && elemen.getAttribute("style");
      if (gaya && /url\s*\(/i.test(gaya)) {
        elemen.removeAttribute("style");
      }
    }
  }

  function ukurBaris(paragraf, lebarPx, gaya) {
    var lebar = typeof lebarPx === "number" && lebarPx > 0 ? lebarPx : 700;
    var g = ambilGaya(gaya);
    var k = pastikanKontainer();
    terapkanGayaKontainer(k, lebar, g);

    var p = document.createElement("p");
    p.style.margin = "0";
    p.style.padding = "0";
    p.style.border = "0";
    p.innerHTML = ambilHtml(paragraf);
    cegahMuatJaringan(p);
    k.appendChild(p);

    var hasil = { n: 0, fill: 0, barisEfektif: 0 };
    try {
      var range = document.createRange();
      range.selectNodeContents(p);
      var rects = range.getClientRects();
      var baris = [];

      for (var i = 0; i < rects.length; i++) {
        var r = rects[i];
        // Lewati kotak kosong (mis. sisa <br>) agar tidak menambah jumlah baris.
        if (!r || r.width <= 0) {
          continue;
        }
        var terakhir = baris.length ? baris[baris.length - 1] : null;
        if (terakhir && Math.abs(r.top - terakhir.top) <= 2) {
          if (r.right > terakhir.kanan) {
            terakhir.kanan = r.right;
          }
        } else {
          baris.push({ top: r.top, kanan: r.right });
        }
      }

      var n = baris.length;
      var kiri = k.getBoundingClientRect().left;
      var kananTerakhir = n ? baris[n - 1].kanan : kiri;
      var fill = n ? (kananTerakhir - kiri) / lebar : 0;
      if (fill < 0) {
        fill = 0;
      } else if (fill > 1) {
        fill = 1;
      }

      hasil.n = n;
      hasil.fill = fill;
      hasil.barisEfektif = n ? (n - 1) + fill : 0;
    } finally {
      if (p.parentNode) {
        p.parentNode.removeChild(p);
      }
    }

    return hasil;
  }

  // Klasifikasi satu hasil ukur.
  function nilaiBaris(hasil, config) {
    if (!hasil || hasil.status === "lewati" || hasil.dalamBlokKhusus) {
      return "lewati";
    }
    config = config || AC.config || {};
    var min = typeof config.minBaris === "number" ? config.minBaris : 2;
    var maks = typeof config.maksBaris === "number" ? config.maksBaris : 3.5;
    if (hasil.n < min) {
      return "terlalu-pendek";
    }
    if (hasil.barisEfektif > maks) {
      return "terlalu-panjang";
    }
    return "ok";
  }

  function tambahRingkasan(ringkasan, status) {
    if (status === "terlalu-pendek") {
      ringkasan.terlaluPendek++;
    } else if (status === "terlalu-panjang") {
      ringkasan.terlaluPanjang++;
    } else if (status === "lewati") {
      ringkasan.lewati++;
    } else {
      ringkasan.ok++;
    }
  }

  // Ukur semua paragraf pada dua lebar (desktop & HP).
  function ukurSemua(artikel, config) {
    config = config || AC.config || {};
    var lebar = ambilLebar(config);
    var gaya = ambilGaya(config.fontArtikel);
    var daftarParagraf = (artikel && artikel.paragraf) || [];
    var data = [];
    var ringkasan = {
      desktop: { terlaluPendek: 0, terlaluPanjang: 0, ok: 0, lewati: 0 },
      hp: { terlaluPendek: 0, terlaluPanjang: 0, ok: 0, lewati: 0 }
    };

    try {
      for (var i = 0; i < daftarParagraf.length; i++) {
        var p = daftarParagraf[i];
        var item = {
          indeks: p.indeks,
          headingInduk: p.headingInduk || null,
          teks: p.teks || "",
          cuplikan: String(p.teks || "").slice(0, 50),
          dalamBlokKhusus: !!p.dalamBlokKhusus,
          desktop: null,
          hp: null,
          status: "lewati",
          masalah: false
        };

        if (p.dalamBlokKhusus) {
          item.desktop = { n: 0, fill: 0, barisEfektif: 0, status: "lewati", alasan: "blok khusus" };
          item.hp = { n: 0, fill: 0, barisEfektif: 0, status: "lewati", alasan: "blok khusus" };
        } else if (!String(p.teks || "").trim()) {
          item.desktop = { n: 0, fill: 0, barisEfektif: 0, status: "lewati", alasan: "tanpa teks" };
          item.hp = { n: 0, fill: 0, barisEfektif: 0, status: "lewati", alasan: "tanpa teks" };
        } else {
          var d = ukurBaris(p, lebar.desktop, gaya);
          d.status = nilaiBaris(d, config);
          var h = ukurBaris(p, lebar.hp, gaya);
          h.status = nilaiBaris(h, config);
          item.desktop = d;
          item.hp = h;
          item.status = d.status;
          item.masalah =
            d.status === "terlalu-pendek" || d.status === "terlalu-panjang" ||
            h.status === "terlalu-pendek" || h.status === "terlalu-panjang";
        }

        data.push(item);
        tambahRingkasan(ringkasan.desktop, item.desktop.status);
        tambahRingkasan(ringkasan.hp, item.hp.status);
      }
    } finally {
      hapusKontainer();
    }

    return {
      lebarDesktop: lebar.desktop,
      lebarHP: lebar.hp,
      minBaris: typeof config.minBaris === "number" ? config.minBaris : 2,
      maksBaris: typeof config.maksBaris === "number" ? config.maksBaris : 3.5,
      paragraf: data,
      ringkasan: ringkasan
    };
  }

  // Versi async: tunggu font siap dulu sebelum mengukur.
  function ukurSemuaAsync(artikel, config) {
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
      return document.fonts.ready.then(function () {
        return ukurSemua(artikel, config);
      });
    }
    return Promise.resolve(ukurSemua(artikel, config));
  }

  AC.ukurBaris = ukurBaris;
  AC.ukurSemua = ukurSemua;
  AC.ukurSemuaAsync = ukurSemuaAsync;
  AC.nilaiBaris = nilaiBaris;
})();
