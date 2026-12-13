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

  // Keadaan pratinjau dan pendengar perubahan pengaturan (Tahap 3).
  var pratinjauLebar = "desktop";
  var hasilBarisTerakhir = null;
  var pendengarPengaturan = [];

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
    el.btnLebarPratinjau = $("btn-lebar-pratinjau");
    el.labelLebarPratinjau = $("label-lebar-pratinjau");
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
    beritahuPerubahanPengaturan();
  }

  function terapkanVariabelCss() {
    var akar = document.documentElement.style;
    akar.setProperty("--lebar-artikel-desktop", AC.config.lebarKolom.desktop + "px");
    akar.setProperty("--lebar-artikel-hp", AC.config.lebarKolom.hp + "px");
    akar.setProperty("--font-artikel", AC.config.fontArtikel.keluarga);
    akar.setProperty("--ukuran-font-artikel", AC.config.fontArtikel.ukuran + "px");
    akar.setProperty("--line-height-artikel", String(AC.config.fontArtikel.lineHeight));

    perbaruiLabelPratinjau();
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
    beritahuPerubahanPengaturan();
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

  // ---------- Tampilan hasil sementara (Tahap 2) ----------

  function esc(nilai) {
    return String(nilai).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function tampilkanPesan(pesan) {
    if (!el.isiHasil) {
      return;
    }
    el.isiHasil.className = "kosong";
    el.isiHasil.textContent = pesan;
  }

  // ---------- Tampilan hasil pengukuran baris (Tahap 3) ----------

  function formatEfektif(nilai) {
    if (typeof nilai !== "number" || !isFinite(nilai) || nilai <= 0) {
      return "–";
    }
    return nilai.toFixed(1);
  }

  function labelStatus(status) {
    if (status === "terlalu-pendek") {
      return "terlalu pendek";
    }
    if (status === "terlalu-panjang") {
      return "terlalu panjang";
    }
    if (status === "lewati") {
      return "dilewati";
    }
    return "ok";
  }

  function kelasStatus(status) {
    if (status === "terlalu-pendek" || status === "terlalu-panjang") {
      return "lencana--gagal";
    }
    if (status === "lewati") {
      return "lencana--lewati";
    }
    return "lencana--ok";
  }

  function lencanaStatus(awalan, status) {
    return (
      '<span class="lencana ' + kelasStatus(status) + '">' +
      esc(awalan + ": " + labelStatus(status)) +
      "</span>"
    );
  }

  function kartuRingkasan(label, jumlah) {
    var kelas = jumlah > 0 ? "ringkasan-kartu--masalah" : "ringkasan-kartu--aman";
    return (
      '<div class="ringkasan-kartu ' + kelas + '">' +
      '<span class="ringkasan-kartu__label">' + esc(label) + "</span>" +
      '<span class="ringkasan-kartu__angka">' + esc(jumlah) + "</span>" +
      "</div>"
    );
  }

  function labelMasalah(item) {
    var min = hasilBarisTerakhir ? hasilBarisTerakhir.minBaris : AC.config.minBaris;
    var maks = hasilBarisTerakhir ? hasilBarisTerakhir.maksBaris : AC.config.maksBaris;
    var bagian = [];

    if (item.desktop) {
      if (item.desktop.status === "terlalu-pendek") {
        bagian.push(item.desktop.n + " baris (min " + min + ")");
      } else if (item.desktop.status === "terlalu-panjang") {
        bagian.push(formatEfektif(item.desktop.barisEfektif) + " baris (maks " + maks + ")");
      }
    }
    if (item.hp) {
      if (item.hp.status === "terlalu-pendek") {
        bagian.push("HP " + item.hp.n + " baris (min " + min + ")");
      } else if (item.hp.status === "terlalu-panjang") {
        bagian.push("HP " + formatEfektif(item.hp.barisEfektif) + " baris (maks " + maks + ")");
      }
    }
    return bagian.join("; ");
  }

  function sanitasiPratinjau(root) {
    var buang = root.querySelectorAll("script,style,noscript,template,link,meta");
    for (var i = 0; i < buang.length; i++) {
      if (buang[i].parentNode) {
        buang[i].parentNode.removeChild(buang[i]);
      }
    }

    var semua = root.querySelectorAll("*");
    for (var j = 0; j < semua.length; j++) {
      var elemen = semua[j];
      var atribut = elemen.attributes;
      for (var a = atribut.length - 1; a >= 0; a--) {
        var nama = atribut[a].name.toLowerCase();
        var nilai = atribut[a].value || "";
        if (nama.indexOf("on") === 0) {
          elemen.removeAttribute(atribut[a].name);
          continue;
        }
        if ((nama === "href" || nama === "src" || nama === "xlink:href") && /^\s*javascript:/i.test(nilai)) {
          elemen.removeAttribute(atribut[a].name);
        }
      }
    }
  }

  function perbaruiLabelPratinjau() {
    if (el.labelLebarPratinjau) {
      var lebar = pratinjauLebar === "hp" ? AC.config.lebarKolom.hp : AC.config.lebarKolom.desktop;
      var nama = pratinjauLebar === "hp" ? "HP" : "desktop";
      el.labelLebarPratinjau.textContent = "Lebar " + nama + " (" + lebar + " px)";
    }
    if (el.btnLebarPratinjau) {
      el.btnLebarPratinjau.textContent =
        pratinjauLebar === "hp" ? "Lihat lebar desktop" : "Lihat lebar HP";
    }
  }

  function tampilkanPratinjau(artikel, hasilBaris) {
    if (!el.isiPratinjau) {
      return;
    }
    hasilBarisTerakhir = hasilBaris;

    // Salin DOM hasil parse lalu bersihkan agar aman ditampilkan.
    var klon = artikel.dom.cloneNode(true);
    sanitasiPratinjau(klon);

    // Tandai tiap <p> dengan indeks paragraf dari parser (urutan dokumen sama).
    var daftarP = klon.querySelectorAll("p");
    for (var i = 0; i < daftarP.length && i < artikel.paragraf.length; i++) {
      daftarP[i].setAttribute("data-p", String(artikel.paragraf[i].indeks));
    }

    var peta = {};
    var daftarHasil = hasilBaris.paragraf || [];
    for (var j = 0; j < daftarHasil.length; j++) {
      peta[daftarHasil[j].indeks] = daftarHasil[j];
    }

    var wadah = document.createElement("div");
    wadah.className = "pratinjau-wadah";

    var div = document.createElement("div");
    div.className = "pratinjau-artikel" + (pratinjauLebar === "hp" ? " pratinjau-artikel--hp" : "");
    div.innerHTML = klon.innerHTML;

    // Tandai paragraf bermasalah dan sisipkan label kecil di atasnya.
    var parasPratinjau = div.querySelectorAll("p[data-p]");
    for (var k = 0; k < parasPratinjau.length; k++) {
      var pEl = parasPratinjau[k];
      var indeks = parseInt(pEl.getAttribute("data-p"), 10);
      var item = peta[indeks];
      if (!item || !item.masalah) {
        continue;
      }
      pEl.classList.add("paragraf--masalah");
      var label = document.createElement("span");
      label.className = "label-masalah";
      label.textContent = "P" + indeks + ": " + labelMasalah(item);
      if (pEl.parentNode) {
        pEl.parentNode.insertBefore(label, pEl);
      }
    }

    wadah.appendChild(div);
    el.isiPratinjau.className = "";
    el.isiPratinjau.innerHTML = "";
    el.isiPratinjau.appendChild(wadah);

    if (el.btnLebarPratinjau) {
      el.btnLebarPratinjau.disabled = false;
    }
    perbaruiLabelPratinjau();
  }

  function gulirKeParagraf(indeks) {
    if (!el.isiPratinjau) {
      return;
    }
    var target = el.isiPratinjau.querySelector('[data-p="' + indeks + '"]');
    if (!target) {
      return;
    }
    if (typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    target.classList.add("paragraf--sorot");
    window.setTimeout(function () {
      target.classList.remove("paragraf--sorot");
    }, 1600);
  }

  // ---------- Tampilan hasil aturan (Tahap 4) ----------

  function labelAturanStatus(status) {
    var peta = {
      lulus: "LULUS",
      gagal: "GAGAL",
      peringatan: "PERINGATAN",
      lewati: "DILEWATI"
    };
    return peta[status] || "DILEWATI";
  }

  function kelasAturanStatus(status) {
    if (status === "gagal") {
      return "gagal";
    }
    if (status === "peringatan") {
      return "peringatan";
    }
    if (status === "lulus") {
      return "lulus";
    }
    return "lewati";
  }

  function statusUrut(status) {
    if (status === "gagal") {
      return 0;
    }
    if (status === "peringatan") {
      return 1;
    }
    if (status === "lewati") {
      return 2;
    }
    return 3;
  }

  function kartuHitungAturan(label, jumlah, kelas) {
    return (
      '<div class="ringkasan-kartu ringkasan-kartu--' + kelas + '">' +
      '<span class="ringkasan-kartu__label">' + esc(label) + "</span>" +
      '<span class="ringkasan-kartu__angka">' + esc(jumlah) + "</span>" +
      "</div>"
    );
  }

  function buatKartuAturan(item) {
    var kelas = kelasAturanStatus(item.status);
    var html = '<details class="aturan-kartu aturan-kartu--' + kelas + '"' +
      (item.status === "gagal" ? " open" : "") + ">";
    html += '<summary class="aturan-kartu__kepala">';
    html += '<span class="status-lencana status-lencana--' + kelas + '">' +
      labelAturanStatus(item.status) + "</span>";
    html += '<span class="aturan-kartu__id">' + esc(item.id) + "</span>";
    html += '<span class="aturan-kartu__nama">' + esc(item.nama) + "</span>";
    html += '<span class="aturan-kartu__ringkas">' + esc(item.ringkasan || "") + "</span>";
    html += "</summary>";
    html += '<div class="aturan-kartu__isi">';

    var detail = item.detail || [];
    if (detail.length) {
      html += '<ul class="aturan-detail">';
      for (var i = 0; i < detail.length; i++) {
        var d = detail[i] || {};
        var lokasi = d.lokasi || item.id;
        html += '<li class="aturan-detail__item">';
        if (d.gulirParagraf) {
          html += '<div class="aturan-detail__lokasi"><button type="button" class="tautan-paragraf" data-gulir-p="' +
            d.gulirParagraf + '">' + esc(lokasi) + "</button></div>";
        } else {
          html += '<div class="aturan-detail__lokasi">' + esc(lokasi) + "</div>";
        }
        if (d.pesan) {
          html += '<div class="aturan-detail__pesan">' + esc(d.pesan) + "</div>";
        }
        if (d.saran) {
          html += '<div class="aturan-detail__saran">Saran: ' + esc(d.saran) + "</div>";
        }
        html += "</li>";
      }
      html += "</ul>";
    } else {
      html += '<p class="aturan-kartu__kosong">Tidak ada detail masalah.</p>';
    }

    if (item.checklist && item.checklist.length) {
      html += '<div class="aturan-checklist">';
      html += '<div class="aturan-checklist__judul">Checklist manual</div>';
      for (var j = 0; j < item.checklist.length; j++) {
        html += '<label><input type="checkbox" /> <span>' + esc(item.checklist[j]) + "</span></label>";
      }
      html += "</div>";
    }

    html += "</div></details>";
    return html;
  }

  function buatDiagnostikBaris(hasilBaris) {
    var ring = hasilBaris.ringkasan || {
      desktop: { terlaluPendek: 0, terlaluPanjang: 0 },
      hp: { terlaluPendek: 0, terlaluPanjang: 0 }
    };
    var html = "";
    html +=
      '<p class="diagnostik__catatan">Pengukuran: desktop ' + esc(hasilBaris.lebarDesktop) +
      " px, HP " + esc(hasilBaris.lebarHP) + " px. Ambang: min " +
      esc(hasilBaris.minBaris) + " baris, maks " + esc(hasilBaris.maksBaris) +
      " baris efektif.</p>";

    html += '<div class="ringkasan-baris">';
    html += kartuRingkasan("Terlalu pendek · desktop", ring.desktop.terlaluPendek);
    html += kartuRingkasan("Terlalu panjang · desktop", ring.desktop.terlaluPanjang);
    html += kartuRingkasan("Terlalu pendek · HP", ring.hp.terlaluPendek);
    html += kartuRingkasan("Terlalu panjang · HP", ring.hp.terlaluPanjang);
    html += "</div>";

    html += '<h3 class="diagnostik__subjudul">Diagnostik baris per paragraf</h3>';
    html += '<div class="tabel-baris__wadah"><table class="tabel-baris"><thead><tr>';
    html += "<th>No</th><th>Heading induk</th><th>50 karakter pertama</th>";
    html += "<th>Baris desktop</th><th>Baris HP</th><th>Baris efektif (D / H)</th><th>Status</th>";
    html += "</tr></thead><tbody>";

    var paras = hasilBaris.paragraf || [];
    if (!paras.length) {
      html += '<tr><td colspan="7" class="tabel-baris__kosong">Tidak ada paragraf.</td></tr>';
    } else {
      for (var i = 0; i < paras.length; i++) {
        var it = paras[i];
        var nomor = it.masalah
          ? '<button type="button" class="tautan-paragraf" data-gulir-p="' + it.indeks +
            '" title="Gulir ke paragraf">P' + it.indeks + "</button>"
          : "P" + esc(it.indeks);
        var heading = it.headingInduk && it.headingInduk.teks ? it.headingInduk.teks : "Opening";
        var cuplikan = it.cuplikan || "";
        if ((it.teks || "").length > 50) {
          cuplikan += "…";
        }
        var statusSel =
          lencanaStatus("D", it.desktop && it.desktop.status) +
          lencanaStatus("H", it.hp && it.hp.status);

        html += '<tr class="' + (it.masalah ? "baris--masalah" : "") + '">';
        html += '<td class="tabel-baris__no">' + nomor + "</td>";
        html += "<td>" + esc(heading) + "</td>";
        html += '<td class="tabel-baris__cuplikan">' + esc(cuplikan || "—") + "</td>";
        html += '<td class="angka">' + esc(it.desktop ? it.desktop.n : "–") + "</td>";
        html += '<td class="angka">' + esc(it.hp ? it.hp.n : "–") + "</td>";
        html +=
          '<td class="angka">' + esc(formatEfektif(it.desktop && it.desktop.barisEfektif)) +
          " / " + esc(formatEfektif(it.hp && it.hp.barisEfektif)) + "</td>";
        html += '<td class="tabel-baris__status">' + statusSel + "</td>";
        html += "</tr>";
      }
    }

    html += "</tbody></table></div>";
    html +=
      '<details class="diagnostik__dokumen">' +
      "<summary>Lihat HTML hasil wpautop</summary>" +
      '<pre class="diagnostik__kode"></pre>' +
      "</details>";
    return html;
  }

  function tampilkanHasil(artikel, hasilBaris, hasilAturan) {
    if (!el.isiHasil) {
      return;
    }
    hasilBaris = hasilBaris || {};
    hasilAturan = hasilAturan || [];

    var hitung = { lulus: 0, gagal: 0, peringatan: 0, lewati: 0 };
    for (var i = 0; i < hasilAturan.length; i++) {
      var status = hasilAturan[i].status;
      if (hitung[status] === undefined) {
        status = "lewati";
      }
      hitung[status]++;
    }

    var jumlahKata = AC.hitungKata(artikel);
    var labelMode = artikel.mode === "wordpress-text"
      ? "Teks WordPress (wpautop)"
      : "HTML siap pakai";
    var siap = hitung.gagal === 0;

    var html = '<div class="hasil-aturan">';
    html += '<div class="banner-status ' + (siap ? "banner-status--siap" : "banner-status--belum") + '">';
    html += '<div class="banner-status__judul">' +
      (siap ? "Siap terbit" : "Belum siap, " + hitung.gagal + " masalah") + "</div>";
    html += '<div class="banner-status__sub">' + esc(hitung.lulus) + " lulus · " +
      esc(hitung.peringatan) + " peringatan · " + esc(hitung.lewati) + " dilewati</div>";
    html += "</div>";

    html +=
      '<p class="diagnostik__catatan">Mode: ' + esc(labelMode) +
      " · " + esc(jumlahKata) + " kata · " + esc(artikel.paragraf.length) +
      " paragraf · " + esc(artikel.gambar.length) + " gambar · " +
      esc(artikel.link.length) + " tautan</p>";

    html += '<div class="ringkasan-atas">';
    html += kartuHitungAturan("Lulus", hitung.lulus, "lulus");
    html += kartuHitungAturan("Gagal", hitung.gagal, "gagal");
    html += kartuHitungAturan("Peringatan", hitung.peringatan, "peringatan");
    html += kartuHitungAturan("Dilewati", hitung.lewati, "lewati");
    html += "</div>";

    html += '<h3 class="diagnostik__subjudul">Daftar aturan</h3>';
    if (!hasilAturan.length) {
      html += '<p class="diagnostik__catatan">Belum ada aturan yang dijalankan.</p>';
    } else {
      var urut = [];
      for (var j = 0; j < hasilAturan.length; j++) {
        urut.push({ item: hasilAturan[j], posisi: j });
      }
      urut.sort(function (a, b) {
        var beda = statusUrut(a.item.status) - statusUrut(b.item.status);
        return beda !== 0 ? beda : a.posisi - b.posisi;
      });
      html += '<div class="aturan-daftar">';
      for (var k = 0; k < urut.length; k++) {
        html += buatKartuAturan(urut[k].item);
      }
      html += "</div>";
    }

    html += '<details class="diagnostik-lipat">';
    html += "<summary>Diagnostik (pengukuran baris &amp; HTML)</summary>";
    html += '<div class="diagnostik-lipat__isi">';
    html += buatDiagnostikBaris(hasilBaris);
    html += "</div></details>";
    html += "</div>";

    el.isiHasil.className = "";
    el.isiHasil.innerHTML = html;

    var kode = el.isiHasil.querySelector(".diagnostik__kode");
    if (kode) {
      kode.textContent = artikel.htmlAkhir;
    }

    tampilkanPratinjau(artikel, hasilBaris);
  }

  // ---------- Pendengar perubahan pengaturan ----------

  function beritahuPerubahanPengaturan() {
    for (var i = 0; i < pendengarPengaturan.length; i++) {
      try {
        pendengarPengaturan[i]();
      } catch (e) {
        console.warn("[Artikel Checker] Pendengar pengaturan gagal:", e);
      }
    }
  }

  function onPengaturanBerubah(fn) {
    if (typeof fn === "function") {
      pendengarPengaturan.push(fn);
    }
  }

  function pasangTogglePratinjau() {
    if (!el.btnLebarPratinjau) {
      return;
    }
    el.btnLebarPratinjau.addEventListener("click", function () {
      pratinjauLebar = pratinjauLebar === "hp" ? "desktop" : "hp";
      var div = el.isiPratinjau
        ? el.isiPratinjau.querySelector(".pratinjau-artikel")
        : null;
      if (div) {
        if (pratinjauLebar === "hp") {
          div.classList.add("pratinjau-artikel--hp");
        } else {
          div.classList.remove("pratinjau-artikel--hp");
        }
      }
      perbaruiLabelPratinjau();
    });
  }

  function pasangKlikHasil() {
    if (!el.isiHasil) {
      return;
    }
    el.isiHasil.addEventListener("click", function (e) {
      var target = e.target;
      var pemicu = target && target.closest ? target.closest("[data-gulir-p]") : null;
      if (!pemicu) {
        return;
      }
      var indeks = parseInt(pemicu.getAttribute("data-gulir-p"), 10);
      if (!isNaN(indeks)) {
        gulirKeParagraf(indeks);
      }
    });
  }

  // ---------- Inisialisasi ----------

  function init() {
    ambilSemuaElemen();
    muatPengaturan();
    terapkanPengaturanKeForm();
    terapkanVariabelCss();
    pasangPendengarPengaturan();
    pasangTogglePengaturan();
    pasangTogglePratinjau();
    pasangKlikHasil();
  }

  AC.ui = {
    init: init,
    bacaInput: bacaInput,
    kosongkanArtikel: kosongkanArtikel,
    terapkanVariabelCss: terapkanVariabelCss,
    tampilkanPesan: tampilkanPesan,
    tampilkanHasil: tampilkanHasil,
    tampilkanPratinjau: tampilkanPratinjau,
    gulirKeParagraf: gulirKeParagraf,
    onPengaturanBerubah: onPengaturanBerubah
  };
})();
