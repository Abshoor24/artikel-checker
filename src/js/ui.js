/*
 * ui.js
 * Mengatur antarmuka: pengisian dan penyimpanan Pengaturan, panel lipat,
 * pembacaan input artikel + metadata, serta keadaan kosong panel hasil/pratinjau.
 * Tahap 1: belum ada logika pengecekan.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  // Simpan referensi elemen setelah init().
  var el = {};

  function $(id) {
    return document.getElementById(id);
  }

  function angka(nilai, cadangan) {
    var n = parseFloat(nilai);
    return isNaN(n) ? cadangan : n;
  }

  function ambilSemuaElemen() {
    el.modeInput = $("mode-input");
    el.teksArtikel = $("teks-artikel");

    el.keyword = $("meta-keyword");
    el.internalLink = $("meta-internal-link");
    el.namaMesin = $("meta-nama-mesin");
    el.tag = $("meta-tag");
    el.kategoriProses = $("meta-kategori-proses");
    el.kategoriWawasan = $("meta-kategori-wawasan");
    el.kategoriLain = $("meta-kategori-lain");
    el.gambarUnggulan = $("meta-gambar-unggulan");
    el.captionUnggulan = $("meta-caption-unggulan");

    el.lebarDesktop = $("set-lebar-desktop");
    el.lebarHp = $("set-lebar-hp");
    el.ukuranFont = $("set-ukuran-font");
    el.lineHeight = $("set-line-height");
    el.jenisFont = $("set-jenis-font");
    el.btnResetPengaturan = $("btn-reset-pengaturan");

    el.togglePengaturan = $("toggle-pengaturan");
    el.isiPengaturan = $("isi-pengaturan");

    el.isiHasil = $("isi-hasil");
    el.isiPratinjau = $("isi-pratinjau");
  }

  // ---------- Pengaturan ----------

  function muatPengaturan() {
    try {
      var teks = localStorage.getItem(AC.config.kunciPenyimpanan);
      if (!teks) {
        return;
      }
      var tersimpan = JSON.parse(teks);
      if (!tersimpan) {
        return;
      }
      if (tersimpan.lebarKolom) {
        if (typeof tersimpan.lebarKolom.desktop === "number") {
          AC.config.lebarKolom.desktop = tersimpan.lebarKolom.desktop;
        }
        if (typeof tersimpan.lebarKolom.hp === "number") {
          AC.config.lebarKolom.hp = tersimpan.lebarKolom.hp;
        }
      }
      if (tersimpan.fontArtikel) {
        if (typeof tersimpan.fontArtikel.keluarga === "string") {
          AC.config.fontArtikel.keluarga = tersimpan.fontArtikel.keluarga;
        }
        if (typeof tersimpan.fontArtikel.ukuran === "number") {
          AC.config.fontArtikel.ukuran = tersimpan.fontArtikel.ukuran;
        }
        if (typeof tersimpan.fontArtikel.lineHeight === "number") {
          AC.config.fontArtikel.lineHeight = tersimpan.fontArtikel.lineHeight;
        }
      }
    } catch (e) {
      console.warn("[Artikel Checker] Gagal memuat pengaturan:", e);
    }
  }

  function simpanPengaturan() {
    try {
      var data = {
        lebarKolom: {
          desktop: AC.config.lebarKolom.desktop,
          hp: AC.config.lebarKolom.hp
        },
        fontArtikel: {
          keluarga: AC.config.fontArtikel.keluarga,
          ukuran: AC.config.fontArtikel.ukuran,
          lineHeight: AC.config.fontArtikel.lineHeight
        }
      };
      localStorage.setItem(AC.config.kunciPenyimpanan, JSON.stringify(data));
    } catch (e) {
      console.warn("[Artikel Checker] Gagal menyimpan pengaturan:", e);
    }
  }

  function terapkanPengaturanKeForm() {
    if (el.lebarDesktop) {
      el.lebarDesktop.value = AC.config.lebarKolom.desktop;
    }
    if (el.lebarHp) {
      el.lebarHp.value = AC.config.lebarKolom.hp;
    }
    if (el.ukuranFont) {
      el.ukuranFont.value = AC.config.fontArtikel.ukuran;
    }
    if (el.lineHeight) {
      el.lineHeight.value = AC.config.fontArtikel.lineHeight;
    }
    if (el.jenisFont) {
      el.jenisFont.value = AC.config.fontArtikel.keluarga;
    }
  }

  function bacaPengaturanDariForm() {
    AC.config.lebarKolom.desktop = angka(el.lebarDesktop.value, AC.config.lebarKolom.desktop);
    AC.config.lebarKolom.hp = angka(el.lebarHp.value, AC.config.lebarKolom.hp);
    AC.config.fontArtikel.ukuran = angka(el.ukuranFont.value, AC.config.fontArtikel.ukuran);
    AC.config.fontArtikel.lineHeight = angka(el.lineHeight.value, AC.config.fontArtikel.lineHeight);
    AC.config.fontArtikel.keluarga = el.jenisFont.value || AC.config.fontArtikel.keluarga;

    terapkanVariabelCss();
    simpanPengaturan();
  }

  function terapkanVariabelCss() {
    var akar = document.documentElement.style;
    akar.setProperty("--lebar-artikel-desktop", AC.config.lebarKolom.desktop + "px");
    akar.setProperty("--lebar-artikel-hp", AC.config.lebarKolom.hp + "px");
    akar.setProperty("--font-artikel", AC.config.fontArtikel.keluarga);
    akar.setProperty("--ukuran-font-artikel", AC.config.fontArtikel.ukuran + "px");
    akar.setProperty("--line-height-artikel", String(AC.config.fontArtikel.lineHeight));
  }

  function kembalikanDefault() {
    AC.config.lebarKolom.desktop = AC.configBawaan.lebarKolom.desktop;
    AC.config.lebarKolom.hp = AC.configBawaan.lebarKolom.hp;
    AC.config.fontArtikel.keluarga = AC.configBawaan.fontArtikel.keluarga;
    AC.config.fontArtikel.ukuran = AC.configBawaan.fontArtikel.ukuran;
    AC.config.fontArtikel.lineHeight = AC.configBawaan.fontArtikel.lineHeight;

    terapkanPengaturanKeForm();
    terapkanVariabelCss();
    simpanPengaturan();
  }

  function pasangPendengarPengaturan() {
    var daftar = [el.lebarDesktop, el.lebarHp, el.ukuranFont, el.lineHeight, el.jenisFont];
    daftar.forEach(function (input) {
      if (!input) {
        return;
      }
      input.addEventListener("input", bacaPengaturanDariForm);
      input.addEventListener("change", bacaPengaturanDariForm);
    });

    if (el.btnResetPengaturan) {
      el.btnResetPengaturan.addEventListener("click", kembalikanDefault);
    }
  }

  function pasangTogglePengaturan() {
    if (!el.togglePengaturan || !el.isiPengaturan) {
      return;
    }
    el.togglePengaturan.addEventListener("click", function () {
      var sedangTerbuka = el.togglePengaturan.getAttribute("aria-expanded") === "true";
      var terbukaBaru = !sedangTerbuka;
      el.togglePengaturan.setAttribute("aria-expanded", String(terbukaBaru));
      el.isiPengaturan.hidden = !terbukaBaru;
    });
  }

  // ---------- Input artikel + metadata ----------

  function bacaInput() {
    var tagMentah = el.tag ? el.tag.value : "";
    var daftarTag = tagMentah
      .split(/[\n,]+/)
      .map(function (t) {
        return t.trim();
      })
      .filter(function (t) {
        return t.length > 0;
      });

    var kategori = [];
    if (el.kategoriProses && el.kategoriProses.checked) {
      kategori.push("Proses");
    }
    if (el.kategoriWawasan && el.kategoriWawasan.checked) {
      kategori.push("Wawasan Produk");
    }
    var kategoriLain = el.kategoriLain ? el.kategoriLain.value.trim() : "";
    if (kategoriLain) {
      kategori
        .concat(
          kategoriLain
            .split(",")
            .map(function (k) {
              return k.trim();
            })
            .filter(function (k) {
              return k.length > 0;
            })
        )
        .forEach(function (k) {
          if (kategori.indexOf(k) === -1) {
            kategori.push(k);
          }
        });
    }

    return {
      teks: el.teksArtikel ? el.teksArtikel.value : "",
      modeInput: el.modeInput ? el.modeInput.value : "otomatis",
      metadata: {
        keyword: el.keyword ? el.keyword.value.trim() : "",
        internalLink: el.internalLink ? el.internalLink.value.trim() : "",
        namaMesin: el.namaMesin ? el.namaMesin.value.trim() : "",
        tag: daftarTag,
        kategori: kategori,
        gambarUnggulan: el.gambarUnggulan ? el.gambarUnggulan.value.trim() : "",
        captionUnggulan: el.captionUnggulan ? el.captionUnggulan.value.trim() : ""
      },
      pengaturan: {
        lebarKolom: {
          desktop: AC.config.lebarKolom.desktop,
          hp: AC.config.lebarKolom.hp
        },
        fontArtikel: {
          keluarga: AC.config.fontArtikel.keluarga,
          ukuran: AC.config.fontArtikel.ukuran,
          lineHeight: AC.config.fontArtikel.lineHeight
        }
      }
    };
  }

  function kosongkanArtikel() {
    if (el.teksArtikel) {
      el.teksArtikel.value = "";
      el.teksArtikel.focus();
    }
  }

  // ---------- Inisialisasi ----------

  function init() {
    ambilSemuaElemen();
    muatPengaturan();
    terapkanPengaturanKeForm();
    terapkanVariabelCss();
    pasangPendengarPengaturan();
    pasangTogglePengaturan();
  }

  AC.ui = {
    init: init,
    bacaInput: bacaInput,
    kosongkanArtikel: kosongkanArtikel,
    terapkanVariabelCss: terapkanVariabelCss
  };
})();
