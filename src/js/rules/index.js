/*
 * rules/index.js
 * Registri aturan, utilitas bersama, dan AC.runAllRules().
 * Tahap 4: aturan baku S01-S13 dan revisi baku R01-R07.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  // Mendaftarkan satu aturan ke registri (dipakai juga oleh aturan per artikel Tahap 5).
  AC.daftarkanAturan = function (aturan) {
    if (aturan && aturan.id) {
      AC.rules.push(aturan);
    }
  };

  // ---------- Utilitas bersama ----------

  function normalisasi(teks) {
    return String(teks === undefined || teks === null ? "" : teks)
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function normalisasiHeading(teks) {
    return normalisasi(String(teks || "").replace(/^\s*\d+\s*[\.\)]\s*/, ""));
  }

  function cocokAwalan(teks, awalan) {
    var t = normalisasiHeading(teks);
    var a = normalisasiHeading(awalan);
    return !!a && t.indexOf(a) === 0;
  }

  function pola(config, kunci, cadangan) {
    var p = (config && config.polaHeading) || {};
    return p[kunci] || cadangan || "";
  }

  function infoUrl(href) {
    var h = String(href === undefined || href === null ? "" : href).trim();
    if (!h) {
      return null;
    }
    var absolut =
      /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(h) ||
      /^[a-z][a-z0-9+.-]*:/i.test(h);
    if (!absolut) {
      return { relatif: true, host: "", path: h.split(/[?#]/)[0], protokol: "" };
    }
    try {
      var u = new URL(h, "https://contoh.invalid");
      return {
        relatif: false,
        host: (u.hostname || "").toLowerCase(),
        path: u.pathname || "",
        protokol: (u.protocol || "").toLowerCase(),
        href: u.href
      };
    } catch (e) {
      return null;
    }
  }

  function hostDiizinkan(host, config) {
    var h = String(host || "").toLowerCase().replace(/^www\./, "");
    if (!h) {
      return false;
    }
    var daftar = (config && config.domainDiizinkan) || [];
    for (var i = 0; i < daftar.length; i++) {
      var d = String(daftar[i] || "").toLowerCase().replace(/^www\./, "");
      if (!d) {
        continue;
      }
      if (h === d || h.slice(-(d.length + 1)) === "." + d) {
        return true;
      }
    }
    return false;
  }

  function domainYouTube(host) {
    var h = String(host || "").toLowerCase().replace(/^www\./, "");
    return (
      h === "youtube.com" ||
      h === "m.youtube.com" ||
      h === "music.youtube.com" ||
      h === "youtu.be" ||
      h === "youtube-nocookie.com"
    );
  }

  function kunciUrl(href) {
    var info = infoUrl(href);
    if (!info) {
      return "";
    }
    if (info.relatif) {
      return normalisasi(info.path).replace(/\/+$/, "");
    }
    var host = info.host.replace(/^www\./, "");
    var path = String(info.path || "").toLowerCase().replace(/\/+$/, "");
    return host + path;
  }

  function internalLink(meta) {
    var nilai = meta && (meta.internalLink1 || meta.internalLink);
    return String(nilai || "").trim();
  }

  function daftarTag(meta) {
    var t = meta && meta.tag;
    var arr = Array.isArray(t) ? t : typeof t === "string" ? t.split(/[\n,]+/) : [];
    var unik = [];
    var terlihat = {};
    for (var i = 0; i < arr.length; i++) {
      var tag = String(arr[i] === undefined || arr[i] === null ? "" : arr[i])
        .replace(/\s+/g, " ")
        .trim();
      if (!tag) {
        continue;
      }
      var kunci = tag.toLowerCase();
      if (terlihat[kunci]) {
        continue;
      }
      terlihat[kunci] = true;
      unik.push(tag);
    }
    return unik;
  }

  function daftarKategori(meta) {
    var k = meta && meta.kategori;
    var arr = Array.isArray(k) ? k : typeof k === "string" ? k.split(",") : [];
    var hasil = [];
    for (var i = 0; i < arr.length; i++) {
      var nilai = String(arr[i] === undefined || arr[i] === null ? "" : arr[i])
        .replace(/\s+/g, " ")
        .trim();
      if (nilai) {
        hasil.push(nilai);
      }
    }
    return hasil;
  }

  function petaBagian(artikel) {
    var peta = {};
    var bagian = (artikel && artikel.bagian) || [];
    for (var i = 0; i < bagian.length; i++) {
      var bagianIni = bagian[i];
      if (bagianIni && bagianIni.heading) {
        peta[bagianIni.heading.indeks] = bagianIni;
      }
    }
    return peta;
  }

  function petaInduk(artikel) {
    var peta = {};
    var bagian = (artikel && artikel.bagian) || [];
    for (var i = 0; i < bagian.length; i++) {
      var bagianIni = bagian[i];
      if (!bagianIni || !bagianIni.heading || !bagianIni.sub) {
        continue;
      }
      for (var j = 0; j < bagianIni.sub.length; j++) {
        var sub = bagianIni.sub[j];
        if (sub && sub.heading) {
          peta[sub.heading.indeks] = bagianIni.heading;
        }
      }
    }
    return peta;
  }

  function headingCocok(artikel, awalan) {
    var hasil = [];
    var daftar = (artikel && artikel.heading) || [];
    for (var i = 0; i < daftar.length; i++) {
      if (cocokAwalan(daftar[i].teks, awalan)) {
        hasil.push(daftar[i]);
      }
    }
    return hasil;
  }

  function sectionHeading(artikel, heading) {
    if (!heading) {
      return null;
    }
    var peta = petaBagian(artikel);
    return peta[heading.indeks] || null;
  }

  function teksArtikel(artikel) {
    if (!artikel || !artikel.dom) {
      return "";
    }
    var klon = artikel.dom.cloneNode(true);
    var buang = klon.querySelectorAll("script,style,noscript,template");
    for (var i = 0; i < buang.length; i++) {
      if (buang[i].parentNode) {
        buang[i].parentNode.removeChild(buang[i]);
      }
    }
    return normalisasi(klon.textContent || "");
  }

  function posisiRelatif(artikel, elemen) {
    if (!artikel || !artikel.dom || !elemen) {
      return "tengah";
    }
    var total = String(artikel.dom.textContent || "").length;
    if (!total) {
      return "awal";
    }
    try {
      var range = artikel.dom.ownerDocument.createRange();
      range.selectNodeContents(artikel.dom);
      range.setEndBefore(elemen);
      var rasio = range.toString().length / total;
      if (rasio <= 0.34) {
        return "awal";
      }
      if (rasio >= 0.66) {
        return "akhir";
      }
      return "tengah";
    } catch (e) {
      return "tengah";
    }
  }

  function linkDiBawahVideo(link, config) {
    var awalan = pola(config, "video", "Video");
    if (link && link.headingInduk && cocokAwalan(link.headingInduk.teks, awalan)) {
      return true;
    }
    var elemen = link && link.elemen;
    if (elemen && elemen.closest) {
      var heading = elemen.closest("h1,h2,h3,h4,h5,h6");
      if (heading && cocokAwalan(heading.textContent, awalan)) {
        return true;
      }
    }
    return false;
  }

  AC.aturanUtil = {
    normalisasi: normalisasi,
    normalisasiHeading: normalisasiHeading,
    cocokAwalan: cocokAwalan,
    pola: pola,
    infoUrl: infoUrl,
    hostDiizinkan: hostDiizinkan,
    domainYouTube: domainYouTube,
    kunciUrl: kunciUrl,
    internalLink: internalLink,
    daftarTag: daftarTag,
    daftarKategori: daftarKategori,
    petaBagian: petaBagian,
    petaInduk: petaInduk,
    headingCocok: headingCocok,
    sectionHeading: sectionHeading,
    teksArtikel: teksArtikel,
    posisiRelatif: posisiRelatif,
    linkDiBawahVideo: linkDiBawahVideo
  };

  // ---------- Menjalankan semua aturan ----------

  function aturanTambahanDariMeta(meta) {
    var daftar = meta && Array.isArray(meta.aturanTambahan) ? meta.aturanTambahan : [];
    var keluaran = [];
    if (typeof AC.buatAturanDariDefinisi !== "function") {
      return keluaran;
    }
    var terpakai = {};
    for (var t = 0; t < daftar.length; t++) {
      if (daftar[t] && daftar[t].id) {
        terpakai[daftar[t].id] = true;
      }
    }
    var nomorBerikut = 1;
    function idOtomatis() {
      while (true) {
        var kandidat = "A" + (nomorBerikut < 10 ? "0" + nomorBerikut : nomorBerikut);
        nomorBerikut++;
        if (!terpakai[kandidat]) {
          return kandidat;
        }
      }
    }
    for (var i = 0; i < daftar.length; i++) {
      var asal = daftar[i];
      if (!asal || asal.aktif === false) {
        continue;
      }
      var def = {};
      for (var kunci in asal) {
        if (Object.prototype.hasOwnProperty.call(asal, kunci)) {
          def[kunci] = asal[kunci];
        }
      }
      if (!def.id) {
        def.id = idOtomatis();
      }
      terpakai[def.id] = true;
      var aturan = AC.buatAturanDariDefinisi(def);
      if (aturan) {
        keluaran.push(aturan);
      }
    }
    return keluaran;
  }

  AC.runAllRules = function (artikel, meta, config, hasilBaris) {
    meta = meta || {};
    config = config || AC.config || {};

    var hasil = hasilBaris;
    if (!hasil && typeof AC.ukurSemua === "function") {
      try {
        hasil = AC.ukurSemua(artikel, config);
      } catch (e) {
        hasil = null;
      }
    }
    var konteks = { hasilBaris: hasil };
    var keluaran = [];
    var semuaAturan = AC.rules.slice();
    var tambahan = aturanTambahanDariMeta(meta);
    for (var t = 0; t < tambahan.length; t++) {
      semuaAturan.push(tambahan[t]);
    }

    for (var i = 0; i < semuaAturan.length; i++) {
      var aturan = semuaAturan[i];
      if (!aturan || typeof aturan.jalankan !== "function") {
        continue;
      }

      var res;
      try {
        res = aturan.jalankan(artikel, meta, config, konteks);
      } catch (e) {
        console.error("[Artikel Checker] Aturan " + aturan.id + " error:", e);
        res = {
          status: "peringatan",
          ringkasan: "Aturan tidak dapat dijalankan: " + (e && e.message ? e.message : e),
          detail: [
            {
              lokasi: aturan.id,
              pesan: "Terjadi kesalahan internal pada aturan ini.",
              saran: "Laporkan ke pengembang agar aturan diperbaiki."
            }
          ],
          error: true
        };
      }

      if (!res || typeof res !== "object") {
        res = { status: "lewati", ringkasan: "Tidak ada hasil.", detail: [] };
      }
      var status = ["lulus", "gagal", "peringatan", "lewati"].indexOf(res.status) !== -1
        ? res.status
        : "lewati";

      keluaran.push({
        id: aturan.id,
        nama: aturan.nama || aturan.id,
        jenis: aturan.jenis || "baku",
        status: status,
        ringkasan: res.ringkasan || "",
        detail: Array.isArray(res.detail) ? res.detail : [],
        checklist: Array.isArray(res.checklist) ? res.checklist : [],
        catatan: aturan.definisi && aturan.definisi.catatan ? aturan.definisi.catatan : "",
        error: !!res.error
      });
    }

    return keluaran;
  };
})();
