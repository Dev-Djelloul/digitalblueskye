/* Générateur de QR code sans dépendance : mode octets, correction d'erreur M, versions 1 à 10.
   Expose DbsQr.toSvg(texte) (chaîne SVG, ou null si le texte est trop long) et DbsQr.matrix(texte). */
(function (root) {
  "use strict";

  var ECC_PER_BLOCK = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
  var NUM_BLOCKS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  var MAX_VERSION = 10;

  function rawDataModules(ver) {
    var result = (16 * ver + 128) * ver + 64;
    if (ver >= 2) {
      var numAlign = Math.floor(ver / 7) + 2;
      result -= (25 * numAlign - 10) * numAlign - 55;
      if (ver >= 7) result -= 36;
    }
    return result;
  }

  function dataCodewords(ver) {
    return Math.floor(rawDataModules(ver) / 8) - ECC_PER_BLOCK[ver] * NUM_BLOCKS[ver];
  }

  function gfMultiply(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  }

  function rsDivisor(degree) {
    var result = [];
    for (var i = 0; i < degree; i++) result.push(0);
    result[degree - 1] = 1;
    var rootValue = 1;
    for (var r = 0; r < degree; r++) {
      for (var j = 0; j < degree; j++) {
        result[j] = gfMultiply(result[j], rootValue);
        if (j + 1 < degree) result[j] ^= result[j + 1];
      }
      rootValue = gfMultiply(rootValue, 2);
    }
    return result;
  }

  function rsRemainder(data, divisor) {
    var result = divisor.map(function () {
      return 0;
    });
    data.forEach(function (b) {
      var factor = b ^ result.shift();
      result.push(0);
      divisor.forEach(function (coef, i) {
        result[i] ^= gfMultiply(coef, factor);
      });
    });
    return result;
  }

  function utf8Bytes(text) {
    return Array.prototype.slice.call(new TextEncoder().encode(text));
  }

  function chooseVersion(length) {
    for (var ver = 1; ver <= MAX_VERSION; ver++) {
      var countBits = ver < 10 ? 8 : 16;
      if (4 + countBits + length * 8 <= dataCodewords(ver) * 8) return ver;
    }
    return 0;
  }

  function buildCodewords(bytes, ver) {
    var bits = [];
    function append(value, count) {
      for (var i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1);
    }
    append(4, 4);
    append(bytes.length, ver < 10 ? 8 : 16);
    bytes.forEach(function (b) {
      append(b, 8);
    });
    var capacityBits = dataCodewords(ver) * 8;
    append(0, Math.min(4, capacityBits - bits.length));
    append(0, (8 - (bits.length % 8)) % 8);
    for (var pad = 0xec; bits.length < capacityBits; pad ^= 0xec ^ 0x11) append(pad, 8);
    var data = [];
    for (var i = 0; i < bits.length; i += 8) {
      var value = 0;
      for (var j = 0; j < 8; j++) value = (value << 1) | bits[i + j];
      data.push(value);
    }
    return data;
  }

  function interleave(data, ver) {
    var numBlocks = NUM_BLOCKS[ver];
    var blockEccLen = ECC_PER_BLOCK[ver];
    var rawCodewords = Math.floor(rawDataModules(ver) / 8);
    var numShortBlocks = numBlocks - (rawCodewords % numBlocks);
    var shortBlockLen = Math.floor(rawCodewords / numBlocks);
    var blocks = [];
    var divisor = rsDivisor(blockEccLen);
    for (var i = 0, k = 0; i < numBlocks; i++) {
      var dat = data.slice(k, k + shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1));
      k += dat.length;
      var ecc = rsRemainder(dat, divisor);
      if (i < numShortBlocks) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    var result = [];
    for (var col = 0; col < blocks[0].length; col++) {
      for (var b = 0; b < blocks.length; b++) {
        if (col !== shortBlockLen - blockEccLen || b >= numShortBlocks) result.push(blocks[b][col]);
      }
    }
    return result;
  }

  function alignmentPositions(ver) {
    if (ver === 1) return [];
    var numAlign = Math.floor(ver / 7) + 2;
    var size = ver * 4 + 17;
    var step = Math.ceil((ver * 4 + 4) / (numAlign * 2 - 2)) * 2;
    var result = [6];
    for (var pos = size - 7; result.length < numAlign; pos -= step) result.splice(1, 0, pos);
    return result;
  }

  function getBit(x, i) {
    return ((x >>> i) & 1) !== 0;
  }

  function buildMatrix(text) {
    var bytes = utf8Bytes(text);
    var ver = chooseVersion(bytes.length);
    if (!ver) return null;
    var size = ver * 4 + 17;
    var modules = [];
    var isFunction = [];
    for (var y = 0; y < size; y++) {
      modules.push(new Array(size).fill(false));
      isFunction.push(new Array(size).fill(false));
    }

    function setFunction(x, y, dark) {
      modules[y][x] = dark;
      isFunction[y][x] = true;
    }

    function drawFinder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) {
        for (var dx = -4; dx <= 4; dx++) {
          var dist = Math.max(Math.abs(dx), Math.abs(dy));
          var xx = cx + dx;
          var yy = cy + dy;
          if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFunction(xx, yy, dist !== 2 && dist !== 4);
        }
      }
    }

    function drawAlignment(cx, cy) {
      for (var dy = -2; dy <= 2; dy++) {
        for (var dx = -2; dx <= 2; dx++) setFunction(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }

    function drawFormatBits(mask) {
      var data = (0 << 3) | mask; // niveau M : bits de format 0
      var rem = data;
      for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((data << 10) | rem) ^ 0x5412;
      for (var a = 0; a <= 5; a++) setFunction(8, a, getBit(bits, a));
      setFunction(8, 7, getBit(bits, 6));
      setFunction(8, 8, getBit(bits, 7));
      setFunction(7, 8, getBit(bits, 8));
      for (var b = 9; b < 15; b++) setFunction(14 - b, 8, getBit(bits, b));
      for (var c = 0; c < 8; c++) setFunction(size - 1 - c, 8, getBit(bits, c));
      for (var d = 8; d < 15; d++) setFunction(8, size - 15 + d, getBit(bits, d));
      setFunction(8, size - 8, true);
    }

    function drawVersion() {
      if (ver < 7) return;
      var rem = ver;
      for (var i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      var bits = (ver << 12) | rem;
      for (var j = 0; j < 18; j++) {
        var color = getBit(bits, j);
        var a = size - 11 + (j % 3);
        var b = Math.floor(j / 3);
        setFunction(a, b, color);
        setFunction(b, a, color);
      }
    }

    for (var i = 0; i < size; i++) {
      setFunction(6, i, i % 2 === 0);
      setFunction(i, 6, i % 2 === 0);
    }
    drawFinder(3, 3);
    drawFinder(size - 4, 3);
    drawFinder(3, size - 4);
    var align = alignmentPositions(ver);
    for (var p = 0; p < align.length; p++) {
      for (var q = 0; q < align.length; q++) {
        var onFinder = (p === 0 && q === 0) || (p === 0 && q === align.length - 1) || (p === align.length - 1 && q === 0);
        if (!onFinder) drawAlignment(align[p], align[q]);
      }
    }
    drawFormatBits(0);
    drawVersion();

    var codewords = interleave(buildCodewords(bytes, ver), ver);
    var bitIndex = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        for (var j = 0; j < 2; j++) {
          var x = right - j;
          var upward = ((right + 1) & 2) === 0;
          var yy = upward ? size - 1 - vert : vert;
          if (!isFunction[yy][x] && bitIndex < codewords.length * 8) {
            modules[yy][x] = getBit(codewords[bitIndex >>> 3], 7 - (bitIndex & 7));
            bitIndex++;
          }
        }
      }
    }

    function applyMask(mask) {
      for (var y2 = 0; y2 < size; y2++) {
        for (var x2 = 0; x2 < size; x2++) {
          var invert;
          switch (mask) {
            case 0: invert = (x2 + y2) % 2 === 0; break;
            case 1: invert = y2 % 2 === 0; break;
            case 2: invert = x2 % 3 === 0; break;
            case 3: invert = (x2 + y2) % 3 === 0; break;
            case 4: invert = (Math.floor(x2 / 3) + Math.floor(y2 / 2)) % 2 === 0; break;
            case 5: invert = ((x2 * y2) % 2) + ((x2 * y2) % 3) === 0; break;
            case 6: invert = (((x2 * y2) % 2) + ((x2 * y2) % 3)) % 2 === 0; break;
            default: invert = (((x2 + y2) % 2) + ((x2 * y2) % 3)) % 2 === 0;
          }
          if (!isFunction[y2][x2] && invert) modules[y2][x2] = !modules[y2][x2];
        }
      }
    }

    function penalty() {
      var score = 0;
      var lines = [];
      var dark = 0;
      for (var r = 0; r < size; r++) {
        var row = "";
        var col = "";
        for (var c = 0; c < size; c++) {
          row += modules[r][c] ? "1" : "0";
          col += modules[c][r] ? "1" : "0";
          if (modules[r][c]) dark++;
        }
        lines.push(row, col);
      }
      lines.forEach(function (line) {
        var runs = line.match(/0+|1+/g) || [];
        runs.forEach(function (run) {
          if (run.length >= 5) score += 3 + (run.length - 5);
        });
        var finderLike = line.match(/(?=(10111010000|00001011101))/g);
        if (finderLike) score += 40 * finderLike.length;
      });
      for (var y3 = 0; y3 < size - 1; y3++) {
        for (var x3 = 0; x3 < size - 1; x3++) {
          var v = modules[y3][x3];
          if (v === modules[y3][x3 + 1] && v === modules[y3 + 1][x3] && v === modules[y3 + 1][x3 + 1]) score += 3;
        }
      }
      var total = size * size;
      score += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
      return score;
    }

    var bestMask = 0;
    var bestScore = Infinity;
    for (var mask = 0; mask < 8; mask++) {
      applyMask(mask);
      drawFormatBits(mask);
      var score = penalty();
      if (score < bestScore) {
        bestScore = score;
        bestMask = mask;
      }
      applyMask(mask);
    }
    applyMask(bestMask);
    drawFormatBits(bestMask);
    return modules;
  }

  function toSvg(text, options) {
    var opts = options || {};
    var border = opts.border === undefined ? 4 : opts.border;
    var matrix = buildMatrix(text);
    if (!matrix) return null;
    var size = matrix.length + border * 2;
    var path = "";
    matrix.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) {
        if (!row[x]) continue;
        var end = x;
        while (end + 1 < row.length && row[end + 1]) end++;
        path += "M" + (x + border) + "," + (y + border) + "h" + (end - x + 1) + "v1h-" + (end - x + 1) + "z";
        x = end;
      }
    });
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + " " + size + '" shape-rendering="crispEdges" role="img">' +
      '<rect width="' + size + '" height="' + size + '" fill="' + (opts.light || "#fff") + '"/>' +
      '<path d="' + path + '" fill="' + (opts.dark || "#000") + '"/></svg>'
    );
  }

  var api = { toSvg: toSvg, matrix: buildMatrix };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DbsQr = api;
})(typeof window !== "undefined" ? window : globalThis);
