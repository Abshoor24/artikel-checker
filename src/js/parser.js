/*
 * parser.js
 * Mengubah input (teks WordPress atau HTML) menjadi struktur artikel:
 * blok berurutan, daftar heading (dengan hierarki), bagian, paragraf, gambar, dan link.
 * Memakai DOMParser, bukan regex untuk membaca struktur.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  // ---------- Pembantu teks ----------

  function teksRapi(node) {
    return String(node && node.textContent ? node.textContent : "")
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function teksBersihHeading(teks) {
    return String(teks)
      .replace(/^\s*\d+\s*[\.\)]\s*/, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function ambilNoUrut(teks) {
    var m = String(teks).match(/^\s*(\d+)\s*[\.\)]\s+/);
    return m ? parseInt(m[1], 10) : null;
  }

  // ---------- Pembantu DOM ----------

  function adaDiDalam(node, selector) {
    if (!node || !node.closest) {
      return false;
    }
    return !!node.closest(selector);
  }

  function namaFileDariSrc(src) {
    var tanpaQuery = String(src || "").split(/[?#]/)[0];
    var bagian = tanpaQuery.split("/");
    var nama = bagian[bagian.length - 1] || "";
    try {
      nama = decodeURIComponent(nama);
    } catch (e) {
      // biarkan nama apa adanya bila decoding gagal
    }
    return nama;
  }

  function srcDariSrcset(srcset) {
    var kandidat = String(srcset || "").split(",")[0].trim().split(/\s+/)[0];
    return kandidat || "";
  }

  function sumberGambar(img) {
    var src = String(img.getAttribute("src") || "").trim();
    var lazy = String(img.getAttribute("data-src") || img.getAttribute("data-lazy-src") || "").trim();
    if (src && !/^data:/i.test(src)) {
      return src;
    }
    if (lazy) {
      return lazy;
    }
    var dariSrcset = srcDariSrcset(img.getAttribute("srcset") || img.getAttribute("data-srcset"));
    if (dariSrcset) {
      return dariSrcset;
    }
    return src || lazy;
  }

  function ambilDomain(href) {
    var h = String(href || "").trim();
    if (!h) {
      return "";
    }
    // Hanya proses URL absolut / protocol-relative.
    var absolut = /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(h) || /^[a-z][a-z0-9+.-]*:/i.test(h);
    if (!absolut) {
      return "";
    }
    try {
      var u = new URL(h, "https://contoh.invalid");
      return (u.hostname || "").toLowerCase();
    } catch (e) {
      return "";
    }
  }

  function ambilCaption(img) {
    var fig = img.closest ? img.closest("figure") : null;
    if (fig) {
      var figcaption = fig.querySelector("figcaption");
      if (figcaption) {
        return teksRapi(figcaption);
      }
    }
    var cap = img.closest ? img.closest(".wp-caption") : null;
    if (cap) {
      var teksCap = cap.querySelector(".wp-caption-text");
      if (teksCap) {
        return teksRapi(teksCap);
      }
    }
    var title = img.getAttribute("title");
    return title ? title.trim() : "";
  }

  var TAG_KONTAINER = {
    P: true, FIGURE: true, DIV: true, UL: true, OL: true, LI: true,
    TABLE: true, BLOCKQUOTE: true, PRE: true, SECTION: true, ARTICLE: true,
    TD: true, TH: true
  };

  function cariKontainerBlok(el, root) {
    var cur = el;
    var terluar = el;
    while (cur && cur !== root) {
      if (cur.tagName && TAG_KONTAINER[cur.tagName]) {
        return cur;
      }
      terluar = cur;
      cur = cur.parentElement;
    }
    // Gambar bisa dibungkus <a>, <picture>, atau <span>. Pakai pembungkus
    // terluar untuk membandingkan posisi dengan heading sebelumnya.
    return terluar || el;
  }

  function adalahElemenKosong(el) {
    if (!el) {
      return true;
    }
    if (el.tagName === "BR") {
      return true;
    }
    if (el.querySelector && el.querySelector("img,video,iframe,audio,picture")) {
      return false;
    }
    var teks = String(el.textContent || "").replace(/\s+/g, "");
    return teks === "";
  }

  function posisiDiBawahH2(img, root) {
    var blok = cariKontainerBlok(img, root);
    var prev = blok.previousElementSibling;
    while (prev && adalahElemenKosong(prev)) {
      prev = prev.previousElementSibling;
    }
    if (!prev || prev.tagName !== "H2") {
      return false;
    }
    if (blok === img) {
      return true;
    }
    // Pastikan di dalam blok yang sama tidak ada isi sebelum gambar.
    try {
      var range = blok.ownerDocument.createRange();
      range.setStart(blok, 0);
      range.setEndBefore(img);
      var frag = range.cloneContents();
      var teksSebelum = String(frag.textContent || "").replace(/\s+/g, "");
      if (teksSebelum) {
        return false;
      }
      if (frag.querySelector && frag.querySelector("img,video,iframe,picture")) {
        return false;
      }
    } catch (e) {
      // bila Range tidak didukung, anggap gambar berada tepat di bawah H2
    }
    return true;
  }

  // ---------- Blok berurutan ----------

  var TAG_URUTAN = {
    p: "paragraf",
    ul: "list",
    ol: "list",
    table: "tabel",
    figure: "figure",
    blockquote: "blockquote",
    pre: "pre",
    hr: "hr",
    img: "gambar"
  };

  function kumpulkanBlok(root) {
    var hasil = [];
    var anak = root.children;
    for (var i = 0; i < anak.length; i++) {
      var node = anak[i];
      var tag = node.tagName.toLowerCase();

      if (/^h[1-6]$/.test(tag)) {
        hasil.push({
          jenis: "heading",
          tag: tag,
          level: parseInt(tag.charAt(1), 10),
          teks: teksRapi(node),
          elemen: node
        });
      } else if (TAG_URUTAN[tag]) {
        hasil.push({
          jenis: TAG_URUTAN[tag],
          tag: tag,
          teks: tag === "hr" ? "" : teksRapi(node),
          elemen: node
        });
      } else if (["div", "section", "article", "aside", "header", "footer", "nav", "main"].indexOf(tag) !== -1) {
        hasil = hasil.concat(kumpulkanBlok(node));
      } else {
        var teks = teksRapi(node);
        if (teks) {
          hasil.push({ jenis: "paragraf", tag: tag, teks: teks, elemen: node });
        }
      }
    }
    return hasil;
  }

  // ---------- Hitung kata ----------

  function hapusElemen(root, selector) {
    var daftar = root.querySelectorAll(selector);
    for (var i = 0; i < daftar.length; i++) {
      if (daftar[i].parentNode) {
        daftar[i].parentNode.removeChild(daftar[i]);
      }
    }
  }

  // Beri spasi di batas elemen blok agar kata dari blok berbeda tidak menempel.
  function tambahSpasiBatasBlok(root) {
    var daftar = root.querySelectorAll(
      "p,h1,h2,h3,h4,h5,h6,li,td,th,blockquote,pre,figcaption,div,section,article,ul,ol,table,figure,hr,br"
    );
    var doc = root.ownerDocument || root;
    for (var i = 0; i < daftar.length; i++) {
      if (daftar[i].appendChild) {
        daftar[i].appendChild(doc.createTextNode(" "));
      }
    }
  }

  function hitungKata(artikel, opsi) {
    opsi = opsi || {};
    var hitungHeading = opsi.hitungHeading;
    if (hitungHeading === undefined) {
      hitungHeading = !(AC.config && AC.config.hitungHeadingDalamKata === false);
    }

    var root = artikel && (artikel.dom || artikel);
    if (!root || !root.cloneNode) {
      return 0;
    }

    var klon = root.cloneNode(true);
    hapusElemen(klon, "script,style,noscript,template");
    hapusElemen(klon, "#ez-toc-container, #toc_container, .toc, .ez-toc-container");
    if (!hitungHeading) {
      hapusElemen(klon, "h1,h2,h3,h4,h5,h6");
    }

    tambahSpasiBatasBlok(klon);
    var teks = String(klon.textContent || "");
    // Buang sisa shortcode (mis. [caption ...] atau [gallery]).
    teks = teks.replace(/\[[^\]]*\]/g, " ");
    teks = teks.replace(/\s+/g, " ").trim();
    if (!teks) {
      return 0;
    }
    return teks.split(" ").length;
  }

  // ---------- Parser utama ----------

  function normalisasiMode(mode, teks) {
    if (mode === "teks-wordpress") {
      return "wordpress-text";
    }
    if (mode === "html-siap") {
      return "html";
    }
    if (mode === "wordpress-text" || mode === "html") {
      return mode;
    }
    // Mode otomatis tetap memakai wpautop meski sudah ada <p>. Dengan begitu
    // teks lepas pada input campuran (sebagian ber-tag, sebagian tidak) tetap
    // menjadi paragraf dan tidak hilang dari pemeriksaan.
    return AC.deteksiMode(teks) === "html" ? "html-campuran" : "wordpress-text";
  }

  function parseArtikel(teks, mode) {
    var masukan = typeof teks === "string" ? teks : "";
    var modeEfektif = normalisasiMode(mode, masukan);

    // Shortcode caption diubah lebih dulu agar terbaca sebagai <figure>.
    var teksSiap = AC.ubahShortcodeCaption(masukan);
    var perluWpautop = modeEfektif === "wordpress-text" || modeEfektif === "html-campuran";
    var htmlAkhir = perluWpautop ? AC.wpautop(teksSiap) : teksSiap;

    var dokumen = new DOMParser().parseFromString(
      "<!DOCTYPE html><html><body>" + htmlAkhir + "</body></html>",
      "text/html"
    );
    var root = dokumen.body;

    // ----- Heading + hierarki + bagian -----
    var elemenHeading = root.querySelectorAll("h1,h2,h3,h4,h5,h6");
    var heading = [];
    var petaHeading = typeof WeakMap === "function" ? new WeakMap() : null;

    for (var i = 0; i < elemenHeading.length; i++) {
      var nodeH = elemenHeading[i];
      var level = parseInt(nodeH.tagName.charAt(1), 10);
      var teksH = teksRapi(nodeH);
      var objekH = {
        indeks: i + 1,
        level: level,
        teks: teksH,
        teksBersih: teksBersihHeading(teksH),
        noUrut: ambilNoUrut(teksH),
        elemen: nodeH,
        anak: []
      };
      heading.push(objekH);
      if (petaHeading) {
        petaHeading.set(nodeH, objekH);
      }
    }

    var bagian = [];
    var bagianOpening = { heading: null, paragraf: [], gambar: [], list: [], link: [], sub: [] };
    bagian.push(bagianOpening);
    var petaBagian = typeof WeakMap === "function" ? new WeakMap() : null;
    var tumpukan = [];

    for (var j = 0; j < heading.length; j++) {
      var h = heading[j];
      var section = { heading: h, paragraf: [], gambar: [], list: [], link: [], sub: [] };
      bagian.push(section);
      if (petaBagian) {
        petaBagian.set(h.elemen, section);
      }

      while (tumpukan.length && tumpukan[tumpukan.length - 1].level >= h.level) {
        tumpukan.pop();
      }
      if (tumpukan.length) {
        var indukH = tumpukan[tumpukan.length - 1];
        indukH.anak.push(h);
        if (petaBagian) {
          var sectionInduk = petaBagian.get(indukH.elemen);
          if (sectionInduk) {
            sectionInduk.sub.push(section);
          }
        }
      }
      tumpukan.push(h);
    }

    // ----- Blok berurutan -----
    var blok = kumpulkanBlok(root);

    // ----- Paragraf, gambar, link + isi bagian -----
    var paragraf = [];
    var gambar = [];
    var linkList = [];
    var urutan = root.querySelectorAll("h1,h2,h3,h4,h5,h6,p,img,a,ul,ol");
    var headingSekarang = null;
    var sectionSekarang = bagianOpening;
    var indeksParagraf = 0;
    var indeksGambar = 0;

    for (var k = 0; k < urutan.length; k++) {
      var node = urutan[k];
      var tag = node.tagName.toLowerCase();

      if (/^h[1-6]$/.test(tag)) {
        var hNode = petaHeading ? petaHeading.get(node) : null;
        if (hNode) {
          headingSekarang = hNode;
          if (petaBagian) {
            sectionSekarang = petaBagian.get(node) || sectionSekarang;
          }
        }
      } else if (tag === "p") {
        indeksParagraf++;
        var objekP = {
          indeks: indeksParagraf,
          teks: teksRapi(node),
          html: node.innerHTML,
          elemen: node,
          headingInduk: headingSekarang,
          dalamBlokKhusus: adaDiDalam(node, "li,table,blockquote,figcaption")
        };
        paragraf.push(objekP);
        sectionSekarang.paragraf.push(objekP);
      } else if (tag === "img") {
        indeksGambar++;
        var src = sumberGambar(node);
        var objekImg = {
          indeks: indeksGambar,
          src: src,
          namaFile: namaFileDariSrc(src),
          alt: node.getAttribute("alt") || "",
          caption: ambilCaption(node),
          headingDiAtas: headingSekarang,
          posisiDiBawahH2: posisiDiBawahH2(node, root)
        };
        gambar.push(objekImg);
        sectionSekarang.gambar.push(objekImg);
      } else if (tag === "a") {
        var href = node.getAttribute("href") || "";
        var objekLink = {
          href: href,
          anchor: teksRapi(node),
          domain: ambilDomain(href),
          headingInduk: headingSekarang,
          elemen: node
        };
        linkList.push(objekLink);
        sectionSekarang.link.push(objekLink);
      } else if (tag === "ul" || tag === "ol") {
        sectionSekarang.list.push({ elemen: node, teks: teksRapi(node), jenis: tag });
      }
    }

    // ----- Opening: semua blok/paragraf sebelum heading pertama -----
    var indeksHeadingPertama = -1;
    for (var m = 0; m < blok.length; m++) {
      if (blok[m].jenis === "heading") {
        indeksHeadingPertama = m;
        break;
      }
    }
    var blokOpening = indeksHeadingPertama === -1 ? blok.slice() : blok.slice(0, indeksHeadingPertama);
    var paragrafOpening = [];
    for (var n = 0; n < paragraf.length; n++) {
      if (paragraf[n].headingInduk === null) {
        paragrafOpening.push(paragraf[n]);
      }
    }

    return {
      mode: modeEfektif,
      htmlAkhir: htmlAkhir,
      dom: root,
      dokumen: dokumen,
      blok: blok,
      heading: heading,
      bagian: bagian,
      paragraf: paragraf,
      gambar: gambar,
      link: linkList,
      opening: { paragraf: paragrafOpening, blok: blokOpening }
    };
  }

  AC.parseArtikel = parseArtikel;
  AC.hitungKata = hitungKata;
})();
