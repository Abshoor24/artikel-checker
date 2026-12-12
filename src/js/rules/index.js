/*
 * rules/index.js
 * Registri aturan dan fungsi runAllRules().
 * Tahap 1: registri masih kosong. Aturan diisi pada Tahap 4 dan Tahap 5.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  // Mendaftarkan satu aturan ke registri.
  AC.daftarkanAturan = function (aturan) {
    if (aturan && aturan.id) {
      AC.rules.push(aturan);
    }
  };

  // Menjalankan semua aturan. Diimplementasikan pada Tahap 4.
  AC.runAllRules = function () {
    return [];
  };
})();
