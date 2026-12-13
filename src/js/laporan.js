/*
 * laporan.js
 * Membuat laporan teks/HTML, menyalin dan mengunduh laporan, serta menyimpan
 * riwayat pemeriksaan terakhir di localStorage.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  var KUNCI_CEK_MANUAL = ["gambar", "cta", "tag", "topik"];
  var kesalahanTerakhir = "";

  function catatKesalahan(pesan, e) {
    kesalahanTerakhir = pesan;
    console.warn("[Artikel Checker] " + pesan, e);
  }

  function ambilKesalahan() {
    var pesan = kesalahanTerakhir;
    kesalahanTerakhir = "";
    return pesan;
  }

  function esc(nilai) {
    return String(nilai === undefined || nilai === null ? "" : nilai).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function duaAngka(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatWaktu(nilai) {
    var d = nilai instanceof Date ? nilai : new Date(nilai || Date.now());
    if (isNaN(d.getTime())) {
      return "–";
    }
    return (
      duaAngka(d.getDate()) + "/" + duaAngka(d.getMonth() + 1) + "/" + d.getFullYear() +
      " " + duaAngka(d.getHours()) + ":" + duaAngka(d.getMinutes())
    );
  }

  function formatKB(nilai) {
    var n = Number(nilai);
    if (!isFinite(n) || n < 0) {
      return "–";
    }
    var angka = n.toFixed(1).replace(/\.0$/, "").replace(".", ",");
    return angka + " KB";
  }

  function labelStatus(status) {
    var peta = {
      lulus: "LULUS",
      gagal: "GAGAL",
      peringatan: "PERINGATAN",
      lewati: "DILEWATI"
    };
    return peta[status] || "DILEWATI";
  }

  function kelasStatus(status) {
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

  function hitungStatus(hasilAturan) {
    var hitung = { lulus: 0, gagal: 0, peringatan: 0, lewati: 0 };
    var daftar = Array.isArray(hasilAturan) ? hasilAturan : [];
    for (var i = 0; i < daftar.length; i++) {
      var status = daftar[i] && daftar[i].status;
      if (hitung[status] === undefined) {
        status = "lewati";
      }
      hitung[status]++;
    }
    return hitung;
  }

  function ringkasanCekManual(meta) {
    var nilai = meta && meta.cekManual;
    var ada = !!(nilai && typeof nilai === "object");
    var terisi = 0;
    for (var i = 0; i < KUNCI_CEK_MANUAL.length; i++) {
      if (nilai && nilai[KUNCI_CEK_MANUAL[i]]) {
        terisi++;
      }
    }
    return {
      ada: ada,
      nilai: nilai || {},
      total: KUNCI_CEK_MANUAL.length,
      terisi: terisi,
      lengkap: !ada || terisi === KUNCI_CEK_MANUAL.length
    };
  }

  function statusAkhir(hitung, cek) {
    var siap = hitung.gagal === 0 && cek.lengkap;
    var jumlahMasalah = hitung.gagal + (cek.lengkap ? 0 : cek.total - cek.terisi);
    return {
      siap: siap,
      jumlahMasalah: jumlahMasalah,
      label: siap ? "Siap terbit" : "Belum siap, " + jumlahMasalah + " masalah"
    };
  }

  function urutkanAturan(hasilAturan) {
    var urut = [];
    var daftar = Array.isArray(hasilAturan) ? hasilAturan : [];
    for (var i = 0; i < daftar.length; i++) {
      urut.push({ item: daftar[i], posisi: i });
    }
    urut.sort(function (a, b) {
      var beda = statusUrut(a.item && a.item.status) - statusUrut(b.item && b.item.status);
      return beda !== 0 ? beda : a.posisi - b.posisi;
    });
    var hasil = [];
    for (var j = 0; j < urut.length; j++) {
      hasil.push(urut[j].item);
    }
    return hasil;
  }

  function labelMode(artikel) {
    if (!artikel) {
      return "HTML siap pakai";
    }
    if (artikel.mode === "wordpress-text") {
      return "Teks WordPress (wpautop)";
    }
    if (artikel.mode === "html-campuran") {
      return "Otomatis campuran (wpautop)";
    }
    return "HTML siap pakai";
  }

  function dataLaporan(artikel, hasilAturan, meta, hasilBaris, waktu) {
    meta = meta || {};
    var hitung = hitungStatus(hasilAturan);
    var cek = ringkasanCekManual(meta);
    var akhir = statusAkhir(hitung, cek);
    var config = AC.config || {};
    var lebar = config.lebarKolom || {};
    var font = config.fontArtikel || {};
    return {
      waktu: waktu || new Date().toISOString(),
      waktuTampil: formatWaktu(waktu || new Date()),
      profil: String(meta.profilNama || "").trim() || "Tanpa nama profil",
      keyword: String(meta.keyword || "").trim() || "–",
      mode: labelMode(artikel),
      hitung: hitung,
      cek: cek,
      siap: akhir.siap,
      jumlahMasalah: akhir.jumlahMasalah,
      statusAkhir: akhir.label,
      pengaturan:
        "Desktop " + (lebar.desktop || "–") + " px, HP " + (lebar.hp || "–") +
        " px, font " + (font.keluarga || "–") + " " + (font.ukuran || "–") +
        " px, line-height " + (font.lineHeight || "–"),
      hasilBaris: hasilBaris || null,
      aturan: urutkanAturan(hasilAturan)
    };
  }

  function barisDetailTeks(detail) {
    var baris = [];
    for (var i = 0; i < detail.length; i++) {
      var d = detail[i] || {};
      baris.push("  - " + (d.lokasi || "Lokasi tidak diketahui"));
      if (d.pesan) {
        baris.push("    " + d.pesan);
      }
      if (d.saran) {
        baris.push("    Saran: " + d.saran);
      }
    }
    return baris;
  }

  function buatTeks(data) {
    var baris = [];
    baris.push("LAPORAN PEMERIKSAAN ARTIKEL");
    baris.push("==========================");
    baris.push("Profil          : " + data.profil);
    baris.push("Keyword         : " + data.keyword);
    baris.push("Waktu periksa   : " + data.waktuTampil);
    baris.push("Status akhir    : " + data.statusAkhir);
    baris.push("Mode artikel    : " + data.mode);
    baris.push("Pengaturan      : " + data.pengaturan);
    baris.push("");
    baris.push("RINGKASAN");
    baris.push(
      data.hitung.lulus + " lulus, " + data.hitung.gagal + " gagal, " +
      data.hitung.peringatan + " peringatan, " + data.hitung.lewati + " dilewati."
    );
    if (data.cek.ada) {
      baris.push("Cek manual      : " + data.cek.terisi + "/" + data.cek.total + " terisi.");
    } else {
      baris.push("Cek manual      : belum diisi.");
    }
    baris.push("");
    baris.push("DAFTAR ATURAN");

    if (!data.aturan.length) {
      baris.push("(tidak ada aturan yang dijalankan)");
    }
    for (var i = 0; i < data.aturan.length; i++) {
      var item = data.aturan[i] || {};
      baris.push("");
      baris.push("[" + labelStatus(item.status) + "] " + (item.id || "") + " - " + (item.nama || ""));
      if (item.ringkasan) {
        baris.push("  " + item.ringkasan);
      }
      if (item.catatan) {
        baris.push("  Catatan: " + item.catatan);
      }
      var detail = Array.isArray(item.detail) ? item.detail : [];
      if (detail.length) {
        baris = baris.concat(barisDetailTeks(detail));
      }
    }
    baris.push("");
    return baris.join("\n");
  }

  function buatDetailHtml(detail) {
    if (!detail.length) {
      return "";
    }
    var html = '<ul class="detail">';
    for (var i = 0; i < detail.length; i++) {
      var d = detail[i] || {};
      html += "<li><strong>" + esc(d.lokasi || "Lokasi tidak diketahui") + "</strong>";
      if (d.pesan) {
        html += "<div>" + esc(d.pesan) + "</div>";
      }
      if (d.saran) {
        html += '<div class="saran">Saran: ' + esc(d.saran) + "</div>";
      }
      html += "</li>";
    }
    html += "</ul>";
    return html;
  }

  function buatHtml(data) {
    var warna = {
      lulus: { bg: "#e7f7ee", teks: "#157a42" },
      gagal: { bg: "#fdeaea", teks: "#b02a2a" },
      peringatan: { bg: "#fdf4de", teks: "#8a5b00" },
      lewati: { bg: "#eef1f6", teks: "#6b7484" }
    };
    var html = [];
    html.push("<!DOCTYPE html>");
    html.push('<html lang="id"><head><meta charset="utf-8">');
    html.push("<title>Laporan Pemeriksaan Artikel</title>");
    html.push("<style>");
    html.push(
      "body{font-family:Arial,Helvetica,sans-serif;line-height:1.55;color:#1e2633;" +
      "max-width:900px;margin:32px auto;padding:0 20px;background:#fff}" +
      "h1{font-size:1.55rem;margin:0 0 4px}h2{font-size:1.15rem;margin:26px 0 10px;" +
      "border-bottom:1px solid #e1e6f0;padding-bottom:6px}h3{font-size:1rem;margin:0}" +
      "p{margin:4px 0}.muted{color:#5c6676}.meta{display:grid;" +
      "grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 18px;margin:18px 0;" +
      "padding:14px;background:#f8faff;border:1px solid #e1e6f0;border-radius:9px}" +
      ".meta div{font-size:.92rem}.status{display:inline-block;padding:7px 12px;" +
      "border-radius:8px;font-weight:700;margin:10px 0}" +
      ".status.siap{background:#e9f9f0;color:#157a42}.status.belum{background:#fdecec;" +
      "color:#b02a2a}.ringkasan{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}" +
      ".kartu{padding:8px 12px;border:1px solid #e1e6f0;border-radius:8px;" +
      "font-size:.86rem}.kartu b{font-size:1.05rem}.aturan{border:1px solid #e1e6f0;" +
      "border-left:4px solid #aab4c4;border-radius:8px;padding:12px 14px;margin:9px 0}" +
      ".aturan.gagal{border-left-color:#d13b3b}.aturan.peringatan{border-left-color:#c98600}" +
      ".aturan.lulus{border-left-color:#1a9e55}.aturan.lewati{border-left-color:#aab4c4}" +
      ".lencana{display:inline-block;padding:2px 8px;border-radius:999px;" +
      "font-size:.7rem;font-weight:700;margin-right:7px;vertical-align:middle}" +
      ".detail{margin:8px 0 0;padding-left:20px}.detail li{margin:6px 0}" +
      ".saran{color:#1257c9}.catatan{color:#1257c9;font-size:.86rem}" +
      "@media print{body{margin:0;max-width:none}.aturan{break-inside:avoid}}" +
      "@media(max-width:600px){.meta{grid-template-columns:1fr}}"
    );
    html.push("</style></head><body>");
    html.push("<h1>Laporan Pemeriksaan Artikel</h1>");
    html.push('<p class="muted">Artikel Checker Rumah Mesin</p>');
    html.push('<div class="meta">');
    html.push("<div><b>Profil:</b> " + esc(data.profil) + "</div>");
    html.push("<div><b>Keyword:</b> " + esc(data.keyword) + "</div>");
    html.push("<div><b>Waktu periksa:</b> " + esc(data.waktuTampil) + "</div>");
    html.push("<div><b>Mode artikel:</b> " + esc(data.mode) + "</div>");
    html.push("<div><b>Pengaturan:</b> " + esc(data.pengaturan) + "</div>");
    html.push("<div><b>Cek manual:</b> " +
      (data.cek.ada ? data.cek.terisi + "/" + data.cek.total + " terisi" : "belum diisi") + "</div>");
    html.push("</div>");
    html.push('<div class="status ' + (data.siap ? "siap" : "belum") + '">' +
      esc(data.statusAkhir) + "</div>");

    html.push("<h2>Ringkasan</h2>");
    html.push('<div class="ringkasan">');
    html.push('<span class="kartu">Lulus <b>' + esc(data.hitung.lulus) + "</b></span>");
    html.push('<span class="kartu">Gagal <b>' + esc(data.hitung.gagal) + "</b></span>");
    html.push('<span class="kartu">Peringatan <b>' + esc(data.hitung.peringatan) + "</b></span>");
    html.push('<span class="kartu">Dilewati <b>' + esc(data.hitung.lewati) + "</b></span>");
    html.push("</div>");

    html.push("<h2>Daftar Aturan</h2>");
    if (!data.aturan.length) {
      html.push("<p>Tidak ada aturan yang dijalankan.</p>");
    }
    for (var i = 0; i < data.aturan.length; i++) {
      var item = data.aturan[i] || {};
      var kelas = kelasStatus(item.status);
      var w = warna[kelas];
      html.push('<div class="aturan ' + kelas + '">');
      html.push('<h3><span class="lencana" style="background:' + w.bg + ";color:" + w.teks + '">' +
        esc(labelStatus(item.status)) + "</span>" +
        esc(item.id || "") + " - " + esc(item.nama || "") + "</h3>");
      if (item.ringkasan) {
        html.push("<p>" + esc(item.ringkasan) + "</p>");
      }
      if (item.catatan) {
        html.push('<p class="catatan">Catatan: ' + esc(item.catatan) + "</p>");
      }
      var detail = Array.isArray(item.detail) ? item.detail : [];
      html.push(buatDetailHtml(detail));
      html.push("</div>");
    }
    html.push("</body></html>");
    return html.join("\n");
  }

  function buatLaporan(artikel, hasilAturan, meta, hasilBaris, waktu) {
    var data = dataLaporan(artikel, hasilAturan, meta, hasilBaris, waktu);
    return {
      data: data,
      teks: buatTeks(data),
      html: buatHtml(data),
      waktu: data.waktu
    };
  }

  function buatEntriRiwayat(hasilAturan, meta, waktu) {
    meta = meta || {};
    var hitung = hitungStatus(hasilAturan);
    var cek = ringkasanCekManual(meta);
    var akhir = statusAkhir(hitung, cek);
    var aturan = [];
    var daftar = Array.isArray(hasilAturan) ? hasilAturan : [];
    for (var i = 0; i < daftar.length; i++) {
      aturan.push({ id: daftar[i] && daftar[i].id, status: daftar[i] && daftar[i].status });
    }
    return {
      versi: 1,
      waktu: waktu || new Date().toISOString(),
      profil: String(meta.profilNama || "").trim() || "Tanpa nama profil",
      keyword: String(meta.keyword || "").trim(),
      lulus: hitung.lulus,
      gagal: hitung.gagal,
      peringatan: hitung.peringatan,
      lewati: hitung.lewati,
      siap: akhir.siap,
      jumlahMasalah: akhir.jumlahMasalah,
      aturan: aturan
    };
  }

  function kunciRiwayat() {
    return (AC.config && AC.config.kunciRiwayat) || "artikel-checker:riwayat";
  }

  function batasRiwayat() {
    var n = AC.config && AC.config.riwayatMaks;
    return typeof n === "number" && n > 0 ? n : 10;
  }

  function bacaRiwayat() {
    try {
      var mentah = localStorage.getItem(kunciRiwayat());
      if (!mentah) {
        return [];
      }
      var data = JSON.parse(mentah);
      if (!Array.isArray(data)) {
        return [];
      }
      return data.filter(function (entri) {
        return entri && typeof entri === "object" && entri.waktu;
      }).slice(0, batasRiwayat());
    } catch (e) {
      catatKesalahan(
        "Riwayat pemeriksaan tidak dapat dibaca. Data lama diabaikan; " +
        "periksa izin penyimpanan browser.",
        e
      );
      return [];
    }
  }

  function simpanRiwayat(entri) {
    if (!entri || !entri.waktu) {
      return null;
    }
    var daftar = bacaRiwayat();
    daftar.unshift(entri);
    daftar = daftar.slice(0, batasRiwayat());
    try {
      localStorage.setItem(kunciRiwayat(), JSON.stringify(daftar));
      return daftar;
    } catch (e) {
      catatKesalahan(
        "Riwayat pemeriksaan tidak dapat disimpan (penyimpanan penuh atau diblokir).",
        e
      );
      return null;
    }
  }

  function hapusRiwayat() {
    try {
      localStorage.removeItem(kunciRiwayat());
      return true;
    } catch (e) {
      catatKesalahan("Riwayat pemeriksaan tidak dapat dihapus dari penyimpanan.", e);
      return false;
    }
  }

  function riwayatTerakhir() {
    var daftar = bacaRiwayat();
    return daftar.length ? daftar[0] : null;
  }

  function namaFileAman(teks, ekstensi) {
    var dasar = String(teks || "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    if (!dasar) {
      dasar = "artikel";
    }
    return "laporan-" + dasar + "." + (ekstensi || "txt");
  }

  function unduh(nama, isi, mime) {
    try {
      var blob = new Blob([isi], { type: mime || "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var tautan = document.createElement("a");
      tautan.href = url;
      tautan.download = nama;
      document.body.appendChild(tautan);
      tautan.click();
      document.body.removeChild(tautan);
      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      return true;
    } catch (e) {
      console.warn("[Artikel Checker] Gagal mengunduh laporan:", e);
      return false;
    }
  }

  function salinFallback(teks) {
    var area = document.createElement("textarea");
    area.value = teks;
    area.setAttribute("readonly", "readonly");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.left = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    var berhasil = false;
    try {
      berhasil = document.execCommand("copy");
    } catch (e) {
      berhasil = false;
    }
    if (area.parentNode) {
      area.parentNode.removeChild(area);
    }
    return berhasil;
  }

  function salinTeks(teks) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        return navigator.clipboard.writeText(teks).then(function () {
          return true;
        }, function () {
          if (salinFallback(teks)) {
            return true;
          }
          throw new Error("Clipboard tidak tersedia.");
        });
      } catch (e) {
        if (salinFallback(teks)) {
          return Promise.resolve(true);
        }
        return Promise.reject(e);
      }
    }
    try {
      if (salinFallback(teks)) {
        return Promise.resolve(true);
      }
    } catch (e) {
      return Promise.reject(e);
    }
    return Promise.reject(new Error("Clipboard tidak tersedia."));
  }

  AC.laporan = {
    formatWaktu: formatWaktu,
    formatKB: formatKB,
    labelStatus: labelStatus,
    kelasStatus: kelasStatus,
    hitungStatus: hitungStatus,
    ringkasanCekManual: ringkasanCekManual,
    statusAkhir: statusAkhir,
    buatLaporan: buatLaporan,
    buatEntriRiwayat: buatEntriRiwayat,
    bacaRiwayat: bacaRiwayat,
    simpanRiwayat: simpanRiwayat,
    hapusRiwayat: hapusRiwayat,
    riwayatTerakhir: riwayatTerakhir,
    ambilKesalahan: ambilKesalahan,
    namaFileAman: namaFileAman,
    salinTeks: salinTeks,
    unduh: unduh
  };
})();
