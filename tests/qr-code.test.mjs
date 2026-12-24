import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const qr = require("../scripts/qr-code.js");

const countDark = (matrix) => matrix.flat().filter(Boolean).length;

test("la version du QR code grandit avec la longueur du texte", () => {
  assert.equal(qr.matrix("A").length, 21);
  assert.equal(qr.matrix("https://digitalblueskye.com/ia").length, 29);
  assert.equal(qr.matrix("x".repeat(213)).length, 57);
});

test("un texte de plus de 213 octets est refusé", () => {
  assert.equal(qr.matrix("x".repeat(214)), null);
  assert.equal(qr.toSvg("x".repeat(214)), null);
});

test("les trois repères d'angle sont présents", () => {
  const m = qr.matrix("https://digitalblueskye.com/ia");
  const n = m.length;
  for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
    for (let i = 0; i < 7; i++) {
      assert.equal(m[oy][ox + i], true);
      assert.equal(m[oy + 6][ox + i], true);
      assert.equal(m[oy + i][ox], true);
      assert.equal(m[oy + i][ox + 6], true);
    }
    assert.equal(m[oy + 3][ox + 3], true);
    assert.equal(m[oy + 1][ox + 1], false);
  }
});

test("le dessin SVG reproduit exactement la matrice", () => {
  const text = "https://digitalblueskye.com/pages/projects.html?filtre=ia,react&pour=Acme";
  const m = qr.matrix(text);
  const svg = qr.toSvg(text, { border: 0 });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  const rebuilt = m.map((row) => row.map(() => false));
  for (const [, x, y, w] of svg.matchAll(/M(\d+),(\d+)h(\d+)v1h-\d+z/g)) {
    for (let i = 0; i < Number(w); i++) rebuilt[Number(y)][Number(x) + i] = true;
  }
  assert.deepEqual(rebuilt, m);
  assert.ok(countDark(rebuilt) > 0);
});
