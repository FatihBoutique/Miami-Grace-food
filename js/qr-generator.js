// Compact pure-JS QR Code Generator (Byte mode, Error Correction Level H, Versions 1-10)
(function (global) {
  const EC_H = {
    1: { total: 26, ec: 17, blocks: [[1, 9]], align: [] },
    2: { total: 44, ec: 28, blocks: [[1, 16]], align: [6, 18] },
    3: { total: 70, ec: 22, blocks: [[2, 13]], align: [6, 22] },
    4: { total: 100, ec: 16, blocks: [[4, 9]], align: [6, 26] },
    5: { total: 134, ec: 22, blocks: [[2, 11], [2, 12]], align: [6, 30] },
    6: { total: 172, ec: 28, blocks: [[4, 15]], align: [6, 34] },
    7: { total: 196, ec: 26, blocks: [[4, 13], [1, 14]], align: [6, 22, 38] },
    8: { total: 242, ec: 26, blocks: [[4, 14], [2, 15]], align: [6, 24, 42] },
    9: { total: 292, ec: 24, blocks: [[4, 12], [4, 13]], align: [6, 26, 46] },
    10: { total: 346, ec: 28, blocks: [[6, 15], [2, 16]], align: [6, 28, 50] }
  };

  const EXP = new Array(512);
  const LOG = new Array(256).fill(0);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }

  function polyMul(p, q) {
    const r = new Array(p.length + q.length - 1).fill(0);
    for (let i = 0; i < p.length; i++) {
      for (let j = 0; j < q.length; j++) r[i + j] ^= gfMul(p[i], q[j]);
    }
    return r;
  }

  function rsGenerator(deg) {
    let g = [1];
    for (let i = 0; i < deg; i++) g = polyMul(g, [1, EXP[i]]);
    return g;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenerator(ecLen);
    const msg = data.slice();
    for (let i = 0; i < ecLen; i++) msg.push(0);
    for (let i = 0; i < data.length; i++) {
      const coef = msg[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
    return msg.slice(data.length);
  }

  function utf8Bytes(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else if (c < 0xd800 || c >= 0xe000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      else {
        i++;
        c = 0x10000 + (((c & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
        out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return out;
  }

  function totalDataCodewords(ver) {
    let sum = 0;
    for (const [cnt, d] of EC_H[ver].blocks) sum += cnt * d;
    return sum;
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const cap = totalDataCodewords(v);
      const headerBits = 4 + (v <= 9 ? 8 : 16);
      const neededBytes = Math.ceil((headerBits + byteLen * 8) / 8);
      if (neededBytes <= cap) return v;
    }
    return 10;
  }

  function encodeData(bytes, ver) {
    const cap = totalDataCodewords(ver);
    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (const b of bytes) pushBits(b, 8);
    const maxBits = cap * 8;
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }
    const pads = [0xec, 0x11];
    let p = 0;
    while (data.length < cap) data.push(pads[(p++) % 2]);

    const info = EC_H[ver];
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (const [cnt, len] of info.blocks) {
      for (let b = 0; b < cnt; b++) {
        const blk = data.slice(offset, offset + len);
        offset += len;
        dataBlocks.push(blk);
        ecBlocks.push(rsEncode(blk, info.ec));
      }
    }
    const out = [];
    const maxD = Math.max(...dataBlocks.map(b => b.length));
    for (let i = 0; i < maxD; i++) {
      for (const b of dataBlocks) if (i < b.length) out.push(b[i]);
    }
    for (let i = 0; i < info.ec; i++) {
      for (const b of ecBlocks) out.push(b[i]);
    }
    return out;
  }

  function makeMatrix(ver) {
    const size = 17 + 4 * ver;
    const mat = Array.from({ length: size }, () => new Array(size).fill(null));
    const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (r, c, v) => {
      if (r >= 0 && r < size && c >= 0 && c < size) { mat[r][c] = v ? 1 : 0; isFunc[r][c] = true; }
    };
    const finder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inB = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          set(r0 + r, c0 + c, inB && (border || center));
        }
      }
    };
    finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
    for (let i = 8; i < size - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const pos = EC_H[ver].align;
    for (let i = 0; i < pos.length; i++) {
      for (let j = 0; j < pos.length; j++) {
        const r = pos[i], c = pos[j];
        if (isFunc[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
    set(4 * ver + 9, 8, 1);
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) { mat[8][i] = 0; isFunc[8][i] = true; }
      if (!isFunc[i][8]) { mat[i][8] = 0; isFunc[i][8] = true; }
    }
    for (let i = 0; i < 8; i++) {
      if (!isFunc[8][size - 1 - i]) { mat[8][size - 1 - i] = 0; isFunc[8][size - 1 - i] = true; }
      if (!isFunc[size - 1 - i][8]) { mat[size - 1 - i][8] = 0; isFunc[size - 1 - i][8] = true; }
    }
    if (ver >= 7) {
      let rem = ver;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
      const bits = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = (bits >> i) & 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        set(a, b, bit); set(b, a, bit);
      }
    }
    return { mat, isFunc, size };
  }

  function applyFormat(mat, size, mask) {
    const data = (0b10 << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;

    // Placement ISO 18004 (bit 14 = MSB, bit 0 = LSB)
    for (let i = 0; i <= 5; i++) mat[8][i] = (bits >> (14 - i)) & 1;
    mat[8][7] = (bits >> 8) & 1;
    mat[8][8] = (bits >> 7) & 1;
    mat[7][8] = (bits >> 6) & 1;
    for (let i = 9; i < 15; i++) mat[14 - i][8] = (bits >> (14 - i)) & 1;
    for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (bits >> (14 - i)) & 1;
    for (let i = 7; i < 15; i++) mat[8][size - 15 + i] = (bits >> (14 - i)) & 1;
    mat[size - 8][8] = 1;
  }

  function scorePenalty(mat, size) {
    let score = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (mat[r][c] === mat[r][c - 1]) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (mat[r][c] === mat[r - 1][c]) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) score += 3;
      }
    }
    return score;
  }

  const MASKS = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  ];

  function generateQR(text) {
    const bytes = utf8Bytes(text);
    const ver = chooseVersion(bytes.length);
    const codewords = encodeData(bytes, ver);
    const bits = [];
    for (const b of codewords) for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1);
    const { mat: base, isFunc, size } = makeMatrix(ver);
    let bitIdx = 0, upward = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!isFunc[r][c]) base[r][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
        }
      }
      upward = !upward;
    }
    let bestScore = Infinity, bestMat = null;
    for (let m = 0; m < 8; m++) {
      const trial = base.map((row, r) => row.map((val, c) => isFunc[r][c] ? val : (val ^ (MASKS[m](r, c) ? 1 : 0))));
      applyFormat(trial, size, m);
      const s = scorePenalty(trial, size);
      if (s < bestScore) { bestScore = s; bestMat = trial; }
    }
    return { size, matrix: bestMat, version: ver };
  }

  global.generateQR = generateQR;
})(typeof window !== 'undefined' ? window : globalThis);
