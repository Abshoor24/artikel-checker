/*
 * wpautop.js
 * Meniru fungsi wpautop WordPress (parameter br = true):
 * - baris kosong menjadi paragraf <p>
 * - enter tunggal di dalam paragraf menjadi <br />
 * - elemen blok dan shortcode caption tidak dibungkus <p>
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  // Tag yang memisahkan blok (bukan inline). Saat ditemukan, diberi baris kosong di sekitarnya.
  // Catatan: <p>, <li>, <td>, <figcaption> sengaja TIDAK dipisah agar isinya tidak dibungkus <p>.
  var TAG_PISAH = [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "ul", "ol", "table", "figure", "blockquote", "pre", "hr",
    "div", "section", "article", "aside", "header", "footer", "nav",
    "form", "fieldset", "dl", "details", "summary", "menu", "main", "address"
  ];

  // Tag yang membuat sebuah grup dianggap blok (tidak dibungkus <p>).
  var TAG_BLOK = TAG_PISAH.concat(["p"]);

  function polaTagBuka(daftar) {
    return new RegExp("<(?!/)(?:" + daftar.join("|") + ")\\b[^>]*>", "gi");
  }

  function polaTagTutup(daftar) {
    return new RegExp("<\\/(?:" + daftar.join("|") + ")\\s*>", "gi");
  }

  function normalisasiBaris(teks) {
    return String(teks).replace(/\r\n?/g, "\n");
  }

  // Hapus komentar blok Gutenberg, mis. <!-- wp:paragraph --> dan <!-- /wp:paragraph -->.
  function hapusKomentarGutenberg(teks) {
    return teks.replace(/<!--\s*\/?wp:[\s\S]*?-->/g, "");
  }

  // Lindungi isi <pre>, <script>, <style> agar tidak diubah.
  function lindungiBlokKhusus(teks) {
    var simpan = [];
    var hasil = teks.replace(/<(pre|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, function (cocok) {
      var token = "@@AC_LINDUNG_" + simpan.length + "@@";
      simpan.push(cocok);
      return "\n\n" + token + "\n\n";
    });
    return { teks: hasil, simpan: simpan };
  }

  function pulihkanBlokKhusus(teks, simpan) {
    return teks.replace(/@@AC_LINDUNG_(\d+)@@/g, function (cocok, indeks) {
      return simpan[Number(indeks)];
    });
  }

  // Apakah grup ini sudah berupa blok HTML (tidak perlu dibungkus <p>).
  function adalahBlok(grup) {
    var awal = grup.replace(/^\s+/, "");
    if (!awal) {
      return true;
    }
    if (awal.indexOf("@@AC_LINDUNG_") === 0) {
      return true;
    }
    if (awal.indexOf("<!--") === 0) {
      return true;
    }
    for (var i = 0; i < TAG_BLOK.length; i++) {
      var re = new RegExp("^<" + TAG_BLOK[i] + "\\b", "i");
      if (re.test(awal)) {
        return true;
      }
    }
    return false;
  }

  // Ubah satu grup baris menjadi paragraf, dengan enter tunggal menjadi <br />.
  function jadikanParagraf(grup, br) {
    var baris = grup.split("\n");
    var isi = br ? baris.join("<br />\n") : baris.join("\n");
    return "<p>" + isi + "</p>";
  }

  // Konversi shortcode [caption]...[/caption] menjadi <figure> + <figcaption>.
  function ubahShortcodeCaption(teks) {
    return String(teks).replace(/\[caption\b[^\]]*\]([\s\S]*?)\[\/caption\]/gi, function (cocok, dalam) {
      var mImg = dalam.match(/<img\b[^>]*>/i);
      if (!mImg) {
        return "<figure>" + String(dalam).trim() + "</figure>";
      }
      var gambar = mImg[0];
      var sisa = String(dalam).replace(gambar, "").trim();
      var caption = sisa ? "<figcaption>" + sisa + "</figcaption>" : "";
      return "<figure>" + gambar + caption + "</figure>";
    });
  }

  function wpautop(teks, br) {
    if (typeof teks !== "string") {
      return "";
    }
    var b = br !== false;

    var s = normalisasiBaris(teks);
    if (s.trim() === "") {
      return "";
    }

    s = hapusKomentarGutenberg(s);

    var lindung = lindungiBlokKhusus(s);
    s = lindung.teks;

    // Beri baris kosong SEBELUM tag blok pembuka dan SESUDAH tag blok penutup,
    // sehingga pasangan tag + isinya tetap satu grup dan tidak dibungkus <p>.
    s = s.replace(polaTagBuka(TAG_PISAH), function (cocok) {
      var tambahan = "\n\n" + cocok;
      // <hr> adalah elemen void: perlu baris kosong juga setelahnya.
      if (/^<hr\b/i.test(cocok)) {
        tambahan += "\n\n";
      }
      return tambahan;
    });
    s = s.replace(polaTagTutup(TAG_PISAH), function (cocok) {
      return cocok + "\n\n";
    });

    // Pecah menjadi grup yang dipisahkan minimal satu baris kosong.
    var grup = s.split(/\n[ \t]*\n/);
    var hasil = [];

    for (var i = 0; i < grup.length; i++) {
      var isi = grup[i].replace(/^[ \t\n]+|[ \t\n]+$/g, "");
      if (!isi.trim()) {
        continue;
      }
      if (adalahBlok(isi)) {
        hasil.push(isi);
      } else {
        hasil.push(jadikanParagraf(isi, b));
      }
    }

    var out = hasil.join("\n\n");

    // Pulihkan blok khusus yang dilindungi.
    out = pulihkanBlokKhusus(out, lindung.simpan);

    // Hapus paragraf kosong.
    out = out.replace(/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "");

    return out;
  }

  // Deteksi mode input. "html" bila sudah ada <p> atau komentar blok Gutenberg.
  function deteksiMode(teks) {
    var t = String(teks || "");
    var adaParagraf = /<p(?:\s|>|\/)/i.test(t);
    var adaGutenberg = /<!--\s*\/?wp:/.test(t);
    return adaParagraf || adaGutenberg ? "html" : "wordpress-text";
  }

  AC.wpautop = wpautop;
  AC.deteksiMode = deteksiMode;
  AC.ubahShortcodeCaption = ubahShortcodeCaption;
})();
