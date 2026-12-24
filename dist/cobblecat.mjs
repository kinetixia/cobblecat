#!/usr/bin/env node
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toBinaryNode = Uint8Array.fromBase64 || ((base64) => new Uint8Array(Buffer.from(base64, "base64")));

// node_modules/jpeg-js/lib/encoder.js
var require_encoder = __commonJS({
  "node_modules/jpeg-js/lib/encoder.js"(exports, module) {
    var btoa = btoa || function(buf) {
      return Buffer.from(buf).toString("base64");
    };
    function JPEGEncoder(quality) {
      var self2 = this;
      var fround = Math.round;
      var ffloor = Math.floor;
      var YTable = new Array(64);
      var UVTable = new Array(64);
      var fdtbl_Y = new Array(64);
      var fdtbl_UV = new Array(64);
      var YDC_HT;
      var UVDC_HT;
      var YAC_HT;
      var UVAC_HT;
      var bitcode = new Array(65535);
      var category = new Array(65535);
      var outputfDCTQuant = new Array(64);
      var DU = new Array(64);
      var byteout = [];
      var bytenew = 0;
      var bytepos = 7;
      var YDU = new Array(64);
      var UDU = new Array(64);
      var VDU = new Array(64);
      var clt = new Array(256);
      var RGB_YUV_TABLE = new Array(2048);
      var currentQuality;
      var ZigZag = [
        0,
        1,
        5,
        6,
        14,
        15,
        27,
        28,
        2,
        4,
        7,
        13,
        16,
        26,
        29,
        42,
        3,
        8,
        12,
        17,
        25,
        30,
        41,
        43,
        9,
        11,
        18,
        24,
        31,
        40,
        44,
        53,
        10,
        19,
        23,
        32,
        39,
        45,
        52,
        54,
        20,
        22,
        33,
        38,
        46,
        51,
        55,
        60,
        21,
        34,
        37,
        47,
        50,
        56,
        59,
        61,
        35,
        36,
        48,
        49,
        57,
        58,
        62,
        63
      ];
      var std_dc_luminance_nrcodes = [0, 0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0];
      var std_dc_luminance_values = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      var std_ac_luminance_nrcodes = [0, 0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 125];
      var std_ac_luminance_values = [
        1,
        2,
        3,
        0,
        4,
        17,
        5,
        18,
        33,
        49,
        65,
        6,
        19,
        81,
        97,
        7,
        34,
        113,
        20,
        50,
        129,
        145,
        161,
        8,
        35,
        66,
        177,
        193,
        21,
        82,
        209,
        240,
        36,
        51,
        98,
        114,
        130,
        9,
        10,
        22,
        23,
        24,
        25,
        26,
        37,
        38,
        39,
        40,
        41,
        42,
        52,
        53,
        54,
        55,
        56,
        57,
        58,
        67,
        68,
        69,
        70,
        71,
        72,
        73,
        74,
        83,
        84,
        85,
        86,
        87,
        88,
        89,
        90,
        99,
        100,
        101,
        102,
        103,
        104,
        105,
        106,
        115,
        116,
        117,
        118,
        119,
        120,
        121,
        122,
        131,
        132,
        133,
        134,
        135,
        136,
        137,
        138,
        146,
        147,
        148,
        149,
        150,
        151,
        152,
        153,
        154,
        162,
        163,
        164,
        165,
        166,
        167,
        168,
        169,
        170,
        178,
        179,
        180,
        181,
        182,
        183,
        184,
        185,
        186,
        194,
        195,
        196,
        197,
        198,
        199,
        200,
        201,
        202,
        210,
        211,
        212,
        213,
        214,
        215,
        216,
        217,
        218,
        225,
        226,
        227,
        228,
        229,
        230,
        231,
        232,
        233,
        234,
        241,
        242,
        243,
        244,
        245,
        246,
        247,
        248,
        249,
        250
      ];
      var std_dc_chrominance_nrcodes = [0, 0, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0];
      var std_dc_chrominance_values = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      var std_ac_chrominance_nrcodes = [0, 0, 2, 1, 2, 4, 4, 3, 4, 7, 5, 4, 4, 0, 1, 2, 119];
      var std_ac_chrominance_values = [
        0,
        1,
        2,
        3,
        17,
        4,
        5,
        33,
        49,
        6,
        18,
        65,
        81,
        7,
        97,
        113,
        19,
        34,
        50,
        129,
        8,
        20,
        66,
        145,
        161,
        177,
        193,
        9,
        35,
        51,
        82,
        240,
        21,
        98,
        114,
        209,
        10,
        22,
        36,
        52,
        225,
        37,
        241,
        23,
        24,
        25,
        26,
        38,
        39,
        40,
        41,
        42,
        53,
        54,
        55,
        56,
        57,
        58,
        67,
        68,
        69,
        70,
        71,
        72,
        73,
        74,
        83,
        84,
        85,
        86,
        87,
        88,
        89,
        90,
        99,
        100,
        101,
        102,
        103,
        104,
        105,
        106,
        115,
        116,
        117,
        118,
        119,
        120,
        121,
        122,
        130,
        131,
        132,
        133,
        134,
        135,
        136,
        137,
        138,
        146,
        147,
        148,
        149,
        150,
        151,
        152,
        153,
        154,
        162,
        163,
        164,
        165,
        166,
        167,
        168,
        169,
        170,
        178,
        179,
        180,
        181,
        182,
        183,
        184,
        185,
        186,
        194,
        195,
        196,
        197,
        198,
        199,
        200,
        201,
        202,
        210,
        211,
        212,
        213,
        214,
        215,
        216,
        217,
        218,
        226,
        227,
        228,
        229,
        230,
        231,
        232,
        233,
        234,
        242,
        243,
        244,
        245,
        246,
        247,
        248,
        249,
        250
      ];
      function initQuantTables(sf) {
        var YQT = [
          16,
          11,
          10,
          16,
          24,
          40,
          51,
          61,
          12,
          12,
          14,
          19,
          26,
          58,
          60,
          55,
          14,
          13,
          16,
          24,
          40,
          57,
          69,
          56,
          14,
          17,
          22,
          29,
          51,
          87,
          80,
          62,
          18,
          22,
          37,
          56,
          68,
          109,
          103,
          77,
          24,
          35,
          55,
          64,
          81,
          104,
          113,
          92,
          49,
          64,
          78,
          87,
          103,
          121,
          120,
          101,
          72,
          92,
          95,
          98,
          112,
          100,
          103,
          99
        ];
        for (var i = 0; i < 64; i++) {
          var t = ffloor((YQT[i] * sf + 50) / 100);
          if (t < 1) {
            t = 1;
          } else if (t > 255) {
            t = 255;
          }
          YTable[ZigZag[i]] = t;
        }
        var UVQT = [
          17,
          18,
          24,
          47,
          99,
          99,
          99,
          99,
          18,
          21,
          26,
          66,
          99,
          99,
          99,
          99,
          24,
          26,
          56,
          99,
          99,
          99,
          99,
          99,
          47,
          66,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99,
          99
        ];
        for (var j = 0; j < 64; j++) {
          var u = ffloor((UVQT[j] * sf + 50) / 100);
          if (u < 1) {
            u = 1;
          } else if (u > 255) {
            u = 255;
          }
          UVTable[ZigZag[j]] = u;
        }
        var aasf = [
          1,
          1.387039845,
          1.306562965,
          1.175875602,
          1,
          0.785694958,
          0.5411961,
          0.275899379
        ];
        var k = 0;
        for (var row2 = 0; row2 < 8; row2++) {
          for (var col = 0; col < 8; col++) {
            fdtbl_Y[k] = 1 / (YTable[ZigZag[k]] * aasf[row2] * aasf[col] * 8);
            fdtbl_UV[k] = 1 / (UVTable[ZigZag[k]] * aasf[row2] * aasf[col] * 8);
            k++;
          }
        }
      }
      function computeHuffmanTbl(nrcodes, std_table) {
        var codevalue = 0;
        var pos_in_table = 0;
        var HT = new Array();
        for (var k = 1; k <= 16; k++) {
          for (var j = 1; j <= nrcodes[k]; j++) {
            HT[std_table[pos_in_table]] = [];
            HT[std_table[pos_in_table]][0] = codevalue;
            HT[std_table[pos_in_table]][1] = k;
            pos_in_table++;
            codevalue++;
          }
          codevalue *= 2;
        }
        return HT;
      }
      function initHuffmanTbl() {
        YDC_HT = computeHuffmanTbl(std_dc_luminance_nrcodes, std_dc_luminance_values);
        UVDC_HT = computeHuffmanTbl(std_dc_chrominance_nrcodes, std_dc_chrominance_values);
        YAC_HT = computeHuffmanTbl(std_ac_luminance_nrcodes, std_ac_luminance_values);
        UVAC_HT = computeHuffmanTbl(std_ac_chrominance_nrcodes, std_ac_chrominance_values);
      }
      function initCategoryNumber() {
        var nrlower = 1;
        var nrupper = 2;
        for (var cat = 1; cat <= 15; cat++) {
          for (var nr = nrlower; nr < nrupper; nr++) {
            category[32767 + nr] = cat;
            bitcode[32767 + nr] = [];
            bitcode[32767 + nr][1] = cat;
            bitcode[32767 + nr][0] = nr;
          }
          for (var nrneg = -(nrupper - 1); nrneg <= -nrlower; nrneg++) {
            category[32767 + nrneg] = cat;
            bitcode[32767 + nrneg] = [];
            bitcode[32767 + nrneg][1] = cat;
            bitcode[32767 + nrneg][0] = nrupper - 1 + nrneg;
          }
          nrlower <<= 1;
          nrupper <<= 1;
        }
      }
      function initRGBYUVTable() {
        for (var i = 0; i < 256; i++) {
          RGB_YUV_TABLE[i] = 19595 * i;
          RGB_YUV_TABLE[i + 256 >> 0] = 38470 * i;
          RGB_YUV_TABLE[i + 512 >> 0] = 7471 * i + 32768;
          RGB_YUV_TABLE[i + 768 >> 0] = -11059 * i;
          RGB_YUV_TABLE[i + 1024 >> 0] = -21709 * i;
          RGB_YUV_TABLE[i + 1280 >> 0] = 32768 * i + 8421375;
          RGB_YUV_TABLE[i + 1536 >> 0] = -27439 * i;
          RGB_YUV_TABLE[i + 1792 >> 0] = -5329 * i;
        }
      }
      function writeBits(bs) {
        var value = bs[0];
        var posval = bs[1] - 1;
        while (posval >= 0) {
          if (value & 1 << posval) {
            bytenew |= 1 << bytepos;
          }
          posval--;
          bytepos--;
          if (bytepos < 0) {
            if (bytenew == 255) {
              writeByte(255);
              writeByte(0);
            } else {
              writeByte(bytenew);
            }
            bytepos = 7;
            bytenew = 0;
          }
        }
      }
      function writeByte(value) {
        byteout.push(value);
      }
      function writeWord(value) {
        writeByte(value >> 8 & 255);
        writeByte(value & 255);
      }
      function fDCTQuant(data, fdtbl) {
        var d0, d1, d2, d3, d4, d5, d6, d7;
        var dataOff = 0;
        var i;
        var I8 = 8;
        var I642 = 64;
        for (i = 0; i < I8; ++i) {
          d0 = data[dataOff];
          d1 = data[dataOff + 1];
          d2 = data[dataOff + 2];
          d3 = data[dataOff + 3];
          d4 = data[dataOff + 4];
          d5 = data[dataOff + 5];
          d6 = data[dataOff + 6];
          d7 = data[dataOff + 7];
          var tmp0 = d0 + d7;
          var tmp7 = d0 - d7;
          var tmp1 = d1 + d6;
          var tmp6 = d1 - d6;
          var tmp2 = d2 + d5;
          var tmp5 = d2 - d5;
          var tmp3 = d3 + d4;
          var tmp4 = d3 - d4;
          var tmp10 = tmp0 + tmp3;
          var tmp13 = tmp0 - tmp3;
          var tmp11 = tmp1 + tmp2;
          var tmp12 = tmp1 - tmp2;
          data[dataOff] = tmp10 + tmp11;
          data[dataOff + 4] = tmp10 - tmp11;
          var z1 = (tmp12 + tmp13) * 0.707106781;
          data[dataOff + 2] = tmp13 + z1;
          data[dataOff + 6] = tmp13 - z1;
          tmp10 = tmp4 + tmp5;
          tmp11 = tmp5 + tmp6;
          tmp12 = tmp6 + tmp7;
          var z5 = (tmp10 - tmp12) * 0.382683433;
          var z2 = 0.5411961 * tmp10 + z5;
          var z4 = 1.306562965 * tmp12 + z5;
          var z3 = tmp11 * 0.707106781;
          var z11 = tmp7 + z3;
          var z13 = tmp7 - z3;
          data[dataOff + 5] = z13 + z2;
          data[dataOff + 3] = z13 - z2;
          data[dataOff + 1] = z11 + z4;
          data[dataOff + 7] = z11 - z4;
          dataOff += 8;
        }
        dataOff = 0;
        for (i = 0; i < I8; ++i) {
          d0 = data[dataOff];
          d1 = data[dataOff + 8];
          d2 = data[dataOff + 16];
          d3 = data[dataOff + 24];
          d4 = data[dataOff + 32];
          d5 = data[dataOff + 40];
          d6 = data[dataOff + 48];
          d7 = data[dataOff + 56];
          var tmp0p2 = d0 + d7;
          var tmp7p2 = d0 - d7;
          var tmp1p2 = d1 + d6;
          var tmp6p2 = d1 - d6;
          var tmp2p2 = d2 + d5;
          var tmp5p2 = d2 - d5;
          var tmp3p2 = d3 + d4;
          var tmp4p2 = d3 - d4;
          var tmp10p2 = tmp0p2 + tmp3p2;
          var tmp13p2 = tmp0p2 - tmp3p2;
          var tmp11p2 = tmp1p2 + tmp2p2;
          var tmp12p2 = tmp1p2 - tmp2p2;
          data[dataOff] = tmp10p2 + tmp11p2;
          data[dataOff + 32] = tmp10p2 - tmp11p2;
          var z1p2 = (tmp12p2 + tmp13p2) * 0.707106781;
          data[dataOff + 16] = tmp13p2 + z1p2;
          data[dataOff + 48] = tmp13p2 - z1p2;
          tmp10p2 = tmp4p2 + tmp5p2;
          tmp11p2 = tmp5p2 + tmp6p2;
          tmp12p2 = tmp6p2 + tmp7p2;
          var z5p2 = (tmp10p2 - tmp12p2) * 0.382683433;
          var z2p2 = 0.5411961 * tmp10p2 + z5p2;
          var z4p2 = 1.306562965 * tmp12p2 + z5p2;
          var z3p2 = tmp11p2 * 0.707106781;
          var z11p2 = tmp7p2 + z3p2;
          var z13p2 = tmp7p2 - z3p2;
          data[dataOff + 40] = z13p2 + z2p2;
          data[dataOff + 24] = z13p2 - z2p2;
          data[dataOff + 8] = z11p2 + z4p2;
          data[dataOff + 56] = z11p2 - z4p2;
          dataOff++;
        }
        var fDCTQuant2;
        for (i = 0; i < I642; ++i) {
          fDCTQuant2 = data[i] * fdtbl[i];
          outputfDCTQuant[i] = fDCTQuant2 > 0 ? fDCTQuant2 + 0.5 | 0 : fDCTQuant2 - 0.5 | 0;
        }
        return outputfDCTQuant;
      }
      function writeAPP0() {
        writeWord(65504);
        writeWord(16);
        writeByte(74);
        writeByte(70);
        writeByte(73);
        writeByte(70);
        writeByte(0);
        writeByte(1);
        writeByte(1);
        writeByte(0);
        writeWord(1);
        writeWord(1);
        writeByte(0);
        writeByte(0);
      }
      function writeAPP1(exifBuffer) {
        if (!exifBuffer) return;
        writeWord(65505);
        if (exifBuffer[0] === 69 && exifBuffer[1] === 120 && exifBuffer[2] === 105 && exifBuffer[3] === 102) {
          writeWord(exifBuffer.length + 2);
        } else {
          writeWord(exifBuffer.length + 5 + 2);
          writeByte(69);
          writeByte(120);
          writeByte(105);
          writeByte(102);
          writeByte(0);
        }
        for (var i = 0; i < exifBuffer.length; i++) {
          writeByte(exifBuffer[i]);
        }
      }
      function writeSOF0(width, height) {
        writeWord(65472);
        writeWord(17);
        writeByte(8);
        writeWord(height);
        writeWord(width);
        writeByte(3);
        writeByte(1);
        writeByte(17);
        writeByte(0);
        writeByte(2);
        writeByte(17);
        writeByte(1);
        writeByte(3);
        writeByte(17);
        writeByte(1);
      }
      function writeDQT() {
        writeWord(65499);
        writeWord(132);
        writeByte(0);
        for (var i = 0; i < 64; i++) {
          writeByte(YTable[i]);
        }
        writeByte(1);
        for (var j = 0; j < 64; j++) {
          writeByte(UVTable[j]);
        }
      }
      function writeDHT() {
        writeWord(65476);
        writeWord(418);
        writeByte(0);
        for (var i = 0; i < 16; i++) {
          writeByte(std_dc_luminance_nrcodes[i + 1]);
        }
        for (var j = 0; j <= 11; j++) {
          writeByte(std_dc_luminance_values[j]);
        }
        writeByte(16);
        for (var k = 0; k < 16; k++) {
          writeByte(std_ac_luminance_nrcodes[k + 1]);
        }
        for (var l = 0; l <= 161; l++) {
          writeByte(std_ac_luminance_values[l]);
        }
        writeByte(1);
        for (var m = 0; m < 16; m++) {
          writeByte(std_dc_chrominance_nrcodes[m + 1]);
        }
        for (var n = 0; n <= 11; n++) {
          writeByte(std_dc_chrominance_values[n]);
        }
        writeByte(17);
        for (var o2 = 0; o2 < 16; o2++) {
          writeByte(std_ac_chrominance_nrcodes[o2 + 1]);
        }
        for (var p = 0; p <= 161; p++) {
          writeByte(std_ac_chrominance_values[p]);
        }
      }
      function writeCOM(comments) {
        if (typeof comments === "undefined" || comments.constructor !== Array) return;
        comments.forEach((e) => {
          if (typeof e !== "string") return;
          writeWord(65534);
          var l = e.length;
          writeWord(l + 2);
          var i;
          for (i = 0; i < l; i++)
            writeByte(e.charCodeAt(i));
        });
      }
      function writeSOS() {
        writeWord(65498);
        writeWord(12);
        writeByte(3);
        writeByte(1);
        writeByte(0);
        writeByte(2);
        writeByte(17);
        writeByte(3);
        writeByte(17);
        writeByte(0);
        writeByte(63);
        writeByte(0);
      }
      function processDU(CDU, fdtbl, DC, HTDC, HTAC) {
        var EOB = HTAC[0];
        var M16zeroes = HTAC[240];
        var pos;
        var I162 = 16;
        var I63 = 63;
        var I642 = 64;
        var DU_DCT = fDCTQuant(CDU, fdtbl);
        for (var j = 0; j < I642; ++j) {
          DU[ZigZag[j]] = DU_DCT[j];
        }
        var Diff = DU[0] - DC;
        DC = DU[0];
        if (Diff == 0) {
          writeBits(HTDC[0]);
        } else {
          pos = 32767 + Diff;
          writeBits(HTDC[category[pos]]);
          writeBits(bitcode[pos]);
        }
        var end0pos = 63;
        for (; end0pos > 0 && DU[end0pos] == 0; end0pos--) {
        }
        ;
        if (end0pos == 0) {
          writeBits(EOB);
          return DC;
        }
        var i = 1;
        var lng;
        while (i <= end0pos) {
          var startpos = i;
          for (; DU[i] == 0 && i <= end0pos; ++i) {
          }
          var nrzeroes = i - startpos;
          if (nrzeroes >= I162) {
            lng = nrzeroes >> 4;
            for (var nrmarker = 1; nrmarker <= lng; ++nrmarker)
              writeBits(M16zeroes);
            nrzeroes = nrzeroes & 15;
          }
          pos = 32767 + DU[i];
          writeBits(HTAC[(nrzeroes << 4) + category[pos]]);
          writeBits(bitcode[pos]);
          i++;
        }
        if (end0pos != I63) {
          writeBits(EOB);
        }
        return DC;
      }
      function initCharLookupTable() {
        var sfcc = String.fromCharCode;
        for (var i = 0; i < 256; i++) {
          clt[i] = sfcc(i);
        }
      }
      this.encode = function(image, quality2) {
        var time_start = (/* @__PURE__ */ new Date()).getTime();
        if (quality2) setQuality(quality2);
        byteout = new Array();
        bytenew = 0;
        bytepos = 7;
        writeWord(65496);
        writeAPP0();
        writeCOM(image.comments);
        writeAPP1(image.exifBuffer);
        writeDQT();
        writeSOF0(image.width, image.height);
        writeDHT();
        writeSOS();
        var DCY = 0;
        var DCU = 0;
        var DCV = 0;
        bytenew = 0;
        bytepos = 7;
        this.encode.displayName = "_encode_";
        var imageData = image.data;
        var width = image.width;
        var height = image.height;
        var quadWidth = width * 4;
        var tripleWidth = width * 3;
        var x, y = 0;
        var r, g, b;
        var start, p, col, row2, pos;
        while (y < height) {
          x = 0;
          while (x < quadWidth) {
            start = quadWidth * y + x;
            p = start;
            col = -1;
            row2 = 0;
            for (pos = 0; pos < 64; pos++) {
              row2 = pos >> 3;
              col = (pos & 7) * 4;
              p = start + row2 * quadWidth + col;
              if (y + row2 >= height) {
                p -= quadWidth * (y + 1 + row2 - height);
              }
              if (x + col >= quadWidth) {
                p -= x + col - quadWidth + 4;
              }
              r = imageData[p++];
              g = imageData[p++];
              b = imageData[p++];
              YDU[pos] = (RGB_YUV_TABLE[r] + RGB_YUV_TABLE[g + 256 >> 0] + RGB_YUV_TABLE[b + 512 >> 0] >> 16) - 128;
              UDU[pos] = (RGB_YUV_TABLE[r + 768 >> 0] + RGB_YUV_TABLE[g + 1024 >> 0] + RGB_YUV_TABLE[b + 1280 >> 0] >> 16) - 128;
              VDU[pos] = (RGB_YUV_TABLE[r + 1280 >> 0] + RGB_YUV_TABLE[g + 1536 >> 0] + RGB_YUV_TABLE[b + 1792 >> 0] >> 16) - 128;
            }
            DCY = processDU(YDU, fdtbl_Y, DCY, YDC_HT, YAC_HT);
            DCU = processDU(UDU, fdtbl_UV, DCU, UVDC_HT, UVAC_HT);
            DCV = processDU(VDU, fdtbl_UV, DCV, UVDC_HT, UVAC_HT);
            x += 32;
          }
          y += 8;
        }
        if (bytepos >= 0) {
          var fillbits = [];
          fillbits[1] = bytepos + 1;
          fillbits[0] = (1 << bytepos + 1) - 1;
          writeBits(fillbits);
        }
        writeWord(65497);
        if (typeof module === "undefined") return new Uint8Array(byteout);
        return Buffer.from(byteout);
        var jpegDataUri = "data:image/jpeg;base64," + btoa(byteout.join(""));
        byteout = [];
        var duration = (/* @__PURE__ */ new Date()).getTime() - time_start;
        return jpegDataUri;
      };
      function setQuality(quality2) {
        if (quality2 <= 0) {
          quality2 = 1;
        }
        if (quality2 > 100) {
          quality2 = 100;
        }
        if (currentQuality == quality2) return;
        var sf = 0;
        if (quality2 < 50) {
          sf = Math.floor(5e3 / quality2);
        } else {
          sf = Math.floor(200 - quality2 * 2);
        }
        initQuantTables(sf);
        currentQuality = quality2;
      }
      function init2() {
        var time_start = (/* @__PURE__ */ new Date()).getTime();
        if (!quality) quality = 50;
        initCharLookupTable();
        initHuffmanTbl();
        initCategoryNumber();
        initRGBYUVTable();
        setQuality(quality);
        var duration = (/* @__PURE__ */ new Date()).getTime() - time_start;
      }
      init2();
    }
    if (typeof module !== "undefined") {
      module.exports = encode;
    } else if (typeof window !== "undefined") {
      window["jpeg-js"] = window["jpeg-js"] || {};
      window["jpeg-js"].encode = encode;
    }
    function encode(imgData, qu) {
      if (typeof qu === "undefined") qu = 50;
      var encoder2 = new JPEGEncoder(qu);
      var data = encoder2.encode(imgData, qu);
      return {
        data,
        width: imgData.width,
        height: imgData.height
      };
    }
  }
});

// node_modules/jpeg-js/lib/decoder.js
var require_decoder = __commonJS({
  "node_modules/jpeg-js/lib/decoder.js"(exports, module) {
    var JpegImage = (function jpegImage() {
      "use strict";
      var dctZigZag = new Int32Array([
        0,
        1,
        8,
        16,
        9,
        2,
        3,
        10,
        17,
        24,
        32,
        25,
        18,
        11,
        4,
        5,
        12,
        19,
        26,
        33,
        40,
        48,
        41,
        34,
        27,
        20,
        13,
        6,
        7,
        14,
        21,
        28,
        35,
        42,
        49,
        56,
        57,
        50,
        43,
        36,
        29,
        22,
        15,
        23,
        30,
        37,
        44,
        51,
        58,
        59,
        52,
        45,
        38,
        31,
        39,
        46,
        53,
        60,
        61,
        54,
        47,
        55,
        62,
        63
      ]);
      var dctCos1 = 4017;
      var dctSin1 = 799;
      var dctCos3 = 3406;
      var dctSin3 = 2276;
      var dctCos6 = 1567;
      var dctSin6 = 3784;
      var dctSqrt2 = 5793;
      var dctSqrt1d2 = 2896;
      function constructor() {
      }
      function buildHuffmanTable2(codeLengths, values) {
        var k = 0, code = [], i, j, length = 16;
        while (length > 0 && !codeLengths[length - 1])
          length--;
        code.push({ children: [], index: 0 });
        var p = code[0], q;
        for (i = 0; i < length; i++) {
          for (j = 0; j < codeLengths[i]; j++) {
            p = code.pop();
            p.children[p.index] = values[k];
            while (p.index > 0) {
              if (code.length === 0)
                throw new Error("Could not recreate Huffman Table");
              p = code.pop();
            }
            p.index++;
            code.push(p);
            while (code.length <= i) {
              code.push(q = { children: [], index: 0 });
              p.children[p.index] = q.children;
              p = q;
            }
            k++;
          }
          if (i + 1 < length) {
            code.push(q = { children: [], index: 0 });
            p.children[p.index] = q.children;
            p = q;
          }
        }
        return code[0].children;
      }
      function decodeScan(data, offset, frame, components, resetInterval, spectralStart, spectralEnd, successivePrev, successive, opts) {
        var precision = frame.precision;
        var samplesPerLine = frame.samplesPerLine;
        var scanLines = frame.scanLines;
        var mcusPerLine = frame.mcusPerLine;
        var progressive = frame.progressive;
        var maxH = frame.maxH, maxV = frame.maxV;
        var startOffset = offset, bitsData = 0, bitsCount = 0;
        function readBit() {
          if (bitsCount > 0) {
            bitsCount--;
            return bitsData >> bitsCount & 1;
          }
          bitsData = data[offset++];
          if (bitsData == 255) {
            var nextByte = data[offset++];
            if (nextByte) {
              throw new Error("unexpected marker: " + (bitsData << 8 | nextByte).toString(16));
            }
          }
          bitsCount = 7;
          return bitsData >>> 7;
        }
        function decodeHuffman(tree) {
          var node = tree, bit;
          while ((bit = readBit()) !== null) {
            node = node[bit];
            if (typeof node === "number")
              return node;
            if (typeof node !== "object")
              throw new Error("invalid huffman sequence");
          }
          return null;
        }
        function receive(length) {
          var n2 = 0;
          while (length > 0) {
            var bit = readBit();
            if (bit === null) return;
            n2 = n2 << 1 | bit;
            length--;
          }
          return n2;
        }
        function receiveAndExtend(length) {
          var n2 = receive(length);
          if (n2 >= 1 << length - 1)
            return n2;
          return n2 + (-1 << length) + 1;
        }
        function decodeBaseline(component2, zz) {
          var t = decodeHuffman(component2.huffmanTableDC);
          var diff = t === 0 ? 0 : receiveAndExtend(t);
          zz[0] = component2.pred += diff;
          var k2 = 1;
          while (k2 < 64) {
            var rs = decodeHuffman(component2.huffmanTableAC);
            var s = rs & 15, r = rs >> 4;
            if (s === 0) {
              if (r < 15)
                break;
              k2 += 16;
              continue;
            }
            k2 += r;
            var z = dctZigZag[k2];
            zz[z] = receiveAndExtend(s);
            k2++;
          }
        }
        function decodeDCFirst(component2, zz) {
          var t = decodeHuffman(component2.huffmanTableDC);
          var diff = t === 0 ? 0 : receiveAndExtend(t) << successive;
          zz[0] = component2.pred += diff;
        }
        function decodeDCSuccessive(component2, zz) {
          zz[0] |= readBit() << successive;
        }
        var eobrun = 0;
        function decodeACFirst(component2, zz) {
          if (eobrun > 0) {
            eobrun--;
            return;
          }
          var k2 = spectralStart, e = spectralEnd;
          while (k2 <= e) {
            var rs = decodeHuffman(component2.huffmanTableAC);
            var s = rs & 15, r = rs >> 4;
            if (s === 0) {
              if (r < 15) {
                eobrun = receive(r) + (1 << r) - 1;
                break;
              }
              k2 += 16;
              continue;
            }
            k2 += r;
            var z = dctZigZag[k2];
            zz[z] = receiveAndExtend(s) * (1 << successive);
            k2++;
          }
        }
        var successiveACState = 0, successiveACNextValue;
        function decodeACSuccessive(component2, zz) {
          var k2 = spectralStart, e = spectralEnd, r = 0;
          while (k2 <= e) {
            var z = dctZigZag[k2];
            var direction = zz[z] < 0 ? -1 : 1;
            switch (successiveACState) {
              case 0:
                var rs = decodeHuffman(component2.huffmanTableAC);
                var s = rs & 15, r = rs >> 4;
                if (s === 0) {
                  if (r < 15) {
                    eobrun = receive(r) + (1 << r);
                    successiveACState = 4;
                  } else {
                    r = 16;
                    successiveACState = 1;
                  }
                } else {
                  if (s !== 1)
                    throw new Error("invalid ACn encoding");
                  successiveACNextValue = receiveAndExtend(s);
                  successiveACState = r ? 2 : 3;
                }
                continue;
              case 1:
              // skipping r zero items
              case 2:
                if (zz[z])
                  zz[z] += (readBit() << successive) * direction;
                else {
                  r--;
                  if (r === 0)
                    successiveACState = successiveACState == 2 ? 3 : 0;
                }
                break;
              case 3:
                if (zz[z])
                  zz[z] += (readBit() << successive) * direction;
                else {
                  zz[z] = successiveACNextValue << successive;
                  successiveACState = 0;
                }
                break;
              case 4:
                if (zz[z])
                  zz[z] += (readBit() << successive) * direction;
                break;
            }
            k2++;
          }
          if (successiveACState === 4) {
            eobrun--;
            if (eobrun === 0)
              successiveACState = 0;
          }
        }
        function decodeMcu(component2, decode4, mcu2, row2, col) {
          var mcuRow = mcu2 / mcusPerLine | 0;
          var mcuCol = mcu2 % mcusPerLine;
          var blockRow = mcuRow * component2.v + row2;
          var blockCol = mcuCol * component2.h + col;
          if (component2.blocks[blockRow] === void 0 && opts.tolerantDecoding)
            return;
          decode4(component2, component2.blocks[blockRow][blockCol]);
        }
        function decodeBlock(component2, decode4, mcu2) {
          var blockRow = mcu2 / component2.blocksPerLine | 0;
          var blockCol = mcu2 % component2.blocksPerLine;
          if (component2.blocks[blockRow] === void 0 && opts.tolerantDecoding)
            return;
          decode4(component2, component2.blocks[blockRow][blockCol]);
        }
        var componentsLength = components.length;
        var component, i, j, k, n;
        var decodeFn;
        if (progressive) {
          if (spectralStart === 0)
            decodeFn = successivePrev === 0 ? decodeDCFirst : decodeDCSuccessive;
          else
            decodeFn = successivePrev === 0 ? decodeACFirst : decodeACSuccessive;
        } else {
          decodeFn = decodeBaseline;
        }
        var mcu = 0, marker;
        var mcuExpected;
        if (componentsLength == 1) {
          mcuExpected = components[0].blocksPerLine * components[0].blocksPerColumn;
        } else {
          mcuExpected = mcusPerLine * frame.mcusPerColumn;
        }
        if (!resetInterval) resetInterval = mcuExpected;
        var h, v;
        while (mcu < mcuExpected) {
          for (i = 0; i < componentsLength; i++)
            components[i].pred = 0;
          eobrun = 0;
          if (componentsLength == 1) {
            component = components[0];
            for (n = 0; n < resetInterval; n++) {
              decodeBlock(component, decodeFn, mcu);
              mcu++;
            }
          } else {
            for (n = 0; n < resetInterval; n++) {
              for (i = 0; i < componentsLength; i++) {
                component = components[i];
                h = component.h;
                v = component.v;
                for (j = 0; j < v; j++) {
                  for (k = 0; k < h; k++) {
                    decodeMcu(component, decodeFn, mcu, j, k);
                  }
                }
              }
              mcu++;
              if (mcu === mcuExpected) break;
            }
          }
          if (mcu === mcuExpected) {
            do {
              if (data[offset] === 255) {
                if (data[offset + 1] !== 0) {
                  break;
                }
              }
              offset += 1;
            } while (offset < data.length - 2);
          }
          bitsCount = 0;
          marker = data[offset] << 8 | data[offset + 1];
          if (marker < 65280) {
            throw new Error("marker was not found");
          }
          if (marker >= 65488 && marker <= 65495) {
            offset += 2;
          } else
            break;
        }
        return offset - startOffset;
      }
      function buildComponentData(frame, component) {
        var lines2 = [];
        var blocksPerLine = component.blocksPerLine;
        var blocksPerColumn = component.blocksPerColumn;
        var samplesPerLine = blocksPerLine << 3;
        var R = new Int32Array(64), r = new Uint8Array(64);
        function quantizeAndInverse(zz, dataOut, dataIn) {
          var qt = component.quantizationTable;
          var v0, v1, v2, v3, v4, v5, v6, v7, t;
          var p = dataIn;
          var i2;
          for (i2 = 0; i2 < 64; i2++)
            p[i2] = zz[i2] * qt[i2];
          for (i2 = 0; i2 < 8; ++i2) {
            var row2 = 8 * i2;
            if (p[1 + row2] == 0 && p[2 + row2] == 0 && p[3 + row2] == 0 && p[4 + row2] == 0 && p[5 + row2] == 0 && p[6 + row2] == 0 && p[7 + row2] == 0) {
              t = dctSqrt2 * p[0 + row2] + 512 >> 10;
              p[0 + row2] = t;
              p[1 + row2] = t;
              p[2 + row2] = t;
              p[3 + row2] = t;
              p[4 + row2] = t;
              p[5 + row2] = t;
              p[6 + row2] = t;
              p[7 + row2] = t;
              continue;
            }
            v0 = dctSqrt2 * p[0 + row2] + 128 >> 8;
            v1 = dctSqrt2 * p[4 + row2] + 128 >> 8;
            v2 = p[2 + row2];
            v3 = p[6 + row2];
            v4 = dctSqrt1d2 * (p[1 + row2] - p[7 + row2]) + 128 >> 8;
            v7 = dctSqrt1d2 * (p[1 + row2] + p[7 + row2]) + 128 >> 8;
            v5 = p[3 + row2] << 4;
            v6 = p[5 + row2] << 4;
            t = v0 - v1 + 1 >> 1;
            v0 = v0 + v1 + 1 >> 1;
            v1 = t;
            t = v2 * dctSin6 + v3 * dctCos6 + 128 >> 8;
            v2 = v2 * dctCos6 - v3 * dctSin6 + 128 >> 8;
            v3 = t;
            t = v4 - v6 + 1 >> 1;
            v4 = v4 + v6 + 1 >> 1;
            v6 = t;
            t = v7 + v5 + 1 >> 1;
            v5 = v7 - v5 + 1 >> 1;
            v7 = t;
            t = v0 - v3 + 1 >> 1;
            v0 = v0 + v3 + 1 >> 1;
            v3 = t;
            t = v1 - v2 + 1 >> 1;
            v1 = v1 + v2 + 1 >> 1;
            v2 = t;
            t = v4 * dctSin3 + v7 * dctCos3 + 2048 >> 12;
            v4 = v4 * dctCos3 - v7 * dctSin3 + 2048 >> 12;
            v7 = t;
            t = v5 * dctSin1 + v6 * dctCos1 + 2048 >> 12;
            v5 = v5 * dctCos1 - v6 * dctSin1 + 2048 >> 12;
            v6 = t;
            p[0 + row2] = v0 + v7;
            p[7 + row2] = v0 - v7;
            p[1 + row2] = v1 + v6;
            p[6 + row2] = v1 - v6;
            p[2 + row2] = v2 + v5;
            p[5 + row2] = v2 - v5;
            p[3 + row2] = v3 + v4;
            p[4 + row2] = v3 - v4;
          }
          for (i2 = 0; i2 < 8; ++i2) {
            var col = i2;
            if (p[1 * 8 + col] == 0 && p[2 * 8 + col] == 0 && p[3 * 8 + col] == 0 && p[4 * 8 + col] == 0 && p[5 * 8 + col] == 0 && p[6 * 8 + col] == 0 && p[7 * 8 + col] == 0) {
              t = dctSqrt2 * dataIn[i2 + 0] + 8192 >> 14;
              p[0 * 8 + col] = t;
              p[1 * 8 + col] = t;
              p[2 * 8 + col] = t;
              p[3 * 8 + col] = t;
              p[4 * 8 + col] = t;
              p[5 * 8 + col] = t;
              p[6 * 8 + col] = t;
              p[7 * 8 + col] = t;
              continue;
            }
            v0 = dctSqrt2 * p[0 * 8 + col] + 2048 >> 12;
            v1 = dctSqrt2 * p[4 * 8 + col] + 2048 >> 12;
            v2 = p[2 * 8 + col];
            v3 = p[6 * 8 + col];
            v4 = dctSqrt1d2 * (p[1 * 8 + col] - p[7 * 8 + col]) + 2048 >> 12;
            v7 = dctSqrt1d2 * (p[1 * 8 + col] + p[7 * 8 + col]) + 2048 >> 12;
            v5 = p[3 * 8 + col];
            v6 = p[5 * 8 + col];
            t = v0 - v1 + 1 >> 1;
            v0 = v0 + v1 + 1 >> 1;
            v1 = t;
            t = v2 * dctSin6 + v3 * dctCos6 + 2048 >> 12;
            v2 = v2 * dctCos6 - v3 * dctSin6 + 2048 >> 12;
            v3 = t;
            t = v4 - v6 + 1 >> 1;
            v4 = v4 + v6 + 1 >> 1;
            v6 = t;
            t = v7 + v5 + 1 >> 1;
            v5 = v7 - v5 + 1 >> 1;
            v7 = t;
            t = v0 - v3 + 1 >> 1;
            v0 = v0 + v3 + 1 >> 1;
            v3 = t;
            t = v1 - v2 + 1 >> 1;
            v1 = v1 + v2 + 1 >> 1;
            v2 = t;
            t = v4 * dctSin3 + v7 * dctCos3 + 2048 >> 12;
            v4 = v4 * dctCos3 - v7 * dctSin3 + 2048 >> 12;
            v7 = t;
            t = v5 * dctSin1 + v6 * dctCos1 + 2048 >> 12;
            v5 = v5 * dctCos1 - v6 * dctSin1 + 2048 >> 12;
            v6 = t;
            p[0 * 8 + col] = v0 + v7;
            p[7 * 8 + col] = v0 - v7;
            p[1 * 8 + col] = v1 + v6;
            p[6 * 8 + col] = v1 - v6;
            p[2 * 8 + col] = v2 + v5;
            p[5 * 8 + col] = v2 - v5;
            p[3 * 8 + col] = v3 + v4;
            p[4 * 8 + col] = v3 - v4;
          }
          for (i2 = 0; i2 < 64; ++i2) {
            var sample2 = 128 + (p[i2] + 8 >> 4);
            dataOut[i2] = sample2 < 0 ? 0 : sample2 > 255 ? 255 : sample2;
          }
        }
        requestMemoryAllocation(samplesPerLine * blocksPerColumn * 8);
        var i, j;
        for (var blockRow = 0; blockRow < blocksPerColumn; blockRow++) {
          var scanLine = blockRow << 3;
          for (i = 0; i < 8; i++)
            lines2.push(new Uint8Array(samplesPerLine));
          for (var blockCol = 0; blockCol < blocksPerLine; blockCol++) {
            quantizeAndInverse(component.blocks[blockRow][blockCol], r, R);
            var offset = 0, sample = blockCol << 3;
            for (j = 0; j < 8; j++) {
              var line = lines2[scanLine + j];
              for (i = 0; i < 8; i++)
                line[sample + i] = r[offset++];
            }
          }
        }
        return lines2;
      }
      function clampTo8bit(a) {
        return a < 0 ? 0 : a > 255 ? 255 : a;
      }
      constructor.prototype = {
        load: function load(path) {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", path, true);
          xhr.responseType = "arraybuffer";
          xhr.onload = (function() {
            var data = new Uint8Array(xhr.response || xhr.mozResponseArrayBuffer);
            this.parse(data);
            if (this.onload)
              this.onload();
          }).bind(this);
          xhr.send(null);
        },
        parse: function parse(data) {
          var maxResolutionInPixels = this.opts.maxResolutionInMP * 1e3 * 1e3;
          var offset = 0, length = data.length;
          function readUint16() {
            var value = data[offset] << 8 | data[offset + 1];
            offset += 2;
            return value;
          }
          function readDataBlock() {
            var length2 = readUint16();
            var array = data.subarray(offset, offset + length2 - 2);
            offset += array.length;
            return array;
          }
          function prepareComponents(frame2) {
            var maxH2 = 1, maxV2 = 1;
            var component2, componentId2;
            for (componentId2 in frame2.components) {
              if (frame2.components.hasOwnProperty(componentId2)) {
                component2 = frame2.components[componentId2];
                if (maxH2 < component2.h) maxH2 = component2.h;
                if (maxV2 < component2.v) maxV2 = component2.v;
              }
            }
            var mcusPerLine = Math.ceil(frame2.samplesPerLine / 8 / maxH2);
            var mcusPerColumn = Math.ceil(frame2.scanLines / 8 / maxV2);
            for (componentId2 in frame2.components) {
              if (frame2.components.hasOwnProperty(componentId2)) {
                component2 = frame2.components[componentId2];
                var blocksPerLine = Math.ceil(Math.ceil(frame2.samplesPerLine / 8) * component2.h / maxH2);
                var blocksPerColumn = Math.ceil(Math.ceil(frame2.scanLines / 8) * component2.v / maxV2);
                var blocksPerLineForMcu = mcusPerLine * component2.h;
                var blocksPerColumnForMcu = mcusPerColumn * component2.v;
                var blocksToAllocate = blocksPerColumnForMcu * blocksPerLineForMcu;
                var blocks2 = [];
                requestMemoryAllocation(blocksToAllocate * 256);
                for (var i2 = 0; i2 < blocksPerColumnForMcu; i2++) {
                  var row2 = [];
                  for (var j2 = 0; j2 < blocksPerLineForMcu; j2++)
                    row2.push(new Int32Array(64));
                  blocks2.push(row2);
                }
                component2.blocksPerLine = blocksPerLine;
                component2.blocksPerColumn = blocksPerColumn;
                component2.blocks = blocks2;
              }
            }
            frame2.maxH = maxH2;
            frame2.maxV = maxV2;
            frame2.mcusPerLine = mcusPerLine;
            frame2.mcusPerColumn = mcusPerColumn;
          }
          var jfif = null;
          var adobe = null;
          var pixels2 = null;
          var frame, resetInterval;
          var quantizationTables = [], frames = [];
          var huffmanTablesAC = [], huffmanTablesDC = [];
          var fileMarker = readUint16();
          var malformedDataOffset = -1;
          this.comments = [];
          if (fileMarker != 65496) {
            throw new Error("SOI not found");
          }
          fileMarker = readUint16();
          while (fileMarker != 65497) {
            var i, j, l;
            switch (fileMarker) {
              case 65280:
                break;
              case 65504:
              // APP0 (Application Specific)
              case 65505:
              // APP1
              case 65506:
              // APP2
              case 65507:
              // APP3
              case 65508:
              // APP4
              case 65509:
              // APP5
              case 65510:
              // APP6
              case 65511:
              // APP7
              case 65512:
              // APP8
              case 65513:
              // APP9
              case 65514:
              // APP10
              case 65515:
              // APP11
              case 65516:
              // APP12
              case 65517:
              // APP13
              case 65518:
              // APP14
              case 65519:
              // APP15
              case 65534:
                var appData = readDataBlock();
                if (fileMarker === 65534) {
                  var comment = String.fromCharCode.apply(null, appData);
                  this.comments.push(comment);
                }
                if (fileMarker === 65504) {
                  if (appData[0] === 74 && appData[1] === 70 && appData[2] === 73 && appData[3] === 70 && appData[4] === 0) {
                    jfif = {
                      version: { major: appData[5], minor: appData[6] },
                      densityUnits: appData[7],
                      xDensity: appData[8] << 8 | appData[9],
                      yDensity: appData[10] << 8 | appData[11],
                      thumbWidth: appData[12],
                      thumbHeight: appData[13],
                      thumbData: appData.subarray(14, 14 + 3 * appData[12] * appData[13])
                    };
                  }
                }
                if (fileMarker === 65505) {
                  if (appData[0] === 69 && appData[1] === 120 && appData[2] === 105 && appData[3] === 102 && appData[4] === 0) {
                    this.exifBuffer = appData.subarray(5, appData.length);
                  }
                }
                if (fileMarker === 65518) {
                  if (appData[0] === 65 && appData[1] === 100 && appData[2] === 111 && appData[3] === 98 && appData[4] === 101 && appData[5] === 0) {
                    adobe = {
                      version: appData[6],
                      flags0: appData[7] << 8 | appData[8],
                      flags1: appData[9] << 8 | appData[10],
                      transformCode: appData[11]
                    };
                  }
                }
                break;
              case 65499:
                var quantizationTablesLength = readUint16();
                var quantizationTablesEnd = quantizationTablesLength + offset - 2;
                while (offset < quantizationTablesEnd) {
                  var quantizationTableSpec = data[offset++];
                  requestMemoryAllocation(64 * 4);
                  var tableData = new Int32Array(64);
                  if (quantizationTableSpec >> 4 === 0) {
                    for (j = 0; j < 64; j++) {
                      var z = dctZigZag[j];
                      tableData[z] = data[offset++];
                    }
                  } else if (quantizationTableSpec >> 4 === 1) {
                    for (j = 0; j < 64; j++) {
                      var z = dctZigZag[j];
                      tableData[z] = readUint16();
                    }
                  } else
                    throw new Error("DQT: invalid table spec");
                  quantizationTables[quantizationTableSpec & 15] = tableData;
                }
                break;
              case 65472:
              // SOF0 (Start of Frame, Baseline DCT)
              case 65473:
              // SOF1 (Start of Frame, Extended DCT)
              case 65474:
                readUint16();
                frame = {};
                frame.extended = fileMarker === 65473;
                frame.progressive = fileMarker === 65474;
                frame.precision = data[offset++];
                frame.scanLines = readUint16();
                frame.samplesPerLine = readUint16();
                frame.components = {};
                frame.componentsOrder = [];
                var pixelsInFrame = frame.scanLines * frame.samplesPerLine;
                if (pixelsInFrame > maxResolutionInPixels) {
                  var exceededAmount = Math.ceil((pixelsInFrame - maxResolutionInPixels) / 1e6);
                  throw new Error(`maxResolutionInMP limit exceeded by ${exceededAmount}MP`);
                }
                var componentsCount = data[offset++], componentId;
                var maxH = 0, maxV = 0;
                for (i = 0; i < componentsCount; i++) {
                  componentId = data[offset];
                  var h = data[offset + 1] >> 4;
                  var v = data[offset + 1] & 15;
                  var qId = data[offset + 2];
                  if (h <= 0 || v <= 0) {
                    throw new Error("Invalid sampling factor, expected values above 0");
                  }
                  frame.componentsOrder.push(componentId);
                  frame.components[componentId] = {
                    h,
                    v,
                    quantizationIdx: qId
                  };
                  offset += 3;
                }
                prepareComponents(frame);
                frames.push(frame);
                break;
              case 65476:
                var huffmanLength = readUint16();
                for (i = 2; i < huffmanLength; ) {
                  var huffmanTableSpec = data[offset++];
                  var codeLengths = new Uint8Array(16);
                  var codeLengthSum = 0;
                  for (j = 0; j < 16; j++, offset++) {
                    codeLengthSum += codeLengths[j] = data[offset];
                  }
                  requestMemoryAllocation(16 + codeLengthSum);
                  var huffmanValues = new Uint8Array(codeLengthSum);
                  for (j = 0; j < codeLengthSum; j++, offset++)
                    huffmanValues[j] = data[offset];
                  i += 17 + codeLengthSum;
                  (huffmanTableSpec >> 4 === 0 ? huffmanTablesDC : huffmanTablesAC)[huffmanTableSpec & 15] = buildHuffmanTable2(codeLengths, huffmanValues);
                }
                break;
              case 65501:
                readUint16();
                resetInterval = readUint16();
                break;
              case 65500:
                readUint16();
                readUint16();
                break;
              case 65498:
                var scanLength = readUint16();
                var selectorsCount = data[offset++];
                var components = [], component;
                for (i = 0; i < selectorsCount; i++) {
                  component = frame.components[data[offset++]];
                  var tableSpec = data[offset++];
                  component.huffmanTableDC = huffmanTablesDC[tableSpec >> 4];
                  component.huffmanTableAC = huffmanTablesAC[tableSpec & 15];
                  components.push(component);
                }
                var spectralStart = data[offset++];
                var spectralEnd = data[offset++];
                var successiveApproximation = data[offset++];
                var processed = decodeScan(
                  data,
                  offset,
                  frame,
                  components,
                  resetInterval,
                  spectralStart,
                  spectralEnd,
                  successiveApproximation >> 4,
                  successiveApproximation & 15,
                  this.opts
                );
                offset += processed;
                break;
              case 65535:
                if (data[offset] !== 255) {
                  offset--;
                }
                break;
              default:
                if (data[offset - 3] == 255 && data[offset - 2] >= 192 && data[offset - 2] <= 254) {
                  offset -= 3;
                  break;
                } else if (fileMarker === 224 || fileMarker == 225) {
                  if (malformedDataOffset !== -1) {
                    throw new Error(`first unknown JPEG marker at offset ${malformedDataOffset.toString(16)}, second unknown JPEG marker ${fileMarker.toString(16)} at offset ${(offset - 1).toString(16)}`);
                  }
                  malformedDataOffset = offset - 1;
                  const nextOffset = readUint16();
                  if (data[offset + nextOffset - 2] === 255) {
                    offset += nextOffset - 2;
                    break;
                  }
                }
                throw new Error("unknown JPEG marker " + fileMarker.toString(16));
            }
            fileMarker = readUint16();
          }
          if (frames.length != 1)
            throw new Error("only single frame JPEGs supported");
          for (var i = 0; i < frames.length; i++) {
            var cp = frames[i].components;
            for (var j in cp) {
              cp[j].quantizationTable = quantizationTables[cp[j].quantizationIdx];
              delete cp[j].quantizationIdx;
            }
          }
          this.width = frame.samplesPerLine;
          this.height = frame.scanLines;
          this.jfif = jfif;
          this.adobe = adobe;
          this.components = [];
          for (var i = 0; i < frame.componentsOrder.length; i++) {
            var component = frame.components[frame.componentsOrder[i]];
            this.components.push({
              lines: buildComponentData(frame, component),
              scaleX: component.h / frame.maxH,
              scaleY: component.v / frame.maxV
            });
          }
        },
        getData: function getData(width, height) {
          var scaleX = this.width / width, scaleY = this.height / height;
          var component1, component2, component3, component4;
          var component1Line, component2Line, component3Line, component4Line;
          var x, y;
          var offset = 0;
          var Y, Cb, Cr, K2, C, M, Ye, R, G, B;
          var colorTransform;
          var dataLength = width * height * this.components.length;
          requestMemoryAllocation(dataLength);
          var data = new Uint8Array(dataLength);
          switch (this.components.length) {
            case 1:
              component1 = this.components[0];
              for (y = 0; y < height; y++) {
                component1Line = component1.lines[0 | y * component1.scaleY * scaleY];
                for (x = 0; x < width; x++) {
                  Y = component1Line[0 | x * component1.scaleX * scaleX];
                  data[offset++] = Y;
                }
              }
              break;
            case 2:
              component1 = this.components[0];
              component2 = this.components[1];
              for (y = 0; y < height; y++) {
                component1Line = component1.lines[0 | y * component1.scaleY * scaleY];
                component2Line = component2.lines[0 | y * component2.scaleY * scaleY];
                for (x = 0; x < width; x++) {
                  Y = component1Line[0 | x * component1.scaleX * scaleX];
                  data[offset++] = Y;
                  Y = component2Line[0 | x * component2.scaleX * scaleX];
                  data[offset++] = Y;
                }
              }
              break;
            case 3:
              colorTransform = true;
              if (this.adobe && this.adobe.transformCode)
                colorTransform = true;
              else if (typeof this.opts.colorTransform !== "undefined")
                colorTransform = !!this.opts.colorTransform;
              component1 = this.components[0];
              component2 = this.components[1];
              component3 = this.components[2];
              for (y = 0; y < height; y++) {
                component1Line = component1.lines[0 | y * component1.scaleY * scaleY];
                component2Line = component2.lines[0 | y * component2.scaleY * scaleY];
                component3Line = component3.lines[0 | y * component3.scaleY * scaleY];
                for (x = 0; x < width; x++) {
                  if (!colorTransform) {
                    R = component1Line[0 | x * component1.scaleX * scaleX];
                    G = component2Line[0 | x * component2.scaleX * scaleX];
                    B = component3Line[0 | x * component3.scaleX * scaleX];
                  } else {
                    Y = component1Line[0 | x * component1.scaleX * scaleX];
                    Cb = component2Line[0 | x * component2.scaleX * scaleX];
                    Cr = component3Line[0 | x * component3.scaleX * scaleX];
                    R = clampTo8bit(Y + 1.402 * (Cr - 128));
                    G = clampTo8bit(Y - 0.3441363 * (Cb - 128) - 0.71413636 * (Cr - 128));
                    B = clampTo8bit(Y + 1.772 * (Cb - 128));
                  }
                  data[offset++] = R;
                  data[offset++] = G;
                  data[offset++] = B;
                }
              }
              break;
            case 4:
              if (!this.adobe)
                throw new Error("Unsupported color mode (4 components)");
              colorTransform = false;
              if (this.adobe && this.adobe.transformCode)
                colorTransform = true;
              else if (typeof this.opts.colorTransform !== "undefined")
                colorTransform = !!this.opts.colorTransform;
              component1 = this.components[0];
              component2 = this.components[1];
              component3 = this.components[2];
              component4 = this.components[3];
              for (y = 0; y < height; y++) {
                component1Line = component1.lines[0 | y * component1.scaleY * scaleY];
                component2Line = component2.lines[0 | y * component2.scaleY * scaleY];
                component3Line = component3.lines[0 | y * component3.scaleY * scaleY];
                component4Line = component4.lines[0 | y * component4.scaleY * scaleY];
                for (x = 0; x < width; x++) {
                  if (!colorTransform) {
                    C = component1Line[0 | x * component1.scaleX * scaleX];
                    M = component2Line[0 | x * component2.scaleX * scaleX];
                    Ye = component3Line[0 | x * component3.scaleX * scaleX];
                    K2 = component4Line[0 | x * component4.scaleX * scaleX];
                  } else {
                    Y = component1Line[0 | x * component1.scaleX * scaleX];
                    Cb = component2Line[0 | x * component2.scaleX * scaleX];
                    Cr = component3Line[0 | x * component3.scaleX * scaleX];
                    K2 = component4Line[0 | x * component4.scaleX * scaleX];
                    C = 255 - clampTo8bit(Y + 1.402 * (Cr - 128));
                    M = 255 - clampTo8bit(Y - 0.3441363 * (Cb - 128) - 0.71413636 * (Cr - 128));
                    Ye = 255 - clampTo8bit(Y + 1.772 * (Cb - 128));
                  }
                  data[offset++] = 255 - C;
                  data[offset++] = 255 - M;
                  data[offset++] = 255 - Ye;
                  data[offset++] = 255 - K2;
                }
              }
              break;
            default:
              throw new Error("Unsupported color mode");
          }
          return data;
        },
        copyToImageData: function copyToImageData(imageData, formatAsRGBA) {
          var width = imageData.width, height = imageData.height;
          var imageDataArray = imageData.data;
          var data = this.getData(width, height);
          var i = 0, j = 0, x, y;
          var Y, K2, C, M, R, G, B;
          switch (this.components.length) {
            case 1:
              for (y = 0; y < height; y++) {
                for (x = 0; x < width; x++) {
                  Y = data[i++];
                  imageDataArray[j++] = Y;
                  imageDataArray[j++] = Y;
                  imageDataArray[j++] = Y;
                  if (formatAsRGBA) {
                    imageDataArray[j++] = 255;
                  }
                }
              }
              break;
            case 3:
              for (y = 0; y < height; y++) {
                for (x = 0; x < width; x++) {
                  R = data[i++];
                  G = data[i++];
                  B = data[i++];
                  imageDataArray[j++] = R;
                  imageDataArray[j++] = G;
                  imageDataArray[j++] = B;
                  if (formatAsRGBA) {
                    imageDataArray[j++] = 255;
                  }
                }
              }
              break;
            case 4:
              for (y = 0; y < height; y++) {
                for (x = 0; x < width; x++) {
                  C = data[i++];
                  M = data[i++];
                  Y = data[i++];
                  K2 = data[i++];
                  R = 255 - clampTo8bit(C * (1 - K2 / 255) + K2);
                  G = 255 - clampTo8bit(M * (1 - K2 / 255) + K2);
                  B = 255 - clampTo8bit(Y * (1 - K2 / 255) + K2);
                  imageDataArray[j++] = R;
                  imageDataArray[j++] = G;
                  imageDataArray[j++] = B;
                  if (formatAsRGBA) {
                    imageDataArray[j++] = 255;
                  }
                }
              }
              break;
            default:
              throw new Error("Unsupported color mode");
          }
        }
      };
      var totalBytesAllocated = 0;
      var maxMemoryUsageBytes = 0;
      function requestMemoryAllocation(increaseAmount = 0) {
        var totalMemoryImpactBytes = totalBytesAllocated + increaseAmount;
        if (totalMemoryImpactBytes > maxMemoryUsageBytes) {
          var exceededAmount = Math.ceil((totalMemoryImpactBytes - maxMemoryUsageBytes) / 1024 / 1024);
          throw new Error(`maxMemoryUsageInMB limit exceeded by at least ${exceededAmount}MB`);
        }
        totalBytesAllocated = totalMemoryImpactBytes;
      }
      constructor.resetMaxMemoryUsage = function(maxMemoryUsageBytes_) {
        totalBytesAllocated = 0;
        maxMemoryUsageBytes = maxMemoryUsageBytes_;
      };
      constructor.getBytesAllocated = function() {
        return totalBytesAllocated;
      };
      constructor.requestMemoryAllocation = requestMemoryAllocation;
      return constructor;
    })();
    if (typeof module !== "undefined") {
      module.exports = decode3;
    } else if (typeof window !== "undefined") {
      window["jpeg-js"] = window["jpeg-js"] || {};
      window["jpeg-js"].decode = decode3;
    }
    function decode3(jpegData, userOpts = {}) {
      var defaultOpts = {
        // "undefined" means "Choose whether to transform colors based on the image’s color model."
        colorTransform: void 0,
        useTArray: false,
        formatAsRGBA: true,
        tolerantDecoding: true,
        maxResolutionInMP: 100,
        // Don't decode more than 100 megapixels
        maxMemoryUsageInMB: 512
        // Don't decode if memory footprint is more than 512MB
      };
      var opts = { ...defaultOpts, ...userOpts };
      var arr = new Uint8Array(jpegData);
      var decoder4 = new JpegImage();
      decoder4.opts = opts;
      JpegImage.resetMaxMemoryUsage(opts.maxMemoryUsageInMB * 1024 * 1024);
      decoder4.parse(arr);
      var channels = opts.formatAsRGBA ? 4 : 3;
      var bytesNeeded = decoder4.width * decoder4.height * channels;
      try {
        JpegImage.requestMemoryAllocation(bytesNeeded);
        var image = {
          width: decoder4.width,
          height: decoder4.height,
          exifBuffer: decoder4.exifBuffer,
          data: opts.useTArray ? new Uint8Array(bytesNeeded) : Buffer.alloc(bytesNeeded)
        };
        if (decoder4.comments.length > 0) {
          image["comments"] = decoder4.comments;
        }
      } catch (err2) {
        if (err2 instanceof RangeError) {
          throw new Error("Could not allocate enough memory for the image. Required: " + bytesNeeded);
        }
        if (err2 instanceof ReferenceError) {
          if (err2.message === "Buffer is not defined") {
            throw new Error("Buffer is not globally defined in this environment. Consider setting useTArray to true");
          }
        }
        throw err2;
      }
      decoder4.copyToImageData(image, opts.formatAsRGBA);
      return image;
    }
  }
});

// node_modules/jpeg-js/index.js
var require_jpeg_js = __commonJS({
  "node_modules/jpeg-js/index.js"(exports, module) {
    var encode = require_encoder();
    var decode3 = require_decoder();
    module.exports = {
      encode,
      decode: decode3
    };
  }
});

// node_modules/splaytree/dist/splaytree.umd.cjs
var require_splaytree_umd = __commonJS({
  "node_modules/splaytree/dist/splaytree.umd.cjs"(exports, module) {
    (function(e, t) {
      typeof exports == `object` && typeof module < `u` ? module.exports = t() : typeof define == `function` && define.amd ? define([], t) : (e = typeof globalThis < `u` ? globalThis : e || self, e.SplayTree = t());
    })(exports, function() {
      var e = class {
        constructor(e2, t2) {
          this.next = null, this.key = e2, this.data = t2, this.left = null, this.right = null;
        }
      };
      function t(e2, t2) {
        return e2 > t2 ? 1 : e2 < t2 ? -1 : 0;
      }
      function n(t2, n2, r2) {
        let i2 = new e(null, null), a2 = i2, o3 = i2;
        for (; ; ) {
          let e2 = r2(t2, n2.key);
          if (e2 < 0) {
            if (n2.left === null) break;
            if (r2(t2, n2.left.key) < 0) {
              let e3 = n2.left;
              if (n2.left = e3.right, e3.right = n2, n2 = e3, n2.left === null) break;
            }
            o3.left = n2, o3 = n2, n2 = n2.left;
          } else if (e2 > 0) {
            if (n2.right === null) break;
            if (r2(t2, n2.right.key) > 0) {
              let e3 = n2.right;
              if (n2.right = e3.left, e3.left = n2, n2 = e3, n2.right === null) break;
            }
            a2.right = n2, a2 = n2, n2 = n2.right;
          } else break;
        }
        return a2.right = n2.left, o3.left = n2.right, n2.left = i2.right, n2.right = i2.left, n2;
      }
      function r(t2, r2, i2, a2) {
        let o3 = new e(t2, r2);
        if (i2 === null) return o3.left = o3.right = null, o3;
        i2 = n(t2, i2, a2);
        let s2 = a2(t2, i2.key);
        return s2 < 0 ? (o3.left = i2.left, o3.right = i2, i2.left = null) : s2 >= 0 && (o3.right = i2.right, o3.left = i2, i2.right = null), o3;
      }
      function i(e2, t2, r2) {
        let i2 = null, a2 = null;
        if (t2) {
          t2 = n(e2, t2, r2);
          let o3 = r2(t2.key, e2);
          o3 === 0 ? (i2 = t2.left, a2 = t2.right) : o3 < 0 ? (a2 = t2.right, t2.right = null, i2 = t2) : (i2 = t2.left, t2.left = null, a2 = t2);
        }
        return { left: i2, right: a2 };
      }
      function a(e2, t2, r2) {
        return t2 === null ? e2 : e2 === null ? t2 : (t2 = n(e2.key, t2, r2), t2.left = e2, t2);
      }
      function o2(e2, t2, n2, r2, i2) {
        if (e2) {
          r2(`${t2}${n2 ? `\u2514\u2500\u2500 ` : `\u251C\u2500\u2500 `}${i2(e2)}
`);
          let a2 = t2 + (n2 ? `    ` : `\u2502   `);
          e2.left && o2(e2.left, a2, false, r2, i2), e2.right && o2(e2.right, a2, true, r2, i2);
        }
      }
      var s = class {
        constructor(e2 = t) {
          this._root = null, this._size = 0, this._comparator = e2;
        }
        insert(e2, t2) {
          return this._size++, this._root = r(e2, t2, this._root, this._comparator);
        }
        add(t2, r2) {
          let i2 = new e(t2, r2);
          this._root === null && (i2.left = i2.right = null, this._size++, this._root = i2);
          let a2 = this._comparator, o3 = n(t2, this._root, a2), s2 = a2(t2, o3.key);
          return s2 === 0 ? this._root = o3 : (s2 < 0 ? (i2.left = o3.left, i2.right = o3, o3.left = null) : s2 > 0 && (i2.right = o3.right, i2.left = o3, o3.right = null), this._size++, this._root = i2), this._root;
        }
        remove(e2) {
          this._root = this._remove(e2, this._root, this._comparator);
        }
        _remove(e2, t2, r2) {
          let i2;
          return t2 === null ? null : (t2 = n(e2, t2, r2), r2(e2, t2.key) === 0 ? (t2.left === null ? i2 = t2.right : (i2 = n(e2, t2.left, r2), i2.right = t2.right), this._size--, i2) : t2);
        }
        pop() {
          let e2 = this._root;
          if (e2) {
            for (; e2.left; ) e2 = e2.left;
            return this._root = n(e2.key, this._root, this._comparator), this._root = this._remove(e2.key, this._root, this._comparator), { key: e2.key, data: e2.data };
          }
          return null;
        }
        findStatic(e2) {
          let t2 = this._root, n2 = this._comparator;
          for (; t2; ) {
            let r2 = n2(e2, t2.key);
            if (r2 === 0) return t2;
            t2 = r2 < 0 ? t2.left : t2.right;
          }
          return null;
        }
        find(e2) {
          return this._root && (this._root = n(e2, this._root, this._comparator), this._comparator(e2, this._root.key) !== 0) ? null : this._root;
        }
        contains(e2) {
          let t2 = this._root, n2 = this._comparator;
          for (; t2; ) {
            let r2 = n2(e2, t2.key);
            if (r2 === 0) return true;
            t2 = r2 < 0 ? t2.left : t2.right;
          }
          return false;
        }
        forEach(e2, t2) {
          let n2 = this._root, r2 = [], i2 = false;
          for (; !i2; ) n2 === null ? r2.length === 0 ? i2 = true : (n2 = r2.pop(), e2.call(t2, n2), n2 = n2.right) : (r2.push(n2), n2 = n2.left);
          return this;
        }
        range(e2, t2, n2, r2) {
          let i2 = [], a2 = this._comparator, o3 = this._root, s2;
          for (; i2.length !== 0 || o3; ) if (o3) i2.push(o3), o3 = o3.left;
          else {
            if (o3 = i2.pop(), s2 = a2(o3.key, t2), s2 > 0) break;
            if (a2(o3.key, e2) >= 0 && n2.call(r2, o3)) return this;
            o3 = o3.right;
          }
          return this;
        }
        keys() {
          let e2 = [];
          return this.forEach(({ key: t2 }) => {
            e2.push(t2);
          }), e2;
        }
        values() {
          let e2 = [];
          return this.forEach(({ data: t2 }) => {
            e2.push(t2);
          }), e2;
        }
        min() {
          return this._root ? this.minNode(this._root).key : null;
        }
        max() {
          return this._root ? this.maxNode(this._root).key : null;
        }
        minNode(e2 = this._root) {
          if (e2) for (; e2.left; ) e2 = e2.left;
          return e2;
        }
        maxNode(e2 = this._root) {
          if (e2) for (; e2.right; ) e2 = e2.right;
          return e2;
        }
        at(e2) {
          let t2 = this._root, n2 = false, r2 = 0, i2 = [];
          for (; !n2; ) if (t2) i2.push(t2), t2 = t2.left;
          else if (i2.length > 0) {
            if (t2 = i2.pop(), r2 === e2) return t2;
            r2++, t2 = t2.right;
          } else n2 = true;
          return null;
        }
        next(e2) {
          let t2 = this._root, n2 = null;
          if (e2.right) {
            for (n2 = e2.right; n2.left; ) n2 = n2.left;
            return n2;
          }
          let r2 = this._comparator;
          for (; t2; ) {
            let i2 = r2(e2.key, t2.key);
            if (i2 === 0) break;
            i2 < 0 ? (n2 = t2, t2 = t2.left) : t2 = t2.right;
          }
          return n2;
        }
        prev(e2) {
          let t2 = this._root, n2 = null;
          if (e2.left !== null) {
            for (n2 = e2.left; n2.right; ) n2 = n2.right;
            return n2;
          }
          let r2 = this._comparator;
          for (; t2; ) {
            let i2 = r2(e2.key, t2.key);
            if (i2 === 0) break;
            i2 < 0 ? t2 = t2.left : (n2 = t2, t2 = t2.right);
          }
          return n2;
        }
        clear() {
          return this._root = null, this._size = 0, this;
        }
        toList() {
          return u(this._root);
        }
        load(e2, t2 = [], n2 = false) {
          let r2 = e2.length, i2 = this._comparator;
          if (n2 && p(e2, t2, 0, r2 - 1, i2), this._root === null) this._root = c(e2, t2, 0, r2), this._size = r2;
          else {
            let n3 = f(this.toList(), l(e2, t2), i2);
            r2 = this._size + r2, this._root = d({ head: n3 }, 0, r2), this._size = r2;
          }
          return this;
        }
        isEmpty() {
          return this._root === null;
        }
        get size() {
          return this._size;
        }
        get root() {
          return this._root;
        }
        toString(e2 = (e3) => String(e3.key)) {
          let t2 = [];
          return o2(this._root, ``, true, (e3) => t2.push(e3), e2), t2.join(``);
        }
        update(e2, t2, o3) {
          let s2 = this._comparator;
          this._root === null ? this._size++ : (this._root = n(e2, this._root, s2), s2(e2, this._root.key) !== 0 && this._size++);
          let { left: c2, right: l2 } = i(e2, this._root, s2);
          s2(e2, t2) < 0 ? l2 = r(t2, o3, l2, s2) : c2 = r(t2, o3, c2, s2), this._root = a(c2, l2, s2);
        }
        split(e2) {
          return i(e2, this._root, this._comparator);
        }
        *[Symbol.iterator]() {
          let e2 = this._root, t2 = [], n2 = false;
          for (; !n2; ) e2 === null ? t2.length === 0 ? n2 = true : (e2 = t2.pop(), yield e2, e2 = e2.right) : (t2.push(e2), e2 = e2.left);
        }
      };
      function c(t2, n2, r2, i2) {
        let a2 = i2 - r2;
        if (a2 > 0) {
          let o3 = r2 + Math.floor(a2 / 2), s2 = t2[o3], l2 = n2[o3], u2 = new e(s2, l2);
          return u2.left = c(t2, n2, r2, o3), u2.right = c(t2, n2, o3 + 1, i2), u2;
        }
        return null;
      }
      function l(t2, n2) {
        let r2 = new e(null, null), i2 = r2;
        for (let r3 = 0; r3 < t2.length; r3++) i2 = i2.next = new e(t2[r3], n2[r3]);
        return i2.next = null, r2.next;
      }
      function u(t2) {
        let n2 = t2, r2 = [], i2 = false, a2 = new e(null, null), o3 = a2;
        for (; !i2; ) n2 ? (r2.push(n2), n2 = n2.left) : r2.length > 0 ? (n2 = o3 = o3.next = r2.pop(), n2 = n2.right) : i2 = true;
        return o3.next = null, a2.next;
      }
      function d(e2, t2, n2) {
        let r2 = n2 - t2;
        if (r2 > 0) {
          let i2 = t2 + Math.floor(r2 / 2), a2 = d(e2, t2, i2), o3 = e2.head;
          return o3.left = a2, e2.head = e2.head.next, o3.right = d(e2, i2 + 1, n2), o3;
        }
        return null;
      }
      function f(t2, n2, r2) {
        let i2 = new e(null, null), a2 = i2, o3 = t2, s2 = n2;
        for (; o3 !== null && s2 !== null; ) r2(o3.key, s2.key) < 0 ? (a2.next = o3, o3 = o3.next) : (a2.next = s2, s2 = s2.next), a2 = a2.next;
        return o3 === null ? s2 !== null && (a2.next = s2) : a2.next = o3, i2.next;
      }
      function p(e2, t2, n2, r2, i2) {
        if (n2 >= r2) return;
        let a2 = e2[n2 + r2 >> 1], o3 = n2 - 1, s2 = r2 + 1;
        for (; ; ) {
          do
            o3++;
          while (i2(e2[o3], a2) < 0);
          do
            s2--;
          while (i2(e2[s2], a2) > 0);
          if (o3 >= s2) break;
          let n3 = e2[o3];
          e2[o3] = e2[s2], e2[s2] = n3, n3 = t2[o3], t2[o3] = t2[s2], t2[s2] = n3;
        }
        p(e2, t2, n2, s2, i2), p(e2, t2, s2 + 1, r2, i2);
      }
      return s;
    });
  }
});

// node_modules/polygon-clipping/dist/polygon-clipping.cjs.js
var require_polygon_clipping_cjs = __commonJS({
  "node_modules/polygon-clipping/dist/polygon-clipping.cjs.js"(exports, module) {
    "use strict";
    var SplayTree = require_splaytree_umd();
    function _interopDefaultLegacy(e) {
      return e && typeof e === "object" && "default" in e ? e : { "default": e };
    }
    var SplayTree__default = /* @__PURE__ */ _interopDefaultLegacy(SplayTree);
    var isInBbox = (bbox, point) => {
      return bbox.ll.x <= point.x && point.x <= bbox.ur.x && bbox.ll.y <= point.y && point.y <= bbox.ur.y;
    };
    var getBboxOverlap = (b1, b2) => {
      if (b2.ur.x < b1.ll.x || b1.ur.x < b2.ll.x || b2.ur.y < b1.ll.y || b1.ur.y < b2.ll.y) return null;
      const lowerX = b1.ll.x < b2.ll.x ? b2.ll.x : b1.ll.x;
      const upperX = b1.ur.x < b2.ur.x ? b1.ur.x : b2.ur.x;
      const lowerY = b1.ll.y < b2.ll.y ? b2.ll.y : b1.ll.y;
      const upperY = b1.ur.y < b2.ur.y ? b1.ur.y : b2.ur.y;
      return {
        ll: {
          x: lowerX,
          y: lowerY
        },
        ur: {
          x: upperX,
          y: upperY
        }
      };
    };
    var epsilon$1 = Number.EPSILON;
    if (epsilon$1 === void 0) epsilon$1 = Math.pow(2, -52);
    var EPSILON_SQ = epsilon$1 * epsilon$1;
    var cmp = (a, b) => {
      if (-epsilon$1 < a && a < epsilon$1) {
        if (-epsilon$1 < b && b < epsilon$1) {
          return 0;
        }
      }
      const ab2 = a - b;
      if (ab2 * ab2 < EPSILON_SQ * a * b) {
        return 0;
      }
      return a < b ? -1 : 1;
    };
    var PtRounder = class {
      constructor() {
        this.reset();
      }
      reset() {
        this.xRounder = new CoordRounder();
        this.yRounder = new CoordRounder();
      }
      round(x, y) {
        return {
          x: this.xRounder.round(x),
          y: this.yRounder.round(y)
        };
      }
    };
    var CoordRounder = class {
      constructor() {
        this.tree = new SplayTree__default["default"]();
        this.round(0);
      }
      // Note: this can rounds input values backwards or forwards.
      //       You might ask, why not restrict this to just rounding
      //       forwards? Wouldn't that allow left endpoints to always
      //       remain left endpoints during splitting (never change to
      //       right). No - it wouldn't, because we snap intersections
      //       to endpoints (to establish independence from the segment
      //       angle for t-intersections).
      round(coord) {
        const node = this.tree.add(coord);
        const prevNode = this.tree.prev(node);
        if (prevNode !== null && cmp(node.key, prevNode.key) === 0) {
          this.tree.remove(coord);
          return prevNode.key;
        }
        const nextNode = this.tree.next(node);
        if (nextNode !== null && cmp(node.key, nextNode.key) === 0) {
          this.tree.remove(coord);
          return nextNode.key;
        }
        return coord;
      }
    };
    var rounder = new PtRounder();
    var epsilon = 11102230246251565e-32;
    var splitter = 134217729;
    var resulterrbound = (3 + 8 * epsilon) * epsilon;
    function sum(elen, e, flen, f, h) {
      let Q, Qnew, hh, bvirt;
      let enow = e[0];
      let fnow = f[0];
      let eindex = 0;
      let findex = 0;
      if (fnow > enow === fnow > -enow) {
        Q = enow;
        enow = e[++eindex];
      } else {
        Q = fnow;
        fnow = f[++findex];
      }
      let hindex = 0;
      if (eindex < elen && findex < flen) {
        if (fnow > enow === fnow > -enow) {
          Qnew = enow + Q;
          hh = Q - (Qnew - enow);
          enow = e[++eindex];
        } else {
          Qnew = fnow + Q;
          hh = Q - (Qnew - fnow);
          fnow = f[++findex];
        }
        Q = Qnew;
        if (hh !== 0) {
          h[hindex++] = hh;
        }
        while (eindex < elen && findex < flen) {
          if (fnow > enow === fnow > -enow) {
            Qnew = Q + enow;
            bvirt = Qnew - Q;
            hh = Q - (Qnew - bvirt) + (enow - bvirt);
            enow = e[++eindex];
          } else {
            Qnew = Q + fnow;
            bvirt = Qnew - Q;
            hh = Q - (Qnew - bvirt) + (fnow - bvirt);
            fnow = f[++findex];
          }
          Q = Qnew;
          if (hh !== 0) {
            h[hindex++] = hh;
          }
        }
      }
      while (eindex < elen) {
        Qnew = Q + enow;
        bvirt = Qnew - Q;
        hh = Q - (Qnew - bvirt) + (enow - bvirt);
        enow = e[++eindex];
        Q = Qnew;
        if (hh !== 0) {
          h[hindex++] = hh;
        }
      }
      while (findex < flen) {
        Qnew = Q + fnow;
        bvirt = Qnew - Q;
        hh = Q - (Qnew - bvirt) + (fnow - bvirt);
        fnow = f[++findex];
        Q = Qnew;
        if (hh !== 0) {
          h[hindex++] = hh;
        }
      }
      if (Q !== 0 || hindex === 0) {
        h[hindex++] = Q;
      }
      return hindex;
    }
    function estimate(elen, e) {
      let Q = e[0];
      for (let i = 1; i < elen; i++) Q += e[i];
      return Q;
    }
    function vec(n) {
      return new Float64Array(n);
    }
    var ccwerrboundA = (3 + 16 * epsilon) * epsilon;
    var ccwerrboundB = (2 + 12 * epsilon) * epsilon;
    var ccwerrboundC = (9 + 64 * epsilon) * epsilon * epsilon;
    var B = vec(4);
    var C1 = vec(8);
    var C2 = vec(12);
    var D = vec(16);
    var u = vec(4);
    function orient2dadapt(ax, ay, bx, by, cx, cy, detsum) {
      let acxtail, acytail, bcxtail, bcytail;
      let bvirt, c, ahi, alo, bhi, blo, _i, _j, _0, s1, s0, t1, t0, u3;
      const acx = ax - cx;
      const bcx = bx - cx;
      const acy = ay - cy;
      const bcy = by - cy;
      s1 = acx * bcy;
      c = splitter * acx;
      ahi = c - (c - acx);
      alo = acx - ahi;
      c = splitter * bcy;
      bhi = c - (c - bcy);
      blo = bcy - bhi;
      s0 = alo * blo - (s1 - ahi * bhi - alo * bhi - ahi * blo);
      t1 = acy * bcx;
      c = splitter * acy;
      ahi = c - (c - acy);
      alo = acy - ahi;
      c = splitter * bcx;
      bhi = c - (c - bcx);
      blo = bcx - bhi;
      t0 = alo * blo - (t1 - ahi * bhi - alo * bhi - ahi * blo);
      _i = s0 - t0;
      bvirt = s0 - _i;
      B[0] = s0 - (_i + bvirt) + (bvirt - t0);
      _j = s1 + _i;
      bvirt = _j - s1;
      _0 = s1 - (_j - bvirt) + (_i - bvirt);
      _i = _0 - t1;
      bvirt = _0 - _i;
      B[1] = _0 - (_i + bvirt) + (bvirt - t1);
      u3 = _j + _i;
      bvirt = u3 - _j;
      B[2] = _j - (u3 - bvirt) + (_i - bvirt);
      B[3] = u3;
      let det = estimate(4, B);
      let errbound = ccwerrboundB * detsum;
      if (det >= errbound || -det >= errbound) {
        return det;
      }
      bvirt = ax - acx;
      acxtail = ax - (acx + bvirt) + (bvirt - cx);
      bvirt = bx - bcx;
      bcxtail = bx - (bcx + bvirt) + (bvirt - cx);
      bvirt = ay - acy;
      acytail = ay - (acy + bvirt) + (bvirt - cy);
      bvirt = by - bcy;
      bcytail = by - (bcy + bvirt) + (bvirt - cy);
      if (acxtail === 0 && acytail === 0 && bcxtail === 0 && bcytail === 0) {
        return det;
      }
      errbound = ccwerrboundC * detsum + resulterrbound * Math.abs(det);
      det += acx * bcytail + bcy * acxtail - (acy * bcxtail + bcx * acytail);
      if (det >= errbound || -det >= errbound) return det;
      s1 = acxtail * bcy;
      c = splitter * acxtail;
      ahi = c - (c - acxtail);
      alo = acxtail - ahi;
      c = splitter * bcy;
      bhi = c - (c - bcy);
      blo = bcy - bhi;
      s0 = alo * blo - (s1 - ahi * bhi - alo * bhi - ahi * blo);
      t1 = acytail * bcx;
      c = splitter * acytail;
      ahi = c - (c - acytail);
      alo = acytail - ahi;
      c = splitter * bcx;
      bhi = c - (c - bcx);
      blo = bcx - bhi;
      t0 = alo * blo - (t1 - ahi * bhi - alo * bhi - ahi * blo);
      _i = s0 - t0;
      bvirt = s0 - _i;
      u[0] = s0 - (_i + bvirt) + (bvirt - t0);
      _j = s1 + _i;
      bvirt = _j - s1;
      _0 = s1 - (_j - bvirt) + (_i - bvirt);
      _i = _0 - t1;
      bvirt = _0 - _i;
      u[1] = _0 - (_i + bvirt) + (bvirt - t1);
      u3 = _j + _i;
      bvirt = u3 - _j;
      u[2] = _j - (u3 - bvirt) + (_i - bvirt);
      u[3] = u3;
      const C1len = sum(4, B, 4, u, C1);
      s1 = acx * bcytail;
      c = splitter * acx;
      ahi = c - (c - acx);
      alo = acx - ahi;
      c = splitter * bcytail;
      bhi = c - (c - bcytail);
      blo = bcytail - bhi;
      s0 = alo * blo - (s1 - ahi * bhi - alo * bhi - ahi * blo);
      t1 = acy * bcxtail;
      c = splitter * acy;
      ahi = c - (c - acy);
      alo = acy - ahi;
      c = splitter * bcxtail;
      bhi = c - (c - bcxtail);
      blo = bcxtail - bhi;
      t0 = alo * blo - (t1 - ahi * bhi - alo * bhi - ahi * blo);
      _i = s0 - t0;
      bvirt = s0 - _i;
      u[0] = s0 - (_i + bvirt) + (bvirt - t0);
      _j = s1 + _i;
      bvirt = _j - s1;
      _0 = s1 - (_j - bvirt) + (_i - bvirt);
      _i = _0 - t1;
      bvirt = _0 - _i;
      u[1] = _0 - (_i + bvirt) + (bvirt - t1);
      u3 = _j + _i;
      bvirt = u3 - _j;
      u[2] = _j - (u3 - bvirt) + (_i - bvirt);
      u[3] = u3;
      const C2len = sum(C1len, C1, 4, u, C2);
      s1 = acxtail * bcytail;
      c = splitter * acxtail;
      ahi = c - (c - acxtail);
      alo = acxtail - ahi;
      c = splitter * bcytail;
      bhi = c - (c - bcytail);
      blo = bcytail - bhi;
      s0 = alo * blo - (s1 - ahi * bhi - alo * bhi - ahi * blo);
      t1 = acytail * bcxtail;
      c = splitter * acytail;
      ahi = c - (c - acytail);
      alo = acytail - ahi;
      c = splitter * bcxtail;
      bhi = c - (c - bcxtail);
      blo = bcxtail - bhi;
      t0 = alo * blo - (t1 - ahi * bhi - alo * bhi - ahi * blo);
      _i = s0 - t0;
      bvirt = s0 - _i;
      u[0] = s0 - (_i + bvirt) + (bvirt - t0);
      _j = s1 + _i;
      bvirt = _j - s1;
      _0 = s1 - (_j - bvirt) + (_i - bvirt);
      _i = _0 - t1;
      bvirt = _0 - _i;
      u[1] = _0 - (_i + bvirt) + (bvirt - t1);
      u3 = _j + _i;
      bvirt = u3 - _j;
      u[2] = _j - (u3 - bvirt) + (_i - bvirt);
      u[3] = u3;
      const Dlen = sum(C2len, C2, 4, u, D);
      return D[Dlen - 1];
    }
    function orient2d(ax, ay, bx, by, cx, cy) {
      const detleft = (ay - cy) * (bx - cx);
      const detright = (ax - cx) * (by - cy);
      const det = detleft - detright;
      const detsum = Math.abs(detleft + detright);
      if (Math.abs(det) >= ccwerrboundA * detsum) return det;
      return -orient2dadapt(ax, ay, bx, by, cx, cy, detsum);
    }
    var crossProduct = (a, b) => a.x * b.y - a.y * b.x;
    var dotProduct = (a, b) => a.x * b.x + a.y * b.y;
    var compareVectorAngles = (basePt, endPt1, endPt2) => {
      const res = orient2d(basePt.x, basePt.y, endPt1.x, endPt1.y, endPt2.x, endPt2.y);
      if (res > 0) return -1;
      if (res < 0) return 1;
      return 0;
    };
    var length = (v) => Math.sqrt(dotProduct(v, v));
    var sineOfAngle = (pShared, pBase, pAngle) => {
      const vBase = {
        x: pBase.x - pShared.x,
        y: pBase.y - pShared.y
      };
      const vAngle = {
        x: pAngle.x - pShared.x,
        y: pAngle.y - pShared.y
      };
      return crossProduct(vAngle, vBase) / length(vAngle) / length(vBase);
    };
    var cosineOfAngle = (pShared, pBase, pAngle) => {
      const vBase = {
        x: pBase.x - pShared.x,
        y: pBase.y - pShared.y
      };
      const vAngle = {
        x: pAngle.x - pShared.x,
        y: pAngle.y - pShared.y
      };
      return dotProduct(vAngle, vBase) / length(vAngle) / length(vBase);
    };
    var horizontalIntersection = (pt, v, y) => {
      if (v.y === 0) return null;
      return {
        x: pt.x + v.x / v.y * (y - pt.y),
        y
      };
    };
    var verticalIntersection = (pt, v, x) => {
      if (v.x === 0) return null;
      return {
        x,
        y: pt.y + v.y / v.x * (x - pt.x)
      };
    };
    var intersection$1 = (pt1, v1, pt2, v2) => {
      if (v1.x === 0) return verticalIntersection(pt2, v2, pt1.x);
      if (v2.x === 0) return verticalIntersection(pt1, v1, pt2.x);
      if (v1.y === 0) return horizontalIntersection(pt2, v2, pt1.y);
      if (v2.y === 0) return horizontalIntersection(pt1, v1, pt2.y);
      const kross = crossProduct(v1, v2);
      if (kross == 0) return null;
      const ve = {
        x: pt2.x - pt1.x,
        y: pt2.y - pt1.y
      };
      const d1 = crossProduct(ve, v1) / kross;
      const d2 = crossProduct(ve, v2) / kross;
      const x1 = pt1.x + d2 * v1.x, x2 = pt2.x + d1 * v2.x;
      const y1 = pt1.y + d2 * v1.y, y2 = pt2.y + d1 * v2.y;
      const x = (x1 + x2) / 2;
      const y = (y1 + y2) / 2;
      return {
        x,
        y
      };
    };
    var SweepEvent = class _SweepEvent {
      // for ordering sweep events in the sweep event queue
      static compare(a, b) {
        const ptCmp = _SweepEvent.comparePoints(a.point, b.point);
        if (ptCmp !== 0) return ptCmp;
        if (a.point !== b.point) a.link(b);
        if (a.isLeft !== b.isLeft) return a.isLeft ? 1 : -1;
        return Segment.compare(a.segment, b.segment);
      }
      // for ordering points in sweep line order
      static comparePoints(aPt, bPt) {
        if (aPt.x < bPt.x) return -1;
        if (aPt.x > bPt.x) return 1;
        if (aPt.y < bPt.y) return -1;
        if (aPt.y > bPt.y) return 1;
        return 0;
      }
      // Warning: 'point' input will be modified and re-used (for performance)
      constructor(point, isLeft) {
        if (point.events === void 0) point.events = [this];
        else point.events.push(this);
        this.point = point;
        this.isLeft = isLeft;
      }
      link(other) {
        if (other.point === this.point) {
          throw new Error("Tried to link already linked events");
        }
        const otherEvents = other.point.events;
        for (let i = 0, iMax = otherEvents.length; i < iMax; i++) {
          const evt = otherEvents[i];
          this.point.events.push(evt);
          evt.point = this.point;
        }
        this.checkForConsuming();
      }
      /* Do a pass over our linked events and check to see if any pair
       * of segments match, and should be consumed. */
      checkForConsuming() {
        const numEvents = this.point.events.length;
        for (let i = 0; i < numEvents; i++) {
          const evt1 = this.point.events[i];
          if (evt1.segment.consumedBy !== void 0) continue;
          for (let j = i + 1; j < numEvents; j++) {
            const evt2 = this.point.events[j];
            if (evt2.consumedBy !== void 0) continue;
            if (evt1.otherSE.point.events !== evt2.otherSE.point.events) continue;
            evt1.segment.consume(evt2.segment);
          }
        }
      }
      getAvailableLinkedEvents() {
        const events = [];
        for (let i = 0, iMax = this.point.events.length; i < iMax; i++) {
          const evt = this.point.events[i];
          if (evt !== this && !evt.segment.ringOut && evt.segment.isInResult()) {
            events.push(evt);
          }
        }
        return events;
      }
      /**
       * Returns a comparator function for sorting linked events that will
       * favor the event that will give us the smallest left-side angle.
       * All ring construction starts as low as possible heading to the right,
       * so by always turning left as sharp as possible we'll get polygons
       * without uncessary loops & holes.
       *
       * The comparator function has a compute cache such that it avoids
       * re-computing already-computed values.
       */
      getLeftmostComparator(baseEvent) {
        const cache4 = /* @__PURE__ */ new Map();
        const fillCache = (linkedEvent) => {
          const nextEvent = linkedEvent.otherSE;
          cache4.set(linkedEvent, {
            sine: sineOfAngle(this.point, baseEvent.point, nextEvent.point),
            cosine: cosineOfAngle(this.point, baseEvent.point, nextEvent.point)
          });
        };
        return (a, b) => {
          if (!cache4.has(a)) fillCache(a);
          if (!cache4.has(b)) fillCache(b);
          const {
            sine: asine,
            cosine: acosine
          } = cache4.get(a);
          const {
            sine: bsine,
            cosine: bcosine
          } = cache4.get(b);
          if (asine >= 0 && bsine >= 0) {
            if (acosine < bcosine) return 1;
            if (acosine > bcosine) return -1;
            return 0;
          }
          if (asine < 0 && bsine < 0) {
            if (acosine < bcosine) return -1;
            if (acosine > bcosine) return 1;
            return 0;
          }
          if (bsine < asine) return -1;
          if (bsine > asine) return 1;
          return 0;
        };
      }
    };
    var segmentId = 0;
    var Segment = class _Segment {
      /* This compare() function is for ordering segments in the sweep
       * line tree, and does so according to the following criteria:
       *
       * Consider the vertical line that lies an infinestimal step to the
       * right of the right-more of the two left endpoints of the input
       * segments. Imagine slowly moving a point up from negative infinity
       * in the increasing y direction. Which of the two segments will that
       * point intersect first? That segment comes 'before' the other one.
       *
       * If neither segment would be intersected by such a line, (if one
       * or more of the segments are vertical) then the line to be considered
       * is directly on the right-more of the two left inputs.
       */
      static compare(a, b) {
        const alx = a.leftSE.point.x;
        const blx = b.leftSE.point.x;
        const arx = a.rightSE.point.x;
        const brx = b.rightSE.point.x;
        if (brx < alx) return 1;
        if (arx < blx) return -1;
        const aly = a.leftSE.point.y;
        const bly = b.leftSE.point.y;
        const ary = a.rightSE.point.y;
        const bry = b.rightSE.point.y;
        if (alx < blx) {
          if (bly < aly && bly < ary) return 1;
          if (bly > aly && bly > ary) return -1;
          const aCmpBLeft = a.comparePoint(b.leftSE.point);
          if (aCmpBLeft < 0) return 1;
          if (aCmpBLeft > 0) return -1;
          const bCmpARight = b.comparePoint(a.rightSE.point);
          if (bCmpARight !== 0) return bCmpARight;
          return -1;
        }
        if (alx > blx) {
          if (aly < bly && aly < bry) return -1;
          if (aly > bly && aly > bry) return 1;
          const bCmpALeft = b.comparePoint(a.leftSE.point);
          if (bCmpALeft !== 0) return bCmpALeft;
          const aCmpBRight = a.comparePoint(b.rightSE.point);
          if (aCmpBRight < 0) return 1;
          if (aCmpBRight > 0) return -1;
          return 1;
        }
        if (aly < bly) return -1;
        if (aly > bly) return 1;
        if (arx < brx) {
          const bCmpARight = b.comparePoint(a.rightSE.point);
          if (bCmpARight !== 0) return bCmpARight;
        }
        if (arx > brx) {
          const aCmpBRight = a.comparePoint(b.rightSE.point);
          if (aCmpBRight < 0) return 1;
          if (aCmpBRight > 0) return -1;
        }
        if (arx !== brx) {
          const ay = ary - aly;
          const ax = arx - alx;
          const by = bry - bly;
          const bx = brx - blx;
          if (ay > ax && by < bx) return 1;
          if (ay < ax && by > bx) return -1;
        }
        if (arx > brx) return 1;
        if (arx < brx) return -1;
        if (ary < bry) return -1;
        if (ary > bry) return 1;
        if (a.id < b.id) return -1;
        if (a.id > b.id) return 1;
        return 0;
      }
      /* Warning: a reference to ringWindings input will be stored,
       *  and possibly will be later modified */
      constructor(leftSE, rightSE, rings, windings) {
        this.id = ++segmentId;
        this.leftSE = leftSE;
        leftSE.segment = this;
        leftSE.otherSE = rightSE;
        this.rightSE = rightSE;
        rightSE.segment = this;
        rightSE.otherSE = leftSE;
        this.rings = rings;
        this.windings = windings;
      }
      static fromRing(pt1, pt2, ring) {
        let leftPt, rightPt, winding;
        const cmpPts = SweepEvent.comparePoints(pt1, pt2);
        if (cmpPts < 0) {
          leftPt = pt1;
          rightPt = pt2;
          winding = 1;
        } else if (cmpPts > 0) {
          leftPt = pt2;
          rightPt = pt1;
          winding = -1;
        } else throw new Error(`Tried to create degenerate segment at [${pt1.x}, ${pt1.y}]`);
        const leftSE = new SweepEvent(leftPt, true);
        const rightSE = new SweepEvent(rightPt, false);
        return new _Segment(leftSE, rightSE, [ring], [winding]);
      }
      /* When a segment is split, the rightSE is replaced with a new sweep event */
      replaceRightSE(newRightSE) {
        this.rightSE = newRightSE;
        this.rightSE.segment = this;
        this.rightSE.otherSE = this.leftSE;
        this.leftSE.otherSE = this.rightSE;
      }
      bbox() {
        const y1 = this.leftSE.point.y;
        const y2 = this.rightSE.point.y;
        return {
          ll: {
            x: this.leftSE.point.x,
            y: y1 < y2 ? y1 : y2
          },
          ur: {
            x: this.rightSE.point.x,
            y: y1 > y2 ? y1 : y2
          }
        };
      }
      /* A vector from the left point to the right */
      vector() {
        return {
          x: this.rightSE.point.x - this.leftSE.point.x,
          y: this.rightSE.point.y - this.leftSE.point.y
        };
      }
      isAnEndpoint(pt) {
        return pt.x === this.leftSE.point.x && pt.y === this.leftSE.point.y || pt.x === this.rightSE.point.x && pt.y === this.rightSE.point.y;
      }
      /* Compare this segment with a point.
       *
       * A point P is considered to be colinear to a segment if there
       * exists a distance D such that if we travel along the segment
       * from one * endpoint towards the other a distance D, we find
       * ourselves at point P.
       *
       * Return value indicates:
       *
       *   1: point lies above the segment (to the left of vertical)
       *   0: point is colinear to segment
       *  -1: point lies below the segment (to the right of vertical)
       */
      comparePoint(point) {
        if (this.isAnEndpoint(point)) return 0;
        const lPt = this.leftSE.point;
        const rPt = this.rightSE.point;
        const v = this.vector();
        if (lPt.x === rPt.x) {
          if (point.x === lPt.x) return 0;
          return point.x < lPt.x ? 1 : -1;
        }
        const yDist = (point.y - lPt.y) / v.y;
        const xFromYDist = lPt.x + yDist * v.x;
        if (point.x === xFromYDist) return 0;
        const xDist = (point.x - lPt.x) / v.x;
        const yFromXDist = lPt.y + xDist * v.y;
        if (point.y === yFromXDist) return 0;
        return point.y < yFromXDist ? -1 : 1;
      }
      /**
       * Given another segment, returns the first non-trivial intersection
       * between the two segments (in terms of sweep line ordering), if it exists.
       *
       * A 'non-trivial' intersection is one that will cause one or both of the
       * segments to be split(). As such, 'trivial' vs. 'non-trivial' intersection:
       *
       *   * endpoint of segA with endpoint of segB --> trivial
       *   * endpoint of segA with point along segB --> non-trivial
       *   * endpoint of segB with point along segA --> non-trivial
       *   * point along segA with point along segB --> non-trivial
       *
       * If no non-trivial intersection exists, return null
       * Else, return null.
       */
      getIntersection(other) {
        const tBbox = this.bbox();
        const oBbox = other.bbox();
        const bboxOverlap = getBboxOverlap(tBbox, oBbox);
        if (bboxOverlap === null) return null;
        const tlp = this.leftSE.point;
        const trp = this.rightSE.point;
        const olp = other.leftSE.point;
        const orp = other.rightSE.point;
        const touchesOtherLSE = isInBbox(tBbox, olp) && this.comparePoint(olp) === 0;
        const touchesThisLSE = isInBbox(oBbox, tlp) && other.comparePoint(tlp) === 0;
        const touchesOtherRSE = isInBbox(tBbox, orp) && this.comparePoint(orp) === 0;
        const touchesThisRSE = isInBbox(oBbox, trp) && other.comparePoint(trp) === 0;
        if (touchesThisLSE && touchesOtherLSE) {
          if (touchesThisRSE && !touchesOtherRSE) return trp;
          if (!touchesThisRSE && touchesOtherRSE) return orp;
          return null;
        }
        if (touchesThisLSE) {
          if (touchesOtherRSE) {
            if (tlp.x === orp.x && tlp.y === orp.y) return null;
          }
          return tlp;
        }
        if (touchesOtherLSE) {
          if (touchesThisRSE) {
            if (trp.x === olp.x && trp.y === olp.y) return null;
          }
          return olp;
        }
        if (touchesThisRSE && touchesOtherRSE) return null;
        if (touchesThisRSE) return trp;
        if (touchesOtherRSE) return orp;
        const pt = intersection$1(tlp, this.vector(), olp, other.vector());
        if (pt === null) return null;
        if (!isInBbox(bboxOverlap, pt)) return null;
        return rounder.round(pt.x, pt.y);
      }
      /**
       * Split the given segment into multiple segments on the given points.
       *  * Each existing segment will retain its leftSE and a new rightSE will be
       *    generated for it.
       *  * A new segment will be generated which will adopt the original segment's
       *    rightSE, and a new leftSE will be generated for it.
       *  * If there are more than two points given to split on, new segments
       *    in the middle will be generated with new leftSE and rightSE's.
       *  * An array of the newly generated SweepEvents will be returned.
       *
       * Warning: input array of points is modified
       */
      split(point) {
        const newEvents = [];
        const alreadyLinked = point.events !== void 0;
        const newLeftSE = new SweepEvent(point, true);
        const newRightSE = new SweepEvent(point, false);
        const oldRightSE = this.rightSE;
        this.replaceRightSE(newRightSE);
        newEvents.push(newRightSE);
        newEvents.push(newLeftSE);
        const newSeg = new _Segment(newLeftSE, oldRightSE, this.rings.slice(), this.windings.slice());
        if (SweepEvent.comparePoints(newSeg.leftSE.point, newSeg.rightSE.point) > 0) {
          newSeg.swapEvents();
        }
        if (SweepEvent.comparePoints(this.leftSE.point, this.rightSE.point) > 0) {
          this.swapEvents();
        }
        if (alreadyLinked) {
          newLeftSE.checkForConsuming();
          newRightSE.checkForConsuming();
        }
        return newEvents;
      }
      /* Swap which event is left and right */
      swapEvents() {
        const tmpEvt = this.rightSE;
        this.rightSE = this.leftSE;
        this.leftSE = tmpEvt;
        this.leftSE.isLeft = true;
        this.rightSE.isLeft = false;
        for (let i = 0, iMax = this.windings.length; i < iMax; i++) {
          this.windings[i] *= -1;
        }
      }
      /* Consume another segment. We take their rings under our wing
       * and mark them as consumed. Use for perfectly overlapping segments */
      consume(other) {
        let consumer = this;
        let consumee = other;
        while (consumer.consumedBy) consumer = consumer.consumedBy;
        while (consumee.consumedBy) consumee = consumee.consumedBy;
        const cmp2 = _Segment.compare(consumer, consumee);
        if (cmp2 === 0) return;
        if (cmp2 > 0) {
          const tmp = consumer;
          consumer = consumee;
          consumee = tmp;
        }
        if (consumer.prev === consumee) {
          const tmp = consumer;
          consumer = consumee;
          consumee = tmp;
        }
        for (let i = 0, iMax = consumee.rings.length; i < iMax; i++) {
          const ring = consumee.rings[i];
          const winding = consumee.windings[i];
          const index2 = consumer.rings.indexOf(ring);
          if (index2 === -1) {
            consumer.rings.push(ring);
            consumer.windings.push(winding);
          } else consumer.windings[index2] += winding;
        }
        consumee.rings = null;
        consumee.windings = null;
        consumee.consumedBy = consumer;
        consumee.leftSE.consumedBy = consumer.leftSE;
        consumee.rightSE.consumedBy = consumer.rightSE;
      }
      /* The first segment previous segment chain that is in the result */
      prevInResult() {
        if (this._prevInResult !== void 0) return this._prevInResult;
        if (!this.prev) this._prevInResult = null;
        else if (this.prev.isInResult()) this._prevInResult = this.prev;
        else this._prevInResult = this.prev.prevInResult();
        return this._prevInResult;
      }
      beforeState() {
        if (this._beforeState !== void 0) return this._beforeState;
        if (!this.prev) this._beforeState = {
          rings: [],
          windings: [],
          multiPolys: []
        };
        else {
          const seg = this.prev.consumedBy || this.prev;
          this._beforeState = seg.afterState();
        }
        return this._beforeState;
      }
      afterState() {
        if (this._afterState !== void 0) return this._afterState;
        const beforeState = this.beforeState();
        this._afterState = {
          rings: beforeState.rings.slice(0),
          windings: beforeState.windings.slice(0),
          multiPolys: []
        };
        const ringsAfter = this._afterState.rings;
        const windingsAfter = this._afterState.windings;
        const mpsAfter = this._afterState.multiPolys;
        for (let i = 0, iMax = this.rings.length; i < iMax; i++) {
          const ring = this.rings[i];
          const winding = this.windings[i];
          const index2 = ringsAfter.indexOf(ring);
          if (index2 === -1) {
            ringsAfter.push(ring);
            windingsAfter.push(winding);
          } else windingsAfter[index2] += winding;
        }
        const polysAfter = [];
        const polysExclude = [];
        for (let i = 0, iMax = ringsAfter.length; i < iMax; i++) {
          if (windingsAfter[i] === 0) continue;
          const ring = ringsAfter[i];
          const poly = ring.poly;
          if (polysExclude.indexOf(poly) !== -1) continue;
          if (ring.isExterior) polysAfter.push(poly);
          else {
            if (polysExclude.indexOf(poly) === -1) polysExclude.push(poly);
            const index2 = polysAfter.indexOf(ring.poly);
            if (index2 !== -1) polysAfter.splice(index2, 1);
          }
        }
        for (let i = 0, iMax = polysAfter.length; i < iMax; i++) {
          const mp = polysAfter[i].multiPoly;
          if (mpsAfter.indexOf(mp) === -1) mpsAfter.push(mp);
        }
        return this._afterState;
      }
      /* Is this segment part of the final result? */
      isInResult() {
        if (this.consumedBy) return false;
        if (this._isInResult !== void 0) return this._isInResult;
        const mpsBefore = this.beforeState().multiPolys;
        const mpsAfter = this.afterState().multiPolys;
        switch (operation.type) {
          case "union": {
            const noBefores = mpsBefore.length === 0;
            const noAfters = mpsAfter.length === 0;
            this._isInResult = noBefores !== noAfters;
            break;
          }
          case "intersection": {
            let least;
            let most;
            if (mpsBefore.length < mpsAfter.length) {
              least = mpsBefore.length;
              most = mpsAfter.length;
            } else {
              least = mpsAfter.length;
              most = mpsBefore.length;
            }
            this._isInResult = most === operation.numMultiPolys && least < most;
            break;
          }
          case "xor": {
            const diff = Math.abs(mpsBefore.length - mpsAfter.length);
            this._isInResult = diff % 2 === 1;
            break;
          }
          case "difference": {
            const isJustSubject = (mps) => mps.length === 1 && mps[0].isSubject;
            this._isInResult = isJustSubject(mpsBefore) !== isJustSubject(mpsAfter);
            break;
          }
          default:
            throw new Error(`Unrecognized operation type found ${operation.type}`);
        }
        return this._isInResult;
      }
    };
    var RingIn = class {
      constructor(geomRing, poly, isExterior) {
        if (!Array.isArray(geomRing) || geomRing.length === 0) {
          throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
        }
        this.poly = poly;
        this.isExterior = isExterior;
        this.segments = [];
        if (typeof geomRing[0][0] !== "number" || typeof geomRing[0][1] !== "number") {
          throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
        }
        const firstPoint = rounder.round(geomRing[0][0], geomRing[0][1]);
        this.bbox = {
          ll: {
            x: firstPoint.x,
            y: firstPoint.y
          },
          ur: {
            x: firstPoint.x,
            y: firstPoint.y
          }
        };
        let prevPoint = firstPoint;
        for (let i = 1, iMax = geomRing.length; i < iMax; i++) {
          if (typeof geomRing[i][0] !== "number" || typeof geomRing[i][1] !== "number") {
            throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
          }
          let point = rounder.round(geomRing[i][0], geomRing[i][1]);
          if (point.x === prevPoint.x && point.y === prevPoint.y) continue;
          this.segments.push(Segment.fromRing(prevPoint, point, this));
          if (point.x < this.bbox.ll.x) this.bbox.ll.x = point.x;
          if (point.y < this.bbox.ll.y) this.bbox.ll.y = point.y;
          if (point.x > this.bbox.ur.x) this.bbox.ur.x = point.x;
          if (point.y > this.bbox.ur.y) this.bbox.ur.y = point.y;
          prevPoint = point;
        }
        if (firstPoint.x !== prevPoint.x || firstPoint.y !== prevPoint.y) {
          this.segments.push(Segment.fromRing(prevPoint, firstPoint, this));
        }
      }
      getSweepEvents() {
        const sweepEvents = [];
        for (let i = 0, iMax = this.segments.length; i < iMax; i++) {
          const segment = this.segments[i];
          sweepEvents.push(segment.leftSE);
          sweepEvents.push(segment.rightSE);
        }
        return sweepEvents;
      }
    };
    var PolyIn = class {
      constructor(geomPoly, multiPoly) {
        if (!Array.isArray(geomPoly)) {
          throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
        }
        this.exteriorRing = new RingIn(geomPoly[0], this, true);
        this.bbox = {
          ll: {
            x: this.exteriorRing.bbox.ll.x,
            y: this.exteriorRing.bbox.ll.y
          },
          ur: {
            x: this.exteriorRing.bbox.ur.x,
            y: this.exteriorRing.bbox.ur.y
          }
        };
        this.interiorRings = [];
        for (let i = 1, iMax = geomPoly.length; i < iMax; i++) {
          const ring = new RingIn(geomPoly[i], this, false);
          if (ring.bbox.ll.x < this.bbox.ll.x) this.bbox.ll.x = ring.bbox.ll.x;
          if (ring.bbox.ll.y < this.bbox.ll.y) this.bbox.ll.y = ring.bbox.ll.y;
          if (ring.bbox.ur.x > this.bbox.ur.x) this.bbox.ur.x = ring.bbox.ur.x;
          if (ring.bbox.ur.y > this.bbox.ur.y) this.bbox.ur.y = ring.bbox.ur.y;
          this.interiorRings.push(ring);
        }
        this.multiPoly = multiPoly;
      }
      getSweepEvents() {
        const sweepEvents = this.exteriorRing.getSweepEvents();
        for (let i = 0, iMax = this.interiorRings.length; i < iMax; i++) {
          const ringSweepEvents = this.interiorRings[i].getSweepEvents();
          for (let j = 0, jMax = ringSweepEvents.length; j < jMax; j++) {
            sweepEvents.push(ringSweepEvents[j]);
          }
        }
        return sweepEvents;
      }
    };
    var MultiPolyIn = class {
      constructor(geom, isSubject) {
        if (!Array.isArray(geom)) {
          throw new Error("Input geometry is not a valid Polygon or MultiPolygon");
        }
        try {
          if (typeof geom[0][0][0] === "number") geom = [geom];
        } catch (ex) {
        }
        this.polys = [];
        this.bbox = {
          ll: {
            x: Number.POSITIVE_INFINITY,
            y: Number.POSITIVE_INFINITY
          },
          ur: {
            x: Number.NEGATIVE_INFINITY,
            y: Number.NEGATIVE_INFINITY
          }
        };
        for (let i = 0, iMax = geom.length; i < iMax; i++) {
          const poly = new PolyIn(geom[i], this);
          if (poly.bbox.ll.x < this.bbox.ll.x) this.bbox.ll.x = poly.bbox.ll.x;
          if (poly.bbox.ll.y < this.bbox.ll.y) this.bbox.ll.y = poly.bbox.ll.y;
          if (poly.bbox.ur.x > this.bbox.ur.x) this.bbox.ur.x = poly.bbox.ur.x;
          if (poly.bbox.ur.y > this.bbox.ur.y) this.bbox.ur.y = poly.bbox.ur.y;
          this.polys.push(poly);
        }
        this.isSubject = isSubject;
      }
      getSweepEvents() {
        const sweepEvents = [];
        for (let i = 0, iMax = this.polys.length; i < iMax; i++) {
          const polySweepEvents = this.polys[i].getSweepEvents();
          for (let j = 0, jMax = polySweepEvents.length; j < jMax; j++) {
            sweepEvents.push(polySweepEvents[j]);
          }
        }
        return sweepEvents;
      }
    };
    var RingOut = class _RingOut {
      /* Given the segments from the sweep line pass, compute & return a series
       * of closed rings from all the segments marked to be part of the result */
      static factory(allSegments) {
        const ringsOut = [];
        for (let i = 0, iMax = allSegments.length; i < iMax; i++) {
          const segment = allSegments[i];
          if (!segment.isInResult() || segment.ringOut) continue;
          let prevEvent = null;
          let event = segment.leftSE;
          let nextEvent = segment.rightSE;
          const events = [event];
          const startingPoint = event.point;
          const intersectionLEs = [];
          while (true) {
            prevEvent = event;
            event = nextEvent;
            events.push(event);
            if (event.point === startingPoint) break;
            while (true) {
              const availableLEs = event.getAvailableLinkedEvents();
              if (availableLEs.length === 0) {
                const firstPt = events[0].point;
                const lastPt = events[events.length - 1].point;
                throw new Error(`Unable to complete output ring starting at [${firstPt.x}, ${firstPt.y}]. Last matching segment found ends at [${lastPt.x}, ${lastPt.y}].`);
              }
              if (availableLEs.length === 1) {
                nextEvent = availableLEs[0].otherSE;
                break;
              }
              let indexLE = null;
              for (let j = 0, jMax = intersectionLEs.length; j < jMax; j++) {
                if (intersectionLEs[j].point === event.point) {
                  indexLE = j;
                  break;
                }
              }
              if (indexLE !== null) {
                const intersectionLE = intersectionLEs.splice(indexLE)[0];
                const ringEvents = events.splice(intersectionLE.index);
                ringEvents.unshift(ringEvents[0].otherSE);
                ringsOut.push(new _RingOut(ringEvents.reverse()));
                continue;
              }
              intersectionLEs.push({
                index: events.length,
                point: event.point
              });
              const comparator = event.getLeftmostComparator(prevEvent);
              nextEvent = availableLEs.sort(comparator)[0].otherSE;
              break;
            }
          }
          ringsOut.push(new _RingOut(events));
        }
        return ringsOut;
      }
      constructor(events) {
        this.events = events;
        for (let i = 0, iMax = events.length; i < iMax; i++) {
          events[i].segment.ringOut = this;
        }
        this.poly = null;
      }
      getGeom() {
        let prevPt = this.events[0].point;
        const points = [prevPt];
        for (let i = 1, iMax = this.events.length - 1; i < iMax; i++) {
          const pt2 = this.events[i].point;
          const nextPt2 = this.events[i + 1].point;
          if (compareVectorAngles(pt2, prevPt, nextPt2) === 0) continue;
          points.push(pt2);
          prevPt = pt2;
        }
        if (points.length === 1) return null;
        const pt = points[0];
        const nextPt = points[1];
        if (compareVectorAngles(pt, prevPt, nextPt) === 0) points.shift();
        points.push(points[0]);
        const step = this.isExteriorRing() ? 1 : -1;
        const iStart = this.isExteriorRing() ? 0 : points.length - 1;
        const iEnd = this.isExteriorRing() ? points.length : -1;
        const orderedPoints = [];
        for (let i = iStart; i != iEnd; i += step) orderedPoints.push([points[i].x, points[i].y]);
        return orderedPoints;
      }
      isExteriorRing() {
        if (this._isExteriorRing === void 0) {
          const enclosing = this.enclosingRing();
          this._isExteriorRing = enclosing ? !enclosing.isExteriorRing() : true;
        }
        return this._isExteriorRing;
      }
      enclosingRing() {
        if (this._enclosingRing === void 0) {
          this._enclosingRing = this._calcEnclosingRing();
        }
        return this._enclosingRing;
      }
      /* Returns the ring that encloses this one, if any */
      _calcEnclosingRing() {
        let leftMostEvt = this.events[0];
        for (let i = 1, iMax = this.events.length; i < iMax; i++) {
          const evt = this.events[i];
          if (SweepEvent.compare(leftMostEvt, evt) > 0) leftMostEvt = evt;
        }
        let prevSeg = leftMostEvt.segment.prevInResult();
        let prevPrevSeg = prevSeg ? prevSeg.prevInResult() : null;
        while (true) {
          if (!prevSeg) return null;
          if (!prevPrevSeg) return prevSeg.ringOut;
          if (prevPrevSeg.ringOut !== prevSeg.ringOut) {
            if (prevPrevSeg.ringOut.enclosingRing() !== prevSeg.ringOut) {
              return prevSeg.ringOut;
            } else return prevSeg.ringOut.enclosingRing();
          }
          prevSeg = prevPrevSeg.prevInResult();
          prevPrevSeg = prevSeg ? prevSeg.prevInResult() : null;
        }
      }
    };
    var PolyOut = class {
      constructor(exteriorRing) {
        this.exteriorRing = exteriorRing;
        exteriorRing.poly = this;
        this.interiorRings = [];
      }
      addInterior(ring) {
        this.interiorRings.push(ring);
        ring.poly = this;
      }
      getGeom() {
        const geom = [this.exteriorRing.getGeom()];
        if (geom[0] === null) return null;
        for (let i = 0, iMax = this.interiorRings.length; i < iMax; i++) {
          const ringGeom = this.interiorRings[i].getGeom();
          if (ringGeom === null) continue;
          geom.push(ringGeom);
        }
        return geom;
      }
    };
    var MultiPolyOut = class {
      constructor(rings) {
        this.rings = rings;
        this.polys = this._composePolys(rings);
      }
      getGeom() {
        const geom = [];
        for (let i = 0, iMax = this.polys.length; i < iMax; i++) {
          const polyGeom = this.polys[i].getGeom();
          if (polyGeom === null) continue;
          geom.push(polyGeom);
        }
        return geom;
      }
      _composePolys(rings) {
        const polys = [];
        for (let i = 0, iMax = rings.length; i < iMax; i++) {
          const ring = rings[i];
          if (ring.poly) continue;
          if (ring.isExteriorRing()) polys.push(new PolyOut(ring));
          else {
            const enclosingRing = ring.enclosingRing();
            if (!enclosingRing.poly) polys.push(new PolyOut(enclosingRing));
            enclosingRing.poly.addInterior(ring);
          }
        }
        return polys;
      }
    };
    var SweepLine = class {
      constructor(queue) {
        let comparator = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : Segment.compare;
        this.queue = queue;
        this.tree = new SplayTree__default["default"](comparator);
        this.segments = [];
      }
      process(event) {
        const segment = event.segment;
        const newEvents = [];
        if (event.consumedBy) {
          if (event.isLeft) this.queue.remove(event.otherSE);
          else this.tree.remove(segment);
          return newEvents;
        }
        const node = event.isLeft ? this.tree.add(segment) : this.tree.find(segment);
        if (!node) throw new Error(`Unable to find segment #${segment.id} [${segment.leftSE.point.x}, ${segment.leftSE.point.y}] -> [${segment.rightSE.point.x}, ${segment.rightSE.point.y}] in SweepLine tree.`);
        let prevNode = node;
        let nextNode = node;
        let prevSeg = void 0;
        let nextSeg = void 0;
        while (prevSeg === void 0) {
          prevNode = this.tree.prev(prevNode);
          if (prevNode === null) prevSeg = null;
          else if (prevNode.key.consumedBy === void 0) prevSeg = prevNode.key;
        }
        while (nextSeg === void 0) {
          nextNode = this.tree.next(nextNode);
          if (nextNode === null) nextSeg = null;
          else if (nextNode.key.consumedBy === void 0) nextSeg = nextNode.key;
        }
        if (event.isLeft) {
          let prevMySplitter = null;
          if (prevSeg) {
            const prevInter = prevSeg.getIntersection(segment);
            if (prevInter !== null) {
              if (!segment.isAnEndpoint(prevInter)) prevMySplitter = prevInter;
              if (!prevSeg.isAnEndpoint(prevInter)) {
                const newEventsFromSplit = this._splitSafely(prevSeg, prevInter);
                for (let i = 0, iMax = newEventsFromSplit.length; i < iMax; i++) {
                  newEvents.push(newEventsFromSplit[i]);
                }
              }
            }
          }
          let nextMySplitter = null;
          if (nextSeg) {
            const nextInter = nextSeg.getIntersection(segment);
            if (nextInter !== null) {
              if (!segment.isAnEndpoint(nextInter)) nextMySplitter = nextInter;
              if (!nextSeg.isAnEndpoint(nextInter)) {
                const newEventsFromSplit = this._splitSafely(nextSeg, nextInter);
                for (let i = 0, iMax = newEventsFromSplit.length; i < iMax; i++) {
                  newEvents.push(newEventsFromSplit[i]);
                }
              }
            }
          }
          if (prevMySplitter !== null || nextMySplitter !== null) {
            let mySplitter = null;
            if (prevMySplitter === null) mySplitter = nextMySplitter;
            else if (nextMySplitter === null) mySplitter = prevMySplitter;
            else {
              const cmpSplitters = SweepEvent.comparePoints(prevMySplitter, nextMySplitter);
              mySplitter = cmpSplitters <= 0 ? prevMySplitter : nextMySplitter;
            }
            this.queue.remove(segment.rightSE);
            newEvents.push(segment.rightSE);
            const newEventsFromSplit = segment.split(mySplitter);
            for (let i = 0, iMax = newEventsFromSplit.length; i < iMax; i++) {
              newEvents.push(newEventsFromSplit[i]);
            }
          }
          if (newEvents.length > 0) {
            this.tree.remove(segment);
            newEvents.push(event);
          } else {
            this.segments.push(segment);
            segment.prev = prevSeg;
          }
        } else {
          if (prevSeg && nextSeg) {
            const inter = prevSeg.getIntersection(nextSeg);
            if (inter !== null) {
              if (!prevSeg.isAnEndpoint(inter)) {
                const newEventsFromSplit = this._splitSafely(prevSeg, inter);
                for (let i = 0, iMax = newEventsFromSplit.length; i < iMax; i++) {
                  newEvents.push(newEventsFromSplit[i]);
                }
              }
              if (!nextSeg.isAnEndpoint(inter)) {
                const newEventsFromSplit = this._splitSafely(nextSeg, inter);
                for (let i = 0, iMax = newEventsFromSplit.length; i < iMax; i++) {
                  newEvents.push(newEventsFromSplit[i]);
                }
              }
            }
          }
          this.tree.remove(segment);
        }
        return newEvents;
      }
      /* Safely split a segment that is currently in the datastructures
       * IE - a segment other than the one that is currently being processed. */
      _splitSafely(seg, pt) {
        this.tree.remove(seg);
        const rightSE = seg.rightSE;
        this.queue.remove(rightSE);
        const newEvents = seg.split(pt);
        newEvents.push(rightSE);
        if (seg.consumedBy === void 0) this.tree.add(seg);
        return newEvents;
      }
    };
    var POLYGON_CLIPPING_MAX_QUEUE_SIZE = typeof process !== "undefined" && process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE || 1e6;
    var POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS = typeof process !== "undefined" && process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS || 1e6;
    var Operation = class {
      run(type, geom, moreGeoms) {
        operation.type = type;
        rounder.reset();
        const multipolys = [new MultiPolyIn(geom, true)];
        for (let i = 0, iMax = moreGeoms.length; i < iMax; i++) {
          multipolys.push(new MultiPolyIn(moreGeoms[i], false));
        }
        operation.numMultiPolys = multipolys.length;
        if (operation.type === "difference") {
          const subject = multipolys[0];
          let i = 1;
          while (i < multipolys.length) {
            if (getBboxOverlap(multipolys[i].bbox, subject.bbox) !== null) i++;
            else multipolys.splice(i, 1);
          }
        }
        if (operation.type === "intersection") {
          for (let i = 0, iMax = multipolys.length; i < iMax; i++) {
            const mpA = multipolys[i];
            for (let j = i + 1, jMax = multipolys.length; j < jMax; j++) {
              if (getBboxOverlap(mpA.bbox, multipolys[j].bbox) === null) return [];
            }
          }
        }
        const queue = new SplayTree__default["default"](SweepEvent.compare);
        for (let i = 0, iMax = multipolys.length; i < iMax; i++) {
          const sweepEvents = multipolys[i].getSweepEvents();
          for (let j = 0, jMax = sweepEvents.length; j < jMax; j++) {
            queue.insert(sweepEvents[j]);
            if (queue.size > POLYGON_CLIPPING_MAX_QUEUE_SIZE) {
              throw new Error("Infinite loop when putting segment endpoints in a priority queue (queue size too big).");
            }
          }
        }
        const sweepLine = new SweepLine(queue);
        let prevQueueSize = queue.size;
        let node = queue.pop();
        while (node) {
          const evt = node.key;
          if (queue.size === prevQueueSize) {
            const seg = evt.segment;
            throw new Error(`Unable to pop() ${evt.isLeft ? "left" : "right"} SweepEvent [${evt.point.x}, ${evt.point.y}] from segment #${seg.id} [${seg.leftSE.point.x}, ${seg.leftSE.point.y}] -> [${seg.rightSE.point.x}, ${seg.rightSE.point.y}] from queue.`);
          }
          if (queue.size > POLYGON_CLIPPING_MAX_QUEUE_SIZE) {
            throw new Error("Infinite loop when passing sweep line over endpoints (queue size too big).");
          }
          if (sweepLine.segments.length > POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS) {
            throw new Error("Infinite loop when passing sweep line over endpoints (too many sweep line segments).");
          }
          const newEvents = sweepLine.process(evt);
          for (let i = 0, iMax = newEvents.length; i < iMax; i++) {
            const evt2 = newEvents[i];
            if (evt2.consumedBy === void 0) queue.insert(evt2);
          }
          prevQueueSize = queue.size;
          node = queue.pop();
        }
        rounder.reset();
        const ringsOut = RingOut.factory(sweepLine.segments);
        const result = new MultiPolyOut(ringsOut);
        return result.getGeom();
      }
    };
    var operation = new Operation();
    var union = function(geom) {
      for (var _len = arguments.length, moreGeoms = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
        moreGeoms[_key - 1] = arguments[_key];
      }
      return operation.run("union", geom, moreGeoms);
    };
    var intersection = function(geom) {
      for (var _len2 = arguments.length, moreGeoms = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) {
        moreGeoms[_key2 - 1] = arguments[_key2];
      }
      return operation.run("intersection", geom, moreGeoms);
    };
    var xor = function(geom) {
      for (var _len3 = arguments.length, moreGeoms = new Array(_len3 > 1 ? _len3 - 1 : 0), _key3 = 1; _key3 < _len3; _key3++) {
        moreGeoms[_key3 - 1] = arguments[_key3];
      }
      return operation.run("xor", geom, moreGeoms);
    };
    var difference = function(subjectGeom) {
      for (var _len4 = arguments.length, clippingGeoms = new Array(_len4 > 1 ? _len4 - 1 : 0), _key4 = 1; _key4 < _len4; _key4++) {
        clippingGeoms[_key4 - 1] = arguments[_key4];
      }
      return operation.run("difference", subjectGeom, clippingGeoms);
    };
    var index = {
      union,
      intersection,
      xor,
      difference
    };
    module.exports = index;
  }
});

// src/cli.mjs
import { mkdir, readFile as readFile3, writeFile } from "node:fs/promises";
import { join as join2, resolve as resolve2 } from "node:path";
import { parseArgs } from "node:util";

// node_modules/hyparquet/src/constants.js
var ParquetTypes = [
  "BOOLEAN",
  "INT32",
  "INT64",
  "INT96",
  // deprecated
  "FLOAT",
  "DOUBLE",
  "BYTE_ARRAY",
  "FIXED_LEN_BYTE_ARRAY"
];
var Encodings = [
  "PLAIN",
  "GROUP_VAR_INT",
  // deprecated
  "PLAIN_DICTIONARY",
  "RLE",
  "BIT_PACKED",
  // deprecated
  "DELTA_BINARY_PACKED",
  "DELTA_LENGTH_BYTE_ARRAY",
  "DELTA_BYTE_ARRAY",
  "RLE_DICTIONARY",
  "BYTE_STREAM_SPLIT",
  "ALP"
];
var FieldRepetitionTypes = [
  "REQUIRED",
  "OPTIONAL",
  "REPEATED"
];
var ConvertedTypes = [
  "UTF8",
  "MAP",
  "MAP_KEY_VALUE",
  "LIST",
  "ENUM",
  "DECIMAL",
  "DATE",
  "TIME_MILLIS",
  "TIME_MICROS",
  "TIMESTAMP_MILLIS",
  "TIMESTAMP_MICROS",
  "UINT_8",
  "UINT_16",
  "UINT_32",
  "UINT_64",
  "INT_8",
  "INT_16",
  "INT_32",
  "INT_64",
  "JSON",
  "BSON",
  "INTERVAL"
];
var CompressionCodecs = [
  "UNCOMPRESSED",
  "SNAPPY",
  "GZIP",
  "LZO",
  "BROTLI",
  "LZ4",
  "ZSTD",
  "LZ4_RAW"
];
var PageTypes = [
  "DATA_PAGE",
  "INDEX_PAGE",
  "DICTIONARY_PAGE",
  "DATA_PAGE_V2"
];
var BoundaryOrders = [
  "UNORDERED",
  "ASCENDING",
  "DESCENDING"
];
var EdgeInterpolationAlgorithms = [
  "SPHERICAL",
  "VINCENTY",
  "THOMAS",
  "ANDOYER",
  "KARNEY"
];

// node_modules/hyparquet/src/wkb.js
function wkbToGeojson(reader2) {
  const flags = getFlags(reader2);
  if (flags.type === 1) {
    return { type: "Point", coordinates: readPosition(reader2, flags) };
  } else if (flags.type === 2) {
    return { type: "LineString", coordinates: readLine(reader2, flags) };
  } else if (flags.type === 3) {
    return { type: "Polygon", coordinates: readPolygon(reader2, flags) };
  } else if (flags.type === 4) {
    const points = [];
    for (let i = 0; i < flags.count; i++) {
      points.push(readPosition(reader2, getFlags(reader2)));
    }
    return { type: "MultiPoint", coordinates: points };
  } else if (flags.type === 5) {
    const lines2 = [];
    for (let i = 0; i < flags.count; i++) {
      lines2.push(readLine(reader2, getFlags(reader2)));
    }
    return { type: "MultiLineString", coordinates: lines2 };
  } else if (flags.type === 6) {
    const polygons2 = [];
    for (let i = 0; i < flags.count; i++) {
      polygons2.push(readPolygon(reader2, getFlags(reader2)));
    }
    return { type: "MultiPolygon", coordinates: polygons2 };
  } else if (flags.type === 7) {
    const geometries = [];
    for (let i = 0; i < flags.count; i++) {
      geometries.push(wkbToGeojson(reader2));
    }
    return { type: "GeometryCollection", geometries };
  } else {
    throw new Error(`Unsupported geometry type: ${flags.type}`);
  }
}
function getFlags(reader2) {
  const { view: view2 } = reader2;
  const littleEndian = view2.getUint8(reader2.offset++) === 1;
  const rawType = view2.getUint32(reader2.offset, littleEndian);
  reader2.offset += 4;
  const type = rawType % 1e3;
  const flags = Math.floor(rawType / 1e3);
  let count = 0;
  if (type > 1 && type <= 7) {
    count = view2.getUint32(reader2.offset, littleEndian);
    reader2.offset += 4;
  }
  let dim = 2;
  if (flags) dim++;
  if (flags === 3) dim++;
  return { littleEndian, type, dim, count };
}
function readPosition(reader2, flags) {
  const points = [];
  for (let i = 0; i < flags.dim; i++) {
    const coord = reader2.view.getFloat64(reader2.offset, flags.littleEndian);
    reader2.offset += 8;
    points.push(coord);
  }
  return points;
}
function readLine(reader2, flags) {
  const points = [];
  for (let i = 0; i < flags.count; i++) {
    points.push(readPosition(reader2, flags));
  }
  return points;
}
function readPolygon(reader2, flags) {
  const { view: view2 } = reader2;
  const rings = [];
  for (let r = 0; r < flags.count; r++) {
    const count = view2.getUint32(reader2.offset, flags.littleEndian);
    reader2.offset += 4;
    rings.push(readLine(reader2, { ...flags, count }));
  }
  return rings;
}

// node_modules/hyparquet/src/convert.js
var decoder = new TextDecoder("utf-8", { ignoreBOM: true });
var jsonDecoder = new TextDecoder();
function floorDiv(num2, den) {
  const q = num2 / den;
  return num2 % den < 0n ? q - 1n : q;
}
var DEFAULT_PARSERS = {
  timestampFromMilliseconds(millis) {
    return new Date(Number(millis));
  },
  timestampFromMicroseconds(micros) {
    return new Date(Number(floorDiv(micros, 1000n)));
  },
  timestampFromNanoseconds(nanos) {
    return new Date(Number(floorDiv(nanos, 1000000n)));
  },
  dateFromDays(days) {
    return new Date(days * 864e5);
  },
  stringFromBytes(bytes) {
    return bytes && decoder.decode(bytes);
  },
  jsonFromBytes(bytes) {
    return bytes && JSON.parse(jsonDecoder.decode(bytes));
  },
  geometryFromBytes(bytes) {
    return bytes && wkbToGeojson({ view: new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), offset: 0 });
  },
  geographyFromBytes(bytes) {
    return bytes && wkbToGeojson({ view: new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), offset: 0 });
  },
  uuidFromBytes(bytes) {
    if (!bytes) return void 0;
    const hex3 = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return hex3.slice(0, 8) + "-" + hex3.slice(8, 12) + "-" + hex3.slice(12, 16) + "-" + hex3.slice(16, 20) + "-" + hex3.slice(20, 32);
  }
};
function convertWithDictionary(data, dictionary2, encoding, columnDecoder) {
  if (dictionary2 && encoding.endsWith("_DICTIONARY")) {
    let output = data;
    if (data instanceof Uint8Array && !(dictionary2 instanceof Uint8Array)) {
      output = new dictionary2.constructor(data.length);
    }
    for (let i = 0; i < data.length; i++) {
      output[i] = dictionary2[data[i]];
    }
    return output;
  } else {
    return convert(data, columnDecoder);
  }
}
function convert(data, columnDecoder) {
  const { element: element2, parsers, utf8 = true, schemaPath } = columnDecoder;
  const { type, converted_type: ctype, logical_type: ltype } = element2;
  const nullable = element2.repetition_type !== "REQUIRED";
  if (type === "BYTE_ARRAY" && element2.name === "inline" && schemaPath?.at(-2)?.element.logical_type?.type === "FILE") {
    return data;
  }
  const isVariant = schemaPath?.some((s) => s.element.logical_type?.type === "VARIANT");
  if (isVariant && type === "BYTE_ARRAY" && ctype !== "UTF8" && ltype?.type !== "STRING") {
    return data;
  }
  if (ctype === "DECIMAL" || ltype?.type === "DECIMAL") {
    const scale = decimalScale(element2);
    const factor = 10 ** scale;
    const arr = new Array(data.length);
    for (let i = 0; i < arr.length; i++) {
      if (data[i] instanceof Uint8Array) {
        arr[i] = scale > 308 ? parseDecimal(data[i]) * 10 ** -scale : parseDecimal(data[i]) / factor;
      } else {
        arr[i] = Number(data[i]) / factor;
      }
    }
    return arr;
  }
  if (!ctype && type === "INT96") {
    return Array.from(data).map((v) => parsers.timestampFromNanoseconds(parseInt96Nanos(v)));
  }
  if (ctype === "DATE" || ltype?.type === "DATE") {
    return Array.from(data).map((v) => parsers.dateFromDays(v));
  }
  if (ctype === "TIMESTAMP_MILLIS") {
    return Array.from(data).map((v) => parsers.timestampFromMilliseconds(v));
  }
  if (ctype === "TIMESTAMP_MICROS") {
    return Array.from(data).map((v) => parsers.timestampFromMicroseconds(v));
  }
  if (ctype === "JSON" || ltype?.type === "JSON") {
    return data.map((v) => parsers.jsonFromBytes(v));
  }
  if (ctype === "BSON") {
    throw new Error("parquet bson not supported");
  }
  if (ctype === "INTERVAL") {
    throw new Error("parquet interval not supported");
  }
  if (ltype?.type === "GEOMETRY") {
    return data.map((v) => parsers.geometryFromBytes(v));
  }
  if (ltype?.type === "GEOGRAPHY") {
    return data.map((v) => parsers.geographyFromBytes(v));
  }
  if (ltype?.type === "UUID" && type === "FIXED_LEN_BYTE_ARRAY") {
    return data.map((v) => parsers.uuidFromBytes(v));
  }
  if (ctype === "UTF8" || ltype?.type === "STRING" || utf8 && type === "BYTE_ARRAY") {
    return data.map((v) => parsers.stringFromBytes(v));
  }
  if (ctype === "UINT_64" || ltype?.type === "INTEGER" && ltype.bitWidth === 64 && !ltype.isSigned) {
    if (data instanceof BigInt64Array) return new BigUint64Array(data.buffer, data.byteOffset, data.length);
    const arr = nullable ? new Array(data.length) : new BigUint64Array(data.length);
    for (let i = 0; i < arr.length; i++) arr[i] = data[i];
    return arr;
  }
  if (ctype === "UINT_32" || ltype?.type === "INTEGER" && ltype.bitWidth === 32 && !ltype.isSigned) {
    if (data instanceof Int32Array) return new Uint32Array(data.buffer, data.byteOffset, data.length);
    const arr = nullable ? new Array(data.length) : new Uint32Array(data.length);
    for (let i = 0; i < arr.length; i++) {
      arr[i] = data[i] < 0 ? 4294967296 + data[i] : data[i];
    }
    return arr;
  }
  if (ltype?.type === "FLOAT16") {
    return Array.from(data).map(parseFloat16);
  }
  if (ltype?.type === "TIMESTAMP") {
    const { unit } = ltype;
    let parser = parsers.timestampFromMilliseconds;
    if (unit === "MICROS") parser = parsers.timestampFromMicroseconds;
    if (unit === "NANOS") parser = parsers.timestampFromNanoseconds;
    const arr = new Array(data.length);
    for (let i = 0; i < arr.length; i++) {
      arr[i] = parser(data[i]);
    }
    return arr;
  }
  return data;
}
function decimalScale(element2) {
  const ltype = element2.logical_type;
  return element2.scale ?? (ltype?.type === "DECIMAL" ? ltype.scale : void 0) ?? 0;
}
function parseDecimal(bytes) {
  if (!bytes.length) return 0;
  let value = 0n;
  for (const byte of bytes) {
    value = value * 256n + BigInt(byte);
  }
  const bits2 = bytes.length * 8;
  if (value >= 2n ** BigInt(bits2 - 1)) {
    value -= 2n ** BigInt(bits2);
  }
  return Number(value);
}
function parseInt96Nanos(value) {
  const days = (value >> 64n) - 2440588n;
  const nano = value & 0xffffffffffffffffn;
  return days * 86400000000000n + nano;
}
function parseFloat16(bytes) {
  if (!bytes) return void 0;
  const int16 = bytes[1] << 8 | bytes[0];
  const sign = int16 >> 15 ? -1 : 1;
  const exp = int16 >> 10 & 31;
  const frac = int16 & 1023;
  if (exp === 0) return sign * 2 ** -14 * (frac / 1024);
  if (exp === 31) return frac ? NaN : sign * Infinity;
  return sign * 2 ** (exp - 15) * (1 + frac / 1024);
}

// node_modules/hyparquet/src/schema.js
function schemaTree(schema, rootIndex, path) {
  const element2 = schema[rootIndex];
  const children = [];
  let count = 1;
  if (element2.num_children) {
    while (children.length < element2.num_children) {
      const childElement = schema[rootIndex + count];
      const child = schemaTree(schema, rootIndex + count, [...path, childElement.name]);
      count += child.count;
      children.push(child);
    }
  }
  return { count, element: element2, children, path };
}
function getSchemaPath(schema, name) {
  return getTreePath(schemaTree(schema, 0, []), name);
}
function getTreePath(tree, name) {
  const path = [tree];
  for (const part2 of name) {
    const child = tree.children.find((child2) => child2.element.name === part2);
    if (!child) throw new Error(`parquet schema element not found: ${name}`);
    path.push(child);
    tree = child;
  }
  return path;
}
function getPhysicalColumns(schemaTree2) {
  const columns = [];
  function traverse(node) {
    if (node.children.length) {
      for (const child of node.children) {
        traverse(child);
      }
    } else {
      columns.push(node.path.join("."));
    }
  }
  traverse(schemaTree2);
  return columns;
}
function getMaxRepetitionLevel(schemaPath) {
  let maxLevel = 0;
  for (const { element: element2 } of schemaPath) {
    if (element2.repetition_type === "REPEATED") {
      maxLevel++;
    }
  }
  return maxLevel;
}
function getMaxDefinitionLevel(schemaPath) {
  let maxLevel = 0;
  for (const { element: element2 } of schemaPath.slice(1)) {
    if (element2.repetition_type !== "REQUIRED") {
      maxLevel++;
    }
  }
  return maxLevel;
}
function isListLike(schema) {
  if (!schema) return false;
  const { converted_type, logical_type } = schema.element;
  if (converted_type !== "LIST" && logical_type?.type !== "LIST") return false;
  if (schema.children.length > 1) return false;
  const firstChild = schema.children[0];
  if (firstChild.children.length > 1) return false;
  if (firstChild.element.repetition_type !== "REPEATED") return false;
  return true;
}
function isMapLike(schema) {
  if (!schema) return false;
  const { converted_type, logical_type } = schema.element;
  if (converted_type !== "MAP" && logical_type?.type !== "MAP") return false;
  if (schema.children.length > 1) return false;
  const firstChild = schema.children[0];
  if (firstChild.children.length !== 2) return false;
  if (firstChild.element.repetition_type !== "REPEATED") return false;
  const keyChild = firstChild.children.find((child) => child.element.name === "key");
  if (keyChild?.element.repetition_type === "REPEATED") return false;
  const valueChild = firstChild.children.find((child) => child.element.name === "value");
  if (valueChild?.element.repetition_type === "REPEATED") return false;
  return true;
}
function isFlatColumn(schemaPath) {
  if (schemaPath.length !== 2) return false;
  const [, column] = schemaPath;
  if (column.element.repetition_type === "REPEATED") return false;
  if (column.children.length) return false;
  return true;
}

// node_modules/hyparquet/src/thrift.js
var STOP = 0;
var TRUE = 1;
var FALSE = 2;
var BYTE = 3;
var I16 = 4;
var I32 = 5;
var I64 = 6;
var DOUBLE = 7;
var BINARY = 8;
var LIST = 9;
var STRUCT = 12;
var FIELD_NAMES = [];
for (let i = 0; i < 32; i++) FIELD_NAMES.push(`field_${i}`);
function deserializeTCompactProtocol(reader2) {
  const value = {};
  let fid = 0;
  while (true) {
    if (reader2.offset >= reader2.view.byteLength) throw new Error("thrift struct ended without STOP");
    const byte = reader2.view.getUint8(reader2.offset++);
    const type = byte & 15;
    if (type === STOP) break;
    const delta = byte >> 4;
    fid = delta ? fid + delta : readZigZag(reader2);
    value[FIELD_NAMES[fid] ?? `field_${fid}`] = readElement(reader2, type);
  }
  return value;
}
function readElement(reader2, type) {
  switch (type) {
    case TRUE:
      return true;
    case FALSE:
      return false;
    case BYTE:
      return reader2.view.getInt8(reader2.offset++);
    case I16:
    case I32:
      return readZigZag(reader2);
    case I64:
      return readZigZagBigInt(reader2);
    case DOUBLE: {
      const value = reader2.view.getFloat64(reader2.offset, true);
      reader2.offset += 8;
      return value;
    }
    case BINARY: {
      const stringLength = readVarInt(reader2);
      if (reader2.offset + stringLength > reader2.view.byteLength) {
        throw new Error(`thrift binary length ${stringLength} exceeds remaining ${reader2.view.byteLength - reader2.offset} bytes`);
      }
      const strBytes = new Uint8Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, stringLength);
      reader2.offset += stringLength;
      return strBytes;
    }
    case LIST: {
      const byte = reader2.view.getUint8(reader2.offset++);
      const elemType = byte & 15;
      let listSize = byte >> 4;
      if (listSize === 15) {
        listSize = readVarInt(reader2);
      }
      const boolType = elemType === TRUE || elemType === FALSE;
      const values = new Array(listSize);
      for (let i = 0; i < listSize; i++) {
        values[i] = boolType ? readElement(reader2, BYTE) === 1 : readElement(reader2, elemType);
      }
      return values;
    }
    case STRUCT:
      return deserializeTCompactProtocol(reader2);
    default:
      throw new Error(`thrift unhandled type: ${type}`);
  }
}
function readVarInt(reader2) {
  let result = 0;
  let shift = 0;
  while (true) {
    const byte = reader2.view.getUint8(reader2.offset++);
    result |= (byte & 127) << shift;
    if (!(byte & 128)) {
      return result;
    }
    shift += 7;
  }
}
function readZigZag(reader2) {
  const zigzag = readVarInt(reader2);
  return zigzag >>> 1 ^ -(zigzag & 1);
}
function readZigZagBigInt(reader2) {
  const { view: view2 } = reader2;
  let result = 0;
  let shift = 0;
  while (shift < 28) {
    const byte = view2.getUint8(reader2.offset++);
    result |= (byte & 127) << shift;
    if (!(byte & 128)) return BigInt(result >>> 1 ^ -(result & 1));
    shift += 7;
  }
  let zigzag = BigInt(result);
  let bigShift = 28n;
  while (true) {
    const byte = view2.getUint8(reader2.offset++);
    zigzag |= BigInt(byte & 127) << bigShift;
    if (!(byte & 128)) break;
    bigShift += 7n;
  }
  return zigzag >> 1n ^ -(zigzag & 1n);
}

// node_modules/hyparquet/src/geoparquet.js
function markGeoColumns(schema, key_value_metadata) {
  const columns = /* @__PURE__ */ new Map();
  const geo = key_value_metadata?.find(({ key }) => key === "geo")?.value;
  const decodedColumns = (geo && JSON.parse(geo)?.columns) ?? {};
  for (const [name, column] of Object.entries(decodedColumns)) {
    if (column.encoding !== "WKB") continue;
    const type = column.edges === "spherical" ? "GEOGRAPHY" : "GEOMETRY";
    const id = column.crs?.id ?? column.crs?.ids?.[0];
    const crs = id ? `${id.authority}:${id.code.toString()}` : void 0;
    columns.set(name, { type, crs });
  }
  for (let i = 1; i < schema.length; i++) {
    const { logical_type, name, num_children, type } = schema[i];
    if (num_children) {
      i += num_children;
      continue;
    }
    if (type === "BYTE_ARRAY" && !logical_type) {
      schema[i].logical_type = columns.get(name);
    }
  }
}

// node_modules/hyparquet/src/metadata.js
var defaultInitialFetchSize = 1 << 19;
var decoder2 = new TextDecoder("utf-8", { ignoreBOM: true });
function decode(value) {
  return value && decoder2.decode(value);
}
async function parquetMetadataAsync(asyncBuffer, { parsers, initialFetchSize = defaultInitialFetchSize, geoparquet = true } = {}) {
  if (!asyncBuffer || !(asyncBuffer.byteLength >= 0)) throw new Error("parquet expected AsyncBuffer");
  const footerOffset = Math.max(0, asyncBuffer.byteLength - initialFetchSize);
  const footerBuffer = await asyncBuffer.slice(footerOffset, asyncBuffer.byteLength);
  const footerView = new DataView(footerBuffer);
  if (footerView.getUint32(footerBuffer.byteLength - 4, true) !== 827474256) {
    throw new Error("parquet file invalid (footer != PAR1)");
  }
  const metadataLength = footerView.getUint32(footerBuffer.byteLength - 8, true);
  if (metadataLength > asyncBuffer.byteLength - 8) {
    throw new Error(`parquet metadata length ${metadataLength} exceeds available buffer ${asyncBuffer.byteLength - 8}`);
  }
  if (metadataLength + 8 > initialFetchSize) {
    const metadataOffset = asyncBuffer.byteLength - metadataLength - 8;
    const metadataBuffer = await asyncBuffer.slice(metadataOffset, footerOffset);
    const combinedBuffer = new ArrayBuffer(metadataLength + 8);
    const combinedView = new Uint8Array(combinedBuffer);
    combinedView.set(new Uint8Array(metadataBuffer));
    combinedView.set(new Uint8Array(footerBuffer), footerOffset - metadataOffset);
    return parquetMetadata(combinedBuffer, { parsers, geoparquet });
  } else {
    return parquetMetadata(footerBuffer, { parsers, geoparquet });
  }
}
function parquetMetadata(arrayBuffer, { parsers, geoparquet = true } = {}) {
  let view2;
  if (arrayBuffer instanceof ArrayBuffer) {
    view2 = new DataView(arrayBuffer);
  } else if (arrayBuffer instanceof Uint8Array) {
    view2 = new DataView(arrayBuffer.buffer, arrayBuffer.byteOffset, arrayBuffer.byteLength);
  } else {
    throw new Error("parquet expected ArrayBuffer or Uint8Array");
  }
  const allParsers = { ...DEFAULT_PARSERS, ...parsers };
  if (view2.byteLength < 8) {
    throw new Error("parquet file is too short");
  }
  if (view2.getUint32(view2.byteLength - 4, true) !== 827474256) {
    throw new Error("parquet file invalid (footer != PAR1)");
  }
  const metadataLengthOffset = view2.byteLength - 8;
  const metadataLength = view2.getUint32(metadataLengthOffset, true);
  if (metadataLength > view2.byteLength - 8) {
    throw new Error(`parquet metadata length ${metadataLength} exceeds available buffer ${view2.byteLength - 8}`);
  }
  const metadataOffset = metadataLengthOffset - metadataLength;
  const reader2 = { view: view2, offset: metadataOffset };
  const metadata = deserializeTCompactProtocol(reader2);
  const version = metadata.field_1;
  const schema = metadata.field_2.map((field) => ({
    type: ParquetTypes[field.field_1],
    type_length: field.field_2,
    repetition_type: FieldRepetitionTypes[field.field_3],
    name: decode(field.field_4),
    num_children: field.field_5,
    converted_type: ConvertedTypes[field.field_6],
    scale: field.field_7,
    precision: field.field_8,
    field_id: field.field_9,
    logical_type: logicalType(field.field_10)
  }));
  const columnSchema = schema.filter((e) => e.type);
  const num_rows = metadata.field_3;
  const row_groups = metadata.field_4.map((rowGroup) => ({
    columns: rowGroup.field_1.map((column, columnIndex) => ({
      file_path: decode(column.field_1),
      file_offset: column.field_2,
      meta_data: column.field_3 && {
        type: ParquetTypes[column.field_3.field_1],
        encodings: column.field_3.field_2?.map((e) => Encodings[e]),
        path_in_schema: column.field_3.field_3.map(decode),
        codec: CompressionCodecs[column.field_3.field_4],
        num_values: column.field_3.field_5,
        total_uncompressed_size: column.field_3.field_6,
        total_compressed_size: column.field_3.field_7,
        key_value_metadata: column.field_3.field_8?.map((kv) => ({
          key: decode(kv.field_1),
          value: decode(kv.field_2)
        })),
        data_page_offset: column.field_3.field_9,
        index_page_offset: column.field_3.field_10,
        dictionary_page_offset: column.field_3.field_11,
        statistics: convertStats(column.field_3.field_12, columnSchema[columnIndex], allParsers),
        encoding_stats: column.field_3.field_13?.map((encodingStat) => ({
          page_type: PageTypes[encodingStat.field_1],
          encoding: Encodings[encodingStat.field_2],
          count: encodingStat.field_3
        })),
        bloom_filter_offset: column.field_3.field_14,
        bloom_filter_length: column.field_3.field_15,
        size_statistics: column.field_3.field_16 && {
          unencoded_byte_array_data_bytes: column.field_3.field_16.field_1,
          repetition_level_histogram: column.field_3.field_16.field_2,
          definition_level_histogram: column.field_3.field_16.field_3
        },
        geospatial_statistics: column.field_3.field_17 && {
          bbox: column.field_3.field_17.field_1 && {
            xmin: column.field_3.field_17.field_1.field_1,
            xmax: column.field_3.field_17.field_1.field_2,
            ymin: column.field_3.field_17.field_1.field_3,
            ymax: column.field_3.field_17.field_1.field_4,
            zmin: column.field_3.field_17.field_1.field_5,
            zmax: column.field_3.field_17.field_1.field_6,
            mmin: column.field_3.field_17.field_1.field_7,
            mmax: column.field_3.field_17.field_1.field_8
          },
          geospatial_types: column.field_3.field_17.field_2
        }
      },
      offset_index_offset: column.field_4,
      offset_index_length: column.field_5,
      column_index_offset: column.field_6,
      column_index_length: column.field_7,
      crypto_metadata: column.field_8,
      encrypted_column_metadata: column.field_9
    })),
    total_byte_size: rowGroup.field_2,
    num_rows: rowGroup.field_3,
    sorting_columns: rowGroup.field_4?.map((sortingColumn) => ({
      column_idx: sortingColumn.field_1,
      descending: sortingColumn.field_2,
      nulls_first: sortingColumn.field_3
    })),
    file_offset: rowGroup.field_5,
    total_compressed_size: rowGroup.field_6,
    ordinal: rowGroup.field_7
  }));
  const key_value_metadata = metadata.field_5?.map((kv) => ({
    key: decode(kv.field_1),
    value: decode(kv.field_2)
  }));
  const created_by = decode(metadata.field_6);
  if (geoparquet) {
    markGeoColumns(schema, key_value_metadata);
  }
  return {
    version,
    schema,
    num_rows,
    row_groups,
    key_value_metadata,
    created_by,
    metadata_length: metadataLength
  };
}
function parquetSchema({ schema }) {
  return getSchemaPath(schema, [])[0];
}
function logicalType(logicalType2) {
  if (logicalType2?.field_1) return { type: "STRING" };
  if (logicalType2?.field_2) return { type: "MAP" };
  if (logicalType2?.field_3) return { type: "LIST" };
  if (logicalType2?.field_4) return { type: "ENUM" };
  if (logicalType2?.field_5) return {
    type: "DECIMAL",
    scale: logicalType2.field_5.field_1,
    precision: logicalType2.field_5.field_2
  };
  if (logicalType2?.field_6) return { type: "DATE" };
  if (logicalType2?.field_7) return {
    type: "TIME",
    isAdjustedToUTC: logicalType2.field_7.field_1,
    unit: timeUnit(logicalType2.field_7.field_2)
  };
  if (logicalType2?.field_8) return {
    type: "TIMESTAMP",
    isAdjustedToUTC: logicalType2.field_8.field_1,
    unit: timeUnit(logicalType2.field_8.field_2)
  };
  if (logicalType2?.field_10) return {
    type: "INTEGER",
    bitWidth: logicalType2.field_10.field_1,
    isSigned: logicalType2.field_10.field_2
  };
  if (logicalType2?.field_11) return { type: "NULL" };
  if (logicalType2?.field_12) return { type: "JSON" };
  if (logicalType2?.field_13) return { type: "BSON" };
  if (logicalType2?.field_14) return { type: "UUID" };
  if (logicalType2?.field_15) return { type: "FLOAT16" };
  if (logicalType2?.field_16) return {
    type: "VARIANT",
    specification_version: logicalType2.field_16.field_1
  };
  if (logicalType2?.field_17) return {
    type: "GEOMETRY",
    crs: decode(logicalType2.field_17.field_1)
  };
  if (logicalType2?.field_18) return {
    type: "GEOGRAPHY",
    crs: decode(logicalType2.field_18.field_1),
    algorithm: EdgeInterpolationAlgorithms[logicalType2.field_18.field_2]
  };
  if (logicalType2?.field_19) return { type: "FILE" };
  return logicalType2;
}
function timeUnit(unit) {
  if (unit.field_1) return "MILLIS";
  if (unit.field_2) return "MICROS";
  if (unit.field_3) return "NANOS";
  throw new Error("parquet time unit required");
}
function convertStats(stats, schema, parsers) {
  return stats && {
    max: convertMetadata(stats.field_1, schema, parsers),
    min: convertMetadata(stats.field_2, schema, parsers),
    null_count: stats.field_3,
    distinct_count: stats.field_4,
    max_value: convertMetadata(stats.field_5, schema, parsers),
    min_value: convertMetadata(stats.field_6, schema, parsers),
    is_max_value_exact: stats.field_7,
    is_min_value_exact: stats.field_8
  };
}
function convertMetadata(value, schema, parsers) {
  const { type, converted_type, logical_type } = schema;
  if (value === void 0) return value;
  if (type === "BOOLEAN") return value[0] === 1;
  const decimal = converted_type === "DECIMAL" || logical_type?.type === "DECIMAL";
  if (type === "BYTE_ARRAY" && !decimal) return parsers.stringFromBytes(value);
  if (!value.byteLength) return value;
  const view2 = new DataView(value.buffer, value.byteOffset, value.byteLength);
  if (type === "FLOAT" && view2.byteLength === 4) return view2.getFloat32(0, true);
  if (type === "DOUBLE" && view2.byteLength === 8) return view2.getFloat64(0, true);
  if (type === "INT32" && decimal && view2.byteLength === 4) {
    return view2.getInt32(0, true) / 10 ** decimalScale(schema);
  }
  if (type === "INT64" && decimal && view2.byteLength === 8) {
    return Number(view2.getBigInt64(0, true)) / 10 ** decimalScale(schema);
  }
  if (type === "INT32" && (converted_type === "DATE" || logical_type?.type === "DATE")) return parsers.dateFromDays(view2.getInt32(0, true));
  if (type === "INT64" && converted_type === "TIMESTAMP_MILLIS") return parsers.timestampFromMilliseconds(view2.getBigInt64(0, true));
  if (type === "INT64" && converted_type === "TIMESTAMP_MICROS") return parsers.timestampFromMicroseconds(view2.getBigInt64(0, true));
  if (type === "INT64" && logical_type?.type === "TIMESTAMP" && logical_type?.unit === "NANOS") return parsers.timestampFromNanoseconds(view2.getBigInt64(0, true));
  if (type === "INT64" && logical_type?.type === "TIMESTAMP" && logical_type?.unit === "MICROS") return parsers.timestampFromMicroseconds(view2.getBigInt64(0, true));
  if (type === "INT64" && logical_type?.type === "TIMESTAMP") return parsers.timestampFromMilliseconds(view2.getBigInt64(0, true));
  const unsigned = converted_type?.startsWith("UINT_") || logical_type?.type === "INTEGER" && !logical_type.isSigned;
  if (type === "INT32" && unsigned && view2.byteLength === 4) return view2.getUint32(0, true);
  if (type === "INT64" && unsigned && view2.byteLength === 8) return view2.getBigUint64(0, true);
  if (type === "INT32" && view2.byteLength === 4) return view2.getInt32(0, true);
  if (type === "INT64" && view2.byteLength === 8) return view2.getBigInt64(0, true);
  if (decimal) {
    const scale = decimalScale(schema);
    return scale > 308 ? parseDecimal(value) * 10 ** -scale : parseDecimal(value) / 10 ** scale;
  }
  if (logical_type?.type === "FLOAT16") return parseFloat16(value);
  if (logical_type?.type === "UUID") return parsers.uuidFromBytes(value);
  if (type === "FIXED_LEN_BYTE_ARRAY") return value;
  return value;
}

// node_modules/hyparquet/src/indexes.js
function readColumnIndex(reader2, schema, parsers = void 0) {
  const allParsers = { ...DEFAULT_PARSERS, ...parsers };
  const thrift = deserializeTCompactProtocol(reader2);
  return {
    null_pages: thrift.field_1,
    min_values: thrift.field_2.map((m) => convertMetadata(m, schema, allParsers)),
    max_values: thrift.field_3.map((m) => convertMetadata(m, schema, allParsers)),
    boundary_order: BoundaryOrders[thrift.field_4],
    null_counts: thrift.field_5,
    repetition_level_histograms: thrift.field_6,
    definition_level_histograms: thrift.field_7
  };
}
function readOffsetIndex(reader2) {
  const thrift = deserializeTCompactProtocol(reader2);
  return {
    // @ts-ignore
    page_locations: thrift.field_1.map((loc) => ({
      offset: loc.field_1,
      compressed_page_size: loc.field_2,
      first_row_index: loc.field_3
    })),
    unencoded_byte_array_data_bytes: thrift.field_2
  };
}

// node_modules/hyparquet/src/xxhash.js
var MASK = 0xffffffffffffffffn;
var PRIME1 = 0x9e3779b185ebca87n;
var PRIME2 = 0xc2b2ae3d27d4eb4fn;
var PRIME3 = 0x165667b19e3779f9n;
var PRIME4 = 0x85ebca77c2b2ae63n;
var PRIME5 = 0x27d4eb2f165667c5n;
function rotl64(x, r) {
  return (x << r | x >> 64n - r) & MASK;
}
function round(acc, val) {
  acc = acc + val * PRIME2 & MASK;
  acc = rotl64(acc, 31n);
  return acc * PRIME1 & MASK;
}
function mergeRound(acc, val) {
  acc ^= round(0n, val);
  return acc * PRIME1 + PRIME4 & MASK;
}
function xxhash64(input, seed = 0n) {
  const view2 = new DataView(input.buffer, input.byteOffset, input.byteLength);
  const len = input.byteLength;
  let offset = 0;
  let h64;
  if (len >= 32) {
    let v1 = seed + PRIME1 + PRIME2 & MASK;
    let v2 = seed + PRIME2 & MASK;
    let v3 = seed;
    let v4 = seed - PRIME1 & MASK;
    while (offset + 32 <= len) {
      v1 = round(v1, view2.getBigUint64(offset, true));
      offset += 8;
      v2 = round(v2, view2.getBigUint64(offset, true));
      offset += 8;
      v3 = round(v3, view2.getBigUint64(offset, true));
      offset += 8;
      v4 = round(v4, view2.getBigUint64(offset, true));
      offset += 8;
    }
    h64 = rotl64(v1, 1n) + rotl64(v2, 7n) + rotl64(v3, 12n) + rotl64(v4, 18n) & MASK;
    h64 = mergeRound(h64, v1);
    h64 = mergeRound(h64, v2);
    h64 = mergeRound(h64, v3);
    h64 = mergeRound(h64, v4);
  } else {
    h64 = seed + PRIME5 & MASK;
  }
  h64 = h64 + BigInt(len) & MASK;
  while (offset + 8 <= len) {
    h64 ^= round(0n, view2.getBigUint64(offset, true));
    h64 = rotl64(h64, 27n) * PRIME1 + PRIME4 & MASK;
    offset += 8;
  }
  if (offset + 4 <= len) {
    h64 ^= BigInt(view2.getUint32(offset, true)) * PRIME1 & MASK;
    h64 = rotl64(h64, 23n) * PRIME2 + PRIME3 & MASK;
    offset += 4;
  }
  while (offset < len) {
    h64 ^= BigInt(view2.getUint8(offset)) * PRIME5 & MASK;
    h64 = rotl64(h64, 11n) * PRIME1 & MASK;
    offset += 1;
  }
  h64 ^= h64 >> 33n;
  h64 = h64 * PRIME2 & MASK;
  h64 ^= h64 >> 29n;
  h64 = h64 * PRIME3 & MASK;
  h64 ^= h64 >> 32n;
  return h64;
}

// node_modules/hyparquet/src/bloom.js
var textEncoder = new TextEncoder();
var SALT = new Uint32Array([
  1203114875,
  1150766481,
  2284105051,
  2729912477,
  1884591559,
  770785867,
  2667333959,
  1550580529
]);
function blockIndex(hash, numBlocks2) {
  return Number((hash >> 32n) * BigInt(numBlocks2) >> 32n);
}
function blockMask(hash) {
  const m = new Uint32Array(8);
  const low = Number(hash & 0xffffffffn) | 0;
  for (let i = 0; i < 8; i++) {
    m[i] = 1 << (Math.imul(low, SALT[i]) >>> 27);
  }
  return m;
}
function sbbfContains(blocks2, hash) {
  const offset = blockIndex(hash, blocks2.length >> 3) << 3;
  const m = blockMask(hash);
  for (let i = 0; i < 8; i++) {
    if ((blocks2[offset + i] & m[i]) === 0) return false;
  }
  return true;
}
function readBloomFilter(reader2) {
  const header = deserializeTCompactProtocol(reader2);
  const numBytes = header.field_1;
  if (typeof numBytes !== "number" || numBytes <= 0 || numBytes % 32 !== 0) return void 0;
  if (!header.field_2?.field_1) return void 0;
  if (!header.field_3?.field_1) return void 0;
  if (!header.field_4?.field_1) return void 0;
  const { view: view2, offset } = reader2;
  if (offset + numBytes > view2.byteLength) {
    throw new Error(`parquet bloom filter truncated: need ${numBytes} bytes, have ${view2.byteLength - offset}`);
  }
  const blocks2 = new Uint32Array(numBytes >> 2);
  for (let i = 0; i < blocks2.length; i++) {
    blocks2[i] = view2.getUint32(offset + i * 4, true);
  }
  reader2.offset = offset + numBytes;
  return { numBytes, blocks: blocks2 };
}
function hashParquetValue(value, element2) {
  if (value === null || value === void 0) return void 0;
  const { type, converted_type, logical_type } = element2;
  if (type === "BOOLEAN") {
    if (typeof value !== "boolean") return void 0;
    return xxhash64(new Uint8Array([value ? 1 : 0]));
  }
  if (type === "FLOAT") {
    if (typeof value !== "number") return void 0;
    const buf = new ArrayBuffer(4);
    new DataView(buf).setFloat32(0, value, true);
    return xxhash64(new Uint8Array(buf));
  }
  if (type === "DOUBLE") {
    if (typeof value !== "number") return void 0;
    const buf = new ArrayBuffer(8);
    new DataView(buf).setFloat64(0, value, true);
    return xxhash64(new Uint8Array(buf));
  }
  if (type === "INT32") {
    if (converted_type === "DATE" || converted_type === "DECIMAL" || converted_type === "TIME_MILLIS") return void 0;
    if (logical_type?.type === "DATE" || logical_type?.type === "TIME" || logical_type?.type === "DECIMAL") return void 0;
    if (typeof value !== "number" || !Number.isInteger(value)) return void 0;
    const buf = new ArrayBuffer(4);
    new DataView(buf).setInt32(0, value | 0, true);
    return xxhash64(new Uint8Array(buf));
  }
  if (type === "INT64") {
    if (converted_type === "TIMESTAMP_MILLIS" || converted_type === "TIMESTAMP_MICROS") return void 0;
    if (converted_type === "TIME_MICROS" || converted_type === "DECIMAL") return void 0;
    if (logical_type?.type === "TIMESTAMP" || logical_type?.type === "TIME" || logical_type?.type === "DECIMAL") return void 0;
    let bigValue;
    if (typeof value === "bigint") bigValue = value;
    else if (typeof value === "number" && Number.isSafeInteger(value)) bigValue = BigInt(value);
    else return void 0;
    const buf = new ArrayBuffer(8);
    new DataView(buf).setBigUint64(0, BigInt.asUintN(64, bigValue), true);
    return xxhash64(new Uint8Array(buf));
  }
  if (type === "BYTE_ARRAY") {
    if (converted_type === "JSON" || converted_type === "BSON" || converted_type === "DECIMAL") return void 0;
    if (logical_type?.type === "JSON" || logical_type?.type === "BSON" || logical_type?.type === "VARIANT") return void 0;
    if (logical_type?.type === "GEOMETRY" || logical_type?.type === "GEOGRAPHY") return void 0;
    if (typeof value === "string") return xxhash64(textEncoder.encode(value));
    if (value instanceof Uint8Array) return xxhash64(value);
    return void 0;
  }
  if (type === "FIXED_LEN_BYTE_ARRAY") {
    if (converted_type === "DECIMAL" || converted_type === "INTERVAL") return void 0;
    if (logical_type?.type === "DECIMAL" || logical_type?.type === "UUID" || logical_type?.type === "FLOAT16") return void 0;
    if (logical_type?.type === "GEOMETRY" || logical_type?.type === "GEOGRAPHY") return void 0;
    if (value instanceof Uint8Array) return xxhash64(value);
    return void 0;
  }
  return void 0;
}
function bloomEligibleColumns(filter) {
  const out = /* @__PURE__ */ new Set();
  walkBloomEligible(filter, out);
  return out;
}
function walkBloomEligible(filter, out) {
  if (!filter) return;
  if ("$and" in filter && Array.isArray(filter.$and)) {
    for (const sub2 of filter.$and) walkBloomEligible(sub2, out);
    return;
  }
  if ("$or" in filter && Array.isArray(filter.$or)) {
    for (const sub2 of filter.$or) walkBloomEligible(sub2, out);
    return;
  }
  if ("$nor" in filter) return;
  for (const [field, condition] of Object.entries(filter)) {
    if (field.startsWith("$")) continue;
    if (typeof condition === "object" && condition !== null && !Array.isArray(condition)) {
      if ("$eq" in condition || "$in" in condition) out.add(field);
    } else {
      out.add(field);
    }
  }
}

// node_modules/hyparquet/src/utils.js
function concat(aaa, bbb) {
  const chunk = 1e4;
  for (let i = 0; i < bbb.length; i += chunk) {
    aaa.push(...bbb.slice(i, i + chunk));
  }
}
function equals(a, b, strict = true) {
  if (strict ? a === b : a == b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (a instanceof Uint8Array && b instanceof Uint8Array) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }
  if (a instanceof Date || b instanceof Date) {
    return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!equals(a[i], b[i], strict)) return false;
    }
    return true;
  }
  const aKeys = Object.keys(a);
  if (aKeys.length !== Object.keys(b).length) return false;
  for (const k of aKeys) {
    if (!equals(a[k], b[k], strict)) return false;
  }
  return true;
}

// node_modules/hyparquet/src/filter.js
var encoder = new TextEncoder();
function pathsNeededForFilter(filter) {
  if (!filter) return [];
  const paths = [];
  if ("$and" in filter && Array.isArray(filter.$and)) {
    paths.push(...filter.$and.flatMap(pathsNeededForFilter));
  } else if ("$or" in filter && Array.isArray(filter.$or)) {
    paths.push(...filter.$or.flatMap(pathsNeededForFilter));
  } else if ("$nor" in filter && Array.isArray(filter.$nor)) {
    paths.push(...filter.$nor.flatMap(pathsNeededForFilter));
  } else {
    paths.push(...Object.keys(filter));
  }
  return [...new Set(paths)];
}
function columnsNeededForFilter(filter) {
  return [...new Set(pathsNeededForFilter(filter).map((path) => path.split(".")[0]))];
}
function matchFilter(record, filter, strict = true) {
  if ("$and" in filter && Array.isArray(filter.$and)) {
    return filter.$and.every((subQuery) => matchFilter(record, subQuery, strict));
  }
  if ("$or" in filter && Array.isArray(filter.$or)) {
    return filter.$or.some((subQuery) => matchFilter(record, subQuery, strict));
  }
  if ("$nor" in filter && Array.isArray(filter.$nor)) {
    return !filter.$nor.some((subQuery) => matchFilter(record, subQuery, strict));
  }
  return Object.entries(filter).every(([field, condition]) => {
    const value = resolve(record, field);
    if (typeof condition !== "object" || condition === null || Array.isArray(condition)) {
      return equals(value, condition, strict);
    }
    return Object.entries(condition || {}).every(([operator, target]) => {
      if (operator === "$gt") return value !== null && value !== void 0 && value > target;
      if (operator === "$gte") return value !== null && value !== void 0 && value >= target;
      if (operator === "$lt") return value !== null && value !== void 0 && value < target;
      if (operator === "$lte") return value !== null && value !== void 0 && value <= target;
      if (operator === "$eq") return equals(value, target, strict);
      if (operator === "$ne") return !equals(value, target, strict);
      if (operator === "$in") return Array.isArray(target) && matchesIn(value, target, strict);
      if (operator === "$nin") return Array.isArray(target) && !matchesIn(value, target, strict);
      if (operator === "$not") return !matchFilter({ value }, { value: target }, strict);
      return true;
    });
  });
}
function matchesIn(value, targets, strict) {
  return targets.some((target) => equals(value, target, strict) || Array.isArray(value) && value.some((element2) => equals(element2, target, strict)));
}
function canSkipRowGroup({ rowGroup, physicalColumns, filter, strict = true, bloomFilters, schemaElements }) {
  if (!filter) return false;
  if ("$and" in filter && Array.isArray(filter.$and)) {
    return filter.$and.some((subFilter) => canSkipRowGroup({ rowGroup, physicalColumns, filter: subFilter, strict, bloomFilters, schemaElements }));
  }
  if ("$or" in filter && Array.isArray(filter.$or)) {
    return filter.$or.every((subFilter) => canSkipRowGroup({ rowGroup, physicalColumns, filter: subFilter, strict, bloomFilters, schemaElements }));
  }
  if ("$nor" in filter && Array.isArray(filter.$nor)) {
    return false;
  }
  for (const [field, condition] of Object.entries(filter)) {
    const columnIndex = physicalColumns.indexOf(field);
    if (columnIndex === -1) continue;
    const element2 = schemaElements?.[field];
    const stats = rowGroup.columns[columnIndex].meta_data?.statistics;
    const { min, max, min_value, max_value, null_count: nullCount } = stats || {};
    const useDeprecated = hasSignedSortOrder(element2);
    const minVal = min_value !== void 0 ? min_value : useDeprecated ? min : void 0;
    const maxVal = max_value !== void 0 ? max_value : useDeprecated ? max : void 0;
    const haveStats = minVal !== void 0 && maxVal !== void 0;
    const bloom = bloomFilters?.[field];
    const matchingNulls = matchFilter({ value: null }, { value: condition }, strict) && (nullCount === void 0 || nullCount > 0);
    if (haveStats && !matchingNulls && canSkipStats(condition, minVal, maxVal, strict, element2)) {
      return true;
    }
    for (const [operator, target] of Object.entries(condition || {})) {
      if (bloom && element2) {
        if (operator === "$eq" && bloomExcludes(bloom, element2, target)) return true;
        if (operator === "$in" && Array.isArray(target) && target.length > 0 && target.every((value) => bloomExcludes(bloom, element2, value))) return true;
      }
    }
  }
  return false;
}
function hasSignedSortOrder(element2) {
  if (!element2) return false;
  const { type, converted_type, logical_type } = element2;
  if (converted_type?.startsWith("UINT_") || logical_type?.type === "INTEGER" && !logical_type.isSigned) return false;
  return type === "BOOLEAN" || type === "INT32" || type === "INT64" || type === "FLOAT" || type === "DOUBLE";
}
function bloomExcludes(bloom, element2, value) {
  const hash = hashParquetValue(value, element2);
  if (hash === void 0 || sbbfContains(bloom.blocks, hash)) return false;
  if (value === 0 && (element2.type === "FLOAT" || element2.type === "DOUBLE")) {
    const otherHash = hashParquetValue(Object.is(value, -0) ? 0 : -0, element2);
    return otherHash !== void 0 && !sbbfContains(bloom.blocks, otherHash);
  }
  return true;
}
function canSkipStats(condition, minVal, maxVal, strict, element2) {
  if (minVal === void 0 || maxVal === void 0) return false;
  if (element2?.converted_type === "JSON" || element2?.logical_type?.type === "JSON") return false;
  const mayContainNaN = element2?.type === "FLOAT" || element2?.type === "DOUBLE" || element2?.logical_type?.type === "FLOAT16";
  for (const [operator, target] of Object.entries(condition || {})) {
    const minComparison = compareParquetValues(minVal, target, strict, element2);
    const maxComparison = compareParquetValues(maxVal, target, strict, element2);
    const binaryBounds = minVal instanceof Uint8Array || maxVal instanceof Uint8Array;
    const relationalBoundsAreSafe = !binaryBounds && (element2?.type !== "BYTE_ARRAY" || typeof target === "string" && [...target].every((character) => character.charCodeAt(0) <= 127));
    if (operator === "$gt" && relationalBoundsAreSafe && maxComparison !== void 0 && maxComparison <= 0) return true;
    if (operator === "$gte" && relationalBoundsAreSafe && maxComparison !== void 0 && maxComparison < 0) return true;
    if (operator === "$lt" && relationalBoundsAreSafe && minComparison !== void 0 && minComparison >= 0) return true;
    if (operator === "$lte" && relationalBoundsAreSafe && minComparison !== void 0 && minComparison > 0) return true;
    if (operator === "$eq") {
      const targetMinComparison = compareParquetValues(target, minVal, strict, element2);
      const targetMaxComparison = compareParquetValues(target, maxVal, strict, element2);
      if (targetMinComparison !== void 0 && targetMinComparison < 0 || targetMaxComparison !== void 0 && targetMaxComparison > 0) return true;
    }
    if (operator === "$ne" && !mayContainNaN && equals(minVal, maxVal, strict) && equals(minVal, target, strict)) return true;
    if (operator === "$in" && Array.isArray(target) && target.every((value) => {
      const valueMinComparison = compareParquetValues(value, minVal, strict, element2);
      const valueMaxComparison = compareParquetValues(value, maxVal, strict, element2);
      return valueMinComparison !== void 0 && valueMinComparison < 0 || valueMaxComparison !== void 0 && valueMaxComparison > 0;
    })) return true;
    if (operator === "$nin" && !mayContainNaN && Array.isArray(target) && equals(minVal, maxVal, strict) && target.some((value) => equals(minVal, value, strict))) return true;
  }
  return false;
}
function compareParquetValues(a, b, strict, element2) {
  if (element2?.type === "BYTE_ARRAY") {
    if (typeof a !== "string" || typeof b !== "string") return void 0;
    return compareBytes(encoder.encode(a), encoder.encode(b));
  }
  if (a instanceof Uint8Array || b instanceof Uint8Array) {
    if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return void 0;
    return compareBytes(a, b);
  }
  if (a < b) return -1;
  if (a > b) return 1;
  if (equals(a, b, strict)) return 0;
  return void 0;
}
function compareBytes(a, b) {
  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i++) {
    if (a[i] < b[i]) return -1;
    if (a[i] > b[i]) return 1;
  }
  if (a.length < b.length) return -1;
  if (a.length > b.length) return 1;
  return 0;
}
function matchesNull(condition, strict) {
  return matchFilter({ value: null }, { value: condition }, strict);
}
function filterPageRanges(filter, columnPages, groupRows, strict = true) {
  if (!filter) return void 0;
  if ("$and" in filter && Array.isArray(filter.$and)) {
    let ranges;
    for (const subFilter of filter.$and) {
      ranges = intersectRanges(ranges, filterPageRanges(subFilter, columnPages, groupRows, strict));
    }
    return ranges;
  }
  if ("$or" in filter && Array.isArray(filter.$or)) {
    let ranges = [];
    for (const subFilter of filter.$or) {
      const subRanges = filterPageRanges(subFilter, columnPages, groupRows, strict);
      if (!subRanges) return void 0;
      ranges = unionRanges(ranges, subRanges);
    }
    return ranges;
  }
  if ("$nor" in filter && Array.isArray(filter.$nor)) {
    return void 0;
  }
  let result;
  for (const [field, condition] of Object.entries(filter)) {
    const pages = columnPages[field];
    if (!pages) continue;
    const nullCanMatch = matchesNull(condition, strict);
    const keep = [];
    for (let i = 0; i < pages.pageStarts.length; i++) {
      const start = pages.pageStarts[i];
      const end = i + 1 < pages.pageStarts.length ? pages.pageStarts[i + 1] : groupRows;
      const nullCount = pages.nullCounts?.[i];
      const matchingNulls = nullCanMatch && (nullCount === void 0 || nullCount > 0);
      const skip2 = !pages.nullPages[i] && !matchingNulls && canSkipStats(condition, pages.minValues[i], pages.maxValues[i], strict, pages.element);
      if (!skip2) {
        const last = keep[keep.length - 1];
        if (last && last[1] === start) last[1] = end;
        else keep.push([start, end]);
      }
    }
    result = intersectRanges(result, keep);
  }
  return result;
}
function intersectRanges(a, b) {
  if (!a) return b;
  if (!b) return a;
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    const start = Math.max(a[i][0], b[j][0]);
    const end = Math.min(a[i][1], b[j][1]);
    if (start < end) out.push([start, end]);
    if (a[i][1] < b[j][1]) i++;
    else j++;
  }
  return out;
}
function unionRanges(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    const next = j >= b.length || i < a.length && a[i][0] <= b[j][0] ? a[i++] : b[j++];
    const last = out[out.length - 1];
    if (last && next[0] <= last[1]) last[1] = Math.max(last[1], next[1]);
    else out.push([next[0], next[1]]);
  }
  return out;
}
function resolve(record, path) {
  let value = record;
  for (const part2 of path.split(".")) {
    value = value?.[part2];
  }
  return value;
}

// node_modules/hyparquet/src/plan.js
var runLimit = 1 << 21;
var columnGapLimit = 1 << 13;
function parquetPlan(options) {
  const { metadata, rowStart = 0, columns, useOffsetIndex = false } = options;
  if (!metadata) throw new Error("parquetPlan requires metadata");
  const groups = [];
  const fetches = [];
  const indexes = [];
  const schemaTree2 = parquetSchema(metadata);
  const scanPlan = parquetPlanGroups(options);
  for (const group of scanPlan.groups) {
    const groupPlan = parquetPlanGroup({ ...group, schemaTree: schemaTree2, columns, useOffsetIndex });
    groups.push(...groupPlan.groups);
    fetches.push(...groupPlan.fetches);
    indexes.push(...groupPlan.indexes);
  }
  fetches.push(...coalesceByteRanges(indexes, 0, runLimit));
  return { metadata, rowStart, rowEnd: scanPlan.rowEnd, columns, fetches, groups };
}
function parquetPlanGroups({ metadata, rowStart = 0, rowEnd = Infinity, columns, filter, filterStrict = true, bloomFiltersByGroup, schemaElements, pageRangesByGroup, pageLocationsByGroup }) {
  if (!metadata) throw new Error("parquetPlan requires metadata");
  const schemaTree2 = parquetSchema(metadata);
  const physicalColumns = getPhysicalColumns(schemaTree2);
  const elementsByPath = filter ? {
    ...physicalSchemaElements(schemaTree2),
    ...schemaElements
  } : schemaElements;
  const groups = [];
  let groupStart = 0;
  for (let groupIndex = 0; groupIndex < metadata.row_groups.length; groupIndex++) {
    const rowGroup = metadata.row_groups[groupIndex];
    const groupRows = Number(rowGroup.num_rows);
    const groupEnd = groupStart + groupRows;
    if (groupRows > 0 && groupEnd > rowStart && groupStart < rowEnd && !canSkipRowGroup({
      rowGroup,
      physicalColumns,
      filter,
      strict: filterStrict,
      bloomFilters: bloomFiltersByGroup?.[groupIndex],
      schemaElements: elementsByPath
    })) {
      const selectStart = Math.max(rowStart - groupStart, 0);
      const selectEnd = Math.min(rowEnd - groupStart, groupRows);
      const pageRanges = pageRangesByGroup?.[groupIndex];
      const pageLocations = pageLocationsByGroup?.[groupIndex];
      let ranges = pageRanges ? pageRanges.map(([start, end]) => {
        const range2 = [Math.max(start, selectStart), Math.min(end, selectEnd)];
        return range2;
      }).filter(([start, end]) => start < end) : [[selectStart, selectEnd]];
      if (ranges.length > 1) {
        const canSplit = rowGroup.columns.every((chunk) => {
          const columnName = chunk.meta_data?.path_in_schema[0];
          const columnPath = chunk.meta_data?.path_in_schema.join(".");
          if (columns && columnName && !columns.includes(columnName)) return true;
          return !!(chunk.offset_index_offset && chunk.offset_index_length) || !!(columnPath && pageLocations?.[columnPath]);
        });
        ranges = canSplit ? coalesceOverlappingPageRanges(ranges, rowGroup, columns, pageLocations) : [[ranges[0][0], ranges[ranges.length - 1][1]]];
      }
      if (ranges.length) {
        groups.push({ rowGroup, groupIndex, groupStart, groupRows, ranges, pageRanges, pageLocations });
      }
    }
    groupStart = groupEnd;
  }
  return { groups, rowEnd: isFinite(rowEnd) ? rowEnd : groupStart };
}
function parquetPlanGroup({ rowGroup, schemaTree: schemaTree2, groupStart, groupRows, ranges, columns, useOffsetIndex = false, pageRanges, pageLocations }) {
  const chunks = [];
  const indexes = [];
  const narrowed = ranges.length > 1 || ranges[0][0] > 0 || ranges[0][1] < groupRows;
  for (const chunk of rowGroup.columns) {
    const meta = chunk.meta_data;
    if (chunk.file_path) throw new Error("parquet file_path not supported");
    if (!meta) throw new Error("parquet column metadata is undefined");
    if (columns && !columns.includes(meta.path_in_schema[0])) continue;
    const schemaPath = getTreePath(schemaTree2, meta.path_in_schema);
    const columnOffset = meta.dictionary_page_offset || meta.data_page_offset;
    const startByte = Number(columnOffset);
    const endByte = Number(columnOffset + meta.total_compressed_size);
    const chunkPageLocations = pageLocations?.[meta.path_in_schema.join(".")];
    if (chunkPageLocations && narrowed) {
      chunks.push({ columnMetadata: meta, schemaPath, pageLocations: chunkPageLocations, range: { startByte, endByte } });
    } else if ((useOffsetIndex || pageRanges) && chunk.offset_index_offset && chunk.offset_index_length && narrowed) {
      const startByte2 = Number(chunk.offset_index_offset);
      chunks.push({
        columnMetadata: meta,
        schemaPath,
        offsetIndex: { startByte: startByte2, endByte: startByte2 + chunk.offset_index_length },
        range: { startByte: Number(columnOffset), endByte }
      });
    } else {
      chunks.push({ columnMetadata: meta, schemaPath, range: { startByte, endByte } });
    }
  }
  const columnRanges = [];
  for (const chunk of chunks) {
    if ("pageLocations" in chunk) continue;
    if ("offsetIndex" in chunk) indexes.push(chunk.offsetIndex);
    else columnRanges.push(chunk.range);
  }
  const fetches = coalesceByteRanges(columnRanges, columns ? columnGapLimit : Infinity, runLimit);
  const groups = ranges.map(([selectStart, selectEnd]) => ({
    chunks,
    rowGroup,
    groupStart,
    groupRows,
    selectStart,
    selectEnd
  }));
  return { groups, fetches, indexes };
}
function coalesceOverlappingPageRanges(ranges, rowGroup, columns, pageLocations) {
  const selectedPageLayouts = rowGroup.columns.filter((chunk) => !columns || columns.includes(chunk.meta_data?.path_in_schema[0] || "")).map((chunk) => pageLocations?.[chunk.meta_data?.path_in_schema.join(".") || ""]);
  const merged = [];
  for (const range2 of ranges) {
    const last = merged[merged.length - 1];
    const overlapsPage = last && selectedPageLayouts.some((pages) => {
      if (!pages) return true;
      const lastPages = pagesForRange(last, pages, Number(rowGroup.num_rows));
      const rangePages = pagesForRange(range2, pages, Number(rowGroup.num_rows));
      return lastPages[0] <= rangePages[1] && rangePages[0] <= lastPages[1];
    });
    if (last && overlapsPage) last[1] = range2[1];
    else merged.push([...range2]);
  }
  return merged;
}
function pagesForRange([rangeStart, rangeEnd], pages, groupRows) {
  let first = Infinity;
  let last = -Infinity;
  for (let i = 0; i < pages.length; i++) {
    const pageStart = Number(pages[i].first_row_index);
    const pageEnd = i + 1 < pages.length ? Number(pages[i + 1].first_row_index) : groupRows;
    if (pageEnd > rangeStart && pageStart < rangeEnd) {
      first = Math.min(first, i);
      last = i;
    }
  }
  return [first, last];
}
async function prefetchBloomFilters({ file, metadata, filter, filterStrict = true, rowStart = 0, rowEnd = Infinity }) {
  const result = metadata.row_groups.map(() => (
    /** @type {Record<string, BloomFilter>} */
    {}
  ));
  const eligibleCols = bloomEligibleColumns(filter);
  if (eligibleCols.size === 0) return result;
  const physicalColumns = getPhysicalColumns(parquetSchema(metadata));
  const blooms = [];
  let groupStart = 0;
  metadata.row_groups.forEach((rowGroup, rgIdx) => {
    const groupRows = Number(rowGroup.num_rows);
    const groupEnd = groupStart + groupRows;
    const overlaps = groupRows > 0 && groupEnd > rowStart && groupStart < rowEnd;
    groupStart = groupEnd;
    if (!overlaps) return;
    if (canSkipRowGroup({ rowGroup, physicalColumns, filter, strict: filterStrict })) return;
    for (const colName of eligibleCols) {
      const columnIdx = physicalColumns.indexOf(colName);
      if (columnIdx === -1) continue;
      const meta = rowGroup.columns[columnIdx]?.meta_data;
      if (!meta?.bloom_filter_offset || !meta.bloom_filter_length) continue;
      const startByte = Number(meta.bloom_filter_offset);
      const endByte = startByte + meta.bloom_filter_length;
      blooms.push({ rgIdx, colName, startByte, endByte });
    }
  });
  if (blooms.length) {
    const prefetchedFile = prefetchAsyncBuffer(file, { fetches: coalesceByteRanges(blooms, 0, runLimit) });
    await Promise.all(blooms.map(async ({ rgIdx, colName, startByte, endByte }) => {
      const buffer = await prefetchedFile.slice(startByte, endByte);
      const bloom = readBloomFilter({ view: new DataView(buffer), offset: 0 });
      if (bloom) result[rgIdx][colName] = bloom;
    }));
  }
  return result;
}
async function prefetchPageIndexes({ file, metadata, filter, filterStrict = true, rowStart = 0, rowEnd = Infinity, columns, bloomFiltersByGroup, schemaElements, parsers }) {
  const pageRangesByGroup = metadata.row_groups.map(() => void 0);
  const pageLocationsByGroup = metadata.row_groups.map(() => (
    /** @type {Record<string, PageLocation[]>} */
    {}
  ));
  if (filter && "$nor" in filter && Array.isArray(filter.$nor)) {
    return { pageRangesByGroup, pageLocationsByGroup };
  }
  const filterColumns = pathsNeededForFilter(filter);
  if (!filterColumns.length) return { pageRangesByGroup, pageLocationsByGroup };
  const schemaTree2 = parquetSchema(metadata);
  const physicalColumns = getPhysicalColumns(schemaTree2);
  const elementsByPath = {
    ...physicalSchemaElements(schemaTree2),
    ...schemaElements
  };
  const indexRanges = [];
  const indexTasks = [];
  const candidateGroups = [];
  let groupStart = 0;
  metadata.row_groups.forEach((rowGroup, rgIdx) => {
    const groupRows = Number(rowGroup.num_rows);
    const groupEnd = groupStart + groupRows;
    const overlaps = groupRows > 0 && groupEnd > rowStart && groupStart < rowEnd;
    groupStart = groupEnd;
    if (!overlaps) return;
    if (canSkipRowGroup({ rowGroup, physicalColumns, filter, strict: filterStrict, bloomFilters: bloomFiltersByGroup?.[rgIdx], schemaElements: elementsByPath })) return;
    const columnPages = {};
    let columnTaskCount = 0;
    const scheduledOffsetPaths = /* @__PURE__ */ new Set();
    let hasFilterIndex = false;
    for (const columnName of filterColumns) {
      const columnIdx = physicalColumns.indexOf(columnName);
      if (columnIdx === -1) continue;
      const chunk = rowGroup.columns[columnIdx];
      const meta = chunk?.meta_data;
      if (!meta) continue;
      if (!chunk.column_index_offset || !chunk.column_index_length) continue;
      if (!chunk.offset_index_offset || !chunk.offset_index_length) continue;
      const element2 = elementsByPath[columnName];
      if (!element2) continue;
      hasFilterIndex = true;
      scheduledOffsetPaths.add(columnName);
      const columnIndexStart = Number(chunk.column_index_offset);
      const offsetIndexStart = Number(chunk.offset_index_offset);
      const columnIndexEnd = columnIndexStart + chunk.column_index_length;
      const offsetIndexEnd = offsetIndexStart + chunk.offset_index_length;
      indexRanges.push(
        { startByte: columnIndexStart, endByte: columnIndexEnd },
        { startByte: offsetIndexStart, endByte: offsetIndexEnd }
      );
      columnTaskCount++;
      indexTasks.push(async (prefetchedFile) => {
        const [columnIndexBuffer, offsetIndexBuffer] = await Promise.all([
          prefetchedFile.slice(columnIndexStart, columnIndexEnd),
          prefetchedFile.slice(offsetIndexStart, offsetIndexEnd)
        ]);
        const columnIndex = readColumnIndex({ view: new DataView(columnIndexBuffer), offset: 0 }, element2, parsers);
        const offsetIndex = readOffsetIndex({ view: new DataView(offsetIndexBuffer), offset: 0 });
        pageLocationsByGroup[rgIdx][columnName] = offsetIndex.page_locations;
        columnPages[columnName] = {
          minValues: columnIndex.min_values,
          maxValues: columnIndex.max_values,
          nullPages: columnIndex.null_pages,
          nullCounts: columnIndex.null_counts,
          pageStarts: offsetIndex.page_locations.map((page) => Number(page.first_row_index)),
          element: element2
        };
      });
    }
    if (hasFilterIndex) {
      for (const chunk of rowGroup.columns) {
        const meta = chunk.meta_data;
        if (!meta) continue;
        const columnName = meta.path_in_schema[0];
        const columnPath = meta.path_in_schema.join(".");
        if (columns && !columns.includes(columnName)) continue;
        if (scheduledOffsetPaths.has(columnPath)) continue;
        if (!chunk.offset_index_offset || !chunk.offset_index_length) continue;
        scheduledOffsetPaths.add(columnPath);
        const offsetIndexStart = Number(chunk.offset_index_offset);
        const offsetIndexEnd = offsetIndexStart + chunk.offset_index_length;
        indexRanges.push({ startByte: offsetIndexStart, endByte: offsetIndexEnd });
        columnTaskCount++;
        indexTasks.push(async (prefetchedFile) => {
          const offsetIndexBuffer = await prefetchedFile.slice(offsetIndexStart, offsetIndexEnd);
          const offsetIndex = readOffsetIndex({ view: new DataView(offsetIndexBuffer), offset: 0 });
          pageLocationsByGroup[rgIdx][columnPath] = offsetIndex.page_locations;
        });
      }
    }
    if (columnTaskCount) {
      candidateGroups.push({ rgIdx, groupRows, columnPages });
    }
  });
  if (indexTasks.length) {
    const prefetchedFile = prefetchAsyncBuffer(file, { fetches: coalesceByteRanges(indexRanges) });
    await Promise.all(indexTasks.map((task) => task(prefetchedFile)));
    for (const { rgIdx, groupRows, columnPages } of candidateGroups) {
      pageRangesByGroup[rgIdx] = filterPageRanges(filter, columnPages, groupRows, filterStrict);
    }
  }
  return { pageRangesByGroup, pageLocationsByGroup };
}
function coalesceByteRanges(ranges, maxGap = 0, maxSize = Infinity) {
  const sorted = ranges.slice().sort((a, b) => a.startByte - b.startByte || a.endByte - b.endByte);
  const merged = [];
  for (const range2 of sorted) {
    const last = merged[merged.length - 1];
    if (last && range2.startByte <= last.endByte + maxGap && Math.max(last.endByte, range2.endByte) - last.startByte <= maxSize) {
      last.endByte = Math.max(last.endByte, range2.endByte);
    } else {
      merged.push({ ...range2 });
    }
  }
  return merged;
}
function physicalSchemaElements(schemaTree2) {
  const elements = {};
  function traverse(node) {
    if (node.children.length) {
      for (const child of node.children) traverse(child);
    } else {
      elements[node.path.join(".")] = node.element;
    }
  }
  traverse(schemaTree2);
  return elements;
}
function prefetchAsyncBuffer(file, { fetches }) {
  const promises = fetches.map(({ startByte, endByte }) => {
    try {
      return file.slice(startByte, endByte);
    } catch (error) {
      return Promise.reject(error);
    }
  });
  return {
    byteLength: file.byteLength,
    slice(start, end = file.byteLength) {
      const index = fetches.findIndex(({ startByte, endByte }) => startByte <= start && end <= endByte);
      if (index < 0) {
        return file.slice(start, end);
      }
      if (fetches[index].startByte !== start || fetches[index].endByte !== end) {
        const startOffset = start - fetches[index].startByte;
        const endOffset = end - fetches[index].startByte;
        if (promises[index] instanceof Promise) {
          return promises[index].then((buffer) => buffer.slice(startOffset, endOffset));
        } else {
          return promises[index].slice(startOffset, endOffset);
        }
      } else {
        return promises[index];
      }
    }
  };
}

// node_modules/hyparquet/src/variant.js
var decoder3 = new TextDecoder("utf-8", { ignoreBOM: true });
var metadataCache = /* @__PURE__ */ new WeakMap();
function decodeVariantColumn(value, parsers = DEFAULT_PARSERS) {
  if (Array.isArray(value)) {
    return value.map((entry) => decodeVariantColumn(entry, parsers));
  }
  if (typeof value !== "object") return value;
  if ("metadata" in value) {
    const metadata = parseVariantMetadata(value.metadata);
    const shreddedFields = value.typed_value && decodeTypedValue(value.typed_value, metadata, parsers);
    const binaryValue = value.value && readVariant(makeReader(value.value), metadata, parsers);
    if (shreddedFields && binaryValue) {
      return { ...binaryValue, ...shreddedFields };
    }
    return shreddedFields ?? binaryValue;
  }
  return value;
}
function decodeTypedValue(typedValue, metadata, parsers) {
  if (typedValue instanceof Date) return typedValue;
  if (typedValue && typeof typedValue === "object" && !Array.isArray(typedValue) && !(typedValue instanceof Uint8Array)) {
    if ("typed_value" in typedValue && typedValue.typed_value !== null && typedValue.typed_value !== void 0) {
      return decodeTypedValue(typedValue.typed_value, metadata, parsers);
    }
    if ("value" in typedValue && typedValue.value instanceof Uint8Array) {
      return readVariant(makeReader(typedValue.value), metadata, parsers);
    }
    if ("typed_value" in typedValue || "value" in typedValue) {
      return null;
    }
    const result = {};
    for (const [key, field] of Object.entries(typedValue)) {
      if (!metadata.dictionary.includes(key)) continue;
      result[key] = decodeTypedValue(field, metadata, parsers);
    }
    return result;
  }
  if (typedValue instanceof Uint8Array) {
    return readVariant(makeReader(typedValue), metadata, parsers);
  }
  if (Array.isArray(typedValue)) {
    return typedValue.map((element2) => decodeTypedValue(element2, metadata, parsers));
  }
  return typedValue;
}
function makeReader(bytes) {
  return { view: new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), offset: 0 };
}
function parseVariantMetadata(bytes) {
  const cached = metadataCache.get(bytes);
  if (cached) return cached;
  const reader2 = makeReader(bytes);
  const header = reader2.view.getUint8(reader2.offset++);
  const version = header & 15;
  if (version !== 1) throw new Error(`parquet unsupported variant metadata version: ${version}`);
  const sorted = (header >> 4 & 1) === 1;
  const offsetSize = (header >> 6 & 3) + 1;
  const dictionarySize = readUnsigned(reader2, offsetSize);
  const offsets = new Array(dictionarySize + 1);
  for (let i = 0; i < offsets.length; i++) {
    offsets[i] = readUnsigned(reader2, offsetSize);
  }
  const base = reader2.offset;
  const dictionary2 = new Array(dictionarySize);
  for (let i = 0; i < dictionarySize; i++) {
    const start = offsets[i];
    const end = offsets[i + 1];
    const strBytes = new Uint8Array(bytes.buffer, bytes.byteOffset + base + start, end - start);
    dictionary2[i] = decoder3.decode(strBytes);
  }
  const metadata = { dictionary: dictionary2, sorted };
  metadataCache.set(bytes, metadata);
  return metadata;
}
function readUnsigned(reader2, byteWidth2) {
  let value = 0;
  for (let i = 0; i < byteWidth2; i++) {
    value |= reader2.view.getUint8(reader2.offset + i) << i * 8;
  }
  reader2.offset += byteWidth2;
  return value;
}
function readVariant(reader2, metadata, parsers) {
  const typeByte = reader2.view.getUint8(reader2.offset++);
  const basicType = typeByte & 3;
  const header = typeByte >> 2;
  if (basicType === 0) return readVariantPrimitive(reader2, header, parsers);
  if (basicType === 2) return readVariantObject(reader2, header, metadata, parsers);
  if (basicType === 3) return readVariantArray(reader2, header, metadata, parsers);
  const bytes = new Uint8Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, header);
  reader2.offset += header;
  return decoder3.decode(bytes);
}
function readVariantPrimitive(reader2, typeId, parsers) {
  switch (typeId) {
    case 0:
      return null;
    case 1:
      return true;
    case 2:
      return false;
    case 3: {
      const value = reader2.view.getInt8(reader2.offset);
      reader2.offset += 1;
      return value;
    }
    case 4: {
      const value = reader2.view.getInt16(reader2.offset, true);
      reader2.offset += 2;
      return value;
    }
    case 5: {
      const value = reader2.view.getInt32(reader2.offset, true);
      reader2.offset += 4;
      return value;
    }
    case 6: {
      const value = reader2.view.getBigInt64(reader2.offset, true);
      reader2.offset += 8;
      return value;
    }
    case 7: {
      const value = reader2.view.getFloat64(reader2.offset, true);
      reader2.offset += 8;
      return value;
    }
    case 8:
      return readVariantDecimal(reader2, 4);
    case 9:
      return readVariantDecimal(reader2, 8);
    case 10:
      return readVariantDecimal(reader2, 16);
    case 11: {
      const value = reader2.view.getInt32(reader2.offset, true);
      reader2.offset += 4;
      return parsers.dateFromDays(value);
    }
    case 12:
    // timestamp_micros (utc)
    case 13: {
      const value = reader2.view.getBigInt64(reader2.offset, true);
      reader2.offset += 8;
      return parsers.timestampFromMicroseconds(value);
    }
    case 14: {
      const value = reader2.view.getFloat32(reader2.offset, true);
      reader2.offset += 4;
      return value;
    }
    case 15:
      return readVariantBinary(reader2);
    case 16: {
      const bytes = readVariantBinary(reader2);
      return decoder3.decode(bytes);
    }
    case 17: {
      const value = reader2.view.getBigInt64(reader2.offset, true);
      reader2.offset += 8;
      return value;
    }
    case 18:
    // timestamp_nanos (utc)
    case 19: {
      const value = reader2.view.getBigInt64(reader2.offset, true);
      reader2.offset += 8;
      return parsers.timestampFromNanoseconds(value);
    }
    case 20: {
      const bytes = new Uint8Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, 16);
      reader2.offset += 16;
      const hex3 = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      return `${hex3.slice(0, 8)}-${hex3.slice(8, 12)}-${hex3.slice(12, 16)}-${hex3.slice(16, 20)}-${hex3.slice(20)}`;
    }
    default:
      throw new Error(`parquet unsupported variant primitive type: ${typeId}`);
  }
}
function readVariantObject(reader2, header, metadata, parsers) {
  const offsetWidth = (header & 3) + 1;
  const idWidth = (header >> 2 & 3) + 1;
  const isLarge = header >> 4 & 1;
  const numElements = isLarge ? readUnsigned(reader2, 4) : reader2.view.getUint8(reader2.offset++);
  const fieldIds = new Array(numElements);
  for (let i = 0; i < numElements; i++) {
    fieldIds[i] = readUnsigned(reader2, idWidth);
  }
  const offsets = new Array(numElements + 1);
  for (let i = 0; i < offsets.length; i++) {
    offsets[i] = readUnsigned(reader2, offsetWidth);
  }
  const out = {};
  for (let i = 0; i < numElements; i++) {
    const key = metadata.dictionary[fieldIds[i]];
    const valueReader = {
      view: reader2.view,
      offset: reader2.offset + offsets[i]
    };
    out[key] = readVariant(valueReader, metadata, parsers);
  }
  reader2.offset += offsets[offsets.length - 1];
  return out;
}
function readVariantArray(reader2, header, metadata, parsers) {
  const fieldOffsetSize = header & 3;
  const isLarge = header >> 2 & 1;
  const offsetWidth = fieldOffsetSize + 1;
  const numElements = readUnsigned(reader2, isLarge ? 4 : 1);
  const offsets = new Array(numElements + 1);
  for (let i = 0; i < offsets.length; i++) {
    offsets[i] = readUnsigned(reader2, offsetWidth);
  }
  const valuesStart = reader2.offset;
  const result = new Array(numElements);
  for (let i = 0; i < numElements; i++) {
    const valueReader = {
      view: reader2.view,
      offset: valuesStart + offsets[i]
    };
    result[i] = readVariant(valueReader, metadata, parsers);
  }
  reader2.offset = valuesStart + offsets[offsets.length - 1];
  return result;
}
function readVariantDecimal(reader2, width) {
  const scale = reader2.view.getUint8(reader2.offset);
  reader2.offset += 1;
  let unscaled;
  if (width === 4) {
    unscaled = BigInt(reader2.view.getInt32(reader2.offset, true));
    reader2.offset += 4;
  } else if (width === 8) {
    unscaled = reader2.view.getBigInt64(reader2.offset, true);
    reader2.offset += 8;
  } else {
    const low = reader2.view.getBigUint64(reader2.offset, true);
    const high = reader2.view.getBigInt64(reader2.offset + 8, true);
    unscaled = high << 64n | low;
    reader2.offset += 16;
  }
  return Number(unscaled) / 10 ** scale;
}
function readVariantBinary(reader2) {
  const length = reader2.view.getUint32(reader2.offset, true);
  reader2.offset += 4;
  const bytes = new Uint8Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, length);
  reader2.offset += length;
  return bytes;
}

// node_modules/hyparquet/src/assemble.js
function assembleColumn(schema, columns, parsers, rowStart, rowEnd, schemaPath) {
  const leaves = [];
  const read = reader(schema, 0, 0, { columns, parsers, leaves, schemaPath });
  for (const leaf of leaves) skipRows(leaf, rowStart - leaf.skipped);
  const rows = new Array(Math.max(rowEnd - rowStart, 0));
  for (let row2 = 0; row2 < rows.length; row2++) rows[row2] = read();
  return rows;
}
function reader(node, def, rep, ctx, unwrap) {
  const { repetition_type } = node.element;
  if (repetition_type !== "REQUIRED") def++;
  if (repetition_type === "REPEATED") rep++;
  const start = ctx.leaves.length;
  const read = element(node, def, rep, ctx, unwrap);
  const leaves = ctx.leaves.slice(start);
  const [first] = leaves;
  if (repetition_type === "REPEATED") {
    return () => {
      if (first.definitionLevels[first.i] < def) return skip(leaves, []);
      const { repetitionLevels } = first;
      let length = 1;
      for (let i = first.i + 1; repetitionLevels[i] >= rep; i++) {
        if (repetitionLevels[i] === rep) length++;
      }
      const list2 = new Array(length);
      for (let k = 0; k < length; k++) list2[k] = read();
      return list2;
    };
  }
  if (repetition_type === "OPTIONAL") {
    if (!node.children.length) {
      const { definitionLevels } = first;
      return () => definitionLevels[first.i++] === def ? nextValue(first) : null;
    }
    return () => first.definitionLevels[first.i] < def ? skip(leaves, null) : read();
  }
  return read;
}
function element(node, def, rep, ctx, unwrap) {
  const { children } = node;
  if (!children.length) {
    const column = ctx.columns.get(node.path.join("."));
    if (!column?.definitionLevels || !column.repetitionLevels) {
      throw new Error(`parquet column missing levels: ${node.path.join(".")}`);
    }
    const { skipped, data, definitionLevels, repetitionLevels } = column;
    const leaf = {
      skipped,
      definitionLevels,
      repetitionLevels,
      data,
      values: data[0] ?? [],
      maxDefinitionLevel: def,
      i: 0,
      v: 0,
      page: 0
    };
    ctx.leaves.push(leaf);
    return () => {
      leaf.i++;
      return nextValue(leaf);
    };
  }
  if (ctx.schemaPath) return reader(ctx.schemaPath[node.path.length + 1], def, rep, ctx);
  if (unwrap && children.length === 1) return reader(children[0], def, rep, ctx);
  if (isListLike(node)) return reader(children[0], def, rep, ctx, true);
  if (isMapLike(node)) {
    const start = ctx.leaves.length;
    def++;
    rep++;
    const [key, value] = children[0].children.map((child) => reader(child, def, rep, ctx));
    const leaves = ctx.leaves.slice(start);
    const [first] = leaves;
    return () => {
      const map = {};
      if (first.definitionLevels[first.i] < def) return skip(leaves, map);
      do {
        const name = key();
        map[name] = value();
      } while (first.repetitionLevels[first.i] === rep);
      return map;
    };
  }
  const names = children.map((child) => child.element.name);
  const fields = children.map((child) => reader(child, def, rep, ctx));
  const variant = node.element.logical_type?.type === "VARIANT";
  return () => {
    const struct = {};
    for (let k = 0; k < fields.length; k++) struct[names[k]] = fields[k]();
    return variant ? decodeVariantColumn(struct, ctx.parsers) : struct;
  };
}
function nextValue(leaf) {
  while (leaf.v >= leaf.values.length) {
    leaf.v -= leaf.values.length;
    leaf.values = leaf.data[++leaf.page];
  }
  return leaf.values[leaf.v++];
}
function skip(leaves, value) {
  for (let k = 0; k < leaves.length; k++) leaves[k].i++;
  return value;
}
function skipRows(leaf, rows) {
  const { definitionLevels, repetitionLevels, maxDefinitionLevel } = leaf;
  let { i, v } = leaf;
  for (; rows > 0; rows--) {
    do {
      if (!(definitionLevels[i] < maxDefinitionLevel)) v++;
      i++;
    } while (repetitionLevels[i]);
  }
  leaf.i = i;
  leaf.v = v;
}

// node_modules/hyparquet/src/alp.js
var POW10 = [
  1,
  10,
  100,
  1e3,
  1e4,
  1e5,
  1e6,
  1e7,
  1e8,
  1e9,
  1e10,
  1e11,
  1e12,
  1e13,
  1e14,
  1e15,
  1e16,
  1e17,
  1e18
];
var POW10_NEG = [
  1,
  0.1,
  0.01,
  1e-3,
  1e-4,
  1e-5,
  1e-6,
  1e-7,
  1e-8,
  1e-9,
  1e-10,
  1e-11,
  1e-12,
  1e-13,
  1e-14,
  1e-15,
  1e-16,
  1e-17,
  1e-18
];
var POW10F = POW10.slice(0, 11).map(Math.fround);
var POW10F_NEG = POW10_NEG.slice(0, 11).map(Math.fround);
function alpDecode(reader2, count, type) {
  if (type === "FLOAT") {
    return alpDecodeFloat(reader2, count);
  } else if (type === "DOUBLE") {
    return alpDecodeDouble(reader2, count);
  } else {
    throw new Error(`ALP encoding unsupported type: ${type}`);
  }
}
function readAlpHeader(reader2) {
  const { view: view2 } = reader2;
  const compressionMode = view2.getUint8(reader2.offset++);
  if (compressionMode !== 0) {
    throw new Error(`ALP unsupported compression mode: ${compressionMode}`);
  }
  const integerEncoding = view2.getUint8(reader2.offset++);
  if (integerEncoding !== 0) {
    throw new Error(`ALP unsupported integer encoding: ${integerEncoding}`);
  }
  const logVectorSize = view2.getUint8(reader2.offset++);
  if (logVectorSize < 3 || logVectorSize > 15) {
    throw new Error(`ALP invalid log_vector_size: ${logVectorSize}`);
  }
  const vectorSize = 1 << logVectorSize;
  const numElements = view2.getInt32(reader2.offset, true);
  reader2.offset += 4;
  const numVectors = Math.ceil(numElements / vectorSize);
  const offsetArrayStart = reader2.offset;
  reader2.offset += numVectors * 4;
  return { vectorSize, numElements, numVectors, offsetArrayStart };
}
function alpDecodeFloat(reader2, count) {
  const { view: view2 } = reader2;
  const { vectorSize, numElements, numVectors, offsetArrayStart } = readAlpHeader(reader2);
  if (numElements !== count) {
    throw new Error(`ALP num_elements ${numElements} does not match expected ${count}`);
  }
  const output = new Float32Array(count);
  const outputBytes = new Uint8Array(output.buffer);
  for (let v = 0; v < numVectors; v++) {
    reader2.offset = offsetArrayStart + view2.getUint32(offsetArrayStart + v * 4, true);
    const outputOffset = v * vectorSize;
    const n = Math.min(vectorSize, numElements - outputOffset);
    const exponent = view2.getUint8(reader2.offset++);
    const factor = view2.getUint8(reader2.offset++);
    const numExceptions = view2.getUint16(reader2.offset, true);
    reader2.offset += 2;
    const frameOfReference = view2.getInt32(reader2.offset, true);
    reader2.offset += 4;
    const bitWidth2 = view2.getUint8(reader2.offset++);
    const deltas = unpackBits(reader2, n, bitWidth2);
    const mulFactor = POW10F[factor];
    const mulExponent = POW10F_NEG[exponent];
    for (let i = 0; i < n; i++) {
      const encoded = deltas[i] + frameOfReference | 0;
      output[outputOffset + i] = Math.fround(Math.fround(encoded) * mulFactor) * mulExponent;
    }
    patchExceptions(reader2, numExceptions, 4, outputBytes, outputOffset);
  }
  return output;
}
function alpDecodeDouble(reader2, count) {
  const { view: view2 } = reader2;
  const { vectorSize, numElements, numVectors, offsetArrayStart } = readAlpHeader(reader2);
  if (numElements !== count) {
    throw new Error(`ALP num_elements ${numElements} does not match expected ${count}`);
  }
  const output = new Float64Array(count);
  const outputBytes = new Uint8Array(output.buffer);
  for (let v = 0; v < numVectors; v++) {
    reader2.offset = offsetArrayStart + view2.getUint32(offsetArrayStart + v * 4, true);
    const outputOffset = v * vectorSize;
    const n = Math.min(vectorSize, numElements - outputOffset);
    const exponent = view2.getUint8(reader2.offset++);
    const factor = view2.getUint8(reader2.offset++);
    const numExceptions = view2.getUint16(reader2.offset, true);
    reader2.offset += 2;
    const frameOfReference = view2.getBigInt64(reader2.offset, true);
    reader2.offset += 8;
    const bitWidth2 = view2.getUint8(reader2.offset++);
    const mulFactor = POW10[factor];
    const mulExponent = POW10_NEG[exponent];
    const forNumber = Number(frameOfReference);
    if (bitWidth2 <= 32 && Number.isSafeInteger(forNumber)) {
      const deltas = unpackBits(reader2, n, bitWidth2);
      for (let i = 0; i < n; i++) {
        output[outputOffset + i] = (deltas[i] + forNumber) * mulFactor * mulExponent;
      }
    } else {
      const deltas = unpackBitsBig(reader2, n, bitWidth2);
      for (let i = 0; i < n; i++) {
        const encoded = BigInt.asIntN(64, deltas[i] + frameOfReference);
        output[outputOffset + i] = Number(encoded) * mulFactor * mulExponent;
      }
    }
    patchExceptions(reader2, numExceptions, 8, outputBytes, outputOffset);
  }
  return output;
}
function patchExceptions(reader2, numExceptions, byteSize, outputBytes, outputOffset) {
  if (!numExceptions) return;
  const { view: view2 } = reader2;
  const positionsStart = reader2.offset;
  const valuesStart = positionsStart + numExceptions * 2;
  const source = new Uint8Array(view2.buffer, view2.byteOffset + valuesStart, numExceptions * byteSize);
  for (let e = 0; e < numExceptions; e++) {
    const pos = view2.getUint16(positionsStart + e * 2, true);
    const dest = (outputOffset + pos) * byteSize;
    outputBytes.set(source.subarray(e * byteSize, (e + 1) * byteSize), dest);
  }
  reader2.offset = valuesStart + numExceptions * byteSize;
}
function unpackBits(reader2, count, bitWidth2) {
  const output = new Uint32Array(count);
  if (!bitWidth2) return output;
  const { view: view2 } = reader2;
  const start = reader2.offset;
  const modulus = 2 ** bitWidth2;
  let bitPos = 0;
  for (let i = 0; i < count; i++) {
    let byteIndex = start + (bitPos >>> 3);
    const shift = bitPos & 7;
    let value = view2.getUint8(byteIndex++) >>> shift;
    let bits2 = 8 - shift;
    while (bits2 < bitWidth2) {
      value += view2.getUint8(byteIndex++) * 2 ** bits2;
      bits2 += 8;
    }
    output[i] = value % modulus;
    bitPos += bitWidth2;
  }
  reader2.offset = start + Math.ceil(count * bitWidth2 / 8);
  return output;
}
function unpackBitsBig(reader2, count, bitWidth2) {
  const output = new BigUint64Array(count);
  if (!bitWidth2) return output;
  const { view: view2 } = reader2;
  const start = reader2.offset;
  const mask = (1n << BigInt(bitWidth2)) - 1n;
  let buffer = 0n;
  let bitsInBuffer = 0;
  let byteIndex = start;
  for (let i = 0; i < count; i++) {
    while (bitsInBuffer < bitWidth2) {
      buffer |= BigInt(view2.getUint8(byteIndex++)) << BigInt(bitsInBuffer);
      bitsInBuffer += 8;
    }
    output[i] = buffer & mask;
    buffer >>= BigInt(bitWidth2);
    bitsInBuffer -= bitWidth2;
  }
  reader2.offset = start + Math.ceil(count * bitWidth2 / 8);
  return output;
}

// node_modules/hyparquet/src/delta.js
function deltaBinaryUnpack(reader2, count, output) {
  if (output instanceof Int32Array) {
    deltaBinaryUnpackInt32(reader2, count, output);
    return;
  }
  const blockSize = readVarInt(reader2);
  const miniblockPerBlock = readVarInt(reader2);
  readVarInt(reader2);
  let value = readZigZagBigInt(reader2);
  let outputIndex = 0;
  output[outputIndex++] = value;
  const valuesPerMiniblock = blockSize / miniblockPerBlock;
  while (outputIndex < count) {
    const minDelta = readZigZagBigInt(reader2);
    const bitWidths = new Uint8Array(miniblockPerBlock);
    for (let i = 0; i < miniblockPerBlock; i++) {
      bitWidths[i] = reader2.view.getUint8(reader2.offset++);
    }
    for (let i = 0; i < miniblockPerBlock && outputIndex < count; i++) {
      const bitWidth2 = bitWidths[i];
      if (bitWidth2) {
        let bitpackPos = 0;
        let miniblockCount = valuesPerMiniblock;
        const mask = (1n << BigInt(bitWidth2)) - 1n;
        while (miniblockCount && outputIndex < count) {
          let bits2 = BigInt(reader2.view.getUint32(reader2.offset, true) >>> bitpackPos) & mask;
          bitpackPos += bitWidth2;
          while (bitpackPos >= 32) {
            bitpackPos -= 32;
            reader2.offset += 4;
            if (bitpackPos) {
              bits2 |= BigInt(reader2.view.getUint32(reader2.offset, true)) << BigInt(bitWidth2 - bitpackPos) & mask;
            }
          }
          const delta = minDelta + bits2;
          value += delta;
          output[outputIndex++] = value;
          miniblockCount--;
        }
        if (miniblockCount) {
          reader2.offset += Math.ceil((miniblockCount * bitWidth2 + bitpackPos) / 8);
        }
      } else {
        for (let j = 0; j < valuesPerMiniblock && outputIndex < count; j++) {
          value += minDelta;
          output[outputIndex++] = value;
        }
      }
    }
  }
}
function deltaBinaryUnpackInt32(reader2, count, output) {
  const blockSize = readVarInt(reader2);
  const miniblockPerBlock = readVarInt(reader2);
  readVarInt(reader2);
  let value = readZigZagInt33(reader2);
  let outputIndex = 0;
  output[outputIndex++] = value;
  const valuesPerMiniblock = blockSize / miniblockPerBlock;
  const { view: view2 } = reader2;
  while (outputIndex < count) {
    const minDelta = readZigZagInt33(reader2);
    const bitWidthsOffset = reader2.offset;
    let offset = bitWidthsOffset + miniblockPerBlock;
    for (let i = 0; i < miniblockPerBlock && outputIndex < count; i++) {
      const bitWidth2 = view2.getUint8(bitWidthsOffset + i);
      const end = offset + valuesPerMiniblock * bitWidth2 / 8;
      let bitOffset = 0;
      for (let j = 0; j < valuesPerMiniblock && outputIndex < count; j++) {
        let residual = 0;
        let bitsRead = 0;
        while (bitsRead < bitWidth2) {
          const bitsToRead = Math.min(8 - bitOffset, bitWidth2 - bitsRead);
          if (bitsRead < 32) {
            residual |= (view2.getUint8(offset) >>> bitOffset & (1 << bitsToRead) - 1) << bitsRead;
          }
          bitsRead += bitsToRead;
          bitOffset += bitsToRead;
          if (bitOffset === 8) {
            bitOffset = 0;
            offset++;
          }
        }
        value = value + minDelta + residual | 0;
        output[outputIndex++] = value;
      }
      offset = end;
    }
    reader2.offset = offset;
  }
}
function readZigZagInt33(reader2) {
  const start = reader2.offset;
  const low = readVarInt(reader2);
  const high = reader2.offset - start === 5 ? reader2.view.getUint8(start + 4) >>> 4 & 1 : 0;
  return (low >>> 1 | high << 31) ^ -(low & 1);
}
function deltaLengthByteArray(reader2, count, output) {
  const lengths = new Int32Array(count);
  deltaBinaryUnpack(reader2, count, lengths);
  for (let i = 0; i < count; i++) {
    output[i] = new Uint8Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, lengths[i]);
    reader2.offset += lengths[i];
  }
}
var SHORT_COPY = 32;
function deltaByteArray(reader2, count, output) {
  const prefixData = new Int32Array(count);
  deltaBinaryUnpack(reader2, count, prefixData);
  const suffixData = new Int32Array(count);
  deltaBinaryUnpack(reader2, count, suffixData);
  let sharedLength = 0;
  for (let i = 0; i < count; i++) {
    const prefix2 = prefixData[i];
    if (prefix2) sharedLength += prefix2 + suffixData[i];
  }
  const shared = new Uint8Array(sharedLength);
  const page = new Uint8Array(reader2.view.buffer, reader2.view.byteOffset, reader2.view.byteLength);
  let write2 = 0;
  let { offset } = reader2;
  for (let i = 0; i < count; i++) {
    const prefix2 = prefixData[i];
    const suffix = suffixData[i];
    if (prefix2) {
      const previous = output[i - 1];
      const value = shared.subarray(write2, write2 + prefix2 + suffix);
      if (prefix2 < SHORT_COPY) {
        for (let j = 0; j < prefix2; j++) value[j] = previous[j];
      } else {
        value.set(previous.subarray(0, prefix2));
      }
      if (suffix < SHORT_COPY) {
        for (let j = 0; j < suffix; j++) value[prefix2 + j] = page[offset + j];
      } else {
        value.set(page.subarray(offset, offset + suffix), prefix2);
      }
      output[i] = value;
      write2 += prefix2 + suffix;
    } else {
      output[i] = page.subarray(offset, offset + suffix);
    }
    offset += suffix;
  }
  reader2.offset = offset;
}

// node_modules/hyparquet/src/encoding.js
function readRleBitPackedHybrid(reader2, width, output, length) {
  if (length === void 0) {
    length = reader2.view.getUint32(reader2.offset, true);
    reader2.offset += 4;
  }
  const startOffset = reader2.offset;
  let seen = 0;
  while (seen < output.length) {
    const header = readVarInt(reader2);
    if (header & 1) {
      seen = readBitPacked(reader2, header, width, output, seen);
    } else {
      const count = header >>> 1;
      readRle(reader2, count, width, output, seen);
      seen += count;
    }
  }
  reader2.offset = startOffset + length;
}
function readRle(reader2, count, bitWidth2, output, seen) {
  const width = bitWidth2 + 7 >> 3;
  let value = 0;
  for (let i = 0; i < width; i++) {
    value |= reader2.view.getUint8(reader2.offset++) << (i << 3);
  }
  for (let i = 0; i < count; i++) {
    output[seen + i] = value;
  }
}
function readBitPacked(reader2, header, bitWidth2, output, seen) {
  let count = header >> 1 << 3;
  const mask = (1 << bitWidth2) - 1;
  let data = 0;
  if (reader2.offset < reader2.view.byteLength) {
    data = reader2.view.getUint8(reader2.offset++);
  } else if (mask) {
    throw new Error(`parquet bitpack offset ${reader2.offset} out of range`);
  }
  let left = 8;
  let right = 0;
  while (count) {
    if (right > 8) {
      right -= 8;
      left -= 8;
      data >>>= 8;
    } else if (left - right < bitWidth2) {
      data |= reader2.view.getUint8(reader2.offset) << left;
      reader2.offset++;
      left += 8;
    } else {
      if (seen < output.length) {
        output[seen++] = data >> right & mask;
      }
      count--;
      right += bitWidth2;
    }
  }
  return seen;
}
function byteStreamSplit(reader2, count, type, typeLength) {
  const width = byteWidth(type, typeLength);
  const bytes = new Uint8Array(count * width);
  for (let b = 0; b < width; b++) {
    for (let i = 0; i < count; i++) {
      bytes[i * width + b] = reader2.view.getUint8(reader2.offset++);
    }
  }
  if (type === "FLOAT") return new Float32Array(bytes.buffer);
  else if (type === "DOUBLE") return new Float64Array(bytes.buffer);
  else if (type === "INT32") return new Int32Array(bytes.buffer);
  else if (type === "INT64") return new BigInt64Array(bytes.buffer);
  else if (type === "FIXED_LEN_BYTE_ARRAY") {
    const split = new Array(count);
    for (let i = 0; i < count; i++) {
      split[i] = bytes.subarray(i * width, (i + 1) * width);
    }
    return split;
  }
  throw new Error(`parquet byte_stream_split unsupported type: ${type}`);
}
function byteWidth(type, typeLength) {
  switch (type) {
    case "INT32":
    case "FLOAT":
      return 4;
    case "INT64":
    case "DOUBLE":
      return 8;
    case "FIXED_LEN_BYTE_ARRAY":
      if (!typeLength) throw new Error("parquet byteWidth missing type_length");
      return typeLength;
    default:
      throw new Error(`parquet unsupported type: ${type}`);
  }
}

// node_modules/hyparquet/src/plain.js
function readPlain(reader2, type, count, fixedLength2) {
  if (count === 0) return [];
  if (type === "BOOLEAN") {
    return readPlainBoolean(reader2, count);
  } else if (type === "INT32") {
    return readPlainInt32(reader2, count);
  } else if (type === "INT64") {
    return readPlainInt64(reader2, count);
  } else if (type === "INT96") {
    return readPlainInt96(reader2, count);
  } else if (type === "FLOAT") {
    return readPlainFloat(reader2, count);
  } else if (type === "DOUBLE") {
    return readPlainDouble(reader2, count);
  } else if (type === "BYTE_ARRAY") {
    return readPlainByteArray(reader2, count);
  } else if (type === "FIXED_LEN_BYTE_ARRAY") {
    if (!fixedLength2) throw new Error("parquet missing fixed length");
    return readPlainByteArrayFixed(reader2, count, fixedLength2);
  } else {
    throw new Error(`parquet unhandled type: ${type}`);
  }
}
function readPlainBoolean(reader2, count) {
  const values = new Array(count);
  for (let i = 0; i < count; i++) {
    const byteOffset = reader2.offset + (i / 8 | 0);
    const bitOffset = i % 8;
    const byte = reader2.view.getUint8(byteOffset);
    values[i] = (byte & 1 << bitOffset) !== 0;
  }
  reader2.offset += Math.ceil(count / 8);
  return values;
}
function readPlainInt32(reader2, count) {
  const values = (reader2.view.byteOffset + reader2.offset) % 4 ? new Int32Array(align(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, count * 4)) : new Int32Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, count);
  reader2.offset += count * 4;
  return values;
}
function readPlainInt64(reader2, count) {
  const values = (reader2.view.byteOffset + reader2.offset) % 8 ? new BigInt64Array(align(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, count * 8)) : new BigInt64Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, count);
  reader2.offset += count * 8;
  return values;
}
function readPlainInt96(reader2, count) {
  const values = new Array(count);
  for (let i = 0; i < count; i++) {
    const low = reader2.view.getBigInt64(reader2.offset + i * 12, true);
    const high = reader2.view.getInt32(reader2.offset + i * 12 + 8, true);
    values[i] = BigInt(high) << 64n | low;
  }
  reader2.offset += count * 12;
  return values;
}
function readPlainFloat(reader2, count) {
  const values = (reader2.view.byteOffset + reader2.offset) % 4 ? new Float32Array(align(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, count * 4)) : new Float32Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, count);
  reader2.offset += count * 4;
  return values;
}
function readPlainDouble(reader2, count) {
  const values = (reader2.view.byteOffset + reader2.offset) % 8 ? new Float64Array(align(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, count * 8)) : new Float64Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, count);
  reader2.offset += count * 8;
  return values;
}
function readPlainByteArray(reader2, count) {
  const values = new Array(count);
  for (let i = 0; i < count; i++) {
    const length = reader2.view.getUint32(reader2.offset, true);
    reader2.offset += 4;
    values[i] = new Uint8Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, length);
    reader2.offset += length;
  }
  return values;
}
function readPlainByteArrayFixed(reader2, count, fixedLength2) {
  const values = new Array(count);
  for (let i = 0; i < count; i++) {
    values[i] = new Uint8Array(reader2.view.buffer, reader2.view.byteOffset + reader2.offset, fixedLength2);
    reader2.offset += fixedLength2;
  }
  return values;
}
function align(buffer, offset, size) {
  const aligned = new ArrayBuffer(size);
  new Uint8Array(aligned).set(new Uint8Array(buffer, offset, size));
  return aligned;
}

// node_modules/hyparquet/src/snappy.js
var WORD_MASK = [0, 255, 65535, 16777215, 4294967295];
function copyBytes(fromArray, fromPos, toArray, toPos, length) {
  for (let i = 0; i < length; i++) {
    toArray[toPos + i] = fromArray[fromPos + i];
  }
}
function snappyUncompress(input, output) {
  const inputLength = input.byteLength;
  const outputLength = output.byteLength;
  let pos = 0;
  let outPos = 0;
  while (pos < inputLength) {
    const c = input[pos];
    pos++;
    if (c < 128) {
      break;
    }
  }
  if (outputLength && pos >= inputLength) {
    throw new Error("invalid snappy length header");
  }
  while (pos < inputLength) {
    const c = input[pos];
    let len = 0;
    pos++;
    if (pos >= inputLength) {
      throw new Error("missing eof marker");
    }
    if ((c & 3) === 0) {
      let len2 = (c >>> 2) + 1;
      if (len2 > 60) {
        if (pos + 3 >= inputLength) {
          throw new Error("snappy error literal pos + 3 >= inputLength");
        }
        const lengthSize = len2 - 60;
        len2 = input[pos] + (input[pos + 1] << 8) + (input[pos + 2] << 16) + (input[pos + 3] << 24);
        len2 = (len2 & WORD_MASK[lengthSize]) + 1;
        pos += lengthSize;
      }
      if (pos + len2 > inputLength) {
        throw new Error("snappy error literal exceeds input length");
      }
      copyBytes(input, pos, output, outPos, len2);
      pos += len2;
      outPos += len2;
    } else {
      let offset = 0;
      switch (c & 3) {
        case 1:
          len = (c >>> 2 & 7) + 4;
          offset = input[pos] + (c >>> 5 << 8);
          pos++;
          break;
        case 2:
          if (inputLength <= pos + 1) {
            throw new Error("snappy error end of input");
          }
          len = (c >>> 2) + 1;
          offset = input[pos] + (input[pos + 1] << 8);
          pos += 2;
          break;
        case 3:
          if (inputLength <= pos + 3) {
            throw new Error("snappy error end of input");
          }
          len = (c >>> 2) + 1;
          offset = input[pos] + (input[pos + 1] << 8) + (input[pos + 2] << 16) + (input[pos + 3] << 24);
          pos += 4;
          break;
        default:
          break;
      }
      if (offset === 0 || isNaN(offset)) {
        throw new Error(`invalid offset ${offset} pos ${pos} inputLength ${inputLength}`);
      }
      if (offset > outPos) {
        throw new Error("cannot copy from before start of buffer");
      }
      copyBytes(output, outPos - offset, output, outPos, len);
      outPos += len;
    }
  }
  if (outPos !== outputLength) throw new Error("premature end of input");
}

// node_modules/hyparquet/src/datapage.js
function readDataPage(bytes, daph, { type, element: element2, schemaPath }) {
  const view2 = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const reader2 = { view: view2, offset: 0 };
  let dataPage;
  const repetitionLevels = readRepetitionLevels(reader2, daph, schemaPath);
  const { definitionLevels, numNulls } = readDefinitionLevels(reader2, daph, schemaPath);
  const nValues = daph.num_values - numNulls;
  if (daph.encoding === "PLAIN") {
    dataPage = readPlain(reader2, type, nValues, element2.type_length);
  } else if (daph.encoding === "PLAIN_DICTIONARY" || daph.encoding === "RLE_DICTIONARY" || daph.encoding === "RLE") {
    const bitWidth2 = type === "BOOLEAN" ? 1 : view2.getUint8(reader2.offset++);
    if (bitWidth2) {
      dataPage = new Array(nValues);
      if (type === "BOOLEAN") {
        readRleBitPackedHybrid(reader2, bitWidth2, dataPage);
        dataPage = dataPage.map((x) => !!x);
      } else {
        readRleBitPackedHybrid(reader2, bitWidth2, dataPage, view2.byteLength - reader2.offset);
      }
    } else {
      dataPage = new Uint8Array(nValues);
    }
  } else if (daph.encoding === "BYTE_STREAM_SPLIT") {
    dataPage = byteStreamSplit(reader2, nValues, type, element2.type_length);
  } else if (daph.encoding === "ALP") {
    dataPage = alpDecode(reader2, nValues, type);
  } else if (daph.encoding === "DELTA_BINARY_PACKED") {
    const int32 = type === "INT32";
    dataPage = int32 ? new Int32Array(nValues) : new BigInt64Array(nValues);
    deltaBinaryUnpack(reader2, nValues, dataPage);
  } else if (daph.encoding === "DELTA_LENGTH_BYTE_ARRAY") {
    dataPage = new Array(nValues);
    deltaLengthByteArray(reader2, nValues, dataPage);
  } else if (daph.encoding === "DELTA_BYTE_ARRAY") {
    dataPage = new Array(nValues);
    deltaByteArray(reader2, nValues, dataPage);
  } else {
    throw new Error(`parquet unsupported encoding: ${daph.encoding}`);
  }
  return { definitionLevels, repetitionLevels, dataPage };
}
function readRepetitionLevels(reader2, daph, schemaPath) {
  const maxRepetitionLevel = getMaxRepetitionLevel(schemaPath);
  const values = levelArray(maxRepetitionLevel, daph.num_values);
  if (maxRepetitionLevel) readRleBitPackedHybrid(reader2, bitWidth(maxRepetitionLevel), values);
  return values;
}
function readDefinitionLevels(reader2, daph, schemaPath) {
  const maxDefinitionLevel = getMaxDefinitionLevel(schemaPath);
  if (!maxDefinitionLevel) return { definitionLevels: new Uint8Array(0), numNulls: 0 };
  const definitionLevels = levelArray(maxDefinitionLevel, daph.num_values);
  readRleBitPackedHybrid(reader2, bitWidth(maxDefinitionLevel), definitionLevels);
  let numNulls = daph.num_values;
  for (let i = 0; i < definitionLevels.length; i++) {
    if (definitionLevels[i] === maxDefinitionLevel) numNulls--;
  }
  return { definitionLevels, numNulls };
}
function decompressPage(compressedBytes, uncompressed_page_size, codec, compressors2) {
  let page;
  const customDecompressor = compressors2?.[codec];
  if (codec === "UNCOMPRESSED") {
    page = compressedBytes;
  } else if (customDecompressor) {
    page = customDecompressor(compressedBytes, uncompressed_page_size);
  } else if (codec === "SNAPPY") {
    page = new Uint8Array(uncompressed_page_size);
    snappyUncompress(compressedBytes, page);
  } else {
    throw new Error(`parquet unsupported compression codec: ${codec}`);
  }
  if (page?.length !== uncompressed_page_size) {
    throw new Error(`parquet decompressed page length ${page?.length} does not match header ${uncompressed_page_size}`);
  }
  return page;
}
function readDataPageV2(compressedBytes, ph, columnDecoder) {
  const view2 = new DataView(compressedBytes.buffer, compressedBytes.byteOffset, compressedBytes.byteLength);
  const reader2 = { view: view2, offset: 0 };
  const { type, element: element2, schemaPath, codec, compressors: compressors2 } = columnDecoder;
  const daph2 = ph.data_page_header_v2;
  if (!daph2) throw new Error("parquet data page header v2 is undefined");
  const repetitionLevels = readRepetitionLevelsV2(reader2, daph2, schemaPath);
  reader2.offset = daph2.repetition_levels_byte_length;
  const definitionLevels = readDefinitionLevelsV2(reader2, daph2, schemaPath);
  const uncompressedPageSize = ph.uncompressed_page_size - daph2.definition_levels_byte_length - daph2.repetition_levels_byte_length;
  let page = compressedBytes.subarray(reader2.offset);
  if (daph2.is_compressed !== false && uncompressedPageSize) {
    page = decompressPage(page, uncompressedPageSize, codec, compressors2);
  }
  const pageView = new DataView(page.buffer, page.byteOffset, page.byteLength);
  const pageReader = { view: pageView, offset: 0 };
  let dataPage;
  let nValues = daph2.num_values - daph2.num_nulls;
  if (definitionLevels.length && !isFlatColumn(schemaPath)) {
    const maxDefinitionLevel = getMaxDefinitionLevel(schemaPath);
    nValues = 0;
    for (let i = 0; i < definitionLevels.length; i++) {
      if (definitionLevels[i] === maxDefinitionLevel) nValues++;
    }
  }
  if (daph2.encoding === "PLAIN") {
    dataPage = readPlain(pageReader, type, nValues, element2.type_length);
  } else if (daph2.encoding === "RLE") {
    dataPage = new Array(nValues);
    readRleBitPackedHybrid(pageReader, 1, dataPage);
    dataPage = dataPage.map((x) => !!x);
  } else if (daph2.encoding === "PLAIN_DICTIONARY" || daph2.encoding === "RLE_DICTIONARY") {
    const bitWidth2 = pageView.getUint8(pageReader.offset++);
    dataPage = new Array(nValues);
    readRleBitPackedHybrid(pageReader, bitWidth2, dataPage, uncompressedPageSize - 1);
  } else if (daph2.encoding === "DELTA_BINARY_PACKED") {
    const int32 = type === "INT32";
    dataPage = int32 ? new Int32Array(nValues) : new BigInt64Array(nValues);
    deltaBinaryUnpack(pageReader, nValues, dataPage);
  } else if (daph2.encoding === "DELTA_LENGTH_BYTE_ARRAY") {
    dataPage = new Array(nValues);
    deltaLengthByteArray(pageReader, nValues, dataPage);
  } else if (daph2.encoding === "DELTA_BYTE_ARRAY") {
    dataPage = new Array(nValues);
    deltaByteArray(pageReader, nValues, dataPage);
  } else if (daph2.encoding === "BYTE_STREAM_SPLIT") {
    dataPage = byteStreamSplit(pageReader, nValues, type, element2.type_length);
  } else if (daph2.encoding === "ALP") {
    dataPage = alpDecode(pageReader, nValues, type);
  } else {
    throw new Error(`parquet unsupported encoding: ${daph2.encoding}`);
  }
  return { definitionLevels, repetitionLevels, dataPage };
}
function readRepetitionLevelsV2(reader2, daph2, schemaPath) {
  const maxRepetitionLevel = getMaxRepetitionLevel(schemaPath);
  const values = levelArray(maxRepetitionLevel, daph2.num_values);
  if (maxRepetitionLevel) {
    readRleBitPackedHybrid(reader2, bitWidth(maxRepetitionLevel), values, daph2.repetition_levels_byte_length);
  }
  return values;
}
function readDefinitionLevelsV2(reader2, daph2, schemaPath) {
  const maxDefinitionLevel = getMaxDefinitionLevel(schemaPath);
  const values = levelArray(maxDefinitionLevel, daph2.num_values);
  if (maxDefinitionLevel) {
    readRleBitPackedHybrid(reader2, bitWidth(maxDefinitionLevel), values, daph2.definition_levels_byte_length);
  }
  return values;
}
function bitWidth(value) {
  return 32 - Math.clz32(value);
}
function levelArray(maxLevel, length) {
  return maxLevel > 255 ? new Uint32Array(length) : new Uint8Array(maxLevel ? length : 0);
}

// node_modules/hyparquet/src/column.js
function readColumn(reader2, { groupStart, selectStart, selectEnd }, columnDecoder, onPage) {
  const { pathInSchema, schemaPath } = columnDecoder;
  const isFlat = isFlatColumn(schemaPath);
  const chunks = [];
  const definitionLevels = [];
  const repetitionLevels = [];
  const maxDefinition = onPage && getMaxDefinitionLevel(schemaPath);
  let pendingValues = [];
  let pendingDefs = [];
  let pendingReps = [];
  let emitted = 0;
  function emit(end) {
    if (!onPage || end === emitted) return;
    const part2 = {
      data: pendingValues,
      skipped: emitted,
      definitionLevels: concatLevels(pendingDefs),
      repetitionLevels: concatLevels(pendingReps)
    };
    const columns = /* @__PURE__ */ new Map([[pathInSchema.join("."), part2]]);
    const columnData = assembleColumn(schemaPath[1], columns, columnDecoder.parsers, emitted, end, schemaPath);
    onPage({ pathInSchema, columnData, rowStart: groupStart + emitted, rowEnd: groupStart + end });
    emitted = end;
    pendingValues = [];
    pendingDefs = [];
    pendingReps = [];
  }
  let dictionary2 = void 0;
  let rowCount = 0;
  let skipped = 0;
  while (isFlat ? rowCount < selectEnd : reader2.offset < reader2.view.byteLength - 1) {
    if (reader2.offset >= reader2.view.byteLength - 1) break;
    const header = parquetHeader(reader2);
    if (header.type === "DICTIONARY_PAGE") {
      const { data } = readPage(reader2, header, columnDecoder, dictionary2, 0);
      if (data) dictionary2 = convert(data, columnDecoder);
      continue;
    }
    const page = readPage(reader2, header, columnDecoder, dictionary2, selectStart - rowCount);
    if (page.skipped) {
      if (!chunks.length) {
        skipped += page.skipped;
        emitted = skipped;
      }
      rowCount += page.skipped;
    } else if (isFlat && page.data?.length) {
      chunks.push(page.data);
      rowCount += page.data.length;
      onPage?.({
        pathInSchema,
        columnData: page.data,
        rowStart: groupStart + rowCount - page.data.length,
        rowEnd: groupStart + rowCount
      });
    } else if (page.data && page.definitionLevels && page.repetitionLevels) {
      chunks.push(page.data);
      definitionLevels.push(page.definitionLevels);
      repetitionLevels.push(page.repetitionLevels);
      let rows = page.repetitionLevels.length ? 0 : page.definitionLevels.length || page.data.length;
      for (let i = 0; i < page.repetitionLevels.length; i++) {
        if (!page.repetitionLevels[i]) rows++;
      }
      rowCount += rows;
      if (onPage) {
        const { data, definitionLevels: defs, repetitionLevels: reps } = page;
        const split = header.type === "DATA_PAGE" && reader2.offset < reader2.view.byteLength - 1 ? reps.lastIndexOf(0) : -1;
        if (split >= 0) {
          let valueSplit = data.length;
          for (let i = split; i < defs.length; i++) {
            if (defs[i] === maxDefinition) valueSplit--;
          }
          pendingValues.push(data.slice(0, valueSplit));
          pendingDefs.push(defs.subarray(0, split));
          pendingReps.push(reps.subarray(0, split));
          emit(rowCount - 1);
          pendingValues.push(data.slice(valueSplit));
          pendingDefs.push(defs.subarray(split));
          pendingReps.push(reps.subarray(split));
        } else {
          pendingValues.push(data);
          pendingDefs.push(defs);
          pendingReps.push(reps);
          if (!reps.length || header.type === "DATA_PAGE_V2") emit(rowCount);
        }
      }
    }
  }
  if (isFlat) return { data: chunks, skipped };
  emit(rowCount);
  return {
    data: chunks,
    skipped,
    numRows: rowCount - skipped,
    definitionLevels: concatLevels(definitionLevels),
    repetitionLevels: concatLevels(repetitionLevels)
  };
}
function concatLevels(pages) {
  if (pages.length === 1) return pages[0];
  let length = 0;
  for (const page of pages) length += page.length;
  const levels = pages[0] instanceof Uint32Array ? new Uint32Array(length) : new Uint8Array(length);
  let offset = 0;
  for (const page of pages) {
    levels.set(page, offset);
    offset += page.length;
  }
  return levels;
}
function readPage(reader2, header, columnDecoder, dictionary2, pageStart) {
  const { type, element: element2, schemaPath, codec, compressors: compressors2 } = columnDecoder;
  const compressedBytes = new Uint8Array(
    reader2.view.buffer,
    reader2.view.byteOffset + reader2.offset,
    header.compressed_page_size
  );
  reader2.offset += header.compressed_page_size;
  if (header.type === "DATA_PAGE") {
    const daph = header.data_page_header;
    if (!daph) throw new Error("parquet data page header is undefined");
    if (pageStart > daph.num_values && isFlatColumn(schemaPath)) {
      return { skipped: daph.num_values };
    }
    const page = decompressPage(compressedBytes, Number(header.uncompressed_page_size), codec, compressors2);
    const { definitionLevels, repetitionLevels, dataPage } = readDataPage(page, daph, columnDecoder);
    const values = convertWithDictionary(dataPage, dictionary2, daph.encoding, columnDecoder);
    return pageResult(values, definitionLevels, repetitionLevels, schemaPath);
  } else if (header.type === "DATA_PAGE_V2") {
    const daph2 = header.data_page_header_v2;
    if (!daph2) throw new Error("parquet data page header v2 is undefined");
    if (pageStart > daph2.num_rows) {
      return { skipped: daph2.num_rows };
    }
    const { definitionLevels, repetitionLevels, dataPage } = readDataPageV2(compressedBytes, header, columnDecoder);
    const values = convertWithDictionary(dataPage, dictionary2, daph2.encoding, columnDecoder);
    return pageResult(values, definitionLevels, repetitionLevels, schemaPath);
  } else if (header.type === "DICTIONARY_PAGE") {
    const diph = header.dictionary_page_header;
    if (!diph) throw new Error("parquet dictionary page header is undefined");
    const page = decompressPage(
      compressedBytes,
      Number(header.uncompressed_page_size),
      codec,
      compressors2
    );
    const reader3 = { view: new DataView(page.buffer, page.byteOffset, page.byteLength), offset: 0 };
    const dictArray = readPlain(reader3, type, diph.num_values, element2.type_length);
    return { skipped: 0, data: dictArray };
  } else {
    throw new Error(`parquet unsupported page type: ${header.type}`);
  }
}
function pageResult(values, definitionLevels, repetitionLevels, schemaPath) {
  if (!isFlatColumn(schemaPath)) return { skipped: 0, data: values, definitionLevels, repetitionLevels };
  if (values.length === definitionLevels.length || !definitionLevels.length) return { skipped: 0, data: values };
  const data = new Array(definitionLevels.length);
  let v = 0;
  for (let i = 0; i < data.length; i++) {
    data[i] = definitionLevels[i] ? values[v++] : null;
  }
  return { skipped: 0, data };
}
function parquetHeader(reader2) {
  const header = deserializeTCompactProtocol(reader2);
  const type = PageTypes[header.field_1];
  const uncompressed_page_size = header.field_2;
  const compressed_page_size = header.field_3;
  const crc = header.field_4;
  const data_page_header = header.field_5 && {
    num_values: header.field_5.field_1,
    encoding: Encodings[header.field_5.field_2],
    definition_level_encoding: Encodings[header.field_5.field_3],
    repetition_level_encoding: Encodings[header.field_5.field_4],
    statistics: pageStatistics(header.field_5.field_5)
  };
  const index_page_header = header.field_6;
  const dictionary_page_header = header.field_7 && {
    num_values: header.field_7.field_1,
    encoding: Encodings[header.field_7.field_2],
    is_sorted: header.field_7.field_3
  };
  const data_page_header_v2 = header.field_8 && {
    num_values: header.field_8.field_1,
    num_nulls: header.field_8.field_2,
    num_rows: header.field_8.field_3,
    encoding: Encodings[header.field_8.field_4],
    definition_levels_byte_length: header.field_8.field_5,
    repetition_levels_byte_length: header.field_8.field_6,
    is_compressed: header.field_8.field_7 === void 0 ? true : header.field_8.field_7,
    // default true
    statistics: pageStatistics(header.field_8.field_8)
  };
  return {
    type,
    uncompressed_page_size,
    compressed_page_size,
    crc,
    data_page_header,
    index_page_header,
    dictionary_page_header,
    data_page_header_v2
  };
}
function pageStatistics(stats) {
  return stats && {
    max: stats.field_1,
    min: stats.field_2,
    null_count: stats.field_3,
    distinct_count: stats.field_4,
    max_value: stats.field_5,
    min_value: stats.field_6,
    is_max_value_exact: stats.field_7,
    is_min_value_exact: stats.field_8
  };
}

// node_modules/hyparquet/src/rowgroup.js
function readRowGroup(options, groupPlan) {
  const asyncColumns = [];
  const pagedChunks = groupPlan.chunks.filter((chunk) => "pageLocations" in chunk || "offsetIndex" in chunk);
  const prefetchedPages = Promise.all(pagedChunks.map(async (chunk) => {
    if ("pageLocations" in chunk) return selectedPageRanges(groupPlan, chunk, chunk.pageLocations);
    if (!("offsetIndex" in chunk)) throw new Error("parquet expected offset index");
    const buffer = await options.file.slice(chunk.offsetIndex.startByte, chunk.offsetIndex.endByte);
    const pages = readOffsetIndex({ view: new DataView(buffer), offset: 0 }).page_locations;
    return selectedPageRanges(groupPlan, chunk, pages);
  })).then((selections) => {
    const ranges = selections.flatMap((selection) => selection.fetches);
    const file = prefetchAsyncBuffer(options.file, { fetches: coalesceByteRanges(ranges, 0, runLimit) });
    return { file, selections };
  });
  let pagedChunkIndex = 0;
  for (const chunk of groupPlan.chunks) {
    const { path_in_schema: pathInSchema } = chunk.columnMetadata;
    const { schemaPath } = chunk;
    const columnDecoder = {
      pathInSchema,
      element: schemaPath[schemaPath.length - 1].element,
      schemaPath,
      ...options,
      ...chunk.columnMetadata,
      // merge after options, so a partial parsers object keeps the defaults
      parsers: { ...DEFAULT_PARSERS, ...options.parsers }
    };
    const { startByte, endByte } = chunk.range;
    if ("pageLocations" in chunk || "offsetIndex" in chunk) {
      const chunkIndex = pagedChunkIndex++;
      asyncColumns.push({
        pathInSchema,
        data: prefetchedPages.then(
          ({ file, selections }) => readSelectedPages({ ...options, file }, groupPlan, selections[chunkIndex], columnDecoder)
        )
      });
    } else {
      asyncColumns.push({
        pathInSchema,
        data: Promise.resolve(options.file.slice(startByte, endByte)).then((buffer) => {
          const reader2 = { view: new DataView(buffer), offset: 0 };
          return readColumn(reader2, groupPlan, columnDecoder, options.onPage);
        })
      });
    }
  }
  return {
    groupStart: groupPlan.groupStart,
    groupRows: groupPlan.groupRows,
    selectStart: groupPlan.selectStart,
    selectEnd: groupPlan.selectEnd,
    asyncColumns
  };
}
function selectedPageRanges(groupPlan, chunk, pages) {
  const { data_page_offset, dictionary_page_offset } = chunk.columnMetadata;
  const { selectStart, selectEnd } = groupPlan;
  let { startByte, endByte } = chunk.range;
  let skipped = -1;
  const hasDict = dictionary_page_offset || data_page_offset < pages[0].offset;
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const pageStart = Number(page.first_row_index);
    const pageEnd = i + 1 < pages.length ? Number(pages[i + 1].first_row_index) : groupPlan.groupRows;
    if (skipped < 0 && pageEnd > selectStart) {
      startByte = Number(page.offset);
      skipped = pageStart;
    }
    if (pageStart < selectEnd) {
      endByte = Number(page.offset) + page.compressed_page_size;
    }
  }
  if (skipped < 0) skipped = 0;
  if (!hasDict) return { skipped, fetches: [{ startByte, endByte }] };
  if (!skipped) return { skipped, fetches: [{ startByte: chunk.range.startByte, endByte }] };
  const dictionary2 = { startByte: chunk.range.startByte, endByte: Number(pages[0].offset) };
  return { skipped, fetches: [dictionary2, { startByte, endByte }] };
}
async function readSelectedPages(options, groupPlan, { skipped, fetches }, columnDecoder) {
  let view2;
  if (fetches.length > 1) {
    const [dictionary2, dataPages] = fetches;
    const dictLength = dictionary2.endByte - dictionary2.startByte;
    const [dictBuffer, dataBuffer] = await Promise.all([
      options.file.slice(dictionary2.startByte, dictionary2.endByte),
      options.file.slice(dataPages.startByte, dataPages.endByte)
    ]);
    const combined = new Uint8Array(dictLength + dataBuffer.byteLength);
    combined.set(new Uint8Array(dictBuffer, 0, dictLength));
    combined.set(new Uint8Array(dataBuffer), dictLength);
    view2 = new DataView(combined.buffer);
  } else {
    view2 = new DataView(await options.file.slice(fetches[0].startByte, fetches[0].endByte));
  }
  const reader2 = { view: view2, offset: 0 };
  const adjustedGroupPlan = skipped ? {
    ...groupPlan,
    groupStart: groupPlan.groupStart + skipped,
    selectStart: groupPlan.selectStart - skipped,
    selectEnd: groupPlan.selectEnd - skipped
  } : groupPlan;
  const column = readColumn(reader2, adjustedGroupPlan, columnDecoder, options.onPage);
  return { ...column, skipped: skipped + column.skipped };
}
async function asyncGroupToRows({ asyncColumns }, selectStart, selectEnd, columns, rowFormat) {
  const asyncPages = await Promise.all(asyncColumns.map((column) => column.data));
  let columnIndexes = asyncColumns.map((_, i) => i);
  if (rowFormat !== "object") {
    const includedColumnNames = asyncColumns.map((child) => child.pathInSchema[0]).filter((name) => !columns || columns.includes(name));
    const columnOrder = columns ?? includedColumnNames;
    columnIndexes = columnOrder.map((name) => {
      const colIdx = asyncColumns.findIndex((column) => column.pathInSchema[0] === name);
      if (colIdx < 0) throw new Error(`parquet column not found: ${name}`);
      return colIdx;
    });
  }
  const keys = columnIndexes.map((i) => asyncColumns[i].pathInSchema[0]);
  const numColumns = columnIndexes.length;
  const pages = columnIndexes.map(() => []);
  const pageStarts = columnIndexes.map((i) => asyncPages[i].skipped);
  const pageIndexes = columnIndexes.map(() => -1);
  const groupData = Array(selectEnd - selectStart);
  let row2 = selectStart;
  while (row2 < selectEnd) {
    let runEnd = selectEnd;
    for (let i = 0; i < numColumns; i++) {
      const { data } = asyncPages[columnIndexes[i]];
      while (row2 >= pageStarts[i] + pages[i].length && pageIndexes[i] < data.length - 1) {
        pageStarts[i] += pages[i].length;
        pages[i] = data[++pageIndexes[i]];
      }
      const pageEnd = pageStarts[i] + pages[i].length;
      if (pageEnd > row2 && pageEnd < runEnd) runEnd = pageEnd;
    }
    if (rowFormat === "object") {
      for (let r = row2; r < runEnd; r++) {
        const rowData = {};
        for (let i = 0; i < numColumns; i++) {
          rowData[keys[i]] = pages[i][r - pageStarts[i]];
        }
        groupData[r - selectStart] = rowData;
      }
    } else {
      for (let r = row2; r < runEnd; r++) {
        const rowData = Array(asyncColumns.length);
        for (let i = 0; i < numColumns; i++) {
          rowData[i] = pages[i][r - pageStarts[i]];
        }
        groupData[r - selectStart] = rowData;
      }
    }
    row2 = runEnd;
  }
  return groupData;
}
function assembleAsync(asyncRowGroup, schemaTree2, parsers) {
  const { asyncColumns } = asyncRowGroup;
  const allParsers = { ...DEFAULT_PARSERS, ...parsers };
  const assembled = [];
  for (const child of schemaTree2.children) {
    const childColumns = asyncColumns.filter((column) => column.pathInSchema[0] === child.element.name);
    if (!childColumns.length) continue;
    if (isFlatColumn([schemaTree2, child])) {
      assembled.push(childColumns[0]);
      continue;
    }
    assembled.push({
      pathInSchema: child.path,
      // Promise.all observes every rejection so a sibling failure cannot
      // leak as an unhandledRejection
      data: Promise.all(childColumns.map((c) => c.data)).then((resolved) => {
        const columns = /* @__PURE__ */ new Map();
        let skipped = asyncRowGroup.selectStart ?? 0;
        let end = asyncRowGroup.selectEnd ?? Infinity;
        for (let i = 0; i < childColumns.length; i++) {
          const column = resolved[i];
          columns.set(childColumns[i].pathInSchema.join("."), column);
          skipped = Math.max(skipped, column.skipped);
          end = Math.min(end, column.skipped + (column.numRows ?? 0));
        }
        return { data: [assembleColumn(child, columns, allParsers, skipped, end)], skipped };
      })
    });
  }
  return { ...asyncRowGroup, asyncColumns: assembled };
}

// node_modules/hyparquet/src/scan.js
async function prepareParquetRead(options) {
  const prepared = await prepareParquetOptions(options);
  return {
    options: prepared,
    plan: parquetPlan(prepared)
  };
}
async function prepareParquetOptions(options) {
  const metadata = options.metadata ?? await parquetMetadataAsync(options.file, options);
  const schemaColumns = parquetSchema(metadata).children.map((child) => child.element.name);
  const filterColumns = columnsNeededForFilter(options.filter);
  const missingFilterColumns = filterColumns.filter((column) => !schemaColumns.includes(column));
  if (missingFilterColumns.length) {
    throw new Error(`parquet filter columns not found: ${missingFilterColumns.join(", ")}`);
  }
  if (options.columns) {
    const missingColumns = options.columns.filter((column) => !schemaColumns.includes(column));
    if (missingColumns.length) throw new Error(`parquet column not found: ${missingColumns[0]}`);
  }
  let prepared = { ...options, metadata };
  prepared = await withBloomFilters(prepared);
  prepared = await withPageIndexes(prepared);
  return prepared;
}
function readParquetPlan(options, plan2) {
  const readOptions = { ...options, file: prefetchAsyncBuffer(options.file, plan2) };
  return plan2.groups.map((group) => readRowGroup(readOptions, group));
}
async function withBloomFilters(options) {
  if (!options.useBloomFilters || !options.filter || !options.metadata) return options;
  const schemaTree2 = parquetSchema(options.metadata);
  const schemaElements = {};
  for (const child of schemaTree2.children) schemaElements[child.element.name] = child.element;
  const bloomFiltersByGroup = await prefetchBloomFilters({
    file: options.file,
    metadata: options.metadata,
    filter: options.filter,
    filterStrict: options.filterStrict,
    rowStart: options.rowStart,
    rowEnd: options.rowEnd
  });
  return { ...options, bloomFiltersByGroup, schemaElements };
}
async function withPageIndexes(options) {
  if (!options.usePageIndex || !options.filter || !options.metadata) return options;
  const { pageRangesByGroup, pageLocationsByGroup } = await prefetchPageIndexes({
    file: options.file,
    metadata: options.metadata,
    filter: options.filter,
    filterStrict: options.filterStrict,
    rowStart: options.rowStart,
    rowEnd: options.rowEnd,
    columns: options.columns,
    bloomFiltersByGroup: options.bloomFiltersByGroup,
    schemaElements: options.schemaElements,
    parsers: options.parsers
  });
  return { ...options, pageRangesByGroup, pageLocationsByGroup };
}

// node_modules/hyparquet/src/read.js
var rowIndex = (
  /** @type {typeof RowIndex} */
  /** @type {unknown} */
  /* @__PURE__ */ Symbol("rowIndex")
);
async function parquetRead(options) {
  options.metadata ??= await parquetMetadataAsync(options.file, options);
  const { rowStart = 0, rowEnd, columns, onChunk, onComplete, rowFormat, filter, filterStrict = true } = options;
  if (filter && rowFormat !== "object") {
    throw new Error('parquet filter requires rowFormat: "object"');
  }
  if (options.includeRowIndex && rowFormat !== "object") {
    throw new Error('parquet includeRowIndex requires rowFormat: "object"');
  }
  const filterColumns = columnsNeededForFilter(filter);
  let readColumns = columns;
  if (columns && filterColumns.length) {
    const selectedColumns = new Set(columns);
    const extraColumns = filterColumns.filter((column) => !selectedColumns.has(column));
    if (extraColumns.length) readColumns = [...columns, ...extraColumns];
  }
  const readOptions = readColumns === columns ? options : { ...options, columns: readColumns };
  const prepared = await prepareParquetRead(readOptions);
  const preparedOptions = prepared.options;
  const requiresProjection = readColumns !== columns;
  const asyncGroups = readParquetPlan(preparedOptions, prepared.plan);
  if (!onComplete && !onChunk) {
    await awaitAllColumns(asyncGroups);
    return;
  }
  if (!preparedOptions.metadata) throw new Error("parquet requires metadata");
  const schemaTree2 = parquetSchema(preparedOptions.metadata);
  const assembled = asyncGroups.map((arg) => assembleAsync(arg, schemaTree2, options.parsers));
  if (onChunk) {
    for (const asyncGroup of assembled) {
      for (const asyncColumn of asyncGroup.asyncColumns) {
        asyncColumn.data.then(({ data, skipped }) => {
          let rowStart2 = asyncGroup.groupStart + skipped;
          for (const columnData of data) {
            onChunk({
              columnName: asyncColumn.pathInSchema[0],
              columnData,
              rowStart: rowStart2,
              rowEnd: rowStart2 + columnData.length
            });
            rowStart2 += columnData.length;
          }
        }, () => {
        });
      }
    }
  }
  if (onComplete) {
    await awaitAllColumns(assembled);
    const rows = [];
    for (const asyncGroup of assembled) {
      const selectStart = asyncGroup.selectStart ?? Math.max(rowStart - asyncGroup.groupStart, 0);
      const selectEnd = asyncGroup.selectEnd ?? Math.min((rowEnd ?? Infinity) - asyncGroup.groupStart, asyncGroup.groupRows);
      const groupData = rowFormat === "object" ? await asyncGroupToRows(asyncGroup, selectStart, selectEnd, readColumns, "object") : await asyncGroupToRows(asyncGroup, selectStart, selectEnd, columns, "array");
      if (options.includeRowIndex) {
        for (let i = 0; i < groupData.length; i++) {
          Object.defineProperty(groupData[i], rowIndex, {
            value: asyncGroup.groupStart + selectStart + i
          });
        }
      }
      if (filter) {
        for (
          const row2 of
          /** @type {Record<string, any>[]} */
          groupData
        ) {
          if (matchFilter(row2, filter, filterStrict)) {
            if (requiresProjection && columns) {
              for (const col of filterColumns) {
                if (!columns.includes(col)) delete row2[col];
              }
            }
            rows.push(row2);
          }
        }
      } else {
        concat(rows, groupData);
      }
    }
    onComplete(rows);
  } else {
    await awaitAllColumns(assembled);
  }
}
async function awaitAllColumns(asyncGroups) {
  const all = asyncGroups.flatMap((g) => g.asyncColumns.map((c) => c.data));
  const results = await Promise.allSettled(all);
  const failed = results.find((r) => r.status === "rejected");
  if (failed) throw failed.reason;
}
function parquetReadObjects(options) {
  return new Promise((onComplete, reject) => {
    parquetRead({
      ...options,
      rowFormat: "object",
      // force object output
      onComplete
    }).catch(reject);
  });
}

// node_modules/fzstd/esm/index.mjs
var ab = ArrayBuffer;
var u8 = Uint8Array;
var u16 = Uint16Array;
var i16 = Int16Array;
var i32 = Int32Array;
var slc = function(v, s, e) {
  if (u8.prototype.slice)
    return u8.prototype.slice.call(v, s, e);
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  var n = new u8(e - s);
  n.set(v.subarray(s, e));
  return n;
};
var fill = function(v, n, s, e) {
  if (u8.prototype.fill)
    return u8.prototype.fill.call(v, n, s, e);
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  for (; s < e; ++s)
    v[s] = n;
  return v;
};
var cpw = function(v, t, s, e) {
  if (u8.prototype.copyWithin)
    return u8.prototype.copyWithin.call(v, t, s, e);
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  while (s < e) {
    v[t++] = v[s++];
  }
};
var ec = [
  "invalid zstd data",
  "window size too large (>2046MB)",
  "invalid block type",
  "FSE accuracy too high",
  "match distance too far back",
  "unexpected EOF"
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var rb = function(d, b, n) {
  var i = 0, o2 = 0;
  for (; i < n; ++i)
    o2 |= d[b++] << (i << 3);
  return o2;
};
var b4 = function(d, b) {
  return (d[b] | d[b + 1] << 8 | d[b + 2] << 16 | d[b + 3] << 24) >>> 0;
};
var rzfh = function(dat, w) {
  var n3 = dat[0] | dat[1] << 8 | dat[2] << 16;
  if (n3 == 3126568 && dat[3] == 253) {
    var flg = dat[4];
    var ss = flg >> 5 & 1, cc = flg >> 2 & 1, df = flg & 3, fcf = flg >> 6;
    if (flg & 8)
      err(0);
    var bt = 6 - ss;
    var db = df == 3 ? 4 : df;
    var di = rb(dat, bt, db);
    bt += db;
    var fsb = fcf ? 1 << fcf : ss;
    var fss = rb(dat, bt, fsb) + (fcf == 1 && 256);
    var ws = fss;
    if (!ss) {
      var wb = 1 << 10 + (dat[5] >> 3);
      ws = wb + (wb >> 3) * (dat[5] & 7);
    }
    if (ws > 2145386496)
      err(1);
    var buf = new u8((w == 1 ? fss || ws : w ? 0 : ws) + 12);
    buf[0] = 1, buf[4] = 4, buf[8] = 8;
    return {
      b: bt + fsb,
      y: 0,
      l: 0,
      d: di,
      w: w && w != 1 ? w : buf.subarray(12),
      e: ws,
      o: new i32(buf.buffer, 0, 3),
      u: fss,
      c: cc,
      m: Math.min(131072, ws)
    };
  } else if ((n3 >> 4 | dat[3] << 20) == 25481893) {
    return b4(dat, 4) + 8;
  }
  err(0);
};
var msb = function(val) {
  var bits2 = 0;
  for (; 1 << bits2 <= val; ++bits2)
    ;
  return bits2 - 1;
};
var rfse = function(dat, bt, mal) {
  var tpos = (bt << 3) + 4;
  var al = (dat[bt] & 15) + 5;
  if (al > mal)
    err(3);
  var sz = 1 << al;
  var probs = sz, sym = -1, re = -1, i = -1, ht = sz;
  var buf = new ab(512 + (sz << 2));
  var freq = new i16(buf, 0, 256);
  var dstate = new u16(buf, 0, 256);
  var nstate = new u16(buf, 512, sz);
  var bb1 = 512 + (sz << 1);
  var syms = new u8(buf, bb1, sz);
  var nbits = new u8(buf, bb1 + sz);
  while (sym < 255 && probs > 0) {
    var bits2 = msb(probs + 1);
    var cbt = tpos >> 3;
    var msk = (1 << bits2 + 1) - 1;
    var val = (dat[cbt] | dat[cbt + 1] << 8 | dat[cbt + 2] << 16) >> (tpos & 7) & msk;
    var msk1fb = (1 << bits2) - 1;
    var msv = msk - probs - 1;
    var sval = val & msk1fb;
    if (sval < msv)
      tpos += bits2, val = sval;
    else {
      tpos += bits2 + 1;
      if (val > msk1fb)
        val -= msv;
    }
    freq[++sym] = --val;
    if (val == -1) {
      probs += val;
      syms[--ht] = sym;
    } else
      probs -= val;
    if (!val) {
      do {
        var rbt = tpos >> 3;
        re = (dat[rbt] | dat[rbt + 1] << 8) >> (tpos & 7) & 3;
        tpos += 2;
        sym += re;
      } while (re == 3);
    }
  }
  if (sym > 255 || probs)
    err(0);
  var sympos = 0;
  var sstep = (sz >> 1) + (sz >> 3) + 3;
  var smask = sz - 1;
  for (var s = 0; s <= sym; ++s) {
    var sf = freq[s];
    if (sf < 1) {
      dstate[s] = -sf;
      continue;
    }
    for (i = 0; i < sf; ++i) {
      syms[sympos] = s;
      do {
        sympos = sympos + sstep & smask;
      } while (sympos >= ht);
    }
  }
  if (sympos)
    err(0);
  for (i = 0; i < sz; ++i) {
    var ns = dstate[syms[i]]++;
    var nb = nbits[i] = al - msb(ns);
    nstate[i] = (ns << nb) - sz;
  }
  return [tpos + 7 >> 3, {
    b: al,
    s: syms,
    n: nbits,
    t: nstate
  }];
};
var rhu = function(dat, bt) {
  var i = 0, wc = -1;
  var buf = new u8(292), hb = dat[bt];
  var hw = buf.subarray(0, 256);
  var rc = buf.subarray(256, 268);
  var ri = new u16(buf.buffer, 268);
  if (hb < 128) {
    var _a = rfse(dat, bt + 1, 6), ebt = _a[0], fdt = _a[1];
    bt += hb;
    var epos = ebt << 3;
    var lb = dat[bt];
    if (!lb)
      err(0);
    var st1 = 0, st2 = 0, btr1 = fdt.b, btr2 = btr1;
    var fpos = (++bt << 3) - 8 + msb(lb);
    for (; ; ) {
      fpos -= btr1;
      if (fpos < epos)
        break;
      var cbt = fpos >> 3;
      st1 += (dat[cbt] | dat[cbt + 1] << 8) >> (fpos & 7) & (1 << btr1) - 1;
      hw[++wc] = fdt.s[st1];
      fpos -= btr2;
      if (fpos < epos)
        break;
      cbt = fpos >> 3;
      st2 += (dat[cbt] | dat[cbt + 1] << 8) >> (fpos & 7) & (1 << btr2) - 1;
      hw[++wc] = fdt.s[st2];
      btr1 = fdt.n[st1];
      st1 = fdt.t[st1];
      btr2 = fdt.n[st2];
      st2 = fdt.t[st2];
    }
    if (++wc > 255)
      err(0);
  } else {
    wc = hb - 127;
    for (; i < wc; i += 2) {
      var byte = dat[++bt];
      hw[i] = byte >> 4;
      hw[i + 1] = byte & 15;
    }
    ++bt;
  }
  var wes = 0;
  for (i = 0; i < wc; ++i) {
    var wt = hw[i];
    if (wt > 11)
      err(0);
    wes += wt && 1 << wt - 1;
  }
  var mb = msb(wes) + 1;
  var ts = 1 << mb;
  var rem = ts - wes;
  if (rem & rem - 1)
    err(0);
  hw[wc++] = msb(rem) + 1;
  for (i = 0; i < wc; ++i) {
    var wt = hw[i];
    ++rc[hw[i] = wt && mb + 1 - wt];
  }
  var hbuf = new u8(ts << 1);
  var syms = hbuf.subarray(0, ts), nb = hbuf.subarray(ts);
  ri[mb] = 0;
  for (i = mb; i > 0; --i) {
    var pv = ri[i];
    fill(nb, i, pv, ri[i - 1] = pv + rc[i] * (1 << mb - i));
  }
  if (ri[0] != ts)
    err(0);
  for (i = 0; i < wc; ++i) {
    var bits2 = hw[i];
    if (bits2) {
      var code = ri[bits2];
      fill(syms, i, code, ri[bits2] = code + (1 << mb - bits2));
    }
  }
  return [bt, {
    n: nb,
    b: mb,
    s: syms
  }];
};
var dllt = rfse(/* @__PURE__ */ new u8([
  81,
  16,
  99,
  140,
  49,
  198,
  24,
  99,
  12,
  33,
  196,
  24,
  99,
  102,
  102,
  134,
  70,
  146,
  4
]), 0, 6)[1];
var dmlt = rfse(/* @__PURE__ */ new u8([
  33,
  20,
  196,
  24,
  99,
  140,
  33,
  132,
  16,
  66,
  8,
  33,
  132,
  16,
  66,
  8,
  33,
  68,
  68,
  68,
  68,
  68,
  68,
  68,
  68,
  36,
  9
]), 0, 6)[1];
var doct = rfse(/* @__PURE__ */ new u8([
  32,
  132,
  16,
  66,
  102,
  70,
  68,
  68,
  68,
  68,
  36,
  73,
  2
]), 0, 5)[1];
var b2bl = function(b, s) {
  var len = b.length, bl = new i32(len);
  for (var i = 0; i < len; ++i) {
    bl[i] = s;
    s += 1 << b[i];
  }
  return bl;
};
var llb = /* @__PURE__ */ new u8((/* @__PURE__ */ new i32([
  0,
  0,
  0,
  0,
  16843009,
  50528770,
  134678020,
  202050057,
  269422093
])).buffer, 0, 36);
var llbl = /* @__PURE__ */ b2bl(llb, 0);
var mlb = /* @__PURE__ */ new u8((/* @__PURE__ */ new i32([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  16843009,
  50528770,
  117769220,
  185207048,
  252579084,
  16
])).buffer, 0, 53);
var mlbl = /* @__PURE__ */ b2bl(mlb, 3);
var dhu = function(dat, out, hu) {
  var len = dat.length, ss = out.length, lb = dat[len - 1], msk = (1 << hu.b) - 1, eb = -hu.b;
  if (!lb)
    err(0);
  var st = 0, btr = hu.b, pos = (len << 3) - 8 + msb(lb) - btr, i = -1;
  for (; pos > eb && i < ss; ) {
    var cbt = pos >> 3;
    var val = (dat[cbt] | dat[cbt + 1] << 8 | dat[cbt + 2] << 16) >> (pos & 7);
    st = (st << btr | val) & msk;
    out[++i] = hu.s[st];
    pos -= btr = hu.n[st];
  }
  if (pos != eb || i + 1 != ss)
    err(0);
};
var dhu4 = function(dat, out, hu) {
  var bt = 6;
  var ss = out.length, sz1 = ss + 3 >> 2, sz2 = sz1 << 1, sz3 = sz1 + sz2;
  dhu(dat.subarray(bt, bt += dat[0] | dat[1] << 8), out.subarray(0, sz1), hu);
  dhu(dat.subarray(bt, bt += dat[2] | dat[3] << 8), out.subarray(sz1, sz2), hu);
  dhu(dat.subarray(bt, bt += dat[4] | dat[5] << 8), out.subarray(sz2, sz3), hu);
  dhu(dat.subarray(bt), out.subarray(sz3), hu);
};
var rzb = function(dat, st, out) {
  var _a;
  var bt = st.b;
  var b0 = dat[bt], btype = b0 >> 1 & 3;
  st.l = b0 & 1;
  var sz = b0 >> 3 | dat[bt + 1] << 5 | dat[bt + 2] << 13;
  var ebt = (bt += 3) + sz;
  if (btype == 1) {
    if (bt >= dat.length)
      return;
    st.b = bt + 1;
    if (out) {
      fill(out, dat[bt], st.y, st.y += sz);
      return out;
    }
    return fill(new u8(sz), dat[bt]);
  }
  if (ebt > dat.length)
    return;
  if (btype == 0) {
    st.b = ebt;
    if (out) {
      out.set(dat.subarray(bt, ebt), st.y);
      st.y += sz;
      return out;
    }
    return slc(dat, bt, ebt);
  }
  if (btype == 2) {
    var b3 = dat[bt], lbt = b3 & 3, sf = b3 >> 2 & 3;
    var lss = b3 >> 4, lcs = 0, s4 = 0;
    if (lbt < 2) {
      if (sf & 1)
        lss |= dat[++bt] << 4 | (sf & 2 && dat[++bt] << 12);
      else
        lss = b3 >> 3;
    } else {
      s4 = sf;
      if (sf < 2)
        lss |= (dat[++bt] & 63) << 4, lcs = dat[bt] >> 6 | dat[++bt] << 2;
      else if (sf == 2)
        lss |= dat[++bt] << 4 | (dat[++bt] & 3) << 12, lcs = dat[bt] >> 2 | dat[++bt] << 6;
      else
        lss |= dat[++bt] << 4 | (dat[++bt] & 63) << 12, lcs = dat[bt] >> 6 | dat[++bt] << 2 | dat[++bt] << 10;
    }
    ++bt;
    var buf = out ? out.subarray(st.y, st.y + st.m) : new u8(st.m);
    var spl = buf.length - lss;
    if (lbt == 0)
      buf.set(dat.subarray(bt, bt += lss), spl);
    else if (lbt == 1)
      fill(buf, dat[bt++], spl);
    else {
      var hu = st.h;
      if (lbt == 2) {
        var hud = rhu(dat, bt);
        lcs += bt - (bt = hud[0]);
        st.h = hu = hud[1];
      } else if (!hu)
        err(0);
      (s4 ? dhu4 : dhu)(dat.subarray(bt, bt += lcs), buf.subarray(spl), hu);
    }
    var ns = dat[bt++];
    if (ns) {
      if (ns == 255)
        ns = (dat[bt++] | dat[bt++] << 8) + 32512;
      else if (ns > 127)
        ns = ns - 128 << 8 | dat[bt++];
      var scm = dat[bt++];
      if (scm & 3)
        err(0);
      var dts = [dmlt, doct, dllt];
      for (var i = 2; i > -1; --i) {
        var md = scm >> (i << 1) + 2 & 3;
        if (md == 1) {
          var rbuf = new u8([0, 0, dat[bt++]]);
          dts[i] = {
            s: rbuf.subarray(2, 3),
            n: rbuf.subarray(0, 1),
            t: new u16(rbuf.buffer, 0, 1),
            b: 0
          };
        } else if (md == 2) {
          _a = rfse(dat, bt, 9 - (i & 1)), bt = _a[0], dts[i] = _a[1];
        } else if (md == 3) {
          if (!st.t)
            err(0);
          dts[i] = st.t[i];
        }
      }
      var _b = st.t = dts, mlt = _b[0], oct = _b[1], llt = _b[2];
      var lb = dat[ebt - 1];
      if (!lb)
        err(0);
      var spos = (ebt << 3) - 8 + msb(lb) - llt.b, cbt = spos >> 3, oubt = 0;
      var lst = (dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << llt.b) - 1;
      cbt = (spos -= oct.b) >> 3;
      var ost = (dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << oct.b) - 1;
      cbt = (spos -= mlt.b) >> 3;
      var mst = (dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << mlt.b) - 1;
      for (++ns; --ns; ) {
        var llc = llt.s[lst];
        var lbtr = llt.n[lst];
        var mlc = mlt.s[mst];
        var mbtr = mlt.n[mst];
        var ofc = oct.s[ost];
        var obtr = oct.n[ost];
        cbt = (spos -= ofc) >> 3;
        var ofp = 1 << ofc;
        var off = ofp + ((dat[cbt] | dat[cbt + 1] << 8 | dat[cbt + 2] << 16 | dat[cbt + 3] << 24) >>> (spos & 7) & ofp - 1);
        cbt = (spos -= mlb[mlc]) >> 3;
        var ml = mlbl[mlc] + ((dat[cbt] | dat[cbt + 1] << 8 | dat[cbt + 2] << 16) >> (spos & 7) & (1 << mlb[mlc]) - 1);
        cbt = (spos -= llb[llc]) >> 3;
        var ll = llbl[llc] + ((dat[cbt] | dat[cbt + 1] << 8 | dat[cbt + 2] << 16) >> (spos & 7) & (1 << llb[llc]) - 1);
        cbt = (spos -= lbtr) >> 3;
        lst = llt.t[lst] + ((dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << lbtr) - 1);
        cbt = (spos -= mbtr) >> 3;
        mst = mlt.t[mst] + ((dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << mbtr) - 1);
        cbt = (spos -= obtr) >> 3;
        ost = oct.t[ost] + ((dat[cbt] | dat[cbt + 1] << 8) >> (spos & 7) & (1 << obtr) - 1);
        if (off > 3) {
          st.o[2] = st.o[1];
          st.o[1] = st.o[0];
          st.o[0] = off -= 3;
        } else {
          var idx = off - (ll != 0);
          if (idx) {
            off = idx == 3 ? st.o[0] - 1 : st.o[idx];
            if (idx > 1)
              st.o[2] = st.o[1];
            st.o[1] = st.o[0];
            st.o[0] = off;
          } else
            off = st.o[0];
        }
        for (var i = 0; i < ll; ++i) {
          buf[oubt + i] = buf[spl + i];
        }
        oubt += ll, spl += ll;
        var stin = oubt - off;
        if (stin < 0) {
          var len = -stin;
          var bs = st.e + stin;
          if (len > ml)
            len = ml;
          for (var i = 0; i < len; ++i) {
            buf[oubt + i] = st.w[bs + i];
          }
          oubt += len, ml -= len, stin = 0;
        }
        for (var i = 0; i < ml; ++i) {
          buf[oubt + i] = buf[stin + i];
        }
        oubt += ml;
      }
      if (oubt != spl) {
        while (spl < buf.length) {
          buf[oubt++] = buf[spl++];
        }
      } else
        oubt = buf.length;
      if (out)
        st.y += oubt;
      else
        buf = slc(buf, 0, oubt);
    } else if (out) {
      st.y += lss;
      if (spl) {
        for (var i = 0; i < lss; ++i) {
          buf[i] = buf[spl + i];
        }
      }
    } else if (spl)
      buf = slc(buf, spl);
    st.b = ebt;
    return buf;
  }
  err(2);
};
var cct = function(bufs, ol) {
  if (bufs.length == 1)
    return bufs[0];
  var buf = new u8(ol);
  for (var i = 0, b = 0; i < bufs.length; ++i) {
    var chk = bufs[i];
    buf.set(chk, b);
    b += chk.length;
  }
  return buf;
};
function decompress(dat, buf) {
  var bufs = [], nb = +!buf;
  var bt = 0, ol = 0;
  for (; dat.length; ) {
    var st = rzfh(dat, nb || buf);
    if (typeof st == "object") {
      if (nb) {
        buf = null;
        if (st.w.length == st.u) {
          bufs.push(buf = st.w);
          ol += st.u;
        }
      } else {
        bufs.push(buf);
        st.e = 0;
      }
      for (; !st.l; ) {
        var blk = rzb(dat, st, buf);
        if (!blk)
          err(5);
        if (buf)
          st.e = st.y;
        else {
          bufs.push(blk);
          ol += blk.length;
          cpw(st.w, 0, blk.length);
          st.w.set(blk, st.w.length - blk.length);
        }
      }
      bt = st.b + st.c * 4;
    } else
      bt = st;
    dat = dat.subarray(bt);
  }
  return cct(bufs, ol);
}

// node_modules/hysnappy/js/uncompress.js
function snappyUncompressor() {
  const wasm = instantiateWasm();
  return (input, outputLength) => {
    const { memory, uncompress } = wasm.exports;
    const inputStart = 68e3;
    const outputStart = inputStart + input.byteLength;
    const totalSize = inputStart + input.byteLength + outputLength;
    if (memory.buffer.byteLength < totalSize) {
      const pageSize = 64 * 1024;
      const currentPages = memory.buffer.byteLength / pageSize;
      const requiredPages = Math.ceil(totalSize / pageSize);
      const pagesToGrow = requiredPages - currentPages;
      memory.grow(pagesToGrow);
    }
    const byteArray = new Uint8Array(memory.buffer);
    byteArray.set(input, inputStart);
    const result = uncompress(inputStart, input.byteLength, outputStart);
    if (result === -1) throw new Error("invalid snappy length header");
    if (result === -2) throw new Error("missing eof marker");
    if (result === -3) throw new Error("premature end of input");
    if (result) throw new Error(`failed to uncompress data ${result}`);
    return byteArray.slice(outputStart, outputStart + outputLength);
  };
}
function instantiateWasm() {
  const binaryString = atob(wasm64);
  const byteArray = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i += 1) {
    byteArray[i] = binaryString.charCodeAt(i);
  }
  const mod = new WebAssembly.Module(byteArray);
  return new WebAssembly.Instance(mod);
}
var wasm64 = "AGFzbQEAAAABEANgAABgA39/fwF/YAF/AX8DBgUAAQEBAgUDAQACBj8KfwFBoIwEC38AQYAIC38AQaAMC38AQaAMC38AQaCMBAt/AEGACAt/AEGgjAQLfwBBgIAIC38AQQALfwBBAQsHwQEOBm1lbW9yeQIAEV9fd2FzbV9jYWxsX2N0b3JzAAAGbWVtY3B5AAEHbWVtbW92ZQACCnVuY29tcHJlc3MAAwxfX2Rzb19oYW5kbGUDAQpfX2RhdGFfZW5kAwILX19zdGFja19sb3cDAwxfX3N0YWNrX2hpZ2gDBA1fX2dsb2JhbF9iYXNlAwULX19oZWFwX2Jhc2UDBgpfX2hlYXBfZW5kAwcNX19tZW1vcnlfYmFzZQMIDF9fdGFibGVfYmFzZQMJCuASBQIAC8sBAQN/AkAgAkUNAAJAAkAgAkEHcSIDDQAgACEEIAIhBQwBCyAAIQQgAiEFA0AgBCABLQAAOgAAIARBAWohBCABQQFqIQEgBUF/aiEFIANBf2oiAw0ACwsgAkEISQ0AA0AgBCABLQAAOgAAIAQgAS0AAToAASAEIAEtAAI6AAIgBCABLQADOgADIAQgAS0ABDoABCAEIAEtAAU6AAUgBCABLQAGOgAGIAQgAS0ABzoAByAEQQhqIQQgAUEIaiEBIAVBeGoiBQ0ACwsgAAugAwEEfwJAIAAgAUYNAAJAAkAgACABSQ0AIAEgAmoiAyAASw0BCyACRQ0BAkACQCACQQdxIgMNACAAIQQgAiEFDAELIAAhBCACIQUDQCAEIAEtAAA6AAAgBEEBaiEEIAFBAWohASAFQX9qIQUgA0F/aiIDDQALCyACQQhJDQEDQCAEIAEtAAA6AAAgBCABLQABOgABIAQgAS0AAjoAAiAEIAEtAAM6AAMgBCABLQAEOgAEIAQgAS0ABToABSAEIAEtAAY6AAYgBCABLQAHOgAHIARBCGohBCABQQhqIQEgBUF4aiIFDQAMAgsLIAJFDQACQAJAIAJBA3EiBA0AIAAgAmohBiACIQUMAQsgAiEFA0AgBUF/aiIFIABqIgYgBSABaiIDLQAAOgAAIARBf2oiBA0ACwsgAkEESQ0AIAZBfGohASADQXxqIQQDQCABQQNqIARBA2otAAA6AAAgAUECaiAEQQJqLQAAOgAAIAFBAWogBEEBai0AADoAACABIAQtAAA6AAAgAUF8aiEBIARBfGohBCAFQXxqIgUNAAsLIAALswoBCX8jgICAgABBIGsiAySAgICAACADQQlqQgA3AAAgA0IANwIEIAMgA0EYajYCAEF/IQQCQCABRQ0AIAMgAUF/aiIFNgIcIAMgAEEBajYCGCAALAAAIgZB/wBxIQcCQCAGQX9KDQAgBUUNASADIAFBfmoiBTYCHCADIABBAmo2AhggACwAASIGQf8AcUEHdCAHciEHQX8hBCAGQX9KDQAgBUUNASADIAFBfWoiBTYCHCADIABBA2o2AhggACwAAiIGQf8AcUEOdCAHciEHQX8hBCAGQX9KDQAgBUUNASADIAFBfGoiBTYCHCADIABBBGo2AhggACwAAyIGQf8AcUEVdCAHciEHQX8hBCAGQX9KDQAgBUUNASADIAFBe2o2AhwgAyAAQQVqNgIYIAAsAAQiAUEASA0BIAFBHHQgB3IhBwsgAiAHaiEIAkACQCADEISAgIAADQAgAiEADAELIAMoAgQhASACIQADQAJAIAMoAgggAWtBBEoNACADIAE2AgQgAxCEgICAAEUNAiADKAIEIQELIAFBAWohBQJAAkAgAS0AACIGQQNxDQAgCCAAayEJIAMoAggiCiAFayEEIAZBAnYiC0EBaiEHAkAgBkE/Sw0AIARBEEkNACAJQRBIDQAgACABKAIBNgIAIAAgASgCBTYCBCAAIAEoAgk2AgggACABKAINNgIMIAAgB2ohACADKAIIIAUgB2oiAWtBBEoNAyADIAE2AgQgAxCEgICAAEUNBAwCCwJAAkAgBkHwAU8NACAFIQYMAQsgCiAFIAtBRWoiAWoiBmshBCABQQJ0QYCIgIAAaigCACAFKAIAcUEBaiEHCwJAIAcgBE0NAANAIAggAGsgBEkNBSAAIAYgBBCBgICAACEAIAMoAgAiASABKAIAIgkgAygCDCIFaiIGNgIAIAFBBGoiASABKAIAIgogBWsiATYCACADIAE2AgwgACAEaiEAIAFFDQUgAyAJIApqNgIIIAcgBGshByABIQQgByABSw0ACyAIIABrIQkLIAkgB0kNAyAAIAYgBxCBgICAACAHaiEAIAMoAgggBiAHaiIBa0EESg0CIAMgATYCBCADEISAgIAADQEMAwsgACACayAGQQF0QaCIgIAAai8BACIBQQt2IgpBAnRBgIiAgABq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";

// node_modules/hyparquet-compressors/src/brotli.bitreader.js
var BROTLI_READ_SIZE = 4096;
var BROTLI_IBUF_SIZE = 2 * BROTLI_READ_SIZE + 32;
var BROTLI_IBUF_MASK = 2 * BROTLI_READ_SIZE - 1;
var kBitMask = new Uint32Array([
  0,
  1,
  3,
  7,
  15,
  31,
  63,
  127,
  255,
  511,
  1023,
  2047,
  4095,
  8191,
  16383,
  32767,
  65535,
  131071,
  262143,
  524287,
  1048575,
  2097151,
  4194303,
  8388607,
  16777215
]);
var BrotliBitReader = class {
  /**
   * Input byte buffer, consist of a ringbuffer and a "slack" region where
   * bytes from the start of the ringbuffer are copied.
   *
   * @typedef {import('./brotli.streams.js').BrotliInput} BrotliInput
   * @param {BrotliInput} input
   */
  constructor(input) {
    this.buf_ = new Uint8Array(BROTLI_IBUF_SIZE);
    this.input_ = input;
    this.buf_ptr_ = 0;
    this.val_ = 0;
    this.pos_ = 0;
    this.bit_pos_ = 0;
    this.bit_end_pos_ = 0;
    this.eos_ = 0;
    this.reset();
  }
  static READ_SIZE = BROTLI_READ_SIZE;
  static IBUF_MASK = BROTLI_IBUF_MASK;
  reset() {
    this.buf_ptr_ = 0;
    this.val_ = 0;
    this.pos_ = 0;
    this.bit_pos_ = 0;
    this.bit_end_pos_ = 0;
    this.eos_ = 0;
    this.readMoreInput();
    for (let i = 0; i < 4; i++) {
      this.val_ |= this.buf_[this.pos_] << 8 * i;
      this.pos_++;
    }
    return this.bit_end_pos_ > 0;
  }
  /**
   * Fills up the input ringbuffer by calling the input callback.
   *
   * Does nothing if there are at least 32 bytes present after current position.
   *
   * Returns 0 if either:
   *  - the input callback returned an error, or
   *  - there is no more input and the position is past the end of the stream.
   *
   * After encountering the end of the input stream, 32 additional zero bytes are
   * copied to the ringbuffer, therefore it is safe to call this function after
   * every 32 bytes of input is read.
   */
  readMoreInput() {
    if (this.bit_end_pos_ > 256) {
    } else if (this.eos_) {
      if (this.bit_pos_ > this.bit_end_pos_)
        throw new Error("Unexpected end of input " + this.bit_pos_ + " " + this.bit_end_pos_);
    } else {
      const dst = this.buf_ptr_;
      const bytes_read = this.input_.read(this.buf_, dst, BROTLI_READ_SIZE);
      if (bytes_read < 0) {
        throw new Error("Unexpected end of input");
      }
      if (bytes_read < BROTLI_READ_SIZE) {
        this.eos_ = 1;
        for (let p = 0; p < 32; p++)
          this.buf_[dst + bytes_read + p] = 0;
      }
      if (dst === 0) {
        for (let p = 0; p < 32; p++)
          this.buf_[(BROTLI_READ_SIZE << 1) + p] = this.buf_[p];
        this.buf_ptr_ = BROTLI_READ_SIZE;
      } else {
        this.buf_ptr_ = 0;
      }
      this.bit_end_pos_ += bytes_read << 3;
    }
  }
  /* Guarantees that there are at least 24 bits in the buffer. */
  fillBitWindow() {
    while (this.bit_pos_ >= 8) {
      this.val_ >>>= 8;
      this.val_ |= this.buf_[this.pos_ & BROTLI_IBUF_MASK] << 24;
      this.pos_++;
      this.bit_pos_ = this.bit_pos_ - 8 >>> 0;
      this.bit_end_pos_ = this.bit_end_pos_ - 8 >>> 0;
    }
  }
  /**
   * Reads the specified number of bits from Read Buffer.
   *
   * @param {number} n_bits
   * @returns {number}
   */
  readBits(n_bits) {
    if (32 - this.bit_pos_ < n_bits) this.fillBitWindow();
    const val = this.val_ >>> this.bit_pos_ & kBitMask[n_bits];
    this.bit_pos_ += n_bits;
    return val;
  }
};

// node_modules/hyparquet-compressors/src/brotli.huffman.js
var kDefaultCodeLength = 8;
var HUFFMAN_TABLE_BITS = 8;
var HUFFMAN_TABLE_MASK = 255;
var CODE_LENGTH_CODES = 18;
var kCodeLengthCodeOrder = new Uint8Array([
  1,
  2,
  3,
  4,
  0,
  5,
  17,
  6,
  16,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15
]);
var kMaxHuffmanTableSize = new Uint16Array([
  256,
  402,
  436,
  468,
  500,
  534,
  566,
  598,
  630,
  662,
  694,
  726,
  758,
  790,
  822,
  854,
  886,
  920,
  952,
  984,
  1016,
  1048,
  1080
]);
var HuffmanCode = class {
  /**
   * @param {number} bits
   * @param {number} value
   */
  constructor(bits2, value) {
    this.bits = bits2;
    this.value = value;
  }
};
var kCodeLengthRepeatCode = 16;
var MAX_LENGTH = 15;
function getNextKey(key, len) {
  let step = 1 << len - 1;
  while (key & step) {
    step >>= 1;
  }
  return (key & step - 1) + step;
}
function replicateValue(table, i, step, end, code) {
  do {
    end -= step;
    table[i + end] = new HuffmanCode(code.bits, code.value);
  } while (end > 0);
}
function nextTableBitSize(count, len, root_bits) {
  let left = 1 << len - root_bits;
  while (len < MAX_LENGTH) {
    left -= count[len];
    if (left <= 0) break;
    ++len;
    left <<= 1;
  }
  return len - root_bits;
}
function buildHuffmanTable(root_table, table, root_bits, code_lengths, code_lengths_size) {
  const start_table = table;
  const count = new Int32Array(MAX_LENGTH + 1);
  const offset = new Int32Array(MAX_LENGTH + 1);
  const sorted = new Int32Array(code_lengths_size);
  for (let i = 0; i < code_lengths_size; i++) {
    count[code_lengths[i]]++;
  }
  offset[1] = 0;
  for (let i = 1; i < MAX_LENGTH; i++) {
    offset[i + 1] = offset[i] + count[i];
  }
  for (let i = 0; i < code_lengths_size; i++) {
    if (code_lengths[i] !== 0) {
      sorted[offset[code_lengths[i]]++] = i;
    }
  }
  let table_bits = root_bits;
  let table_size = 1 << table_bits;
  let total_size = table_size;
  if (offset[MAX_LENGTH] === 1) {
    for (let key2 = 0; key2 < total_size; ++key2) {
      root_table[table + key2] = new HuffmanCode(0, sorted[0] & 65535);
    }
    return total_size;
  }
  let key = 0;
  let symbol = 0;
  for (let len = 1, step = 2; len <= root_bits; ++len, step <<= 1) {
    for (; count[len] > 0; --count[len]) {
      const code = new HuffmanCode(len & 255, sorted[symbol++] & 65535);
      replicateValue(root_table, table + key, step, table_size, code);
      key = getNextKey(key, len);
    }
  }
  const mask = total_size - 1;
  let low = -1;
  for (let len = root_bits + 1, step = 2; len <= MAX_LENGTH; ++len, step <<= 1) {
    for (; count[len] > 0; --count[len]) {
      if ((key & mask) !== low) {
        table += table_size;
        table_bits = nextTableBitSize(count, len, root_bits);
        table_size = 1 << table_bits;
        total_size += table_size;
        low = key & mask;
        root_table[start_table + low] = new HuffmanCode(table_bits + root_bits & 255, table - start_table - low & 65535);
      }
      const code = new HuffmanCode(len - root_bits & 255, sorted[symbol++] & 65535);
      replicateValue(root_table, table + (key >> root_bits), step, table_size, code);
      key = getNextKey(key, len);
    }
  }
  return total_size;
}
function readHuffmanCode(alphabet_size, tables, table, br) {
  const code_lengths = new Uint8Array(alphabet_size);
  br.readMoreInput();
  const simple_code_or_skip = br.readBits(2);
  if (simple_code_or_skip === 1) {
    let max_bits_counter = alphabet_size - 1;
    let max_bits = 0;
    const symbols = new Int32Array(4);
    const num_symbols = br.readBits(2) + 1;
    while (max_bits_counter) {
      max_bits_counter >>= 1;
      max_bits++;
    }
    for (let i = 0; i < num_symbols; i++) {
      symbols[i] = br.readBits(max_bits) % alphabet_size;
      code_lengths[symbols[i]] = 2;
    }
    code_lengths[symbols[0]] = 1;
    switch (num_symbols) {
      case 1:
        break;
      case 3:
        if (symbols[0] === symbols[1] || symbols[0] === symbols[2] || symbols[1] === symbols[2]) {
          throw new Error("[ReadHuffmanCode] invalid symbols");
        }
        break;
      case 2:
        if (symbols[0] === symbols[1]) {
          throw new Error("[ReadHuffmanCode] invalid symbols");
        }
        code_lengths[symbols[1]] = 1;
        break;
      case 4:
        if (symbols[0] === symbols[1] || symbols[0] === symbols[2] || symbols[0] === symbols[3] || symbols[1] === symbols[2] || symbols[1] === symbols[3] || symbols[2] === symbols[3]) {
          throw new Error("[ReadHuffmanCode] invalid symbols");
        }
        if (br.readBits(1)) {
          code_lengths[symbols[2]] = 3;
          code_lengths[symbols[3]] = 3;
        } else {
          code_lengths[symbols[0]] = 2;
        }
        break;
    }
  } else {
    const code_length_code_lengths = new Uint8Array(CODE_LENGTH_CODES);
    let space = 32;
    let num_codes = 0;
    const huff = [
      new HuffmanCode(2, 0),
      new HuffmanCode(2, 4),
      new HuffmanCode(2, 3),
      new HuffmanCode(3, 2),
      new HuffmanCode(2, 0),
      new HuffmanCode(2, 4),
      new HuffmanCode(2, 3),
      new HuffmanCode(4, 1),
      new HuffmanCode(2, 0),
      new HuffmanCode(2, 4),
      new HuffmanCode(2, 3),
      new HuffmanCode(3, 2),
      new HuffmanCode(2, 0),
      new HuffmanCode(2, 4),
      new HuffmanCode(2, 3),
      new HuffmanCode(4, 5)
    ];
    for (let i = simple_code_or_skip; i < CODE_LENGTH_CODES && space > 0; i++) {
      const code_len_idx = kCodeLengthCodeOrder[i];
      let p = 0;
      br.fillBitWindow();
      p += br.val_ >>> br.bit_pos_ & 15;
      br.bit_pos_ += huff[p].bits;
      const v = huff[p].value;
      code_length_code_lengths[code_len_idx] = v;
      if (v !== 0) {
        space -= 32 >> v;
        num_codes++;
      }
    }
    if (!(num_codes === 1 || space === 0))
      throw new Error("[ReadHuffmanCode] invalid num_codes or space");
    readHuffmanCodeLengths(code_length_code_lengths, alphabet_size, code_lengths, br);
  }
  const table_size = buildHuffmanTable(tables, table, HUFFMAN_TABLE_BITS, code_lengths, alphabet_size);
  if (!table_size) throw new Error("brotli BuildHuffmanTable failed");
  return table_size;
}
function readSymbol(table, index, br) {
  br.fillBitWindow();
  index += br.val_ >>> br.bit_pos_ & HUFFMAN_TABLE_MASK;
  const nbits = table[index].bits - HUFFMAN_TABLE_BITS;
  if (nbits > 0) {
    br.bit_pos_ += HUFFMAN_TABLE_BITS;
    index += table[index].value;
    index += br.val_ >>> br.bit_pos_ & (1 << nbits) - 1;
  }
  br.bit_pos_ += table[index].bits;
  return table[index].value;
}
function readHuffmanCodeLengths(code_length_code_lengths, num_symbols, code_lengths, br) {
  let symbol = 0;
  let prev_code_len = kDefaultCodeLength;
  let repeat = 0;
  let repeat_code_len = 0;
  let space = 32768;
  const table = [];
  for (let i = 0; i < 32; i++)
    table.push(new HuffmanCode(0, 0));
  buildHuffmanTable(table, 0, 5, code_length_code_lengths, CODE_LENGTH_CODES);
  while (symbol < num_symbols && space > 0) {
    let p = 0;
    br.readMoreInput();
    br.fillBitWindow();
    p += br.val_ >>> br.bit_pos_ & 31;
    br.bit_pos_ += table[p].bits;
    const code_len = table[p].value & 255;
    if (code_len < kCodeLengthRepeatCode) {
      repeat = 0;
      code_lengths[symbol++] = code_len;
      if (code_len !== 0) {
        prev_code_len = code_len;
        space -= 32768 >> code_len;
      }
    } else {
      const extra_bits = code_len - 14;
      let new_len = 0;
      if (code_len === kCodeLengthRepeatCode) {
        new_len = prev_code_len;
      }
      if (repeat_code_len !== new_len) {
        repeat = 0;
        repeat_code_len = new_len;
      }
      const old_repeat = repeat;
      if (repeat > 0) {
        repeat -= 2;
        repeat <<= extra_bits;
      }
      repeat += br.readBits(extra_bits) + 3;
      const repeat_delta = repeat - old_repeat;
      if (symbol + repeat_delta > num_symbols) {
        throw new Error("[ReadHuffmanCodeLengths] symbol + repeat_delta > num_symbols");
      }
      for (let x = 0; x < repeat_delta; x++)
        code_lengths[symbol + x] = repeat_code_len;
      symbol += repeat_delta;
      if (repeat_code_len !== 0) {
        space -= repeat_delta << 15 - repeat_code_len;
      }
    }
  }
  if (space !== 0) {
    throw new Error("[ReadHuffmanCodeLengths] space = " + space);
  }
  for (; symbol < num_symbols; symbol++)
    code_lengths[symbol] = 0;
}
var HuffmanTreeGroup = class {
  /**
   * Contains a collection of huffman trees with the same alphabet size.
   *
   * @param {number} alphabet_size
   * @param {number} num_htrees
   */
  constructor(alphabet_size, num_htrees) {
    this.alphabet_size = alphabet_size;
    this.num_htrees = num_htrees;
    this.codes = new Array(num_htrees + num_htrees * kMaxHuffmanTableSize[alphabet_size + 31 >>> 5]);
    this.htrees = new Uint32Array(num_htrees);
  }
  /**
   * @param {BrotliBitReader} br
   */
  decode(br) {
    let next = 0;
    for (let i = 0; i < this.num_htrees; i++) {
      this.htrees[i] = next;
      next += readHuffmanCode(this.alphabet_size, this.codes, next, br);
    }
  }
};

// node_modules/hyparquet-compressors/src/brotli.prefix.js
function prefix([offset, nbits]) {
  return { offset, nbits };
}
var kBlockLengthPrefixCode = [
  [1, 2],
  [5, 2],
  [9, 2],
  [13, 2],
  [17, 3],
  [25, 3],
  [33, 3],
  [41, 3],
  [49, 4],
  [65, 4],
  [81, 4],
  [97, 4],
  [113, 5],
  [145, 5],
  [177, 5],
  [209, 5],
  [241, 6],
  [305, 6],
  [369, 7],
  [497, 8],
  [753, 9],
  [1265, 10],
  [2289, 11],
  [4337, 12],
  [8433, 13],
  [16625, 24]
].map(prefix);
var kInsertLengthPrefixCode = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [4, 0],
  [5, 0],
  [6, 1],
  [8, 1],
  [10, 2],
  [14, 2],
  [18, 3],
  [26, 3],
  [34, 4],
  [50, 4],
  [66, 5],
  [98, 5],
  [130, 6],
  [194, 7],
  [322, 8],
  [578, 9],
  [1090, 10],
  [2114, 12],
  [6210, 14],
  [22594, 24]
].map(prefix);
var kCopyLengthPrefixCode = [
  [2, 0],
  [3, 0],
  [4, 0],
  [5, 0],
  [6, 0],
  [7, 0],
  [8, 0],
  [9, 0],
  [10, 1],
  [12, 1],
  [14, 2],
  [18, 2],
  [22, 3],
  [30, 3],
  [38, 4],
  [54, 4],
  [70, 5],
  [102, 5],
  [134, 6],
  [198, 7],
  [326, 8],
  [582, 9],
  [1094, 10],
  [2118, 24]
].map(prefix);
var kInsertRangeLut = [
  0,
  0,
  8,
  8,
  0,
  16,
  8,
  16,
  16
];
var kCopyRangeLut = [
  0,
  8,
  0,
  8,
  16,
  0,
  16,
  8,
  16
];

// node_modules/hyparquet-compressors/src/gzip.huffman.js
var HUFFMAN_MAX_TABLE_SIZE = 1080;
var fixedLengthExtraBits = new Uint8Array([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fixedDistanceExtraBits = new Uint8Array([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
function freb(eb, start) {
  const base = new Uint16Array(31);
  for (let i = 0; i < 31; i++) {
    base[i] = start += 1 << eb[i - 1];
  }
  const rev2 = new Int32Array(base[30]);
  for (let i = 1; i < 30; i++) {
    for (let j = base[i]; j < base[i + 1]; ++j) {
      rev2[j] = j - base[i] << 5 | i;
    }
  }
  return { base, rev: rev2 };
}
var { base: fixedLength, rev: revfl } = freb(fixedLengthExtraBits, 2);
fixedLength[28] = 258;
revfl[258] = 28;
var { base: fixedDistance } = freb(fixedDistanceExtraBits, 0);
var rev = new Uint16Array(32768);
for (let i = 0; i < 32768; i++) {
  let x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
function huffMap(cd, maxBits, r) {
  const l = new Uint16Array(maxBits);
  for (let i = 0; i < cd.length; i++) {
    if (cd[i]) ++l[cd[i] - 1];
  }
  const le = new Uint16Array(maxBits);
  for (let i = 1; i < maxBits; i++) {
    le[i] = le[i - 1] + l[i - 1] << 1;
  }
  let co;
  if (r) {
    co = new Uint16Array(1 << maxBits);
    const rvb = 15 - maxBits;
    for (let i = 0; i < cd.length; i++) {
      if (cd[i]) {
        const sv = i << 4 | cd[i];
        const freeBits = maxBits - cd[i];
        let startValue = le[cd[i] - 1]++ << freeBits;
        for (const endValue = startValue | (1 << freeBits) - 1; startValue <= endValue; startValue++) {
          co[rev[startValue] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new Uint16Array(cd.length);
    for (let i = 0; i < cd.length; i++) {
      if (cd[i]) {
        co[i] = rev[le[cd[i] - 1]++] >> 15 - cd[i];
      }
    }
  }
  return co;
}
var fixedLengthTree = new Uint8Array(288);
for (let i = 0; i < 144; i++) fixedLengthTree[i] = 8;
for (let i = 144; i < 256; i++) fixedLengthTree[i] = 9;
for (let i = 256; i < 280; i++) fixedLengthTree[i] = 7;
for (let i = 280; i < 288; i++) fixedLengthTree[i] = 8;
var fixedDistanceTree = new Uint8Array(32);
for (let i = 0; i < 32; i++) fixedDistanceTree[i] = 5;
var fixedLengthMap = /* @__PURE__ */ huffMap(fixedLengthTree, 9, 1);
var fixedDistanceMap = /* @__PURE__ */ huffMap(fixedDistanceTree, 5, 1);

// node_modules/hyparquet-compressors/src/brotli.blocks.js
function decodeBlockType(max_block_type, trees, tree_type, block_types, ringbuffers, indexes, br) {
  const ringbuffer = tree_type * 2;
  const index = tree_type;
  const type_code = readSymbol(trees, tree_type * HUFFMAN_MAX_TABLE_SIZE, br);
  let block_type;
  if (type_code === 0) {
    block_type = ringbuffers[ringbuffer + (indexes[index] & 1)];
  } else if (type_code === 1) {
    block_type = ringbuffers[ringbuffer + (indexes[index] - 1 & 1)] + 1;
  } else {
    block_type = type_code - 2;
  }
  if (block_type >= max_block_type) {
    block_type -= max_block_type;
  }
  block_types[tree_type] = block_type;
  ringbuffers[ringbuffer + (indexes[index] & 1)] = block_type;
  indexes[index]++;
}
function decodeMetaBlockLength(br) {
  const out = {
    meta_block_length: 0,
    input_end: 0,
    is_uncompressed: 0,
    is_metadata: false
  };
  out.input_end = br.readBits(1);
  if (out.input_end && br.readBits(1)) {
    return out;
  }
  const size_nibbles = br.readBits(2) + 4;
  if (size_nibbles === 7) {
    out.is_metadata = true;
    if (br.readBits(1) !== 0)
      throw new Error("Invalid reserved bit");
    const size_bytes = br.readBits(2);
    if (size_bytes === 0)
      return out;
    for (let i = 0; i < size_bytes; i++) {
      const next_byte = br.readBits(8);
      if (i + 1 === size_bytes && size_bytes > 1 && next_byte === 0)
        throw new Error("Invalid size byte");
      out.meta_block_length |= next_byte << i * 8;
    }
  } else {
    for (let i = 0; i < size_nibbles; i++) {
      const next_nibble = br.readBits(4);
      if (i + 1 === size_nibbles && size_nibbles > 4 && next_nibble === 0)
        throw new Error("Invalid size nibble");
      out.meta_block_length |= next_nibble << i * 4;
    }
  }
  out.meta_block_length++;
  if (!out.input_end && !out.is_metadata) {
    out.is_uncompressed = br.readBits(1);
  }
  return out;
}
function copyUncompressedBlockToOutput(output, len, pos, ringbuffer, ringbuffer_mask, br) {
  const rb_size = ringbuffer_mask + 1;
  let rb_pos = pos & ringbuffer_mask;
  let br_pos = br.pos_ & BrotliBitReader.IBUF_MASK;
  if (len < 8 || br.bit_pos_ + (len << 3) < br.bit_end_pos_) {
    while (len-- > 0) {
      br.readMoreInput();
      ringbuffer[rb_pos++] = br.readBits(8);
      if (rb_pos === rb_size) {
        output.write(ringbuffer, rb_size);
        rb_pos = 0;
      }
    }
    return;
  }
  if (br.bit_end_pos_ < 32) {
    throw new Error("copyUncompressedBlockToOutput: br.bit_end_pos_ < 32");
  }
  while (br.bit_pos_ < 32) {
    ringbuffer[rb_pos] = br.val_ >>> br.bit_pos_;
    br.bit_pos_ += 8;
    rb_pos++;
    len--;
  }
  let nbytes = br.bit_end_pos_ - br.bit_pos_ >> 3;
  if (br_pos + nbytes > BrotliBitReader.IBUF_MASK) {
    const tail = BrotliBitReader.IBUF_MASK + 1 - br_pos;
    for (let x = 0; x < tail; x++)
      ringbuffer[rb_pos + x] = br.buf_[br_pos + x];
    nbytes -= tail;
    rb_pos += tail;
    len -= tail;
    br_pos = 0;
  }
  for (let x = 0; x < nbytes; x++)
    ringbuffer[rb_pos + x] = br.buf_[br_pos + x];
  rb_pos += nbytes;
  len -= nbytes;
  if (rb_pos >= rb_size) {
    output.write(ringbuffer, rb_size);
    rb_pos -= rb_size;
    for (let x = 0; x < rb_pos; x++)
      ringbuffer[x] = ringbuffer[rb_size + x];
  }
  while (rb_pos + len >= rb_size) {
    nbytes = rb_size - rb_pos;
    if (br.input_.read(ringbuffer, rb_pos, nbytes) < nbytes) {
      throw new Error("copyUncompressedBlockToOutput: not enough bytes");
    }
    output.write(ringbuffer, rb_size);
    len -= nbytes;
    rb_pos = 0;
  }
  if (br.input_.read(ringbuffer, rb_pos, len) < len) {
    throw new Error("copyUncompressedBlockToOutput: not enough bytes");
  }
  br.reset();
}
function decodeVarLenUint8(br) {
  if (br.readBits(1)) {
    const nbits = br.readBits(3);
    if (nbits === 0) {
      return 1;
    } else {
      return br.readBits(nbits) + (1 << nbits);
    }
  }
  return 0;
}
function decodeWindowBits(br) {
  if (br.readBits(1) === 0) return 16;
  let n = br.readBits(3);
  if (n > 0) return 17 + n;
  n = br.readBits(3);
  if (n > 0) return 8 + n;
  return 17;
}
function jumpToByteBoundary(br) {
  const new_bit_pos = br.bit_pos_ + 7 & ~7;
  return !br.readBits(new_bit_pos - br.bit_pos_);
}
function readBlockLength(table, index, br) {
  const code = readSymbol(table, index, br);
  const { offset, nbits } = kBlockLengthPrefixCode[code];
  return offset + br.readBits(nbits);
}

// node_modules/hyparquet-compressors/src/brotli.context.js
var lookup = new Uint8Array([
  /* CONTEXT_UTF8, last byte. */
  /* ASCII range. */
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  4,
  4,
  0,
  0,
  4,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  8,
  12,
  16,
  12,
  12,
  20,
  12,
  16,
  24,
  28,
  12,
  12,
  32,
  12,
  36,
  12,
  44,
  44,
  44,
  44,
  44,
  44,
  44,
  44,
  44,
  44,
  32,
  32,
  24,
  40,
  28,
  12,
  12,
  48,
  52,
  52,
  52,
  48,
  52,
  52,
  52,
  48,
  52,
  52,
  52,
  52,
  52,
  48,
  52,
  52,
  52,
  52,
  52,
  48,
  52,
  52,
  52,
  52,
  52,
  24,
  12,
  28,
  12,
  12,
  12,
  56,
  60,
  60,
  60,
  56,
  60,
  60,
  60,
  56,
  60,
  60,
  60,
  60,
  60,
  56,
  60,
  60,
  60,
  60,
  60,
  56,
  60,
  60,
  60,
  60,
  60,
  24,
  12,
  28,
  12,
  0,
  /* UTF8 continuation byte range. */
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  0,
  1,
  /* UTF8 lead byte range. */
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  2,
  3,
  /* CONTEXT_UTF8 second last byte. */
  /* ASCII range. */
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  1,
  1,
  1,
  1,
  1,
  1,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  1,
  1,
  1,
  1,
  0,
  /* UTF8 continuation byte range. */
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  /* UTF8 lead byte range. */
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  /* CONTEXT_SIGNED, second last byte. */
  0,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  5,
  6,
  6,
  6,
  6,
  6,
  6,
  6,
  6,
  6,
  6,
  6,
  6,
  6,
  6,
  6,
  7,
  /* CONTEXT_SIGNED, last byte, same as the above values shifted by 3 bits. */
  0,
  8,
  8,
  8,
  8,
  8,
  8,
  8,
  8,
  8,
  8,
  8,
  8,
  8,
  8,
  8,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  24,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  32,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  40,
  48,
  48,
  48,
  48,
  48,
  48,
  48,
  48,
  48,
  48,
  48,
  48,
  48,
  48,
  48,
  56,
  /* CONTEXT_LSB6, last byte. */
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  16,
  17,
  18,
  19,
  20,
  21,
  22,
  23,
  24,
  25,
  26,
  27,
  28,
  29,
  30,
  31,
  32,
  33,
  34,
  35,
  36,
  37,
  38,
  39,
  40,
  41,
  42,
  43,
  44,
  45,
  46,
  47,
  48,
  49,
  50,
  51,
  52,
  53,
  54,
  55,
  56,
  57,
  58,
  59,
  60,
  61,
  62,
  63,
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  16,
  17,
  18,
  19,
  20,
  21,
  22,
  23,
  24,
  25,
  26,
  27,
  28,
  29,
  30,
  31,
  32,
  33,
  34,
  35,
  36,
  37,
  38,
  39,
  40,
  41,
  42,
  43,
  44,
  45,
  46,
  47,
  48,
  49,
  50,
  51,
  52,
  53,
  54,
  55,
  56,
  57,
  58,
  59,
  60,
  61,
  62,
  63,
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  16,
  17,
  18,
  19,
  20,
  21,
  22,
  23,
  24,
  25,
  26,
  27,
  28,
  29,
  30,
  31,
  32,
  33,
  34,
  35,
  36,
  37,
  38,
  39,
  40,
  41,
  42,
  43,
  44,
  45,
  46,
  47,
  48,
  49,
  50,
  51,
  52,
  53,
  54,
  55,
  56,
  57,
  58,
  59,
  60,
  61,
  62,
  63,
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  16,
  17,
  18,
  19,
  20,
  21,
  22,
  23,
  24,
  25,
  26,
  27,
  28,
  29,
  30,
  31,
  32,
  33,
  34,
  35,
  36,
  37,
  38,
  39,
  40,
  41,
  42,
  43,
  44,
  45,
  46,
  47,
  48,
  49,
  50,
  51,
  52,
  53,
  54,
  55,
  56,
  57,
  58,
  59,
  60,
  61,
  62,
  63,
  /* CONTEXT_MSB6, last byte. */
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  6,
  6,
  6,
  6,
  7,
  7,
  7,
  7,
  8,
  8,
  8,
  8,
  9,
  9,
  9,
  9,
  10,
  10,
  10,
  10,
  11,
  11,
  11,
  11,
  12,
  12,
  12,
  12,
  13,
  13,
  13,
  13,
  14,
  14,
  14,
  14,
  15,
  15,
  15,
  15,
  16,
  16,
  16,
  16,
  17,
  17,
  17,
  17,
  18,
  18,
  18,
  18,
  19,
  19,
  19,
  19,
  20,
  20,
  20,
  20,
  21,
  21,
  21,
  21,
  22,
  22,
  22,
  22,
  23,
  23,
  23,
  23,
  24,
  24,
  24,
  24,
  25,
  25,
  25,
  25,
  26,
  26,
  26,
  26,
  27,
  27,
  27,
  27,
  28,
  28,
  28,
  28,
  29,
  29,
  29,
  29,
  30,
  30,
  30,
  30,
  31,
  31,
  31,
  31,
  32,
  32,
  32,
  32,
  33,
  33,
  33,
  33,
  34,
  34,
  34,
  34,
  35,
  35,
  35,
  35,
  36,
  36,
  36,
  36,
  37,
  37,
  37,
  37,
  38,
  38,
  38,
  38,
  39,
  39,
  39,
  39,
  40,
  40,
  40,
  40,
  41,
  41,
  41,
  41,
  42,
  42,
  42,
  42,
  43,
  43,
  43,
  43,
  44,
  44,
  44,
  44,
  45,
  45,
  45,
  45,
  46,
  46,
  46,
  46,
  47,
  47,
  47,
  47,
  48,
  48,
  48,
  48,
  49,
  49,
  49,
  49,
  50,
  50,
  50,
  50,
  51,
  51,
  51,
  51,
  52,
  52,
  52,
  52,
  53,
  53,
  53,
  53,
  54,
  54,
  54,
  54,
  55,
  55,
  55,
  55,
  56,
  56,
  56,
  56,
  57,
  57,
  57,
  57,
  58,
  58,
  58,
  58,
  59,
  59,
  59,
  59,
  60,
  60,
  60,
  60,
  61,
  61,
  61,
  61,
  62,
  62,
  62,
  62,
  63,
  63,
  63,
  63,
  /* CONTEXT_{M,L}SB6, second last byte, */
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0
]);
var lookupOffsets = new Uint16Array([
  /* CONTEXT_LSB6 */
  1024,
  1536,
  /* CONTEXT_MSB6 */
  1280,
  1536,
  /* CONTEXT_UTF8 */
  0,
  256,
  /* CONTEXT_SIGNED */
  768,
  512
]);

// node_modules/hyparquet-compressors/src/brotli.contextmap.js
function decodeContextMap(context_map_size, br) {
  let max_run_length_prefix = 0;
  br.readMoreInput();
  const num_htrees = decodeVarLenUint8(br) + 1;
  const context_map = new Uint8Array(context_map_size);
  if (num_htrees <= 1) {
    return [num_htrees, context_map];
  }
  const use_rle_for_zeros = br.readBits(1);
  if (use_rle_for_zeros) {
    max_run_length_prefix = br.readBits(4) + 1;
  }
  const table = [];
  for (let i = 0; i < HUFFMAN_MAX_TABLE_SIZE; i++) {
    table[i] = new HuffmanCode(0, 0);
  }
  readHuffmanCode(num_htrees + max_run_length_prefix, table, 0, br);
  for (let i = 0; i < context_map_size; ) {
    br.readMoreInput();
    const code = readSymbol(table, 0, br);
    if (code === 0) {
      context_map[i] = 0;
      i++;
    } else if (code <= max_run_length_prefix) {
      let reps = 1 + (1 << code) + br.readBits(code);
      while (--reps) {
        if (i >= context_map_size) {
          throw new Error("[DecodeContextMap] i >= context_map_size");
        }
        context_map[i] = 0;
        i++;
      }
    } else {
      context_map[i] = code - max_run_length_prefix;
      i++;
    }
  }
  if (br.readBits(1)) {
    inverseMoveToFrontTransform(context_map, context_map_size);
  }
  return [num_htrees, context_map];
}
function moveToFront(v, index) {
  const value = v[index];
  for (let i = index; i; i--) v[i] = v[i - 1];
  v[0] = value;
}
function inverseMoveToFrontTransform(v, v_len) {
  const mtf = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    mtf[i] = i;
  }
  for (let i = 0; i < v_len; i++) {
    const index = v[i];
    v[i] = mtf[index];
    if (index) moveToFront(mtf, index);
  }
}

// node_modules/hyparquet-compressors/src/brotli.streams.js
var BrotliInput = class {
  /**
   * @param {Uint8Array} buffer
   */
  constructor(buffer) {
    this.buffer = buffer;
    this.pos = 0;
  }
  /**
   * @param {Uint8Array} buf
   * @param {number} i
   * @param {number} count
   * @returns {number}
   */
  read(buf, i, count) {
    if (this.pos + count > this.buffer.length) {
      count = this.buffer.length - this.pos;
    }
    for (let p = 0; p < count; p++)
      buf[i + p] = this.buffer[this.pos + p];
    this.pos += count;
    return count;
  }
};
var BrotliOutput = class {
  /**
   * @param {Uint8Array} buf
   */
  constructor(buf) {
    this.buffer = buf;
    this.pos = 0;
  }
  /**
   * @param {Uint8Array} buf
   * @param {number} count
   * @returns {number}
   */
  write(buf, count) {
    if (this.pos + count > this.buffer.length) throw new Error("brotli output buffer is not large enough");
    this.buffer.set(buf.subarray(0, count), this.pos);
    this.pos += count;
    return count;
  }
};

// node_modules/hyparquet-compressors/src/gzip.js
var codeLengthIndexMap = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
function bits(input, pos, mask) {
  const o2 = pos / 8 | 0;
  return (input[o2] | input[o2 + 1] << 8) >> (pos & 7) & mask;
}
function bits16(d, p) {
  const o2 = p / 8 | 0;
  return (d[o2] | d[o2 + 1] << 8 | d[o2 + 2] << 16) >> (p & 7);
}
function shft(p) {
  return (p + 7) / 8 | 0;
}
function gzipStart(input, i) {
  if (input[i] !== 31 || input[i + 1] !== 139 || input[i + 2] !== 8) return i;
  const flag = input[i + 3];
  i += 10;
  if (flag & 4) i += (input[i] | input[i + 1] << 8) + 2;
  for (let zs = (flag >> 3 & 1) + (flag >> 4 & 1); zs > 0; zs -= Number(!input[i++])) ;
  return i + (flag & 2);
}
function gunzip(input, output, inputIndex = 0, outputIndex = 0) {
  let out = output ?? new Uint8Array(1024);
  const totalBits = input.length * 8;
  function ensureSize(length) {
    if (!output && length > out.length) {
      const old = out;
      out = new Uint8Array(Math.max(old.length * 2, length));
      out.set(old);
    }
  }
  ensureSize(outputIndex);
  while (inputIndex < input.length) {
    const payloadStart = gzipStart(input, inputIndex);
    const isGzip = payloadStart > inputIndex;
    if (isGzip && payloadStart >= input.length - 8) throw new Error("unexpected EOF");
    let pos = payloadStart * 8;
    let final = 0;
    let lengthBits = 0;
    let distBits = 0;
    let lengthMap;
    let distMap;
    do {
      if (!lengthMap) {
        final = bits(input, pos, 1);
        const type = bits(input, pos + 1, 3);
        pos += 3;
        if (!type) {
          const s = shft(pos) + 4;
          const l = input[s - 4] | input[s - 3] << 8;
          const t = s + l;
          if (t > input.length) throw new Error("unexpected EOF");
          ensureSize(outputIndex + l);
          out.set(input.subarray(s, t), outputIndex);
          outputIndex += l;
          pos = t * 8;
          continue;
        } else if (type === 1) {
          lengthMap = fixedLengthMap;
          distMap = fixedDistanceMap;
          lengthBits = 9;
          distBits = 5;
        } else if (type === 2) {
          const hLiteral = bits(input, pos, 31) + 257;
          const hcLengths = bits(input, pos + 10, 15) + 4;
          const tl = hLiteral + bits(input, pos + 5, 31) + 1;
          pos += 14;
          const lengthDistanceTree = new Uint8Array(tl);
          const codeLengthTree = new Uint8Array(19);
          for (let i = 0; i < hcLengths; ++i) {
            codeLengthTree[codeLengthIndexMap[i]] = bits(input, pos + i * 3, 7);
          }
          pos += hcLengths * 3;
          const codeLengthBits = Math.max(...codeLengthTree);
          const clbMask = (1 << codeLengthBits) - 1;
          const codeLengthMap = huffMap(codeLengthTree, codeLengthBits, 1);
          for (let i = 0; i < tl; ) {
            const r = codeLengthMap[bits(input, pos, clbMask)];
            pos += r & 15;
            const symbol = r >> 4;
            if (symbol < 16) {
              lengthDistanceTree[i++] = symbol;
            } else {
              let copy = 0;
              let n = 0;
              if (symbol === 16) {
                n = 3 + bits(input, pos, 3);
                pos += 2;
                copy = lengthDistanceTree[i - 1];
              } else if (symbol === 17) {
                n = 3 + bits(input, pos, 7);
                pos += 3;
              } else if (symbol === 18) {
                n = 11 + bits(input, pos, 127);
                pos += 7;
              }
              while (n--) lengthDistanceTree[i++] = copy;
            }
          }
          const lengthTree = lengthDistanceTree.subarray(0, hLiteral);
          const distanceTree = lengthDistanceTree.subarray(hLiteral);
          lengthBits = Math.max(...lengthTree);
          distBits = Math.max(...distanceTree);
          lengthMap = huffMap(lengthTree, lengthBits, 1);
          distMap = huffMap(distanceTree, distBits, 1);
        } else throw new Error("invalid block type");
        if (pos > totalBits) throw new Error("unexpected EOF");
      }
      const lms = (1 << lengthBits) - 1;
      const dms = (1 << distBits) - 1;
      for (; ; ) {
        const code = lengthMap[bits16(input, pos) & lms];
        const sym = code >> 4;
        pos += code & 15;
        if (pos > totalBits) throw new Error("unexpected EOF");
        if (!code) throw new Error("invalid length/literal");
        if (sym < 256) {
          if (outputIndex >= out.length) ensureSize(outputIndex + 1);
          out[outputIndex++] = sym;
        } else if (sym === 256) {
          lengthMap = void 0;
          break;
        } else {
          let add = sym - 254;
          if (sym > 264) {
            const index = sym - 257;
            const b = fixedLengthExtraBits[index];
            add = bits(input, pos, (1 << b) - 1) + fixedLength[index];
            pos += b;
          }
          if (!distMap) throw new Error("invalid distance map");
          const d = distMap[bits16(input, pos) & dms];
          const dsym = d >> 4;
          if (!d) throw new Error("invalid distance");
          pos += d & 15;
          let dt = fixedDistance[dsym];
          if (dsym > 3) {
            const b = fixedDistanceExtraBits[dsym];
            dt += bits16(input, pos) & (1 << b) - 1;
            pos += b;
          }
          if (pos > totalBits) throw new Error("unexpected EOF");
          const end = outputIndex + add;
          if (outputIndex < dt) throw new Error("unexpected dictionary case");
          ensureSize(end);
          for (; outputIndex < end; outputIndex++) out[outputIndex] = out[outputIndex - dt];
        }
      }
    } while (!final);
    if (!isGzip) break;
    const footerEnd = shft(pos) + 8;
    if (footerEnd > input.length) throw new Error("unexpected EOF");
    inputIndex = footerEnd;
    if (output && outputIndex >= out.length) break;
    if (gzipStart(input, inputIndex) === inputIndex) break;
  }
  if (!output) return out.subarray(0, outputIndex);
  return out;
}

// node_modules/hyparquet-compressors/src/brotli.dictionary.js
var dictionaryGz64 = `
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
XH/9kw/e+uTa937x6JlPn7j+86ee/PnpG7e/+yefvfzM7ddetBc/+977t3/83mcf/PknV4/fPvfq7e+/
+cm7P/z0/F/84uwzn7154uc/PvHp69//9I9/+Ml7P7r9/IXbz57/9Pqf3r7y5GdvX/vs+KlPn/7LT0+9
8en505+dP/PZ+eufPnP99jtvffripU+vnrz9J+duf/+GtefTZ37wyfU37JVPT7/+6bnXfv79lz678vTt
v3jV/v25Pc73HsfFP3j59ok3rc0BJ2xs7t08Zz7DAKYbJnK5UgK2jQzJmCC4augYsG4CCZp91RPMCbYW
8rY2w92psSU9JsJr5eZ15HTJPhdaiJXaqRIg7wbBWKEHHX5adwdhvA2PhJOVkIQAXgHUR5kUgqH6MGbJ
Tde53MIZEy6yqT3ANRAzmtC71THhd+I63zxX1ps3X4Z9ESjZchjwqiFzLkBagm7Pm5oZd/Ona2Dpo0SW
Y7IEIhOZVrcgTg4z9eUeatU7/9w2XQdQNR4xq0vb/pGqKBvnbA8aB2VF1VrreWvMzZdXR+KVEBjpfVg7
ksxeQS+zV7Fw2NR4Ckd5E65GGF/Zc94LlRfsBWghULUSXnoJFac+6hn2H7HmV49EANm8/B5nSxkwvsbN
MkyBIZCVfSDxXmYmA5BcYsTQZk6SrdK/FWjBJmCS0fODJopqn2RJ7A+85DaKjp9kYWwVBb/Kf1/lu5f5
1gV+7ImoRK4i5Sf+9vSf+1v4/Bv89zVW7L4W11FV8mv88HNxneNshm76GptxJr5+ultDqWKw2ngJcDTp
wt++epL1y8/wM+f5+2n+/jN+/QKLo1/li6ejSRejbLnu/njc4kJUDb8Sb1lLXuArF3k7Nen5uJeKlL/B
eurHvan45Ud8imd4R/XYxahQ/gILnD8Vdcpf4/9Oq846r6BOuBL1zk/xuz/gTc/FXX4Q5d7Vkxeyeu0a
uKeiSDwHzvvZOuqElznHWy95b+MBv8NC7M9HJ5yKe/0gCrefZm+kausvRUed5IfVnu/FTc9Hj6nlN2LQ
7c+no0r9j+Je34su0gVVEv4Dvqjevsi+0nx4IwZaj6O5eiN69Tg74Q027wxbq68/EQ17HK97XXnNZ81V
jc5TbO25KGN/IZ7iRZ8q3s/n/bnw7ln++2I84Ktxr+Ns/7Woaq9G/jj+1IdP8JG1gk7zxTRbTkfzXmOb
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
+y++LtIcOB5PrcLur8W9XuSTnkS9eG//1agFf7V95DRv/Qrsf3z+xayvLscKusrLnon+POMF7ts2q69+
GCXUL7bP5b16nO15Ij7P5uHKp9nmC+zJk+yli+3Y+Tq6EaXkH8/2jcvx+pl2DqvfMMfeiK9ci8/rM1dj
nV5j807zk5pvmv8vRZ+cjkG5EnNAbb7iDda4t3M19eETsd6f5NWuRJ+8lu0Px7NnzPYcf6LoUtw3tecC
q9WnfYb3xdXOZ/Mnzc/jMUsv8y0WsvfxeiGbY6dizrzKm6a1prXwwvT+eZzf0lo7z2f/IK6j+a9N/vnp
Pf9afOa1bM5oYl/M9oGfRZ+8ETv5ad+j8JXz0bAf8InS9S/ECnqv7Qe89Xi8dTZG/EyMAluibmnX+wtT
e0U7uLHWfJ5f9odN+4P/qbHQ3HuG1+e08V36QnvG+fOmfj7FP6/yM29EI5/zZ/TPXI0Bupg94xPx7wu8
wmW+/k52Vl7w72Lf0Hn3ahp3qkVDF/tpKiS/TT3pR5Pq86Vb74Ri88cnoC798Sm+foWKyK1Ws5SUT926
SDXvpAOeFJZfzzSW37QrvAldcOhphzI4Xp3SEH9Myti438cn/V7hAVNVmrrXev0NtMnVpi+46jh+P4fP
+jXPfXySV1J73qLudVzzdXvvFBSp7TpX/fNQ6H6cn4K+9ROhUU4V6VeSNvlbt37Cp4DW+Jnsvk9Sn5tt
c4VzKVJfomq3FL+hzX0Kz88+DWXst6hv/rj0xqVdTR3xS9Sf1uuPUsX8rPfb43zKM1KsvnUWz4/r8NUr
1Et/mq9Dxfws+iB9lxrdrtd9ht94068v3XK1B9d+x5/xvM2Dp29d4hXfSnrdP8v+vUwFbe/zVuvcZkbb
J+ehh+7j/oara7fa8U/E62lMoe99DXMvxiKe8dZraI36wa7qiuPWX49TuTzUvWNcMPPe8vnzpv32JK+M
+X/d/oJO+mW2IObGGSq+n/W2XcXrjCsi8ge3vS0nisj/3gxmJm1wx55SUmN9PPToZb99h3LTEVam+DDY
eIPN2R1MhkivZQIUDyJ7KqK1Wg9Xx5secZzPscE5Jr9Z+hwSs81tZ2JWwHlAB8Fztq2eUu1y1p1U5D20
NMlAP4KSuvP2TyeERIdKtYd8IsJh9yO/s7oxhuyJyBae+d3L5F9kZhhkjzDs1hBlrT2hkWEgvrgWIHQy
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`;
var dictionary;
function getDictionary() {
  if (!dictionary) {
    dictionary = new Uint8Array(122784);
    const gzipString = atob(dictionaryGz64);
    const gzipBytes = new Uint8Array(gzipString.length);
    for (let i = 0; i < gzipString.length; i++) {
      gzipBytes[i] = gzipString.charCodeAt(i);
    }
    gunzip(gzipBytes, dictionary);
  }
  return dictionary;
}

// node_modules/hyparquet-compressors/src/brotli.transform.js
var kIdentity = 0;
var kOmitLast1 = 1;
var kOmitLast2 = 2;
var kOmitLast3 = 3;
var kOmitLast4 = 4;
var kOmitLast5 = 5;
var kOmitLast6 = 6;
var kOmitLast7 = 7;
var kOmitLast8 = 8;
var kOmitLast9 = 9;
var kUppercaseFirst = 10;
var kUppercaseAll = 11;
var kOmitFirst1 = 12;
var kOmitFirst2 = 13;
var kOmitFirst3 = 14;
var kOmitFirst4 = 15;
var kOmitFirst5 = 16;
var kOmitFirst6 = 17;
var kOmitFirst7 = 18;
var kOmitFirst9 = 20;
var Transform = class {
  /**
   * @param {string} prefix
   * @param {number} transform
   * @param {string} suffix
   */
  constructor(prefix2, transform, suffix) {
    this.prefix = new Uint8Array(prefix2.length);
    this.transform = transform;
    this.suffix = new Uint8Array(suffix.length);
    for (let i = 0; i < prefix2.length; i++) this.prefix[i] = prefix2.charCodeAt(i);
    for (let i = 0; i < suffix.length; i++) this.suffix[i] = suffix.charCodeAt(i);
  }
};
var kTransforms = [
  new Transform("", kIdentity, ""),
  new Transform("", kIdentity, " "),
  new Transform(" ", kIdentity, " "),
  new Transform("", kOmitFirst1, ""),
  new Transform("", kUppercaseFirst, " "),
  new Transform("", kIdentity, " the "),
  new Transform(" ", kIdentity, ""),
  new Transform("s ", kIdentity, " "),
  new Transform("", kIdentity, " of "),
  new Transform("", kUppercaseFirst, ""),
  new Transform("", kIdentity, " and "),
  new Transform("", kOmitFirst2, ""),
  new Transform("", kOmitLast1, ""),
  new Transform(", ", kIdentity, " "),
  new Transform("", kIdentity, ", "),
  new Transform(" ", kUppercaseFirst, " "),
  new Transform("", kIdentity, " in "),
  new Transform("", kIdentity, " to "),
  new Transform("e ", kIdentity, " "),
  new Transform("", kIdentity, '"'),
  new Transform("", kIdentity, "."),
  new Transform("", kIdentity, '">'),
  new Transform("", kIdentity, "\n"),
  new Transform("", kOmitLast3, ""),
  new Transform("", kIdentity, "]"),
  new Transform("", kIdentity, " for "),
  new Transform("", kOmitFirst3, ""),
  new Transform("", kOmitLast2, ""),
  new Transform("", kIdentity, " a "),
  new Transform("", kIdentity, " that "),
  new Transform(" ", kUppercaseFirst, ""),
  new Transform("", kIdentity, ". "),
  new Transform(".", kIdentity, ""),
  new Transform(" ", kIdentity, ", "),
  new Transform("", kOmitFirst4, ""),
  new Transform("", kIdentity, " with "),
  new Transform("", kIdentity, "'"),
  new Transform("", kIdentity, " from "),
  new Transform("", kIdentity, " by "),
  new Transform("", kOmitFirst5, ""),
  new Transform("", kOmitFirst6, ""),
  new Transform(" the ", kIdentity, ""),
  new Transform("", kOmitLast4, ""),
  new Transform("", kIdentity, ". The "),
  new Transform("", kUppercaseAll, ""),
  new Transform("", kIdentity, " on "),
  new Transform("", kIdentity, " as "),
  new Transform("", kIdentity, " is "),
  new Transform("", kOmitLast7, ""),
  new Transform("", kOmitLast1, "ing "),
  new Transform("", kIdentity, "\n	"),
  new Transform("", kIdentity, ":"),
  new Transform(" ", kIdentity, ". "),
  new Transform("", kIdentity, "ed "),
  new Transform("", kOmitFirst9, ""),
  new Transform("", kOmitFirst7, ""),
  new Transform("", kOmitLast6, ""),
  new Transform("", kIdentity, "("),
  new Transform("", kUppercaseFirst, ", "),
  new Transform("", kOmitLast8, ""),
  new Transform("", kIdentity, " at "),
  new Transform("", kIdentity, "ly "),
  new Transform(" the ", kIdentity, " of "),
  new Transform("", kOmitLast5, ""),
  new Transform("", kOmitLast9, ""),
  new Transform(" ", kUppercaseFirst, ", "),
  new Transform("", kUppercaseFirst, '"'),
  new Transform(".", kIdentity, "("),
  new Transform("", kUppercaseAll, " "),
  new Transform("", kUppercaseFirst, '">'),
  new Transform("", kIdentity, '="'),
  new Transform(" ", kIdentity, "."),
  new Transform(".com/", kIdentity, ""),
  new Transform(" the ", kIdentity, " of the "),
  new Transform("", kUppercaseFirst, "'"),
  new Transform("", kIdentity, ". This "),
  new Transform("", kIdentity, ","),
  new Transform(".", kIdentity, " "),
  new Transform("", kUppercaseFirst, "("),
  new Transform("", kUppercaseFirst, "."),
  new Transform("", kIdentity, " not "),
  new Transform(" ", kIdentity, '="'),
  new Transform("", kIdentity, "er "),
  new Transform(" ", kUppercaseAll, " "),
  new Transform("", kIdentity, "al "),
  new Transform(" ", kUppercaseAll, ""),
  new Transform("", kIdentity, "='"),
  new Transform("", kUppercaseAll, '"'),
  new Transform("", kUppercaseFirst, ". "),
  new Transform(" ", kIdentity, "("),
  new Transform("", kIdentity, "ful "),
  new Transform(" ", kUppercaseFirst, ". "),
  new Transform("", kIdentity, "ive "),
  new Transform("", kIdentity, "less "),
  new Transform("", kUppercaseAll, "'"),
  new Transform("", kIdentity, "est "),
  new Transform(" ", kUppercaseFirst, "."),
  new Transform("", kUppercaseAll, '">'),
  new Transform(" ", kIdentity, "='"),
  new Transform("", kUppercaseFirst, ","),
  new Transform("", kIdentity, "ize "),
  new Transform("", kUppercaseAll, "."),
  new Transform("\xC2\xA0", kIdentity, ""),
  new Transform(" ", kIdentity, ","),
  new Transform("", kUppercaseFirst, '="'),
  new Transform("", kUppercaseAll, '="'),
  new Transform("", kIdentity, "ous "),
  new Transform("", kUppercaseAll, ", "),
  new Transform("", kUppercaseFirst, "='"),
  new Transform(" ", kUppercaseFirst, ","),
  new Transform(" ", kUppercaseAll, '="'),
  new Transform(" ", kUppercaseAll, ", "),
  new Transform("", kUppercaseAll, ","),
  new Transform("", kUppercaseAll, "("),
  new Transform("", kUppercaseAll, ". "),
  new Transform(" ", kUppercaseAll, "."),
  new Transform("", kUppercaseAll, "='"),
  new Transform(" ", kUppercaseAll, ". "),
  new Transform(" ", kUppercaseFirst, '="'),
  new Transform(" ", kUppercaseAll, "='"),
  new Transform(" ", kUppercaseFirst, "='")
];
var kNumTransforms = kTransforms.length;
function ToUpperCase(p, i) {
  if (p[i] < 192) {
    if (p[i] >= 97 && p[i] <= 122) {
      p[i] ^= 32;
    }
    return 1;
  }
  if (p[i] < 224) {
    p[i + 1] ^= 32;
    return 2;
  }
  p[i + 2] ^= 5;
  return 3;
}
function transformDictionaryWord(dst, idx, word2, len, transform) {
  const dictionary2 = getDictionary();
  const { prefix: prefix2 } = kTransforms[transform];
  const { suffix } = kTransforms[transform];
  const t = kTransforms[transform].transform;
  let skip2 = t < kOmitFirst1 ? 0 : t - (kOmitFirst1 - 1);
  const start_idx = idx;
  if (skip2 > len) skip2 = len;
  let prefix_pos = 0;
  while (prefix_pos < prefix2.length) {
    dst[idx++] = prefix2[prefix_pos++];
  }
  word2 += skip2;
  len -= skip2;
  if (t <= kOmitLast9) len -= t;
  for (let i = 0; i < len; i++) {
    dst[idx++] = dictionary2[word2 + i];
  }
  let uppercase = idx - len;
  if (t === kUppercaseFirst) {
    ToUpperCase(dst, uppercase);
  } else if (t === kUppercaseAll) {
    while (len > 0) {
      const step = ToUpperCase(dst, uppercase);
      uppercase += step;
      len -= step;
    }
  }
  let suffix_pos = 0;
  while (suffix_pos < suffix.length) {
    dst[idx++] = suffix[suffix_pos++];
  }
  return idx - start_idx;
}

// node_modules/hyparquet-compressors/src/brotli.js
var kNumLiteralCodes = 256;
var kNumInsertAndCopyCodes = 704;
var kNumBlockLengthCodes = 26;
var kLiteralContextBits = 6;
var kDistanceContextBits = 2;
var NUM_DISTANCE_SHORT_CODES = 16;
var kDistanceShortCodeIndexOffset = new Uint8Array([
  3,
  2,
  1,
  0,
  3,
  3,
  3,
  3,
  3,
  3,
  2,
  2,
  2,
  2,
  2,
  2
]);
var kDistanceShortCodeValueOffset = new Int8Array([
  0,
  0,
  0,
  0,
  -1,
  1,
  -2,
  2,
  -3,
  3,
  -1,
  1,
  -2,
  2,
  -3,
  3
]);
var offsetsByLength = new Uint32Array([
  0,
  0,
  0,
  0,
  0,
  4096,
  9216,
  21504,
  35840,
  44032,
  53248,
  63488,
  74752,
  87040,
  93696,
  100864,
  104704,
  106752,
  108928,
  113536,
  115968,
  118528,
  119872,
  121280,
  122016
]);
var sizeBitsByLength = new Uint8Array([
  0,
  0,
  0,
  0,
  10,
  10,
  11,
  11,
  10,
  10,
  10,
  10,
  10,
  9,
  9,
  8,
  7,
  7,
  8,
  7,
  7,
  6,
  6,
  5,
  5
]);
var minDictionaryWordLength = 4;
var maxDictionaryWordLength = 24;
function decompressBrotli(input, outputLength) {
  const output = new Uint8Array(outputLength);
  const brotliInput = new BrotliInput(input);
  const brotliOutput = new BrotliOutput(output);
  brotli(brotliInput, brotliOutput);
  return output;
}
function brotli(input, output) {
  let pos = 0;
  let input_end = 0;
  let max_distance = 0;
  const dist_rb = [16, 15, 11, 4];
  let dist_rb_idx = 0;
  const hgroup = [new HuffmanTreeGroup(0, 0), new HuffmanTreeGroup(0, 0), new HuffmanTreeGroup(0, 0)];
  const kRingBufferWriteAheadSlack = 128 + BrotliBitReader.READ_SIZE;
  const br = new BrotliBitReader(input);
  const window_bits = decodeWindowBits(br);
  const max_backward_distance = (1 << window_bits) - 16;
  const ringbuffer_size = 1 << window_bits;
  const ringbuffer_mask = ringbuffer_size - 1;
  const ringbuffer = new Uint8Array(ringbuffer_size + kRingBufferWriteAheadSlack + maxDictionaryWordLength);
  const ringbuffer_end = ringbuffer_size;
  const block_type_trees = [];
  const block_len_trees = [];
  for (let x = 0; x < 3 * HUFFMAN_MAX_TABLE_SIZE; x++) {
    block_type_trees[x] = new HuffmanCode(0, 0);
    block_len_trees[x] = new HuffmanCode(0, 0);
  }
  while (!input_end) {
    const block_length = [1 << 28, 1 << 28, 1 << 28];
    const block_type = [0];
    const num_block_types = [1, 1, 1];
    const block_type_rb = [0, 1, 0, 1, 0, 1];
    const block_type_rb_index = [0];
    for (let i = 0; i < 3; i++) {
      hgroup[i].codes = [];
      hgroup[i].htrees = new Uint32Array();
    }
    br.readMoreInput();
    const _out = decodeMetaBlockLength(br);
    let meta_block_remaining_len = _out.meta_block_length;
    if (pos + meta_block_remaining_len > output.buffer.length) {
      const tmp = new Uint8Array(pos + meta_block_remaining_len);
      tmp.set(output.buffer);
      output.buffer = tmp;
    }
    input_end = _out.input_end;
    if (_out.is_metadata) {
      jumpToByteBoundary(br);
      for (; meta_block_remaining_len > 0; --meta_block_remaining_len) {
        br.readMoreInput();
        br.readBits(8);
      }
      continue;
    }
    if (meta_block_remaining_len === 0) continue;
    if (_out.is_uncompressed) {
      br.bit_pos_ = br.bit_pos_ + 7 & ~7;
      copyUncompressedBlockToOutput(output, meta_block_remaining_len, pos, ringbuffer, ringbuffer_mask, br);
      pos += meta_block_remaining_len;
      continue;
    }
    for (let i = 0; i < 3; i++) {
      num_block_types[i] = decodeVarLenUint8(br) + 1;
      if (num_block_types[i] >= 2) {
        readHuffmanCode(num_block_types[i] + 2, block_type_trees, i * HUFFMAN_MAX_TABLE_SIZE, br);
        readHuffmanCode(kNumBlockLengthCodes, block_len_trees, i * HUFFMAN_MAX_TABLE_SIZE, br);
        block_length[i] = readBlockLength(block_len_trees, i * HUFFMAN_MAX_TABLE_SIZE, br);
        block_type_rb_index[i] = 1;
      }
    }
    br.readMoreInput();
    const distance_postfix_bits = br.readBits(2);
    const num_direct_distance_codes = NUM_DISTANCE_SHORT_CODES + (br.readBits(4) << distance_postfix_bits);
    const distance_postfix_mask = (1 << distance_postfix_bits) - 1;
    const num_distance_codes = num_direct_distance_codes + (48 << distance_postfix_bits);
    const context_modes = new Uint8Array(num_block_types[0]);
    for (let i = 0; i < num_block_types[0]; i++) {
      br.readMoreInput();
      context_modes[i] = br.readBits(2) << 1;
    }
    const [num_literal_htrees, context_map] = decodeContextMap(num_block_types[0] << kLiteralContextBits, br);
    const [num_dist_htrees, dist_context_map] = decodeContextMap(num_block_types[2] << kDistanceContextBits, br);
    hgroup[0] = new HuffmanTreeGroup(kNumLiteralCodes, num_literal_htrees);
    hgroup[1] = new HuffmanTreeGroup(kNumInsertAndCopyCodes, num_block_types[1]);
    hgroup[2] = new HuffmanTreeGroup(num_distance_codes, num_dist_htrees);
    for (let i = 0; i < 3; ++i) {
      hgroup[i].decode(br);
    }
    let context_map_slice = 0;
    let dist_context_map_slice = 0;
    let context_mode = context_modes[block_type[0]];
    let context_lookup_offset1 = lookupOffsets[context_mode];
    let context_lookup_offset2 = lookupOffsets[context_mode + 1];
    let htree_command = hgroup[1].htrees[0];
    while (meta_block_remaining_len > 0) {
      let distance_code;
      br.readMoreInput();
      if (block_length[1] === 0) {
        decodeBlockType(
          num_block_types[1],
          block_type_trees,
          1,
          block_type,
          block_type_rb,
          block_type_rb_index,
          br
        );
        block_length[1] = readBlockLength(block_len_trees, HUFFMAN_MAX_TABLE_SIZE, br);
        htree_command = hgroup[1].htrees[block_type[1]];
      }
      block_length[1]--;
      const cmd_code = readSymbol(hgroup[1].codes, htree_command, br);
      let range_idx = cmd_code >> 6;
      if (range_idx >= 2) {
        range_idx -= 2;
        distance_code = -1;
      } else {
        distance_code = 0;
      }
      const insertIndex = kInsertRangeLut[range_idx] + (cmd_code >> 3 & 7);
      const insertPrefix = kInsertLengthPrefixCode[insertIndex];
      const insertLength = insertPrefix.offset + br.readBits(insertPrefix.nbits);
      const copyIndex = kCopyRangeLut[range_idx] + (cmd_code & 7);
      const copyCode = kCopyLengthPrefixCode[copyIndex];
      const copyLength = copyCode.offset + br.readBits(copyCode.nbits);
      let prev_byte1 = ringbuffer[pos - 1 & ringbuffer_mask];
      let prev_byte2 = ringbuffer[pos - 2 & ringbuffer_mask];
      for (let j = 0; j < insertLength; j++) {
        br.readMoreInput();
        if (block_length[0] === 0) {
          decodeBlockType(
            num_block_types[0],
            block_type_trees,
            0,
            block_type,
            block_type_rb,
            block_type_rb_index,
            br
          );
          block_length[0] = readBlockLength(block_len_trees, 0, br);
          const context_offset = block_type[0] << kLiteralContextBits;
          context_map_slice = context_offset;
          context_mode = context_modes[block_type[0]];
          context_lookup_offset1 = lookupOffsets[context_mode];
          context_lookup_offset2 = lookupOffsets[context_mode + 1];
        }
        const context = lookup[context_lookup_offset1 + prev_byte1] | lookup[context_lookup_offset2 + prev_byte2];
        const literal_htree_index = context_map[context_map_slice + context];
        block_length[0]--;
        prev_byte2 = prev_byte1;
        prev_byte1 = readSymbol(hgroup[0].codes, hgroup[0].htrees[literal_htree_index], br);
        ringbuffer[pos & ringbuffer_mask] = prev_byte1;
        if ((pos & ringbuffer_mask) === ringbuffer_mask) {
          output.write(ringbuffer, ringbuffer_size);
        }
        pos++;
      }
      meta_block_remaining_len -= insertLength;
      if (meta_block_remaining_len <= 0) break;
      if (distance_code < 0) {
        br.readMoreInput();
        if (block_length[2] === 0) {
          decodeBlockType(
            num_block_types[2],
            block_type_trees,
            2,
            block_type,
            block_type_rb,
            block_type_rb_index,
            br
          );
          block_length[2] = readBlockLength(block_len_trees, 2 * HUFFMAN_MAX_TABLE_SIZE, br);
          dist_context_map_slice = block_type[2] << kDistanceContextBits;
        }
        block_length[2]--;
        const context = (copyLength > 4 ? 3 : copyLength - 2) & 255;
        const dist_htree_index = dist_context_map[dist_context_map_slice + context];
        distance_code = readSymbol(hgroup[2].codes, hgroup[2].htrees[dist_htree_index], br);
        if (distance_code >= num_direct_distance_codes) {
          distance_code -= num_direct_distance_codes;
          const postfix = distance_code & distance_postfix_mask;
          distance_code >>= distance_postfix_bits;
          const nbits = (distance_code >> 1) + 1;
          const offset = (2 + (distance_code & 1) << nbits) - 4;
          distance_code = num_direct_distance_codes + (offset + br.readBits(nbits) << distance_postfix_bits) + postfix;
        }
      }
      const distance = translateShortCodes(distance_code, dist_rb, dist_rb_idx);
      if (distance < 0) throw new Error("[BrotliDecompress] invalid distance");
      if (pos < max_backward_distance && max_distance !== max_backward_distance) {
        max_distance = pos;
      } else {
        max_distance = max_backward_distance;
      }
      let copy_dst = pos & ringbuffer_mask;
      if (distance > max_distance) {
        if (copyLength >= minDictionaryWordLength && copyLength <= maxDictionaryWordLength) {
          let offset = offsetsByLength[copyLength];
          const word_id = distance - max_distance - 1;
          const shift = sizeBitsByLength[copyLength];
          const mask = (1 << shift) - 1;
          const word_idx = word_id & mask;
          const transform_idx = word_id >> shift;
          offset += word_idx * copyLength;
          if (transform_idx < kNumTransforms) {
            const len = transformDictionaryWord(ringbuffer, copy_dst, offset, copyLength, transform_idx);
            copy_dst += len;
            pos += len;
            meta_block_remaining_len -= len;
            if (copy_dst >= ringbuffer_end) {
              output.write(ringbuffer, ringbuffer_size);
              for (let _x = 0; _x < copy_dst - ringbuffer_end; _x++)
                ringbuffer[_x] = ringbuffer[ringbuffer_end + _x];
            }
          } else {
            throw new Error("Invalid backward reference");
          }
        } else {
          throw new Error("Invalid backward reference");
        }
      } else {
        if (distance_code > 0) {
          dist_rb[dist_rb_idx & 3] = distance;
          dist_rb_idx++;
        }
        if (copyLength > meta_block_remaining_len) {
          throw new Error("Invalid backward reference");
        }
        for (let j = 0; j < copyLength; j++) {
          ringbuffer[pos & ringbuffer_mask] = ringbuffer[pos - distance & ringbuffer_mask];
          if ((pos & ringbuffer_mask) === ringbuffer_mask) {
            output.write(ringbuffer, ringbuffer_size);
          }
          pos++;
          meta_block_remaining_len--;
        }
      }
    }
    pos &= 1073741823;
  }
  output.write(ringbuffer, pos & ringbuffer_mask);
}
function translateShortCodes(code, ringbuffer, index) {
  if (code < NUM_DISTANCE_SHORT_CODES) {
    index += kDistanceShortCodeIndexOffset[code];
    index &= 3;
    return ringbuffer[index] + kDistanceShortCodeValueOffset[code];
  } else {
    return code - NUM_DISTANCE_SHORT_CODES + 1;
  }
}

// node_modules/hyparquet-compressors/src/lz4.js
function decompressLz4(input, outputLength) {
  const output = new Uint8Array(outputLength);
  try {
    let i = 0;
    let o2 = 0;
    while (i < input.length - 8) {
      const expectedOutputLength = input[i++] << 24 | input[i++] << 16 | input[i++] << 8 | input[i++];
      const expectedInputLength = input[i++] << 24 | input[i++] << 16 | input[i++] << 8 | input[i++];
      if (input.length - i < expectedInputLength) throw new Error("lz4 not hadoop");
      if (output.length < expectedOutputLength) throw new Error("lz4 not hadoop");
      const chunk = lz4basic(input.subarray(i, i + expectedInputLength), output, o2);
      if (chunk !== expectedOutputLength) throw new Error("lz4 not hadoop");
      i += expectedInputLength;
      o2 += expectedOutputLength;
      if (i === input.length) return output;
    }
    if (i < input.length) throw new Error("lz4 not hadoop");
  } catch (error) {
    if (error instanceof Error && error.message !== "lz4 not hadoop") throw error;
    lz4basic(input, output, 0);
  }
  return output;
}
function decompressLz4Raw(input, outputLength) {
  const output = new Uint8Array(outputLength);
  lz4basic(input, output, 0);
  return output;
}
function lz4basic(input, output, outputIndex) {
  let len = outputIndex;
  for (let i = 0; i < input.length; ) {
    const token = input[i++];
    let literals = token >> 4;
    if (literals) {
      let byte2 = literals + 240;
      while (byte2 === 255) literals += byte2 = input[i++];
      output.set(input.subarray(i, i + literals), len);
      len += literals;
      i += literals;
    }
    if (i >= input.length) return len - outputIndex;
    const offset = input[i++] | input[i++] << 8;
    if (!offset || offset > len) {
      throw new Error(`lz4 offset out of range ${offset}`);
    }
    let matchLength = token & 15;
    let byte = matchLength + 240;
    while (byte === 255) matchLength += byte = input[i++];
    matchLength += 4;
    let pos = len - offset;
    const end = len + matchLength;
    while (len < end) output[len++] = output[pos++];
  }
  return len - outputIndex;
}

// node_modules/hyparquet-compressors/src/compressors.js
var compressors = {
  SNAPPY: snappyUncompressor(),
  // loads wasm
  GZIP: (input, length) => gunzip(input, new Uint8Array(length)),
  BROTLI: decompressBrotli,
  ZSTD: (input) => decompress(input),
  LZ4: decompressLz4,
  LZ4_RAW: decompressLz4Raw
};

// src/overture.mjs
var HOST = "https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/";
var LAYERS = {
  building: ["buildings", ["id", "geometry", "bbox", "names", "height", "num_floors", "facade_color", "facade_material", "roof_shape", "roof_color", "class", "subtype", "is_underground", "sources"]],
  segment: ["transportation", ["id", "geometry", "bbox", "names", "class", "subtype"]],
  infrastructure: ["base", ["id", "geometry", "bbox", "class"]],
  land: ["base", ["id", "geometry", "bbox", "subtype", "class", "height"]],
  land_use: ["base", ["id", "geometry", "bbox", "subtype", "class"]],
  place: ["places", ["id", "geometry", "bbox", "basic_category", "confidence", "operating_status"]],
  address: ["addresses", ["id", "geometry", "bbox", "street", "number"]]
};
async function get(url, headers) {
  let last, wait = 0;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(9e4) });
      if (r.ok) return r;
      last = Object.assign(new Error(`The map server answered ${r.status}`), { status: r.status });
      if (r.status < 500 && r.status !== 429) break;
      wait = Math.min(30, Number(r.headers.get("retry-after")) || 0) * 1e3;
    } catch (e) {
      last = e;
    }
    await new Promise((r) => setTimeout(r, Math.max(wait, 400 * 2 ** attempt)));
  }
  if (last.message === "fetch failed") last = new Error(`${new URL(url).host} could not be reached (${last.cause?.code ?? "no answer"})${(process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY ? ". This computer uses a proxy: set NODE_USE_ENV_PROXY=1 and try again" : ""}`, { cause: last });
  throw last;
}
async function list(prefix2) {
  const out = [];
  let token;
  do {
    const q = new URLSearchParams({ "list-type": "2", prefix: prefix2, ...token && { "continuation-token": token } });
    const xml = await (await get(`${HOST}?${q}`)).text();
    for (const m of xml.matchAll(/<Key>([^<]+)<\/Key>.*?<Size>(\d+)<\/Size>/gs)) out.push({ key: m[1], size: +m[2] });
    token = xml.match(/<NextContinuationToken>([^<]+)/)?.[1];
  } while (token);
  return out;
}
async function latestRelease() {
  const xml = await (await get(`${HOST}?list-type=2&prefix=release/&delimiter=/`)).text();
  const all = [...xml.matchAll(/<Prefix>release\/([\d.-]+)\/<\/Prefix>/g)].map((m) => m[1]).sort();
  if (!all.length) throw new Error("No Overture Maps release was found");
  return all.at(-1);
}
var remote = ({ key, size }) => ({
  byteLength: size,
  slice: async (a, b = size) => (await get(HOST + key, { Range: `bytes=${a}-${b - 1}` })).arrayBuffer()
});
var hits = (b, [w, s, e, n]) => b.xmin <= e && b.xmax >= w && b.ymin <= n && b.ymax >= s;
async function readFile(entry, columns, box) {
  const file = remote(entry);
  const metadata = await parquetMetadataAsync(file);
  const have = new Set(metadata.schema.map((s) => s.name));
  const rows = [];
  let start = 0;
  for (const g of metadata.row_groups) {
    const end = start + Number(g.num_rows);
    const stat2 = (name) => g.columns.find((c) => c.meta_data.path_in_schema.join(".") === `bbox.${name}`)?.meta_data.statistics;
    const b = { xmin: stat2("xmin")?.min_value ?? -180, xmax: stat2("xmax")?.max_value ?? 180, ymin: stat2("ymin")?.min_value ?? -90, ymax: stat2("ymax")?.max_value ?? 90 };
    if (hits(b, box)) {
      const part2 = await parquetReadObjects({ file, metadata, compressors, rowStart: start, rowEnd: end, columns: columns.filter((c) => have.has(c)) });
      for (const r of part2) if (hits(r.bbox, box)) rows.push(r);
    }
    start = end;
  }
  return rows;
}
async function fetchArea(box, { release, log = () => {
} } = {}) {
  release ??= await latestRelease();
  const out = { release, box };
  await Promise.all(Object.entries(LAYERS).map(async ([type, [theme, columns]]) => {
    const files = await list(`release/${release}/theme=${theme}/type=${type}/`);
    const rows = [];
    let next = 0;
    await Promise.all(Array.from({ length: 8 }, async () => {
      while (next < files.length) rows.push(...await readFile(files[next++], columns, box));
    }));
    out[type] = rows.map(({ bbox, ...r }) => r).sort((a, b) => a.id < b.id ? -1 : 1);
    log(`${type}: ${rows.length}`);
  }));
  return out;
}

// src/height.mjs
import { gunzipSync } from "node:zlib";

// node_modules/@jsquash/webp/codec/dec/webp_dec.js
var Module = (() => {
  var _scriptDir = import.meta.url;
  return (function(Module2 = {}) {
    var Module2 = typeof Module2 != "undefined" ? Module2 : {};
    var readyPromiseResolve, readyPromiseReject;
    Module2["ready"] = new Promise(function(resolve3, reject) {
      readyPromiseResolve = resolve3;
      readyPromiseReject = reject;
    });
    const isServiceWorker = globalThis.ServiceWorkerGlobalScope !== void 0;
    const isRunningInCloudFlareWorkers = isServiceWorker && typeof self !== "undefined" && globalThis.caches && globalThis.caches.default !== void 0;
    const isRunningInNode = typeof process === "object" && process.release && process.release.name === "node";
    if (isRunningInCloudFlareWorkers || isRunningInNode) {
      if (!globalThis.ImageData) {
        globalThis.ImageData = class ImageData {
          constructor(data, width, height) {
            this.data = data;
            this.width = width;
            this.height = height;
          }
        };
      }
      if (import.meta.url === void 0) {
        import.meta.url = "https://localhost";
      }
      if (typeof self !== "undefined" && self.location === void 0) {
        self.location = { href: "" };
      }
    }
    var moduleOverrides = Object.assign({}, Module2);
    var arguments_ = [];
    var thisProgram = "./this.program";
    var quit_ = (status, toThrow) => {
      throw toThrow;
    };
    var ENVIRONMENT_IS_WEB = typeof window == "object";
    var ENVIRONMENT_IS_WORKER = typeof importScripts == "function";
    var ENVIRONMENT_IS_NODE = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string";
    var scriptDirectory = "";
    function locateFile(path) {
      if (Module2["locateFile"]) {
        return Module2["locateFile"](path, scriptDirectory);
      }
      return scriptDirectory + path;
    }
    var read_, readAsync, readBinary, setWindowTitle;
    if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
      if (ENVIRONMENT_IS_WORKER) {
        scriptDirectory = self.location.href;
      } else if (typeof document != "undefined" && document.currentScript) {
        scriptDirectory = document.currentScript.src;
      }
      if (_scriptDir) {
        scriptDirectory = _scriptDir;
      }
      if (scriptDirectory.indexOf("blob:") !== 0) {
        scriptDirectory = scriptDirectory.substr(0, scriptDirectory.replace(/[?#].*/, "").lastIndexOf("/") + 1);
      } else {
        scriptDirectory = "";
      }
      {
        read_ = (url) => {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", url, false);
          xhr.send(null);
          return xhr.responseText;
        };
        if (ENVIRONMENT_IS_WORKER) {
          readBinary = (url) => {
            var xhr = new XMLHttpRequest();
            xhr.open("GET", url, false);
            xhr.responseType = "arraybuffer";
            xhr.send(null);
            return new Uint8Array(xhr.response);
          };
        }
        readAsync = (url, onload, onerror) => {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", url, true);
          xhr.responseType = "arraybuffer";
          xhr.onload = () => {
            if (xhr.status == 200 || xhr.status == 0 && xhr.response) {
              onload(xhr.response);
              return;
            }
            onerror();
          };
          xhr.onerror = onerror;
          xhr.send(null);
        };
      }
      setWindowTitle = (title) => document.title = title;
    } else {
    }
    var out = Module2["print"] || console.log.bind(console);
    var err2 = Module2["printErr"] || console.warn.bind(console);
    Object.assign(Module2, moduleOverrides);
    moduleOverrides = null;
    if (Module2["arguments"]) arguments_ = Module2["arguments"];
    if (Module2["thisProgram"]) thisProgram = Module2["thisProgram"];
    if (Module2["quit"]) quit_ = Module2["quit"];
    var wasmBinary;
    if (Module2["wasmBinary"]) wasmBinary = Module2["wasmBinary"];
    var noExitRuntime = Module2["noExitRuntime"] || true;
    if (typeof WebAssembly != "object") {
      abort("no native wasm support detected");
    }
    var wasmMemory;
    var ABORT = false;
    var EXITSTATUS;
    function UTF8ArrayToString(heapOrArray, idx, maxBytesToRead) {
      var endIdx = idx + maxBytesToRead;
      var str = "";
      while (!(idx >= endIdx)) {
        var u0 = heapOrArray[idx++];
        if (!u0) return str;
        if (!(u0 & 128)) {
          str += String.fromCharCode(u0);
          continue;
        }
        var u1 = heapOrArray[idx++] & 63;
        if ((u0 & 224) == 192) {
          str += String.fromCharCode((u0 & 31) << 6 | u1);
          continue;
        }
        var u2 = heapOrArray[idx++] & 63;
        if ((u0 & 240) == 224) {
          u0 = (u0 & 15) << 12 | u1 << 6 | u2;
        } else {
          u0 = (u0 & 7) << 18 | u1 << 12 | u2 << 6 | heapOrArray[idx++] & 63;
        }
        if (u0 < 65536) {
          str += String.fromCharCode(u0);
        } else {
          var ch = u0 - 65536;
          str += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
        }
      }
      return str;
    }
    function UTF8ToString(ptr, maxBytesToRead) {
      return ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead) : "";
    }
    function stringToUTF8Array(str, heap, outIdx, maxBytesToWrite) {
      if (!(maxBytesToWrite > 0)) return 0;
      var startIdx = outIdx;
      var endIdx = outIdx + maxBytesToWrite - 1;
      for (var i = 0; i < str.length; ++i) {
        var u = str.charCodeAt(i);
        if (u >= 55296 && u <= 57343) {
          var u1 = str.charCodeAt(++i);
          u = 65536 + ((u & 1023) << 10) | u1 & 1023;
        }
        if (u <= 127) {
          if (outIdx >= endIdx) break;
          heap[outIdx++] = u;
        } else if (u <= 2047) {
          if (outIdx + 1 >= endIdx) break;
          heap[outIdx++] = 192 | u >> 6;
          heap[outIdx++] = 128 | u & 63;
        } else if (u <= 65535) {
          if (outIdx + 2 >= endIdx) break;
          heap[outIdx++] = 224 | u >> 12;
          heap[outIdx++] = 128 | u >> 6 & 63;
          heap[outIdx++] = 128 | u & 63;
        } else {
          if (outIdx + 3 >= endIdx) break;
          heap[outIdx++] = 240 | u >> 18;
          heap[outIdx++] = 128 | u >> 12 & 63;
          heap[outIdx++] = 128 | u >> 6 & 63;
          heap[outIdx++] = 128 | u & 63;
        }
      }
      heap[outIdx] = 0;
      return outIdx - startIdx;
    }
    function stringToUTF8(str, outPtr, maxBytesToWrite) {
      return stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite);
    }
    function lengthBytesUTF8(str) {
      var len = 0;
      for (var i = 0; i < str.length; ++i) {
        var c = str.charCodeAt(i);
        if (c <= 127) {
          len++;
        } else if (c <= 2047) {
          len += 2;
        } else if (c >= 55296 && c <= 57343) {
          len += 4;
          ++i;
        } else {
          len += 3;
        }
      }
      return len;
    }
    var HEAP8, HEAPU8, HEAP16, HEAPU16, HEAP32, HEAPU32, HEAPF32, HEAPF64;
    function updateMemoryViews() {
      var b = wasmMemory.buffer;
      Module2["HEAP8"] = HEAP8 = new Int8Array(b);
      Module2["HEAP16"] = HEAP16 = new Int16Array(b);
      Module2["HEAP32"] = HEAP32 = new Int32Array(b);
      Module2["HEAPU8"] = HEAPU8 = new Uint8Array(b);
      Module2["HEAPU16"] = HEAPU16 = new Uint16Array(b);
      Module2["HEAPU32"] = HEAPU32 = new Uint32Array(b);
      Module2["HEAPF32"] = HEAPF32 = new Float32Array(b);
      Module2["HEAPF64"] = HEAPF64 = new Float64Array(b);
    }
    var wasmTable;
    var __ATPRERUN__ = [];
    var __ATINIT__ = [];
    var __ATPOSTRUN__ = [];
    var runtimeInitialized = false;
    function preRun() {
      if (Module2["preRun"]) {
        if (typeof Module2["preRun"] == "function") Module2["preRun"] = [Module2["preRun"]];
        while (Module2["preRun"].length) {
          addOnPreRun(Module2["preRun"].shift());
        }
      }
      callRuntimeCallbacks(__ATPRERUN__);
    }
    function initRuntime() {
      runtimeInitialized = true;
      callRuntimeCallbacks(__ATINIT__);
    }
    function postRun() {
      if (Module2["postRun"]) {
        if (typeof Module2["postRun"] == "function") Module2["postRun"] = [Module2["postRun"]];
        while (Module2["postRun"].length) {
          addOnPostRun(Module2["postRun"].shift());
        }
      }
      callRuntimeCallbacks(__ATPOSTRUN__);
    }
    function addOnPreRun(cb) {
      __ATPRERUN__.unshift(cb);
    }
    function addOnInit(cb) {
      __ATINIT__.unshift(cb);
    }
    function addOnPostRun(cb) {
      __ATPOSTRUN__.unshift(cb);
    }
    var runDependencies = 0;
    var runDependencyWatcher = null;
    var dependenciesFulfilled = null;
    function addRunDependency(id) {
      runDependencies++;
      if (Module2["monitorRunDependencies"]) {
        Module2["monitorRunDependencies"](runDependencies);
      }
    }
    function removeRunDependency(id) {
      runDependencies--;
      if (Module2["monitorRunDependencies"]) {
        Module2["monitorRunDependencies"](runDependencies);
      }
      if (runDependencies == 0) {
        if (runDependencyWatcher !== null) {
          clearInterval(runDependencyWatcher);
          runDependencyWatcher = null;
        }
        if (dependenciesFulfilled) {
          var callback = dependenciesFulfilled;
          dependenciesFulfilled = null;
          callback();
        }
      }
    }
    function abort(what) {
      if (Module2["onAbort"]) {
        Module2["onAbort"](what);
      }
      what = "Aborted(" + what + ")";
      err2(what);
      ABORT = true;
      EXITSTATUS = 1;
      what += ". Build with -sASSERTIONS for more info.";
      var e = new WebAssembly.RuntimeError(what);
      readyPromiseReject(e);
      throw e;
    }
    var dataURIPrefix = "data:application/octet-stream;base64,";
    function isDataURI(filename) {
      return filename.startsWith(dataURIPrefix);
    }
    var wasmBinaryFile;
    if (Module2["locateFile"]) {
      wasmBinaryFile = "webp_dec.wasm";
      if (!isDataURI(wasmBinaryFile)) {
        wasmBinaryFile = locateFile(wasmBinaryFile);
      }
    } else {
      wasmBinaryFile = new URL("webp_dec.wasm", import.meta.url).href;
    }
    function getBinary(file) {
      try {
        if (file == wasmBinaryFile && wasmBinary) {
          return new Uint8Array(wasmBinary);
        }
        if (readBinary) {
          return readBinary(file);
        }
        throw "both async and sync fetching of the wasm failed";
      } catch (err3) {
        abort(err3);
      }
    }
    function getBinaryPromise(binaryFile) {
      if (!wasmBinary && (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER)) {
        if (typeof fetch == "function") {
          return fetch(binaryFile, { credentials: "same-origin" }).then(function(response) {
            if (!response["ok"]) {
              throw "failed to load wasm binary file at '" + binaryFile + "'";
            }
            return response["arrayBuffer"]();
          }).catch(function() {
            return getBinary(binaryFile);
          });
        }
      }
      return Promise.resolve().then(function() {
        return getBinary(binaryFile);
      });
    }
    function instantiateArrayBuffer(binaryFile, imports, receiver) {
      return getBinaryPromise(binaryFile).then(function(binary) {
        return WebAssembly.instantiate(binary, imports);
      }).then(function(instance) {
        return instance;
      }).then(receiver, function(reason) {
        err2("failed to asynchronously prepare wasm: " + reason);
        abort(reason);
      });
    }
    function instantiateAsync(binary, binaryFile, imports, callback) {
      if (!binary && typeof WebAssembly.instantiateStreaming == "function" && !isDataURI(binaryFile) && typeof fetch == "function") {
        return fetch(binaryFile, { credentials: "same-origin" }).then(function(response) {
          var result = WebAssembly.instantiateStreaming(response, imports);
          return result.then(callback, function(reason) {
            err2("wasm streaming compile failed: " + reason);
            err2("falling back to ArrayBuffer instantiation");
            return instantiateArrayBuffer(binaryFile, imports, callback);
          });
        });
      } else {
        return instantiateArrayBuffer(binaryFile, imports, callback);
      }
    }
    function createWasm() {
      var info = { "a": wasmImports };
      function receiveInstance(instance, module) {
        var exports = instance.exports;
        Module2["asm"] = exports;
        wasmMemory = Module2["asm"]["s"];
        updateMemoryViews();
        wasmTable = Module2["asm"]["y"];
        addOnInit(Module2["asm"]["t"]);
        removeRunDependency("wasm-instantiate");
        return exports;
      }
      addRunDependency("wasm-instantiate");
      function receiveInstantiationResult(result) {
        receiveInstance(result["instance"]);
      }
      if (Module2["instantiateWasm"]) {
        try {
          return Module2["instantiateWasm"](info, receiveInstance);
        } catch (e) {
          err2("Module.instantiateWasm callback failed with error: " + e);
          readyPromiseReject(e);
        }
      }
      instantiateAsync(wasmBinary, wasmBinaryFile, info, receiveInstantiationResult).catch(readyPromiseReject);
      return {};
    }
    function callRuntimeCallbacks(callbacks) {
      while (callbacks.length > 0) {
        callbacks.shift()(Module2);
      }
    }
    function ExceptionInfo(excPtr) {
      this.excPtr = excPtr;
      this.ptr = excPtr - 24;
      this.set_type = function(type) {
        HEAPU32[this.ptr + 4 >> 2] = type;
      };
      this.get_type = function() {
        return HEAPU32[this.ptr + 4 >> 2];
      };
      this.set_destructor = function(destructor) {
        HEAPU32[this.ptr + 8 >> 2] = destructor;
      };
      this.get_destructor = function() {
        return HEAPU32[this.ptr + 8 >> 2];
      };
      this.set_refcount = function(refcount) {
        HEAP32[this.ptr >> 2] = refcount;
      };
      this.set_caught = function(caught) {
        caught = caught ? 1 : 0;
        HEAP8[this.ptr + 12 >> 0] = caught;
      };
      this.get_caught = function() {
        return HEAP8[this.ptr + 12 >> 0] != 0;
      };
      this.set_rethrown = function(rethrown) {
        rethrown = rethrown ? 1 : 0;
        HEAP8[this.ptr + 13 >> 0] = rethrown;
      };
      this.get_rethrown = function() {
        return HEAP8[this.ptr + 13 >> 0] != 0;
      };
      this.init = function(type, destructor) {
        this.set_adjusted_ptr(0);
        this.set_type(type);
        this.set_destructor(destructor);
        this.set_refcount(0);
        this.set_caught(false);
        this.set_rethrown(false);
      };
      this.add_ref = function() {
        var value = HEAP32[this.ptr >> 2];
        HEAP32[this.ptr >> 2] = value + 1;
      };
      this.release_ref = function() {
        var prev = HEAP32[this.ptr >> 2];
        HEAP32[this.ptr >> 2] = prev - 1;
        return prev === 1;
      };
      this.set_adjusted_ptr = function(adjustedPtr) {
        HEAPU32[this.ptr + 16 >> 2] = adjustedPtr;
      };
      this.get_adjusted_ptr = function() {
        return HEAPU32[this.ptr + 16 >> 2];
      };
      this.get_exception_ptr = function() {
        var isPointer = ___cxa_is_pointer_type(this.get_type());
        if (isPointer) {
          return HEAPU32[this.excPtr >> 2];
        }
        var adjusted = this.get_adjusted_ptr();
        if (adjusted !== 0) return adjusted;
        return this.excPtr;
      };
    }
    var exceptionLast = 0;
    var uncaughtExceptionCount = 0;
    function ___cxa_throw(ptr, type, destructor) {
      var info = new ExceptionInfo(ptr);
      info.init(type, destructor);
      exceptionLast = ptr;
      uncaughtExceptionCount++;
      throw ptr;
    }
    function __embind_register_bigint(primitiveType, name, size, minRange, maxRange) {
    }
    function getShiftFromSize(size) {
      switch (size) {
        case 1:
          return 0;
        case 2:
          return 1;
        case 4:
          return 2;
        case 8:
          return 3;
        default:
          throw new TypeError("Unknown type size: " + size);
      }
    }
    function embind_init_charCodes() {
      var codes = new Array(256);
      for (var i = 0; i < 256; ++i) {
        codes[i] = String.fromCharCode(i);
      }
      embind_charCodes = codes;
    }
    var embind_charCodes = void 0;
    function readLatin1String(ptr) {
      var ret = "";
      var c = ptr;
      while (HEAPU8[c]) {
        ret += embind_charCodes[HEAPU8[c++]];
      }
      return ret;
    }
    var awaitingDependencies = {};
    var registeredTypes = {};
    var typeDependencies = {};
    var char_0 = 48;
    var char_9 = 57;
    function makeLegalFunctionName(name) {
      if (void 0 === name) {
        return "_unknown";
      }
      name = name.replace(/[^a-zA-Z0-9_]/g, "$");
      var f = name.charCodeAt(0);
      if (f >= char_0 && f <= char_9) {
        return "_" + name;
      }
      return name;
    }
    function createNamedFunction(name, body) {
      name = makeLegalFunctionName(name);
      return { [name]: function() {
        return body.apply(this, arguments);
      } }[name];
    }
    function extendError(baseErrorType, errorName) {
      var errorClass = createNamedFunction(errorName, function(message) {
        this.name = errorName;
        this.message = message;
        var stack = new Error(message).stack;
        if (stack !== void 0) {
          this.stack = this.toString() + "\n" + stack.replace(/^Error(:[^\n]*)?\n/, "");
        }
      });
      errorClass.prototype = Object.create(baseErrorType.prototype);
      errorClass.prototype.constructor = errorClass;
      errorClass.prototype.toString = function() {
        if (this.message === void 0) {
          return this.name;
        } else {
          return this.name + ": " + this.message;
        }
      };
      return errorClass;
    }
    var BindingError = void 0;
    function throwBindingError(message) {
      throw new BindingError(message);
    }
    var InternalError = void 0;
    function throwInternalError(message) {
      throw new InternalError(message);
    }
    function whenDependentTypesAreResolved(myTypes, dependentTypes, getTypeConverters) {
      myTypes.forEach(function(type) {
        typeDependencies[type] = dependentTypes;
      });
      function onComplete(typeConverters2) {
        var myTypeConverters = getTypeConverters(typeConverters2);
        if (myTypeConverters.length !== myTypes.length) {
          throwInternalError("Mismatched type converter count");
        }
        for (var i = 0; i < myTypes.length; ++i) {
          registerType(myTypes[i], myTypeConverters[i]);
        }
      }
      var typeConverters = new Array(dependentTypes.length);
      var unregisteredTypes = [];
      var registered = 0;
      dependentTypes.forEach((dt, i) => {
        if (registeredTypes.hasOwnProperty(dt)) {
          typeConverters[i] = registeredTypes[dt];
        } else {
          unregisteredTypes.push(dt);
          if (!awaitingDependencies.hasOwnProperty(dt)) {
            awaitingDependencies[dt] = [];
          }
          awaitingDependencies[dt].push(() => {
            typeConverters[i] = registeredTypes[dt];
            ++registered;
            if (registered === unregisteredTypes.length) {
              onComplete(typeConverters);
            }
          });
        }
      });
      if (0 === unregisteredTypes.length) {
        onComplete(typeConverters);
      }
    }
    function registerType(rawType, registeredInstance, options = {}) {
      if (!("argPackAdvance" in registeredInstance)) {
        throw new TypeError("registerType registeredInstance requires argPackAdvance");
      }
      var name = registeredInstance.name;
      if (!rawType) {
        throwBindingError('type "' + name + '" must have a positive integer typeid pointer');
      }
      if (registeredTypes.hasOwnProperty(rawType)) {
        if (options.ignoreDuplicateRegistrations) {
          return;
        } else {
          throwBindingError("Cannot register type '" + name + "' twice");
        }
      }
      registeredTypes[rawType] = registeredInstance;
      delete typeDependencies[rawType];
      if (awaitingDependencies.hasOwnProperty(rawType)) {
        var callbacks = awaitingDependencies[rawType];
        delete awaitingDependencies[rawType];
        callbacks.forEach((cb) => cb());
      }
    }
    function __embind_register_bool(rawType, name, size, trueValue, falseValue) {
      var shift = getShiftFromSize(size);
      name = readLatin1String(name);
      registerType(rawType, { name, "fromWireType": function(wt) {
        return !!wt;
      }, "toWireType": function(destructors, o2) {
        return o2 ? trueValue : falseValue;
      }, "argPackAdvance": 8, "readValueFromPointer": function(pointer) {
        var heap;
        if (size === 1) {
          heap = HEAP8;
        } else if (size === 2) {
          heap = HEAP16;
        } else if (size === 4) {
          heap = HEAP32;
        } else {
          throw new TypeError("Unknown boolean type size: " + name);
        }
        return this["fromWireType"](heap[pointer >> shift]);
      }, destructorFunction: null });
    }
    var emval_free_list = [];
    var emval_handle_array = [{}, { value: void 0 }, { value: null }, { value: true }, { value: false }];
    function __emval_decref(handle) {
      if (handle > 4 && 0 === --emval_handle_array[handle].refcount) {
        emval_handle_array[handle] = void 0;
        emval_free_list.push(handle);
      }
    }
    function count_emval_handles() {
      var count = 0;
      for (var i = 5; i < emval_handle_array.length; ++i) {
        if (emval_handle_array[i] !== void 0) {
          ++count;
        }
      }
      return count;
    }
    function get_first_emval() {
      for (var i = 5; i < emval_handle_array.length; ++i) {
        if (emval_handle_array[i] !== void 0) {
          return emval_handle_array[i];
        }
      }
      return null;
    }
    function init_emval() {
      Module2["count_emval_handles"] = count_emval_handles;
      Module2["get_first_emval"] = get_first_emval;
    }
    var Emval = { toValue: (handle) => {
      if (!handle) {
        throwBindingError("Cannot use deleted val. handle = " + handle);
      }
      return emval_handle_array[handle].value;
    }, toHandle: (value) => {
      switch (value) {
        case void 0:
          return 1;
        case null:
          return 2;
        case true:
          return 3;
        case false:
          return 4;
        default: {
          var handle = emval_free_list.length ? emval_free_list.pop() : emval_handle_array.length;
          emval_handle_array[handle] = { refcount: 1, value };
          return handle;
        }
      }
    } };
    function simpleReadValueFromPointer(pointer) {
      return this["fromWireType"](HEAP32[pointer >> 2]);
    }
    function __embind_register_emval(rawType, name) {
      name = readLatin1String(name);
      registerType(rawType, { name, "fromWireType": function(handle) {
        var rv = Emval.toValue(handle);
        __emval_decref(handle);
        return rv;
      }, "toWireType": function(destructors, value) {
        return Emval.toHandle(value);
      }, "argPackAdvance": 8, "readValueFromPointer": simpleReadValueFromPointer, destructorFunction: null });
    }
    function floatReadValueFromPointer(name, shift) {
      switch (shift) {
        case 2:
          return function(pointer) {
            return this["fromWireType"](HEAPF32[pointer >> 2]);
          };
        case 3:
          return function(pointer) {
            return this["fromWireType"](HEAPF64[pointer >> 3]);
          };
        default:
          throw new TypeError("Unknown float type: " + name);
      }
    }
    function __embind_register_float(rawType, name, size) {
      var shift = getShiftFromSize(size);
      name = readLatin1String(name);
      registerType(rawType, { name, "fromWireType": function(value) {
        return value;
      }, "toWireType": function(destructors, value) {
        return value;
      }, "argPackAdvance": 8, "readValueFromPointer": floatReadValueFromPointer(name, shift), destructorFunction: null });
    }
    function runDestructors(destructors) {
      while (destructors.length) {
        var ptr = destructors.pop();
        var del = destructors.pop();
        del(ptr);
      }
    }
    function craftInvokerFunction(humanName, argTypes, classType, cppInvokerFunc, cppTargetFunc, isAsync) {
      var argCount = argTypes.length;
      if (argCount < 2) {
        throwBindingError("argTypes array size mismatch! Must at least get return value and 'this' types!");
      }
      var isClassMethodFunc = argTypes[1] !== null && classType !== null;
      var needsDestructorStack = false;
      for (var i = 1; i < argTypes.length; ++i) {
        if (argTypes[i] !== null && argTypes[i].destructorFunction === void 0) {
          needsDestructorStack = true;
          break;
        }
      }
      var returns = argTypes[0].name !== "void";
      var expectedArgCount = argCount - 2;
      var argsWired = new Array(expectedArgCount);
      var invokerFuncArgs = [];
      var destructors = [];
      return function() {
        if (arguments.length !== expectedArgCount) {
          throwBindingError("function " + humanName + " called with " + arguments.length + " arguments, expected " + expectedArgCount + " args!");
        }
        destructors.length = 0;
        var thisWired;
        invokerFuncArgs.length = isClassMethodFunc ? 2 : 1;
        invokerFuncArgs[0] = cppTargetFunc;
        if (isClassMethodFunc) {
          thisWired = argTypes[1]["toWireType"](destructors, this);
          invokerFuncArgs[1] = thisWired;
        }
        for (var i2 = 0; i2 < expectedArgCount; ++i2) {
          argsWired[i2] = argTypes[i2 + 2]["toWireType"](destructors, arguments[i2]);
          invokerFuncArgs.push(argsWired[i2]);
        }
        var rv = cppInvokerFunc.apply(null, invokerFuncArgs);
        function onDone(rv2) {
          if (needsDestructorStack) {
            runDestructors(destructors);
          } else {
            for (var i3 = isClassMethodFunc ? 1 : 2; i3 < argTypes.length; i3++) {
              var param = i3 === 1 ? thisWired : argsWired[i3 - 2];
              if (argTypes[i3].destructorFunction !== null) {
                argTypes[i3].destructorFunction(param);
              }
            }
          }
          if (returns) {
            return argTypes[0]["fromWireType"](rv2);
          }
        }
        return onDone(rv);
      };
    }
    function ensureOverloadTable(proto, methodName, humanName) {
      if (void 0 === proto[methodName].overloadTable) {
        var prevFunc = proto[methodName];
        proto[methodName] = function() {
          if (!proto[methodName].overloadTable.hasOwnProperty(arguments.length)) {
            throwBindingError("Function '" + humanName + "' called with an invalid number of arguments (" + arguments.length + ") - expects one of (" + proto[methodName].overloadTable + ")!");
          }
          return proto[methodName].overloadTable[arguments.length].apply(this, arguments);
        };
        proto[methodName].overloadTable = [];
        proto[methodName].overloadTable[prevFunc.argCount] = prevFunc;
      }
    }
    function exposePublicSymbol(name, value, numArguments) {
      if (Module2.hasOwnProperty(name)) {
        if (void 0 === numArguments || void 0 !== Module2[name].overloadTable && void 0 !== Module2[name].overloadTable[numArguments]) {
          throwBindingError("Cannot register public name '" + name + "' twice");
        }
        ensureOverloadTable(Module2, name, name);
        if (Module2.hasOwnProperty(numArguments)) {
          throwBindingError("Cannot register multiple overloads of a function with the same number of arguments (" + numArguments + ")!");
        }
        Module2[name].overloadTable[numArguments] = value;
      } else {
        Module2[name] = value;
        if (void 0 !== numArguments) {
          Module2[name].numArguments = numArguments;
        }
      }
    }
    function heap32VectorToArray(count, firstElement) {
      var array = [];
      for (var i = 0; i < count; i++) {
        array.push(HEAPU32[firstElement + i * 4 >> 2]);
      }
      return array;
    }
    function replacePublicSymbol(name, value, numArguments) {
      if (!Module2.hasOwnProperty(name)) {
        throwInternalError("Replacing nonexistant public symbol");
      }
      if (void 0 !== Module2[name].overloadTable && void 0 !== numArguments) {
        Module2[name].overloadTable[numArguments] = value;
      } else {
        Module2[name] = value;
        Module2[name].argCount = numArguments;
      }
    }
    function dynCallLegacy(sig, ptr, args) {
      var f = Module2["dynCall_" + sig];
      return args && args.length ? f.apply(null, [ptr].concat(args)) : f.call(null, ptr);
    }
    var wasmTableMirror = [];
    function getWasmTableEntry(funcPtr) {
      var func = wasmTableMirror[funcPtr];
      if (!func) {
        if (funcPtr >= wasmTableMirror.length) wasmTableMirror.length = funcPtr + 1;
        wasmTableMirror[funcPtr] = func = wasmTable.get(funcPtr);
      }
      return func;
    }
    function dynCall(sig, ptr, args) {
      if (sig.includes("j")) {
        return dynCallLegacy(sig, ptr, args);
      }
      var rtn = getWasmTableEntry(ptr).apply(null, args);
      return rtn;
    }
    function getDynCaller(sig, ptr) {
      var argCache = [];
      return function() {
        argCache.length = 0;
        Object.assign(argCache, arguments);
        return dynCall(sig, ptr, argCache);
      };
    }
    function embind__requireFunction(signature, rawFunction) {
      signature = readLatin1String(signature);
      function makeDynCaller() {
        if (signature.includes("j")) {
          return getDynCaller(signature, rawFunction);
        }
        return getWasmTableEntry(rawFunction);
      }
      var fp = makeDynCaller();
      if (typeof fp != "function") {
        throwBindingError("unknown function pointer with signature " + signature + ": " + rawFunction);
      }
      return fp;
    }
    var UnboundTypeError = void 0;
    function getTypeName(type) {
      var ptr = ___getTypeName(type);
      var rv = readLatin1String(ptr);
      _free(ptr);
      return rv;
    }
    function throwUnboundTypeError(message, types) {
      var unboundTypes = [];
      var seen = {};
      function visit(type) {
        if (seen[type]) {
          return;
        }
        if (registeredTypes[type]) {
          return;
        }
        if (typeDependencies[type]) {
          typeDependencies[type].forEach(visit);
          return;
        }
        unboundTypes.push(type);
        seen[type] = true;
      }
      types.forEach(visit);
      throw new UnboundTypeError(message + ": " + unboundTypes.map(getTypeName).join([", "]));
    }
    function __embind_register_function(name, argCount, rawArgTypesAddr, signature, rawInvoker, fn, isAsync) {
      var argTypes = heap32VectorToArray(argCount, rawArgTypesAddr);
      name = readLatin1String(name);
      rawInvoker = embind__requireFunction(signature, rawInvoker);
      exposePublicSymbol(name, function() {
        throwUnboundTypeError("Cannot call " + name + " due to unbound types", argTypes);
      }, argCount - 1);
      whenDependentTypesAreResolved([], argTypes, function(argTypes2) {
        var invokerArgsArray = [argTypes2[0], null].concat(argTypes2.slice(1));
        replacePublicSymbol(name, craftInvokerFunction(name, invokerArgsArray, null, rawInvoker, fn, isAsync), argCount - 1);
        return [];
      });
    }
    function integerReadValueFromPointer(name, shift, signed) {
      switch (shift) {
        case 0:
          return signed ? function readS8FromPointer(pointer) {
            return HEAP8[pointer];
          } : function readU8FromPointer(pointer) {
            return HEAPU8[pointer];
          };
        case 1:
          return signed ? function readS16FromPointer(pointer) {
            return HEAP16[pointer >> 1];
          } : function readU16FromPointer(pointer) {
            return HEAPU16[pointer >> 1];
          };
        case 2:
          return signed ? function readS32FromPointer(pointer) {
            return HEAP32[pointer >> 2];
          } : function readU32FromPointer(pointer) {
            return HEAPU32[pointer >> 2];
          };
        default:
          throw new TypeError("Unknown integer type: " + name);
      }
    }
    function __embind_register_integer(primitiveType, name, size, minRange, maxRange) {
      name = readLatin1String(name);
      if (maxRange === -1) {
        maxRange = 4294967295;
      }
      var shift = getShiftFromSize(size);
      var fromWireType = (value) => value;
      if (minRange === 0) {
        var bitshift = 32 - 8 * size;
        fromWireType = (value) => value << bitshift >>> bitshift;
      }
      var isUnsignedType = name.includes("unsigned");
      var checkAssertions = (value, toTypeName) => {
      };
      var toWireType;
      if (isUnsignedType) {
        toWireType = function(destructors, value) {
          checkAssertions(value, this.name);
          return value >>> 0;
        };
      } else {
        toWireType = function(destructors, value) {
          checkAssertions(value, this.name);
          return value;
        };
      }
      registerType(primitiveType, { name, "fromWireType": fromWireType, "toWireType": toWireType, "argPackAdvance": 8, "readValueFromPointer": integerReadValueFromPointer(name, shift, minRange !== 0), destructorFunction: null });
    }
    function __embind_register_memory_view(rawType, dataTypeIndex, name) {
      var typeMapping = [Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array];
      var TA = typeMapping[dataTypeIndex];
      function decodeMemoryView(handle) {
        handle = handle >> 2;
        var heap = HEAPU32;
        var size = heap[handle];
        var data = heap[handle + 1];
        return new TA(heap.buffer, data, size);
      }
      name = readLatin1String(name);
      registerType(rawType, { name, "fromWireType": decodeMemoryView, "argPackAdvance": 8, "readValueFromPointer": decodeMemoryView }, { ignoreDuplicateRegistrations: true });
    }
    function __embind_register_std_string(rawType, name) {
      name = readLatin1String(name);
      var stdStringIsUTF8 = name === "std::string";
      registerType(rawType, { name, "fromWireType": function(value) {
        var length = HEAPU32[value >> 2];
        var payload = value + 4;
        var str;
        if (stdStringIsUTF8) {
          var decodeStartPtr = payload;
          for (var i = 0; i <= length; ++i) {
            var currentBytePtr = payload + i;
            if (i == length || HEAPU8[currentBytePtr] == 0) {
              var maxRead = currentBytePtr - decodeStartPtr;
              var stringSegment = UTF8ToString(decodeStartPtr, maxRead);
              if (str === void 0) {
                str = stringSegment;
              } else {
                str += String.fromCharCode(0);
                str += stringSegment;
              }
              decodeStartPtr = currentBytePtr + 1;
            }
          }
        } else {
          var a = new Array(length);
          for (var i = 0; i < length; ++i) {
            a[i] = String.fromCharCode(HEAPU8[payload + i]);
          }
          str = a.join("");
        }
        _free(value);
        return str;
      }, "toWireType": function(destructors, value) {
        if (value instanceof ArrayBuffer) {
          value = new Uint8Array(value);
        }
        var length;
        var valueIsOfTypeString = typeof value == "string";
        if (!(valueIsOfTypeString || value instanceof Uint8Array || value instanceof Uint8ClampedArray || value instanceof Int8Array)) {
          throwBindingError("Cannot pass non-string to std::string");
        }
        if (stdStringIsUTF8 && valueIsOfTypeString) {
          length = lengthBytesUTF8(value);
        } else {
          length = value.length;
        }
        var base = _malloc(4 + length + 1);
        var ptr = base + 4;
        HEAPU32[base >> 2] = length;
        if (stdStringIsUTF8 && valueIsOfTypeString) {
          stringToUTF8(value, ptr, length + 1);
        } else {
          if (valueIsOfTypeString) {
            for (var i = 0; i < length; ++i) {
              var charCode = value.charCodeAt(i);
              if (charCode > 255) {
                _free(ptr);
                throwBindingError("String has UTF-16 code units that do not fit in 8 bits");
              }
              HEAPU8[ptr + i] = charCode;
            }
          } else {
            for (var i = 0; i < length; ++i) {
              HEAPU8[ptr + i] = value[i];
            }
          }
        }
        if (destructors !== null) {
          destructors.push(_free, base);
        }
        return base;
      }, "argPackAdvance": 8, "readValueFromPointer": simpleReadValueFromPointer, destructorFunction: function(ptr) {
        _free(ptr);
      } });
    }
    function UTF16ToString(ptr, maxBytesToRead) {
      var str = "";
      for (var i = 0; !(i >= maxBytesToRead / 2); ++i) {
        var codeUnit = HEAP16[ptr + i * 2 >> 1];
        if (codeUnit == 0) break;
        str += String.fromCharCode(codeUnit);
      }
      return str;
    }
    function stringToUTF16(str, outPtr, maxBytesToWrite) {
      if (maxBytesToWrite === void 0) {
        maxBytesToWrite = 2147483647;
      }
      if (maxBytesToWrite < 2) return 0;
      maxBytesToWrite -= 2;
      var startPtr = outPtr;
      var numCharsToWrite = maxBytesToWrite < str.length * 2 ? maxBytesToWrite / 2 : str.length;
      for (var i = 0; i < numCharsToWrite; ++i) {
        var codeUnit = str.charCodeAt(i);
        HEAP16[outPtr >> 1] = codeUnit;
        outPtr += 2;
      }
      HEAP16[outPtr >> 1] = 0;
      return outPtr - startPtr;
    }
    function lengthBytesUTF16(str) {
      return str.length * 2;
    }
    function UTF32ToString(ptr, maxBytesToRead) {
      var i = 0;
      var str = "";
      while (!(i >= maxBytesToRead / 4)) {
        var utf32 = HEAP32[ptr + i * 4 >> 2];
        if (utf32 == 0) break;
        ++i;
        if (utf32 >= 65536) {
          var ch = utf32 - 65536;
          str += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
        } else {
          str += String.fromCharCode(utf32);
        }
      }
      return str;
    }
    function stringToUTF32(str, outPtr, maxBytesToWrite) {
      if (maxBytesToWrite === void 0) {
        maxBytesToWrite = 2147483647;
      }
      if (maxBytesToWrite < 4) return 0;
      var startPtr = outPtr;
      var endPtr = startPtr + maxBytesToWrite - 4;
      for (var i = 0; i < str.length; ++i) {
        var codeUnit = str.charCodeAt(i);
        if (codeUnit >= 55296 && codeUnit <= 57343) {
          var trailSurrogate = str.charCodeAt(++i);
          codeUnit = 65536 + ((codeUnit & 1023) << 10) | trailSurrogate & 1023;
        }
        HEAP32[outPtr >> 2] = codeUnit;
        outPtr += 4;
        if (outPtr + 4 > endPtr) break;
      }
      HEAP32[outPtr >> 2] = 0;
      return outPtr - startPtr;
    }
    function lengthBytesUTF32(str) {
      var len = 0;
      for (var i = 0; i < str.length; ++i) {
        var codeUnit = str.charCodeAt(i);
        if (codeUnit >= 55296 && codeUnit <= 57343) ++i;
        len += 4;
      }
      return len;
    }
    function __embind_register_std_wstring(rawType, charSize, name) {
      name = readLatin1String(name);
      var decodeString, encodeString, getHeap, lengthBytesUTF, shift;
      if (charSize === 2) {
        decodeString = UTF16ToString;
        encodeString = stringToUTF16;
        lengthBytesUTF = lengthBytesUTF16;
        getHeap = () => HEAPU16;
        shift = 1;
      } else if (charSize === 4) {
        decodeString = UTF32ToString;
        encodeString = stringToUTF32;
        lengthBytesUTF = lengthBytesUTF32;
        getHeap = () => HEAPU32;
        shift = 2;
      }
      registerType(rawType, { name, "fromWireType": function(value) {
        var length = HEAPU32[value >> 2];
        var HEAP = getHeap();
        var str;
        var decodeStartPtr = value + 4;
        for (var i = 0; i <= length; ++i) {
          var currentBytePtr = value + 4 + i * charSize;
          if (i == length || HEAP[currentBytePtr >> shift] == 0) {
            var maxReadBytes = currentBytePtr - decodeStartPtr;
            var stringSegment = decodeString(decodeStartPtr, maxReadBytes);
            if (str === void 0) {
              str = stringSegment;
            } else {
              str += String.fromCharCode(0);
              str += stringSegment;
            }
            decodeStartPtr = currentBytePtr + charSize;
          }
        }
        _free(value);
        return str;
      }, "toWireType": function(destructors, value) {
        if (!(typeof value == "string")) {
          throwBindingError("Cannot pass non-string to C++ string type " + name);
        }
        var length = lengthBytesUTF(value);
        var ptr = _malloc(4 + length + charSize);
        HEAPU32[ptr >> 2] = length >> shift;
        encodeString(value, ptr + 4, length + charSize);
        if (destructors !== null) {
          destructors.push(_free, ptr);
        }
        return ptr;
      }, "argPackAdvance": 8, "readValueFromPointer": simpleReadValueFromPointer, destructorFunction: function(ptr) {
        _free(ptr);
      } });
    }
    function __embind_register_void(rawType, name) {
      name = readLatin1String(name);
      registerType(rawType, { isVoid: true, name, "argPackAdvance": 0, "fromWireType": function() {
        return void 0;
      }, "toWireType": function(destructors, o2) {
        return void 0;
      } });
    }
    var emval_symbols = {};
    function getStringOrSymbol(address) {
      var symbol = emval_symbols[address];
      if (symbol === void 0) {
        return readLatin1String(address);
      }
      return symbol;
    }
    function emval_get_global() {
      if (typeof globalThis == "object") {
        return globalThis;
      }
      function testGlobal(obj) {
        obj["$$$embind_global$$$"] = obj;
        var success = typeof $$$embind_global$$$ == "object" && obj["$$$embind_global$$$"] == obj;
        if (!success) {
          delete obj["$$$embind_global$$$"];
        }
        return success;
      }
      if (typeof $$$embind_global$$$ == "object") {
        return $$$embind_global$$$;
      }
      if (typeof global == "object" && testGlobal(global)) {
        $$$embind_global$$$ = global;
      } else if (typeof self == "object" && testGlobal(self)) {
        $$$embind_global$$$ = self;
      }
      if (typeof $$$embind_global$$$ == "object") {
        return $$$embind_global$$$;
      }
      throw Error("unable to get global object.");
    }
    function __emval_get_global(name) {
      if (name === 0) {
        return Emval.toHandle(emval_get_global());
      } else {
        name = getStringOrSymbol(name);
        return Emval.toHandle(emval_get_global()[name]);
      }
    }
    function __emval_incref(handle) {
      if (handle > 4) {
        emval_handle_array[handle].refcount += 1;
      }
    }
    function requireRegisteredType(rawType, humanName) {
      var impl = registeredTypes[rawType];
      if (void 0 === impl) {
        throwBindingError(humanName + " has unknown type " + getTypeName(rawType));
      }
      return impl;
    }
    function craftEmvalAllocator(argCount) {
      var argsList = new Array(argCount + 1);
      return function(constructor, argTypes, args) {
        argsList[0] = constructor;
        for (var i = 0; i < argCount; ++i) {
          var argType = requireRegisteredType(HEAPU32[argTypes + i * 4 >> 2], "parameter " + i);
          argsList[i + 1] = argType["readValueFromPointer"](args);
          args += argType["argPackAdvance"];
        }
        var obj = new (constructor.bind.apply(constructor, argsList))();
        return Emval.toHandle(obj);
      };
    }
    var emval_newers = {};
    function __emval_new(handle, argCount, argTypes, args) {
      handle = Emval.toValue(handle);
      var newer = emval_newers[argCount];
      if (!newer) {
        newer = craftEmvalAllocator(argCount);
        emval_newers[argCount] = newer;
      }
      return newer(handle, argTypes, args);
    }
    function _abort() {
      abort("");
    }
    function _emscripten_memcpy_big(dest, src, num2) {
      HEAPU8.copyWithin(dest, src, src + num2);
    }
    function getHeapMax() {
      return 2147483648;
    }
    function emscripten_realloc_buffer(size) {
      var b = wasmMemory.buffer;
      try {
        wasmMemory.grow(size - b.byteLength + 65535 >>> 16);
        updateMemoryViews();
        return 1;
      } catch (e) {
      }
    }
    function _emscripten_resize_heap(requestedSize) {
      var oldSize = HEAPU8.length;
      requestedSize = requestedSize >>> 0;
      var maxHeapSize = getHeapMax();
      if (requestedSize > maxHeapSize) {
        return false;
      }
      let alignUp = (x, multiple) => x + (multiple - x % multiple) % multiple;
      for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
        var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown);
        overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296);
        var newSize = Math.min(maxHeapSize, alignUp(Math.max(requestedSize, overGrownHeapSize), 65536));
        var replacement = emscripten_realloc_buffer(newSize);
        if (replacement) {
          return true;
        }
      }
      return false;
    }
    embind_init_charCodes();
    BindingError = Module2["BindingError"] = extendError(Error, "BindingError");
    InternalError = Module2["InternalError"] = extendError(Error, "InternalError");
    init_emval();
    UnboundTypeError = Module2["UnboundTypeError"] = extendError(Error, "UnboundTypeError");
    var wasmImports = { "n": ___cxa_throw, "o": __embind_register_bigint, "l": __embind_register_bool, "r": __embind_register_emval, "k": __embind_register_float, "c": __embind_register_function, "b": __embind_register_integer, "a": __embind_register_memory_view, "g": __embind_register_std_string, "f": __embind_register_std_wstring, "m": __embind_register_void, "d": __emval_decref, "e": __emval_get_global, "i": __emval_incref, "h": __emval_new, "j": _abort, "q": _emscripten_memcpy_big, "p": _emscripten_resize_heap };
    var asm = createWasm();
    var ___wasm_call_ctors = function() {
      return (___wasm_call_ctors = Module2["asm"]["t"]).apply(null, arguments);
    };
    var _malloc = function() {
      return (_malloc = Module2["asm"]["u"]).apply(null, arguments);
    };
    var _free = function() {
      return (_free = Module2["asm"]["v"]).apply(null, arguments);
    };
    var ___getTypeName = Module2["___getTypeName"] = function() {
      return (___getTypeName = Module2["___getTypeName"] = Module2["asm"]["w"]).apply(null, arguments);
    };
    var __embind_initialize_bindings = Module2["__embind_initialize_bindings"] = function() {
      return (__embind_initialize_bindings = Module2["__embind_initialize_bindings"] = Module2["asm"]["x"]).apply(null, arguments);
    };
    var ___errno_location = function() {
      return (___errno_location = Module2["asm"]["__errno_location"]).apply(null, arguments);
    };
    var ___cxa_is_pointer_type = function() {
      return (___cxa_is_pointer_type = Module2["asm"]["z"]).apply(null, arguments);
    };
    var calledRun;
    dependenciesFulfilled = function runCaller() {
      if (!calledRun) run();
      if (!calledRun) dependenciesFulfilled = runCaller;
    };
    function run() {
      if (runDependencies > 0) {
        return;
      }
      preRun();
      if (runDependencies > 0) {
        return;
      }
      function doRun() {
        if (calledRun) return;
        calledRun = true;
        Module2["calledRun"] = true;
        if (ABORT) return;
        initRuntime();
        readyPromiseResolve(Module2);
        if (Module2["onRuntimeInitialized"]) Module2["onRuntimeInitialized"]();
        postRun();
      }
      if (Module2["setStatus"]) {
        Module2["setStatus"]("Running...");
        setTimeout(function() {
          setTimeout(function() {
            Module2["setStatus"]("");
          }, 1);
          doRun();
        }, 1);
      } else {
        doRun();
      }
    }
    if (Module2["preInit"]) {
      if (typeof Module2["preInit"] == "function") Module2["preInit"] = [Module2["preInit"]];
      while (Module2["preInit"].length > 0) {
        Module2["preInit"].pop()();
      }
    }
    run();
    return Module2.ready;
  });
})();
var webp_dec_default = Module;

// node_modules/@jsquash/webp/utils.js
function initEmscriptenModule(moduleFactory, wasmModule, moduleOptionOverrides = {}) {
  let instantiateWasm2;
  if (wasmModule) {
    instantiateWasm2 = (imports, callback) => {
      const instance = new WebAssembly.Instance(wasmModule, imports);
      callback(instance);
      return instance.exports;
    };
  }
  return moduleFactory({
    // Just to be safe, don't automatically invoke any wasm functions
    noInitialRun: true,
    instantiateWasm: instantiateWasm2,
    ...moduleOptionOverrides
  });
}

// node_modules/@jsquash/webp/decode.js
var emscriptenModule;
async function init(module, moduleOptionOverrides) {
  let actualModule = module;
  let actualOptions = moduleOptionOverrides;
  if (arguments.length === 1 && !(module instanceof WebAssembly.Module)) {
    actualModule = void 0;
    actualOptions = module;
  }
  emscriptenModule = initEmscriptenModule(webp_dec_default, actualModule, actualOptions);
}
async function decode2(buffer) {
  if (!emscriptenModule)
    init();
  const module = await emscriptenModule;
  const result = module.decode(buffer);
  if (!result)
    throw new Error("Decoding error");
  return result;
}

// node_modules/@jsquash/webp/codec/dec/webp_dec.wasm
var webp_dec_default2 = __toBinaryNode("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AiABKAIMNgIMIAIgASgCEDYCECACIAEoAhQ2AhQgAiABKAIYNgIYIAIgASgCHDYCHCACIAEoAiA2AiAgAiABKAIkNgIkIAIgASgCKDYCKCACIAEoAiw2AiwgAiABKAIwNgIwIAIgASgCNDYCNCACIAEoAjg2AjggAiABKAI8NgI8IAFBQGshASACQUBrIgIgBU0NAAsLIAIgBE8NAQNAIAIgASgCADYCACABQQRqIQEgAkEEaiICIARJDQALDAELIANBBEkEQCAAIQIMAQsgACADQQRrIgRLBEAgACECDAELIAAhAgNAIAIgAS0AADoAACACIAEtAAE6AAEgAiABLQACOgACIAIgAS0AAzoAAyABQQRqIQEgAkEEaiICIARNDQALCyACIANJBEADQCACIAEtAAA6AAAgAUEBaiEBIAJBAWoiAiADRw0ACwsgAAvyAgICfwF+AkAgAkUNACAAIAE6AAAgACACaiIDQQFrIAE6AAAgAkEDSQ0AIAAgAToAAiAAIAE6AAEgA0EDayABOgAAIANBAmsgAToAACACQQdJDQAgACABOgADIANBBGsgAToAACACQQlJDQAgAEEAIABrQQNxIgRqIgMgAUH/AXFBgYKECGwiATYCACADIAIgBGtBfHEiBGoiAkEEayABNgIAIARBCUkNACADIAE2AgggAyABNgIEIAJBCGsgATYCACACQQxrIAE2AgAgBEEZSQ0AIAMgATYCGCADIAE2AhQgAyABNgIQIAMgATYCDCACQRBrIAE2AgAgAkEUayABNgIAIAJBGGsgATYCACACQRxrIAE2AgAgBCADQQRxQRhyIgRrIgJBIEkNACABrUKBgICAEH4hBSADIARqIQEDQCABIAU3AxggASAFNwMQIAEgBTcDCCABIAU3AwAgAUEgaiEBIAJBIGsiAkEfSw0ACwsgAAuXKQELfyMAQRBrIgskAAJAAkACQAJAAkACQAJAAkACQCAAQfQBTQRAQaDbACgCACIGQRAgAEELakF4cSAAQQtJGyIFQQN2IgB2IgFBA3EEQAJAIAFBf3NBAXEgAGoiAkEDdCIBQcjbAGoiACABQdDbAGooAgAiASgCCCIERgRAQaDbACAGQX4gAndxNgIADAELIAQgADYCDCAAIAQ2AggLIAFBCGohACABIAJBA3QiAkEDcjYCBCABIAJqIgEgASgCBEEBcjYCBAwKCyAFQajbACgCACIHTQ0BIAEEQAJAQQIgAHQiAkEAIAJrciABIAB0cSIAQQAgAGtxaCIBQQN0IgBByNsAaiICIABB0NsAaigCACIAKAIIIgRGBEBBoNsAIAZBfiABd3EiBjYCAAwBCyAEIAI2AgwgAiAENgIICyAAIAVBA3I2AgQgACAFaiIIIAFBA3QiASAFayIEQQFyNgIEIAAgAWogBDYCACAHBEAgB0F4cUHI2wBqIQFBtNsAKAIAIQICfyAGQQEgB0EDdnQiA3FFBEBBoNsAIAMgBnI2AgAgAQwBCyABKAIICyEDIAEgAjYCCCADIAI2AgwgAiABNgIMIAIgAzYCCAsgAEEIaiEAQbTbACAINgIAQajbACAENgIADAoLQaTbACgCACIKRQ0BIApBACAKa3FoQQJ0QdDdAGooAgAiAigCBEF4cSAFayEDIAIhAQNAAkAgASgCECIARQRAIAEoAhQiAEUNAQsgACgCBEF4cSAFayIBIAMgASADSSIBGyEDIAAgAiABGyECIAAhAQwBCwsgAigCGCEJIAIgAigCDCIERwRAQbDbACgCABogAigCCCIAIAQ2AgwgBCAANgIIDAkLIAJBFGoiASgCACIARQRAIAIoAhAiAEUNAyACQRBqIQELA0AgASEIIAAiBEEUaiIBKAIAIgANACAEQRBqIQEgBCgCECIADQALIAhBADYCAAwIC0F/IQUgAEG/f0sNACAAQQtqIgBBeHEhBUGk2wAoAgAiCEUNAEEAIAVrIQMCQAJAAkACf0EAIAVBgAJJDQAaQR8gBUH///8HSw0AGiAFQSYgAEEIdmciAGt2QQFxIABBAXRrQT5qCyIHQQJ0QdDdAGooAgAiAUUEQEEAIQAMAQtBACEAIAVBGSAHQQF2a0EAIAdBH0cbdCECA0ACQCABKAIEQXhxIAVrIgYgA08NACABIQQgBiIDDQBBACEDIAEhAAwDCyAAIAEoAhQiBiAGIAEgAkEddkEEcWooAhAiAUYbIAAgBhshACACQQF0IQIgAQ0ACwsgACAEckUEQEEAIQRBAiAHdCIAQQAgAGtyIAhxIgBFDQMgAEEAIABrcWhBAnRB0N0AaigCACEACyAARQ0BCwNAIAAoAgRBeHEgBWsiAiADSSEBIAIgAyABGyEDIAAgBCABGyEEIAAoAhAiAQR/IAEFIAAoAhQLIgANAAsLIARFDQAgA0Go2wAoAgAgBWtPDQAgBCgCGCEHIAQgBCgCDCICRwRAQbDbACgCABogBCgCCCIAIAI2AgwgAiAANgIIDAcLIARBFGoiASgCACIARQRAIAQoAhAiAEUNAyAEQRBqIQELA0AgASEGIAAiAkEUaiIBKAIAIgANACACQRBqIQEgAigCECIADQALIAZBADYCAAwGCyAFQajbACgCACIETQRAQbTbACgCACEAAkAgBCAFayIBQRBPBEAgACAFaiICIAFBAXI2AgQgACAEaiABNgIAIAAgBUEDcjYCBAwBCyAAIARBA3I2AgQgACAEaiIBIAEoAgRBAXI2AgRBACECQQAhAQtBqNsAIAE2AgBBtNsAIAI2AgAgAEEIaiEADAgLIAVBrNsAKAIAIgJJBEBBrNsAIAIgBWsiATYCAEG42wBBuNsAKAIAIgAgBWoiAjYCACACIAFBAXI2AgQgACAFQQNyNgIEIABBCGohAAwIC0EAIQAgBUEvaiIDAn9B+N4AKAIABEBBgN8AKAIADAELQYTfAEJ/NwIAQfzeAEKAoICAgIAENwIAQfjeACALQQxqQXBxQdiq1aoFczYCAEGM3wBBADYCAEHc3gBBADYCAEGAIAsiAWoiBkEAIAFrIghxIgEgBU0NB0HY3gAoAgAiBARAQdDeACgCACIHIAFqIgkgB00NCCAEIAlJDQgLAkBB3N4ALQAAQQRxRQRAAkACQAJAAkBBuNsAKAIAIgQEQEHg3gAhAANAIAQgACgCACIHTwRAIAcgACgCBGogBEsNAwsgACgCCCIADQALC0EAECIiAkF/Rg0DIAEhBkH83gAoAgAiAEEBayIEIAJxBEAgASACayACIARqQQAgAGtxaiEGCyAFIAZPDQNB2N4AKAIAIgAEQEHQ3gAoAgAiBCAGaiIIIARNDQQgACAISQ0ECyAGECIiACACRw0BDAULIAYgAmsgCHEiBhAiIgIgACgCACAAKAIEakYNASACIQALIABBf0YNASAGIAVBMGpPBEAgACECDAQLQYDfACgCACICIAMgBmtqQQAgAmtxIgIQIkF/Rg0BIAIgBmohBiAAIQIMAwsgAkF/Rw0CC0Hc3gBB3N4AKAIAQQRyNgIACyABECIhAkEAECIhACACQX9GDQUgAEF/Rg0FIAAgAk0NBSAAIAJrIgYgBUEoak0NBQtB0N4AQdDeACgCACAGaiIANgIAQdTeACgCACAASQRAQdTeACAANgIACwJAQbjbACgCACIDBEBB4N4AIQADQCACIAAoAgAiASAAKAIEIgRqRg0CIAAoAggiAA0ACwwEC0Gw2wAoAgAiAEEAIAAgAk0bRQRAQbDbACACNgIAC0EAIQBB5N4AIAY2AgBB4N4AIAI2AgBBwNsAQX82AgBBxNsAQfjeACgCADYCAEHs3gBBADYCAANAIABBA3QiAUHQ2wBqIAFByNsAaiIENgIAIAFB1NsAaiAENgIAIABBAWoiAEEgRw0AC0Gs2wAgBkEoayIAQXggAmtBB3FBACACQQhqQQdxGyIBayIENgIAQbjbACABIAJqIgE2AgAgASAEQQFyNgIEIAAgAmpBKDYCBEG82wBBiN8AKAIANgIADAQLIAAtAAxBCHENAiABIANLDQIgAiADTQ0CIAAgBCAGajYCBEG42wAgA0F4IANrQQdxQQAgA0EIakEHcRsiAGoiATYCAEGs2wBBrNsAKAIAIAZqIgIgAGsiADYCACABIABBAXI2AgQgAiADakEoNgIEQbzbAEGI3wAoAgA2AgAMAwtBACEEDAULQQAhAgwDC0Gw2wAoAgAgAksEQEGw2wAgAjYCAAsgAiAGaiEBQeDeACEAAkACQAJAAkACQAJAA0AgASAAKAIARwRAIAAoAggiAA0BDAILCyAALQAMQQhxRQ0BC0Hg3gAhAANAIAMgACgCACIBTwRAIAEgACgCBGoiBCADSw0DCyAAKAIIIQAMAAsACyAAIAI2AgAgACAAKAIEIAZqNgIEIAJBeCACa0EHcUEAIAJBCGpBB3EbaiIHIAVBA3I2AgQgAUF4IAFrQQdxQQAgAUEIakEHcRtqIgYgBSAHaiIFayEAIAMgBkYEQEG42wAgBTYCAEGs2wBBrNsAKAIAIABqIgA2AgAgBSAAQQFyNgIEDAMLQbTbACgCACAGRgRAQbTbACAFNgIAQajbAEGo2wAoAgAgAGoiADYCACAFIABBAXI2AgQgACAFaiAANgIADAMLIAYoAgQiA0EDcUEBRgRAIANBeHEhCQJAIANB/wFNBEAgBigCDCIBIAYoAggiAkYEQEGg2wBBoNsAKAIAQX4gA0EDdndxNgIADAILIAIgATYCDCABIAI2AggMAQsgBigCGCEIAkAgBiAGKAIMIgJHBEAgBigCCCIBIAI2AgwgAiABNgIIDAELAkAgBkEUaiIDKAIAIgENACAGQRBqIgMoAgAiAQ0AQQAhAgwBCwNAIAMhBCABIgJBFGoiAygCACIBDQAgAkEQaiEDIAIoAhAiAQ0ACyAEQQA2AgALIAhFDQACQCAGKAIcIgFBAnRB0N0AaiIEKAIAIAZGBEAgBCACNgIAIAINAUGk2wBBpNsAKAIAQX4gAXdxNgIADAILIAhBEEEUIAgoAhAgBkYbaiACNgIAIAJFDQELIAIgCDYCGCAGKAIQIgEEQCACIAE2AhAgASACNgIYCyAGKAIUIgFFDQAgAiABNgIUIAEgAjYCGAsgBiAJaiIGKAIEIQMgACAJaiEACyAGIANBfnE2AgQgBSAAQQFyNgIEIAAgBWogADYCACAAQf8BTQRAIABBeHFByNsAaiEBAn9BoNsAKAIAIgJBASAAQQN2dCIAcUUEQEGg2wAgACACcjYCACABDAELIAEoAggLIQAgASAFNgIIIAAgBTYCDCAFIAE2AgwgBSAANgIIDAMLQR8hAyAAQf///wdNBEAgAEEmIABBCHZnIgFrdkEBcSABQQF0a0E+aiEDCyAFIAM2AhwgBUIANwIQIANBAnRB0N0AaiEBAkBBpNsAKAIAIgJBASADdCIEcUUEQEGk2wAgAiAEcjYCACABIAU2AgAMAQsgAEEZIANBAXZrQQAgA0EfRxt0IQMgASgCACECA0AgAiIBKAIEQXhxIABGDQMgA0EddiECIANBAXQhAyABIAJBBHFqIgQoAhAiAg0ACyAEIAU2AhALIAUgATYCGCAFIAU2AgwgBSAFNgIIDAILQazbACAGQShrIgBBeCACa0EHcUEAIAJBCGpBB3EbIgFrIgg2AgBBuNsAIAEgAmoiATYCACABIAhBAXI2AgQgACACakEoNgIEQbzbAEGI3wAoAgA2AgAgAyAEQScgBGtBB3FBACAEQSdrQQdxG2pBL2siACAAIANBEGpJGyIBQRs2AgQgAUHo3gApAgA3AhAgAUHg3gApAgA3AghB6N4AIAFBCGo2AgBB5N4AIAY2AgBB4N4AIAI2AgBB7N4AQQA2AgAgAUEYaiEAA0AgAEEHNgIEIABBCGohAiAAQQRqIQAgAiAESQ0ACyABIANGDQMgASABKAIEQX5xNgIEIAMgASADayICQQFyNgIEIAEgAjYCACACQf8BTQRAIAJBeHFByNsAaiEAAn9BoNsAKAIAIgFBASACQQN2dCICcUUEQEGg2wAgASACcjYCACAADAELIAAoAggLIQEgACADNgIIIAEgAzYCDCADIAA2AgwgAyABNgIIDAQLQR8hACACQf///wdNBEAgAkEmIAJBCHZnIgBrdkEBcSAAQQF0a0E+aiEACyADIAA2AhwgA0IANwIQIABBAnRB0N0AaiEBAkBBpNsAKAIAIgRBASAAdCIGcUUEQEGk2wAgBCAGcjYCACABIAM2AgAMAQsgAkEZIABBAXZrQQAgAEEfRxt0IQAgASgCACEEA0AgBCIBKAIEQXhxIAJGDQQgAEEddiEEIABBAXQhACABIARBBHFqIgYoAhAiBA0ACyAGIAM2AhALIAMgATYCGCADIAM2AgwgAyADNgIIDAMLIAEoAggiACAFNgIMIAEgBTYCCCAFQQA2AhggBSABNgIMIAUgADYCCAsgB0EIaiEADAULIAEoAggiACADNgIMIAEgAzYCCCADQQA2AhggAyABNgIMIAMgADYCCAtBrNsAKAIAIgAgBU0NAEGs2wAgACAFayIBNgIAQbjbAEG42wAoAgAiACAFaiICNgIAIAIgAUEBcjYCBCAAIAVBA3I2AgQgAEEIaiEADAMLQdDiAEEwNgIAQQAhAAwCCwJAIAdFDQACQCAEKAIcIgBBAnRB0N0AaiIBKAIAIARGBEAgASACNgIAIAINAUGk2wAgCEF+IAB3cSIINgIADAILIAdBEEEUIAcoAhAgBEYbaiACNgIAIAJFDQELIAIgBzYCGCAEKAIQIgAEQCACIAA2AhAgACACNgIYCyAEKAIUIgBFDQAgAiAANgIUIAAgAjYCGAsCQCADQQ9NBEAgBCADIAVqIgBBA3I2AgQgACAEaiIAIAAoAgRBAXI2AgQMAQsgBCAFQQNyNgIEIAQgBWoiAiADQQFyNgIEIAIgA2ogAzYCACADQf8BTQRAIANBeHFByNsAaiEAAn9BoNsAKAIAIgFBASADQQN2dCIDcUUEQEGg2wAgASADcjYCACAADAELIAAoAggLIQEgACACNgIIIAEgAjYCDCACIAA2AgwgAiABNgIIDAELQR8hACADQf///wdNBEAgA0EmIANBCHZnIgBrdkEBcSAAQQF0a0E+aiEACyACIAA2AhwgAkIANwIQIABBAnRB0N0AaiEBAkACQCAIQQEgAHQiBnFFBEBBpNsAIAYgCHI2AgAgASACNgIADAELIANBGSAAQQF2a0EAIABBH0cbdCEAIAEoAgAhBQNAIAUiASgCBEF4cSADRg0CIABBHXYhBiAAQQF0IQAgASAGQQRxaiIGKAIQIgUNAAsgBiACNgIQCyACIAE2AhggAiACNgIMIAIgAjYCCAwBCyABKAIIIgAgAjYCDCABIAI2AgggAkEANgIYIAIgATYCDCACIAA2AggLIARBCGohAAwBCwJAIAlFDQACQCACKAIcIgBBAnRB0N0AaiIBKAIAIAJGBEAgASAENgIAIAQNAUGk2wAgCkF+IAB3cTYCAAwCCyAJQRBBFCAJKAIQIAJGG2ogBDYCACAERQ0BCyAEIAk2AhggAigCECIABEAgBCAANgIQIAAgBDYCGAsgAigCFCIARQ0AIAQgADYCFCAAIAQ2AhgLAkAgA0EPTQRAIAIgAyAFaiIAQQNyNgIEIAAgAmoiACAAKAIEQQFyNgIEDAELIAIgBUEDcjYCBCACIAVqIgQgA0EBcjYCBCADIARqIAM2AgAgBwRAIAdBeHFByNsAaiEAQbTbACgCACEBAn9BASAHQQN2dCIFIAZxRQRAQaDbACAFIAZyNgIAIAAMAQsgACgCCAshBiAAIAE2AgggBiABNgIMIAEgADYCDCABIAY2AggLQbTbACAENgIAQajbACADNgIACyACQQhqIQALIAtBEGokACAAC7wCAQV/IAAgARATIQUgACgCACECIAAoAgQhBgJAIAAoAggiAUEATg0AIAAoAgwiAyAAKAIUSQRAIAMoAAAhBCAAIANBA2o2AgwgACACQRh0IARBCHZBgP4DcSAEQRh0IARBgP4DcUEIdHJyQQh2ciICNgIAIAFBGGohAQwBCyAAKAIQIANLBEAgACADQQFqNgIMIAAgAUEIaiIBNgIIIAAgAy0AACACQQh0ciICNgIADAELIAAoAhgEQEEAIQEMAQsgAEEBNgIYIAAgAkEIdCICNgIAIAFBCGohAQsgACABAn8gAiABdiIEIAZBAXZB////B3EiA0sEQCAAIANBf3MgAXQgAmo2AgAgBiADawwBCyADQQFqCyICZ0EYcyIBazYCCCAAIAIgAXRBAWs2AgRBACAFayAFIAMgBEkbC10BA39BBCECAn8gACABckEDcUUEQEEAIAAoAgAgASgCAEYNARoLAkADQCAALQAAIgMgAS0AACIERw0BIAFBAWohASAAQQFqIQAgAkEBayICDQALQQAPCyADIARrCwt0AQF/IAJFBEAgACgCBCABKAIERg8LIAAgAUYEQEEBDwsgASgCBCICLQAAIQECQCAAKAIEIgMtAAAiAEUNACAAIAFHDQADQCACLQABIQEgAy0AASIARQ0BIAJBAWohAiADQQFqIQMgACABRg0ACwsgACABRgv/AwERfyABQQNsIQ5BACABayEPIAFBfWwhEEEAIAFBAnRrIRFBACABQQF0IhJrIRMgBEEBdEEBciEUA0AgAyEEAkAgACATaiIKLQAAIgggACABaiIMLQAAIgtrIhVB78kAai0AACAAIA9qIg0tAAAiAyAALQAAIglrQe/JAGotAABBAnRqIBRKDQAgACARai0AACAAIBBqLQAAIgdrQe/JAGotAAAgBUoNACAHIAhrQe/JAGotAAAgBUoNACAIIANrQe/JAGotAAAiFiAFSg0AIAAgDmotAAAgACASai0AACIHa0HvyQBqLQAAIAVKDQAgByALa0HvyQBqLQAAIAVKDQAgCyAJa0HvyQBqLQAAIhcgBUoNACAJIANrQQNsIQcCfyAGIBZOIAYgF05xRQRAIA0gAyAHIBVB/DdqLAAAaiIDQQNqQQN1QfDAAGosAABqQe/DAGotAAA6AAAgACEMIAkgA0EEakEDdUHwwABqLAAAawwBCyAKIAggB0EEakEDdUHwwABqLAAAIghBAWpBAXUiCmpB78MAai0AADoAACANIAdBA2pBA3VB8MAAaiwAACADakHvwwBqLQAAOgAAIAAgCSAIa0HvwwBqLQAAOgAAIAsgCmsLIQMgDCADQe/DAGotAAA6AAALIARBAWshAyAAIAJqIQAgBEEBSw0ACwv0AQEHfwJAIAFBAEwNACAAQUBrIQYDQCAGKAIAIAAoAjhIBEAgACgCGEEATA0CCyAAKAIEBEAgACAAKQJMQiCJNwJMCyAAIAJBhOEAQYDhACAAKAIAGygCABEDAAJAIAAoAgQNACAAKAI0IAAoAghsQQBMDQAgACgCTCEHIAAoAlAhCEEAIQUDQCAHIAVBAnQiCWoiCiAKKAIAIAggCWooAgBqNgIAIAVBAWoiBSAAKAI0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akG0AWogBSANIAogBhAnIANBAUYNAQNAIAAgAkEBayIDQRRsakG0AWogBSANIAYgBhAnIAJBAUshBCADIQIgBA0ACwwBCyAGIApGDQAgBiAKIAggCWxBAnQQFBoLIA8gEGohAwJAIA5BAEwNAEEAIQlBACECIA5BBE8EQCAOQXxxIQ8DQCACIANqIAYgAkECdGooAgBBCHY6AAAgAyACQQFyIgRqIAYgBEECdGooAgBBCHY6AAAgAyACQQJyIgRqIAYgBEECdGooAgBBCHY6AAAgAyACQQNyIgRqIAYgBEECdGooAgBBCHY6AAAgAkEEaiICIA9HDQALCyAOQQNxIgRFDQADQCACIANqIAYgAkECdGooAgBBCHY6AAAgAkEBaiECIAlBAWoiCSAERw0ACwsgCygCDCIEBEAgCygCjAEhAiAIQQFxBH8gAiADIAMgByAEQQJ0QbDgAGooAgARAQAgBUEBaiEFIAMiAiAHagUgAwshBCAIQQFHBEADQCACIAQgBCAHIAsoAgxBAnRBsOAAaigCABEBACAEIAQgB2oiAiACIAcgCygCDEECdEGw4ABqKAIAEQEAIAIgB2ohBCACIQMgBUECaiIFIA1HDQALCyALIAM2AowBCyAKIAAoAmQiCSAIbEECdGohCiANIQUgDCAIayIMQQBKDQALCyAAIAE2AmwgACABNgJ0C+IBAQR/IAAEfyAALQAABUEACyEAAkAgA0EATA0AIANBA3EhBQJAIANBBEkEQEEAIQMMAQsgA0F8cSEHQQAhAwNAIAIgA2ogASADai0AACAAaiIAOgAAIAIgA0EBciIEaiABIARqLQAAIABqIgA6AAAgAiADQQJyIgRqIAEgBGotAAAgAGoiADoAACACIANBA3IiBGogASAEai0AACAAaiIAOgAAIANBBGoiAyAHRw0ACwsgBUUNAANAIAIgA2ogASADai0AACAAaiIAOgAAIANBAWohAyAGQQFqIgYgBUcNAAsLC88CAQR/AkAgAARAIANBAEwNASADQQFHBEAgA0EBcSEFIANBfnEhBwNAIAIgBGogASAEai0AACAAIARqLQAAajoAACACIARBAXIiA2ogASADai0AACAAIANqLQAAajoAACAEQQJqIgQgB0cNAAsgBUUNAgsgAiAEaiABIARqLQAAIAAgBGotAABqOgAADwsgA0EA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AigCGCACKAIcajYCGCACIAIoAkQgAigCSGo2AkQgAiACKAJAQQFqNgJAIAEoAhwiAigCGEEATARAQYjhACEDAkACQCACKAIEDQBBjOEAIQMgAigCFA0AIAIoAjQgAigCCGxBAEwNASACKAJMIQRBACEDA0AgAigCRCADaiAEIANBAnQiCGooAgA6AAAgAigCTCIEIAhqQQA2AgAgA0EBaiIDIAIoAjQgAigCCGxIDQALDAELIAIgAygCABEAAAsgAiACKAIYIAIoAhxqNgIYIAIgAigCRCACKAJIajYCRCACIAIoAkBBAWo2AkALIAEoAiAiAigCGEEATARAQYjhACEDAkACQCACKAIEDQBBjOEAIQMgAigCFA0AIAIoAjQgAigCCGxBAEwNASACKAJMIQRBACEDA0AgAigCRCADaiAEIANBAnQiCGooAgA6AAAgAigCTCIEIAhqQQA2AgAgA0EBaiIDIAIoAjQgAigCCGxIDQALDAELIAIgAygCABEAAAsgAiACKAIYIAIoAhxqNgIYIAIgAigCRCACKAJIajYCRCACIAIoAkBBAWo2AkAgASgCICECCyABKAIYIgMoAkQgASgCHCgCRCACKAJEIAwgAygCNCAOEQIAIAZBAWohBiAMIAsoAhRqIQwgASgCGCICQUBrKAIAIAIoAjhIDQALCyAGIAlqIQkgByAKSA0ACyAJC+kCAQl/IAEoAgAiBCgCHCIGIAQoAiwiAyABKAIQIghsaiEFAkAgACgCaCIHBEAgACgCECICQQBMDQEgBCgCICEJIAEoAiQhAyAAKAIAIQYgBCgCECEKQQAhAANAIAcgAyACIAcgBhAbIgsgBmxqIQcgAxAkIABqIQAgAiALayICQQBKDQALIABBAEwNASAKIAggCWxqIAQoAiAgBSAEKAIsIAEoAiQoAjQgAEEBEDFBAA8LIAZFDQAgAkEATA0AIAAoAmAhASACQQhPBEAgAkF4cSEEQQAhAANAIAVB/wEgARAVIANqQf8BIAEQFSADakH/ASABEBUgA2pB/wEgARAVIANqQf8BIAEQFSADakH/ASABEBUgA2pB/wEgARAVIANqQf8BIAEQFSADaiEFIABBCGoiACAERw0ACwsgAkEHcSICRQ0AQQAhAANAIAVB/wEgARAVIANqIQUgAEEBaiIAIAJHDQALC0EAC7MCAQd/IAEoAhghBCAAKAIQIQMCQCABKAIAKAIAIgJBDE1BAEEBIAJ0QbogcRtFIAJBC2tBfElxDQAgACgCaCICRQ0AIAAoAhQgACgCICACIAAoAgAgACgCDCADQQAQMQsgA0EATARAQQAPCyADQQFqQQF1IQYgACgCICEFIAAoAhQhAgNAIAIgBCADIAIgBRAbIgcgBWxqIQIgBBAkIAhqIQggAyAHayIDQQBKDQALIAAoAhghAyABKAIcIQQgACgCJCEFIAYhAgNAIAQgAiADIAUQGyEHIAQQJBogAyAFIAdsaiEDIAIgB2siAkEASg0ACyAAKAIcIQMgASgCICEBIAAoAiQhAANAIAEgBiADIAAQGyECIAEQJBogAyAAIAJsaiEDIAYgAmsiBkEASg0ACyAIC8cBAQp/IAAoAggiA0EASgRAIAAoAjQgA2whCQNAIAQgCUgEQCAAKAJQIQtBACECQQAhBSAEIgchCANAIAAoAighCkEAIQYgACgCJCACaiICQQBKBEADQCAFIAEgCGotAAAiBmohBSADIAhqIQggAiAKayICQQBKDQALCyALIAdBAnRqIAIgBmwiBiAFIApsajYCACAANQIMQQAgBmutfkKAgICACHxCIIinIQUgAyAHaiIHIAlIDQALCyAEQQFqIgQgA0cNAAsLC98BAQp/IAAoAggiBUEASgRAIAAoAjQgBWwhCCAAKAJQIQkDQCAFIAZqIQIgACgCJCEDIAEgBmotAAAiByEEIAAoAixBAk4EQCABIAJqLQAAIQQLIAkgBkECdGogAyAHbDYCACACIQogAiAISARAA0ACQCADIAAoAihrIgNBAE4EQCAAKAIkIQsMAQsgACgCJCILIANqIQMgBCEHIAEgBSAKaiIKai0AACEECyAJIAJBAnRqIAQgC2wgByAEayADbGo2AgAgAiAFaiICIAhIDQALCyAGQQFqIgYgBUcNAAsLC4QDAgZ/An4gACgCCCAAKAI0bCEDIAAoAlAhBSAAKAJEIQYCQCAAKAIYIgRFBEAgA0EATA0BIANBAUcEQCADQQFxIQQgA0F+cSEDA0AgASAGakF/IAA1AhAgBSABQQJ0ajUCAH5CgICAgAh8QiCIpyICIAJB/wFKGzoAACAGIAFBAXIiAmpBfyAANQIQIAUgAkECdGo1AgB+QoCAgIAIfEIgiKciAiACQf8BShs6AAAgAUECaiIBIANHDQALIARFDQILIAEgBmpBfyAANQIQIAUgAUECdGo1AgB+QoCAgIAIfEIgiKciACAAQf8BShs6AAAPC0EAIARrrUIghiAANAIggCEHIANBAEwNACAAKAJMIQQgB0L/////D4MhCEIAIAd9Qv////8PgyEHA0AgASAGakF/IAA1AhAgByAFIAFBAnQiAmo1AgB+IAggAiAEajUCAH58QoCAgIAIfEIgiH5CgICAgAh8QiCIpyICIAJB/wFKGzoAACABQQFqIgEgA0cNAAsLC44DAgh/AX4gACgCCCAAKAI0bCEDIAAoAkwhBSAAKAJEIQYCQCAAKAIYIAAoAhBsIgEEQCADQQBMDQEgACgCUCEHQQAgAWutIQlBACEBA0AgASAGakF/IAA1AhQgBSABQQJ0IgJqIgQoAgAgAiAHajUCACAJfkIgiKciAmutfkKAgICACHxCIIinIgggCEH/AUobOgAAIAQgAjYCACABQQFqIgEgA0cNAAsMAQsgA0EATA0AQQAhASADQQFHBEAgA0EBcSEHIANBfnEhAwNAIAEgBmpBfyAANQIUIAUgAUECdGoiAjUCAH5CgICAgAh8QiCIpyIEIARB/wFKGzoAACACQQA2AgAgBiABQQFyIgJqQX8gADUCFCAFIAJBAnRqIgI1AgB+QoCAgIAIfEIgiKciBCAEQf8BShs6AAAgAkEANgIAIAFBAmoiASADRw0ACyAHRQ0BCyABIAZqQX8gADUCFCAFIAFBAnRqIgA1AgB+QoCAgIAIfEIgiKciASABQf8BShs6AAAgAEEANgIACwuYBQESfwJAIAAoAmgiBEUNACABKAIAIg0oAgAiDkEERiAOQQlGciEPIAAoAhAhASAAKAIIIQUgACgCDCEJAkAgACgCOEUEQCAFIQMMAQsgBQR/IAVBAWshAyAEIAAoAgBrIQQgAQUgAUEBawshAiAAKAJUIgogASAFamoiASAAKAJYRwRAIAIhAQwBCyABIAMgCmprIQELIAAoAgAhEiANKAIQIA0oAhQiACADbGoiAkEAQQMgDxsiE2ohCAJAIAFBAEwNACAJQQBMDQAgCUF8cSEUIAlBA3EhEUH/ASEHIAlBBEkhCwNAQQAhBiALRQRAA0AgCCAGQQJ0aiAEIAZqLQAAIgw6AAAgCCAGQQFyIgNBAnRqIAMgBGotAAAiCjoAACAIIAZBAnIiA0ECdGogAyAEai0AACIFOgAAIAggBkEDciIDQQJ0aiADIARqLQAAIgM6AAAgAyAFIAogByAMcXFxcSEHIAZBBGoiBiAURw0ACwtBACEFIBEEQANAIAggBkECdGogBCAGai0AACIDOgAAIAZBAWohBiADIAdxIQcgBUEBaiIFIBFHDQALCyAAIAhqIQggBCASaiEEIBBBAWoiECABRw0ACyAHQf8BRyEHCyAHRQ0AIA5BC2tBfEkNACABQQBMDQAgCUEATA0AIA0oAhQhCgNAIAIgE2ohBSACIA9qIQtBACEAA0AgBSAAQQJ0IgxqLQAAIgRB/wFHBEAgCyAMaiIDIARBgYECbCIEIAMtAABsQRd2OgAAIAsgDEEBcmoiAyAEIAMtAABsQRd2OgAAIAsgDEECcmoiAyAEIAMtAABsQRd2OgAACyAAQQFqIgAgCUcNAAsgAiAKaiECIAFBAUohACABQQFrIQEgAA0ACwtBAAvZAgEFfyABKAIAIgYoAhwiByAGKAIsIgMgACgCCGxqIQUgACgCECEEIAAoAgwhAQJAIAAoAmgiAgRAIARBAEwNASAEQQFHBEAgBEEBcSEHIARBfnEhBEEAIQMDQCAFIAIgARAUIAYoAixqIAIgACgCAGoiAiABEBQgBigCLGohBSACIAAoAgBqIQIgA0ECaiIDIARHDQALIAdFDQILIAUgAiABEBQaQQAPCyAHRQ0AIARBAEwNACAEQQhPBEAgBEF4cSEAQQAhAgNAIAVB/wEgARAVIANqQf8BIAEQFSADakH/ASABEBUgA2pB/wEgARAVIANqQf8BIAEQFSADakH/ASABEBUgA2pB/wEgARAVIANqQf8BIAEQFSADaiEFIAJBCGoiAiAARw0ACwsgBEEHcSIARQ0AQQAhAgNAIAVB/wEgARAVIANqIQUgAkEBaiICIABHDQALC0EAC78EAQ1/AkAgACgCaCIFRQ0AIAAoAhAhAyAAKAIIIQYCQCAAKAI4RQRAIAYhBAwBCwJ/IAZFBEAgA0EBawwBCyAGQQFrIQQgBSAAKAIAayEFIAMLIQIgACgCVCIIIAMgBmpqIgMgACgCWEcEQCACIQMMAQsgAyAEIAhqayEDCyADQQBMDQAgACgCDCIGQQBMDQAgASgCACIIKAIAIQsgBkF+cSEMIAZBAXEhDSAIKAIQIAgoAhQgBGxqIglBAWohAUEPIQQDQEEAIQICQCAGQQFHBEADQCABIAJBAXRqIgcgAiAFai0AAEEEdiIOIActAABB8AFxcjoAACABIAJBAXIiB0EBdGoiDyAFIAdqLQAAQQR2IgcgDy0AAEHwAXFyOgAAIAQgDnEgB3EhBCACQQJqIgIgDEcNAAsgDUUNAQsgASACQQF0aiIHIAIgBWotAABBBHYiAiAHLQAAQfABcXI6AAAgAiAEcSEECyABIAgoAhQiB2ohASAFIAAoAgBqIQUgCkEBaiIKIANHDQALIARBD0YNACALQQtrQXxJDQADQEEAIQUDQCAJIAVBAXRqIgBBAWogAC0AASIBQQ9xIgRBkSJsIgIgAUHwAXEgAUEEdnJsQRB2QfABcSAEcjoAACAAIAIgAC0AACIAQfABcSAAQQR2cmxBEHZB8AFxIAIgAEEPcSAAQQR0ckH/AXFsQRR2cjoAACAFQQFqIgUgBkcNAAsgByAJaiEJIANBAUohACADQQFrIQMgAA0ACwtBAAuSBQEQfyAAKAIQIgVBAWpBAm0hCCAAKAIMIgxBAWpBAm0hBwJAIAVBAEwNACAAKAIIIgJBAXUhDyABKAIAIgooAighECAKKAIYIREgCigCJCEGIAooAhQhCyAAKAIgIQ0gCigCECAKKAIgIg4gAmxqIQIgACgCFCEBAkAgBUEDcSIDRQRAIAUhBAwBCyAFQXxxIQQDQCACIAEgDBAUIA5qIQIgASANaiEBIAlBAWoiCSADRw0ACwsgBUEETwRAA0AgAiABIAwQFCAOaiABIA1qIgEgDBAUIA5qIAEgDWoiASAMEBQgDmogASANaiIBIAwQFCAOaiECIAEgDWohASAEQQVrIQUgBEEEayEEIAVBfkkNAAsLIAYgD2wgC2ohBiAAKAIYIQEgCigCJCELIAAoAiQhAwJAIAhBA3EiBUUEQCAIIQIMAQsgCEF8cSECQQAhCQNAIAYgASAHEBQgC2ohBiABIANqIQEgCUEBaiIJIAVHDQALCyAIQQRPBEADQCAGIAEgBxAUIAtqIAEgA2oiASAHEBQgC2ogASADaiIBIAcQFCALaiABIANqIgEgBxAUIAtqIQYgASADaiEBIAJBBWshBCACQQRrIQIgBEF+SQ0ACwsgDyAQbCARaiEGIAAoAhwhASAKKAIoIQMgACgCJCEEAkAgBUUEQCAIIQIMAQsgCEF8cSECQQAhCQNAIAYgASAHEBQgA2ohBiABIARqIQEgCUEBaiIJIAVHDQALCyAIQQRJDQADQCAGIAEgBxAUIANqIAEgBGoiASAHEBQgA2ogASAEaiIBIAcQFCADaiABIARqIgEgBxAUIANqIQYgASAEaiEBIAJBBWshCCACQQRrIQIgCEF+SQ0ACwsgACgCEAuDAwEMfyAAKAIQIQIgACgCDCIIQQFqQQJtIQ0gASgCACIJKAIQIAkoAhQiCiAAKAIIIgNsaiEGIAkoAgBBAnRBkOEAaigCACELIAAoAhwhBCAAKAIYIQUgACgCFCEHAn8gA0UEQCAHQQAgBSAEIAUgBCAGQQAgCCALEQgAIAIMAQsgASgCBCAHIAEoAgggASgCDCAFIAQgBiAKayAGIAggCxEIACACQQFqCyEKIAIgA2ohDCACQQNOBEAgA0ECaiECA0AgByAAKAIgIgNBAXRqIgcgA2sgByAFIAQgBSAAKAIkIgNqIgUgAyAEaiIEIAYgCSgCFCIDQQF0aiIGIANrIAYgCCALEQgAIAJBAmoiAiAMSA0ACwsgByAAKAIgaiECIAAoAlggACgCVCAMakoEQCABKAIEIAIgCBAUGiABKAIIIAUgDRAUGiABKAIMIAQgDRAUGiAKQQFrDwsgDEEBcUUEQCACQQAgBSAEIAUgBCAGIAkoAhRqQQAgCCALEQgACyAKC+8BAQt/AkAgACgCECICQQBMDQAgASgCACIBKAIQIAEoAhQiCCAAKAIIbGohAyABKAIAQQJ0QZDiAGooAgAhBiAAKAIMIQcgACgCHCEBIAAoAhghBSAAKAIUIQQgAkEBRwRAIAAoAiQhCSAAKAIgIQogAkEBcSELIAJBfnEhDEEAIQIDQCAEIAUgASADIAcgBhECACAEIApqIgQgBSABIAMgCGoiAyAHIAYRAgAgBSAJaiEFIAEgCWohASADIAhqIQMgBCAKaiEEIAJBAmoiAiAMRw0ACyALRQ0BCyAEIAUgASADIAcgBhECAAsgACgCEAv8BAEGfyAEQX5xIgcEQCADIAdBA2xqIQcDQCACLQAAIQUgAyAALQAAQYWVAWxBCHYiBiABLQAAIgpBmoICbEEIdmoiCEGVigFrIglBBnZB/wFBACAIQZWKAU8bIAlBgIABSRs6AAIgAyAFQaXMAWxBCHYgBmoiCEGa7wBrIglBBnZB/wFBACAIQZrvAE8bIAlBgIABSRs6AAAgAyAGIApBkzJsQQh2IAVBiOgAbEEIdmprIgVBhMQAaiIGQQZ2Qf8BQQAgBUH8u39OGyAGQYCAAUkbOgABIAItAAAhBSADIAAtAAFBhZUBbEEIdiIGIAEtAAAiCkGaggJsQQh2aiIIQZWKAWsiCUEGdkH/AUEAIAhBlYoBTxsgCUGAgAFJGzoABSADIAVBpcwBbEEIdiAGaiIIQZrvAGsiCUEGdkH/AUEAIAhBmu8ATxsgCUGAgAFJGzoAAyADIAYgCkGTMmxBCHYgBUGI6ABsQQh2amsiBUGExABqIgZBBnZB/wFBACAFQfy7f04bIAZBgIABSRs6AAQgAkEBaiECIAFBAWohASAAQQJqIQAgA0EGaiIDIAdHDQALIAchAwsgBEEBcQRAIAItAAAhAiADIAAtAABBhZUBbEEIdiIAIAEtAAAiAUGaggJsQQh2aiIEQZWKAWsiB0EGdkH/AUEAIARBlYoBTxsgB0GAgAFJGzoAAiADIAJBpcwBbEEIdiAAaiIEQZrvAGsiB0EGdkH/AUEAIARBmu8ATxsgB0GAgAFJGzoAACADIAAgAUGTMmxBCHYgAkGI6ABsQQh2amsiAEGExABqIgFBBnZB/wFBACAAQfy7f04bIAFBgIABSRs6AAELC/wEAQZ/IARBfnEiBwRAIAMgB0EDbGohBwNAIAEtAAAhBSADIAAtAABBhZUBbEEIdiIGIAItAAAiCkGlzAFsQQh2aiIIQZrvAGsiCUEGdkH/AUEAIAhBmu8ATxsgCUGAgAFJGzoAAiADIAVBmoICbEEIdiAGaiIIQZWKAWsiCUEGdkH/AUEAIAhBlYoBTxsgCUGAgAFJGzoAACADIAYgBUGTMmxBCHYgCkGI6ABsQQh2amsiBUGExABqIgZBBnZB/wFBACAFQfy7f04bIAZBgIABSRs6AAEgAS0AACEFIAMgAC0AAUGFlQFsQQh2IgYgAi0AACIKQaXMAWxBCHZqIghBmu8AayIJQQZ2Qf8BQQAgCEGa7wBPGyAJQYCAAUkbOgAFIAMgBUGaggJsQQh2IAZqIghBlYoBayIJQQZ2Qf8BQQAgCEGVigFPGyAJQYCAAUkbOgADIAMgBiAFQZMybEEIdiAKQYjoAGxBCHZqayIFQYTEAGoiBkEGdkH/AUEAIAVB/Lt/ThsgBkGAgAFJGzoABCACQQFqIQIgAUEBaiEBIABBAmohACADQQZqIgMgB0cNAAsgByEDCyAEQQFxBEAgAS0AACEBIAMgAC0AAEGFlQFsQQh2IgAgAi0AACICQaXMAWxBCHZqIgRBmu8AayIHQQZ2Qf8BQQAgBEGa7wBPGyAHQYCAAUkbOgACIAMgAUGaggJsQQh2IABqIgRBlYoBayIHQQZ2Qf8BQQAgBEGVigFPGyAHQYCAAUkbOgAAIAMgACABQZMybEEIdiACQYjoAGxBCHZqayIAQYTEAGoiAUEGdkH/AUEAIABB/Lt/ThsgAUGAgAFJGzoAAQsLoAUBBX8gBEEBdEF8cSIJBEAgAyAJaiEJA0AgAyAALQAAQYWVAWxBCHYiBiACLQAAIgVBpcwBbEEIdmoiB0Ga7wBrIghBBnZB+AFBACAHQZrvAE8bIAhBgIABSRtB+AFxIAYgAS0AACIHQZMybEEIdiAFQYjoAGxBCHZqayIFQYTEAGoiCEEGdkH/AUEAIAVB/Lt/ThsgCEGAgAFJGyIFQQV2cjoAACADIAVBA3RB4AFxIAdBmoICbEEIdiAGaiIGQZWKAWsiBUEJdkEfQQAgBkGVigFPGyAFQYCAAUkbcjoAASADIAAtAAFBhZUBbEEIdiIGIAItAAAiBUGlzAFsQQh2aiIHQZrvAGsiCEEGdkH4AUEAIAdBmu8ATxsgCEGAgAFJG0H4AXEgBiABLQAAIgdBkzJsQQh2IAVBiOgAbEEIdmprIgVBhMQAaiIIQQZ2Qf8BQQAgBUH8u39OGyAIQYCAAUkbIgVBBXZyOgACIAMgBUEDdEHgAXEgB0GaggJsQQh2IAZqIgZBlYoBayIFQQl2QR9BACAGQZWKAU8bIAVBgIABSRtyOgADIAJBAWohAiABQQFqIQEgAEECaiEAIANBBGoiAyAJRw0ACyAJIQMLIARBAXEEQCADIAAtAABBhZUBbEEIdiIAIAItAAAiAkGlzAFsQQh2aiIEQZrvAGsiCUEGdkH4AUEAIARBmu8ATxsgCUGAgAFJG0H4AXEgACABLQAAIgFBkzJsQQh2IAJBiOgAbEEIdmprIgJBhMQAaiIEQQZ2Qf8BQQAgAkH8u39OGyAEQYCAAUkbIgJBBXZyOgAAIAMgAkEDdEHgAXEgAUGaggJsQQh2IABqIgBBlYoBayIBQQl2QR9BACAAQZWKAU8bIAFBgIABSRtyOgABCwumBQEGfyAEQQJ0QXhxIggEQCADIAhqIQgDQCACLQAAIQUgAS0AACEGIAAtAAAhByADQf8BOgADIAMgB0GFlQFsQQh2IgcgBkGaggJsQQh2aiIJQZWKAWsiCkEGdkH/AUEAIAlBlYoBTxsgCkGAgAFJGzoAAiADIAVBpcwBbEEIdiAHaiIJQZrvAGsiCkEGdkH/AUEAIAlBmu8ATxsgCkGAgAFJGzoAACADIAcgBkGTMmxBCHYgBUGI6ABsQQh2amsiBUGExABqIgZBBnZB/wFBACAFQfy7f04bIAZBgIABSRs6AAEgAi0AACEFIAEtAAAhBiAALQABIQcgA0H/AToAByADIAdBhZUBbEEIdiIHIAZBmoICbEEIdmoiCUGVigFrIgpBBnZB/wFBACAJQZWKAU8bIApBgIABSRs6AAYgAyAFQaXMAWxBCHYgB2oiCUGa7wBrIgpBBnZB/wFBACAJQZrvAE8bIApBgIABSRs6AAQgAyAHIAZBkzJsQQh2IAVBiOgAbEEIdmprIgVBhMQAaiIGQQZ2Qf8BQQAgBUH8u39OGyAGQYCAAUkbOgAFIAJBAWohAiABQQFqIQEgAEECaiEAIANBCGoiAyAIRw0ACyAIIQMLIARBAXEEQCACLQAAIQIgAS0AACEBIAAtAAAhACADQf8BOgADIAMgAEGFlQFsQQh2IgAgAUGaggJsQQh2aiIEQZWKAWsiCEEGdkH/AUEAIARBlYoBTxsgCEGAgAFJGzoAAiADIAJBpcwBbEEIdiAAaiIEQZrvAGsiCEEGdkH/AUEAIARBmu8ATxsgCEGAgAFJGzoAACADIAAgAUGTMmxBCHYgAkGI6ABsQQh2amsiAEGExABqIgFBBnZB/wFBACAAQfy7f04bIAFBgIABSRs6AAELC6YFAQZ/IARBAnRBeHEiCARAIAMgCGohCANAIAEtAAAhBSACLQAAIQYgAC0AACEHIANB/wE6AAMgAyAHQYWVAWxBCHYiByAGQaXMAWxBCHZqIglBmu8AayIKQQZ2Qf8BQQAgCUGa7wBPGyAKQYCAAUkbOgACIAMgBUGaggJsQQh2IAdqIglBlYoBayIKQQZ2Qf8BQQAgCUGVigFPGyAKQYCAAUkbOgAAIAMgByAFQZMybEEIdiAGQYjoAGxBCHZqayIFQYTEAGoiBkEGdkH/AUEAIAVB/Lt/ThsgBkGAgAFJGzoAASABLQAAIQUgAi0AACEGIAAtAAEhByADQf8BOgAHIAMgB0GFlQFsQQh2IgcgBkGlzAFsQQh2aiIJQZrvAGsiCkEGdkH/AUEAIAlBmu8ATxsgCkGAgAFJGzoABiADIAVBmoICbEEIdiAHaiIJQZWKAWsiCkEGdkH/AUEAIAlBlYoBTxsgCkGAgAFJGzoABCADIAcgBUGTMmxBCHYgBkGI6ABsQQh2amsiBUGExABqIgZBBnZB/wFBACAFQfy7f04bIAZBgIABSRs6AAUgAkEBaiECIAFBAWohASAAQQJqIQAgA0EIaiIDIAhHDQALIAghAwsgBEEBcQRAIAEtAAAhASACLQAAIQIgAC0AACEAIANB/wE6AAMgAyAAQYWVAWxBCHYiACACQaXMAWxBCHZqIgRBmu8AayIIQQZ2Qf8BQQAgBEGa7wBPGyAIQYCAAUkbOgACIAMgAUGaggJsQQh2IABqIgRBlYoBayIIQQZ2Qf8BQQAgBEGVigFPGyAIQYCAAUkbOgAAIAMgACABQZMybEEIdiACQYjoAGxBCHZqayIAQYTEAGoiAUEGdkH/AUEAIABB/Lt/ThsgAUGAgAFJGzoAAQsLpgUBBn8gBEECdEF4cSIIBEAgAyAIaiEIA0AgAi0AACEFIAEtAAAhBiAALQAAIQcgA0H/AToAACADIAdBhZUBbEEIdiIHIAZBmoICbEEIdmoiCUGVigFrIgpBBnZB/wFBACAJQZWKAU8bIApBgIABSRs6AAMgAyAFQaXMAWxBCHYgB2oiCUGa7wBrIgpBBnZB/wFBACAJQZrvAE8bIApBgIABSRs6AAEgAyAHIAZBkzJsQQh2IAVBiOgAbEEIdmprIgVBhMQAaiIGQQZ2Qf8BQQAgBUH8u39OGyAGQYCAAUkbOgACIAItAAAhBSABLQAAIQYgAC0AASEHIANB/wE6AAQgAyAHQYWVAWxBCHYiByAGQZqCAmxBCHZqIglBlYoBayIKQQZ2Qf8BQQAgCUGVigFPGyAKQYCAAUkbOgAHIAMgBUGlzAFsQQh2IAdqIglBmu8AayIKQQZ2Qf8BQQAgCUGa7wBPGyAKQYCAAUkbOgAFIAMgByAGQZMybEEIdiAFQYjoAGxBCHZqayIFQYTEAGoiBkEGdkH/AUEAIAVB/Lt/ThsgBkGAgAFJGzoABiACQQFqIQIgAUEBaiEBIABBAmohACADQQhqIgMgCEcNAAsgCCEDCyAEQQFxBEAgAi0AACECIAEtAAAhASAALQAAIQAgA0H/AToAACADIABBhZUBbEEIdiIAIAFBmoICbEEIdmoiBEGVigFrIghBBnZB/wFBACAEQZWKAU8bIAhBgIABSRs6AAMgAyACQaXMAWxBCHYgAGoiBEGa7wBrIghBBnZB/wFBACAEQZrvAE8bIAhBgIABSRs6AAEgAyAAIAFBkzJsQQh2IAJBiOgAbEEIdmprIgBBhMQAaiIBQQZ2Qf8BQQAgAEH8u39OGyABQYCAAUkbOgACCwuCBQEGfyAEQQF0QXxxIgkEQCADIAlqIQkDQCACLQAAIQUgAyAALQAAQYWVAWxBCHYiBiABLQAAIgpBmoICbEEIdmoiB0GVigFrIghBBnZB8AFBACAHQZWKAU8bIAhBgIABSRtBD3I6AAEgAyAFQaXMAWxBCHYgBmoiB0Ga7wBrIghBBnZB8AFBACAHQZrvAE8bIAhBgIABSRtB8AFxIAYgCkGTMmxBCHYgBUGI6ABsQQh2amsiBUGExABqIgZBCnZBD0EAIAVB/Lt/ThsgBkGAgAFJG3I6AAAgAi0AACEFIAMgAC0AAUGFlQFsQQh2IgYgAS0AACIKQZqCAmxBCHZqIgdBlYoBayIIQQZ2QfABQQAgB0GVigFPGyAIQYCAAUkbQQ9yOgADIAMgBUGlzAFsQQh2IAZqIgdBmu8AayIIQQZ2QfABQQAgB0Ga7wBPGyAIQYCAAUkbQfABcSAGIApBkzJsQQh2IAVBiOgAbEEIdmprIgVBhMQAaiIGQQp2QQ9BACAFQfy7f04bIAZBgIABSRtyOgACIAJBAWohAiABQQFqIQEgAEECaiEAIANBBGoiAyAJRw0ACyAJIQMLIARBAXEEQCACLQAAIQIgAyAALQAAQYWVAWxBCHYiACABLQAAIgFBmoICbEEIdmoiBEGVigFrIglBBnZB8AFBACAEQZWKAU8bIAlBgIABSRtBD3I6AAEgAyACQaXMAWxBCHYgAGoiA0Ga7wBrIgRBBnZB8AFBACADQZrvAE8bIARBgIABSRtB8AFxIAAgAUGTMmxBCHYgAkGI6ABsQQh2amsiAEGExABqIgFBCnZBD0EAIABB/Lt/ThsgAUGAgAFJG3I6AAALC9sOARJ/IAYgAC0AAEGFlQFsQQh2IgogBC0AACAFLQAAQRB0ciIMIAItAAAgAy0AAEEQdHIiCUEDbGpBgoAIaiILQRJ2Ig9BpcwBbEEIdmoiEUGa7wBrIg1BBnZB/wFBACARQZrvAE8bIA1BgIABSRs6AAAgBiALQQJ2Qf8BcSILQZqCAmxBCHYgCmoiEUGVigFrIg1BBnZB/wFBACARQZWKAU8bIA1BgIABSRs6AAIgBiAKIA9BiOgAbEEIdiALQZMybEEIdmprIgpBhMQAaiILQQZ2Qf8BQQAgCkH8u39OGyALQYCAAUkbOgABIAEEQCAHIAEtAABBhZUBbEEIdiIKIAkgDEEDbGpBgoAIaiILQRJ2Ig9BpcwBbEEIdmoiEUGa7wBrIg1BBnZB/wFBACARQZrvAE8bIA1BgIABSRs6AAAgByAKIAtBAnZB/wFxIgtBmoICbEEIdmoiEUGVigFrIg1BBnZB/wFBACARQZWKAU8bIA1BgIABSRs6AAIgByAKIAtBkzJsQQh2IA9BiOgAbEEIdmprIgpBhMQAaiILQQZ2Qf8BQQAgCkH8u39OGyALQYCAAUkbOgABCyAIQQFrIRECQCAIQQNIBEAgDCEKIAkhCwwBC0EBIBFBAXUiCiAKQQFMGyEaQQEhDwNAIAYgD0EBdCINQQFrIhJBA2wiFGoiDiAAIBJqLQAAQYWVAWxBCHYiECAEIA9qLQAAIAUgD2otAABBEHRyIgogAiAPai0AACADIA9qLQAAQRB0ciILIAxqIhggCWpqQYiAIGoiGSAYQQF0akEDdiIYIAlqIhVBEXYiFkGlzAFsQQh2aiITQZrvAGsiF0EGdkH/AUEAIBNBmu8ATxsgF0GAgAFJGzoAACAOIBVBAXZB/wFxIhVBmoICbEEIdiAQaiITQZWKAWsiF0EGdkH/AUEAIBNBlYoBTxsgF0GAgAFJGzoAAiAOIBAgFkGI6ABsQQh2IBVBkzJsQQh2amsiDkGExABqIhBBBnZB/wFBACAOQfy7f04bIBBBgIABSRs6AAEgBiAPQQZsIhVqIg4gACANai0AAEGFlQFsQQh2IhAgGSAJIApqQQF0akEDdiIZIAtqIglBAXZB/wFxIhZBmoICbEEIdmoiE0GVigFrIhdBBnZB/wFBACATQZWKAU8bIBdBgIABSRs6AAIgDiAQIAlBEXYiCUGI6ABsQQh2IBZBkzJsQQh2amsiFkGExABqIhNBBnZB/wFBACAWQfy7f04bIBNBgIABSRs6AAEgDiAJQaXMAWxBCHYgEGoiCUGa7wBrIg5BBnZB/wFBACAJQZrvAE8bIA5BgIABSRs6AAAgAQRAIAcgFGoiCSABIBJqLQAAQYWVAWxBCHYiEiAMIBlqIgxBEXYiDkGlzAFsQQh2aiIQQZrvAGsiFEEGdkH/AUEAIBBBmu8ATxsgFEGAgAFJGzoAACAJIBIgDEEBdkH/AXEiDEGaggJsQQh2aiIQQZWKAWsiFEEGdkH/AUEAIBBBlYoBTxsgFEGAgAFJGzoAAiAJIBIgDEGTMmxBCHYgDkGI6ABsQQh2amsiCUGExABqIgxBBnZB/wFBACAJQfy7f04bIAxBgIABSRs6AAEgByAVaiIJIAEgDWotAABBhZUBbEEIdiIMIAogGGoiDUEBdkH/AXEiEkGaggJsQQh2aiIOQZWKAWsiEEEGdkH/AUEAIA5BlYoBTxsgEEGAgAFJGzoAAiAJIAwgEkGTMmxBCHYgDUERdiINQYjoAGxBCHZqayISQYTEAGoiDkEGdkH/AUEAIBJB/Lt/ThsgDkGAgAFJGzoAASAJIAwgDUGlzAFsQQh2aiIJQZrvAGsiDEEGdkH/AUEAIAlBmu8ATxsgDEGAgAFJGzoAAAsgDyAaRyENIA9BAWohDyALIQkgCiEMIA0NAAsLAkAgCEEBcQ0AIAYgEUEDbCIDaiICIAAgEWotAABBhZUBbEEIdiIAIAogC0EDbGpBgoAIaiIEQRJ2IgVBpcwBbEEIdmoiBkGa7wBrIghBBnZB/wFBACAGQZrvAE8bIAhBgIABSRs6AAAgAiAAIARBAnZB/wFxIgRBmoICbEEIdmoiBkGVigFrIghBBnZB/wFBACAGQZWKAU8bIAhBgIABSRs6AAIgAiAAIARBkzJsQQh2IAVBiOgAbEEIdmprIgBBhMQAaiICQQZ2Qf8BQQAgAEH8u39OGyACQYCAAUkbOgABIAFFDQAgAyAHaiIAIAEgEWotAABBhZUBbEEIdiIBIAsgCkEDbGpBgoAIaiICQRJ2IgNBpcwBbEEIdmoiBEGa7wBrIgVBBnZB/wFBACAEQZrvAE8bIAVBgIABSRs6AAAgACABIAJBAnZB/wFxIgJBmoICbEEIdmoiBEGVigFrIgVBBnZB/wFBACAEQZWKAU8bIAVBgIABSRs6AAIgACABIAJBkzJsQQh2IANBiOgAbEEIdmprIgBBhMQAaiIBQQZ2Qf8BQQAgAEH8u39OGyABQYCAAUkbOgABCwvbDgESfyAGIAAtAABBhZUBbEEIdiIKIAQtAAAgBS0AAEEQdHIiDCACLQAAIAMtAABBEHRyIglBA2xqQYKACGoiC0ESdiIPQaXMAWxBCHZqIhFBmu8AayINQQZ2Qf8BQQAgEUGa7wBPGyANQYCAAUkbOgACIAYgC0ECdkH/AXEiC0GaggJsQQh2IApqIhFBlYoBayINQQZ2Qf8BQQAgEUGVigFPGyANQYCAAUkbOgAAIAYgCiAPQYjoAGxBCHYgC0GTMmxBCHZqayIKQYTEAGoiC0EGdkH/AUEAIApB/Lt/ThsgC0GAgAFJGzoAASABBEAgByABLQAAQYWVAWxBCHYiCiAJIAxBA2xqQYKACGoiC0ESdiIPQaXMAWxBCHZqIhFBmu8AayINQQZ2Qf8BQQAgEUGa7wBPGyANQYCAAUkbOgACIAcgCiALQQJ2Qf8BcSILQZqCAmxBCHZqIhFBlYoBayINQQZ2Qf8BQQAgEUGVigFPGyANQYCAAUkbOgAAIAcgCiALQZMybEEIdiAPQYjoAGxBCHZqayIKQYTEAGoiC0EGdkH/AUEAIApB/Lt/ThsgC0GAgAFJGzoAAQsgCEEBayERAkAgCEEDSARAIAwhCiAJIQsMAQtBASARQQF1IgogCkEBTBshGkEBIQ8DQCAGIA9BAXQiDUEBayISQQNsIhRqIg4gACASai0AAEGFlQFsQQh2IhAgBCAPai0AACAFIA9qLQAAQRB0ciIKIAIgD2otAAAgAyAPai0AAEEQdHIiCyAMaiIYIAlqakGIgCBqIhkgGEEBdGpBA3YiGCAJaiIVQRF2IhZBpcwBbEEIdmoiE0Ga7wBrIhdBBnZB/wFBACATQZrvAE8bIBdBgIABSRs6AAIgDiAVQQF2Qf8BcSIVQZqCAmxBCHYgEGoiE0GVigFrIhdBBnZB/wFBACATQZWKAU8bIBdBgIABSRs6AAAgDiAQIBZBiOgAbEEIdiAVQZMybEEIdmprIg5BhMQAaiIQQQZ2Qf8BQQAgDkH8u39OGyAQQYCAAUkbOgABIAYgD0EGbCIVaiIOIAAgDWotAABBhZUBbEEIdiIQIBkgCSAKakEBdGpBA3YiGSALaiIJQRF2IhZBpcwBbEEIdmoiE0Ga7wBrIhdBBnZB/wFBACATQZrvAE8bIBdBgIABSRs6AAIgDiAQIBZBiOgAbEEIdiAJQQF2Qf8BcSIJQZMybEEIdmprIhZBhMQAaiITQQZ2Qf8BQQAgFkH8u39OGyATQYCAAUkbOgABIA4gCUGaggJsQQh2IBBqIglBlYoBayIOQQZ2Qf8BQQAgCUGVigFPGyAOQYCAAUkbOgAAIAEEQCAHIBRqIgkgASASai0AAEGFlQFsQQh2IhIgDCAZaiIMQRF2Ig5BpcwBbEEIdmoiEEGa7wBrIhRBBnZB/wFBACAQQZrvAE8bIBRBgIABSRs6AAIgCSASIAxBAXZB/wFxIgxBmoICbEEIdmoiEEGVigFrIhRBBnZB/wFBACAQQZWKAU8bIBRBgIABSRs6AAAgCSASIAxBkzJsQQh2IA5BiOgAbEEIdmprIglBhMQAaiIMQQZ2Qf8BQQAgCUH8u39OGyAMQYCAAUkbOgABIAcgFWoiCSABIA1qLQAAQYWVAWxBCHYiDCAKIBhqIg1BEXYiEkGlzAFsQQh2aiIOQZrvAGsiEEEGdkH/AUEAIA5Bmu8ATxsgEEGAgAFJGzoAAiAJIAwgDUEBdkH/AXEiDUGTMmxBCHYgEkGI6ABsQQh2amsiEkGExABqIg5BBnZB/wFBACASQfy7f04bIA5BgIABSRs6AAEgCSAMIA1BmoICbEEIdmoiCUGVigFrIgxBBnZB/wFBACAJQZWKAU8bIAxBgIABSRs6AAALIA8gGkchDSAPQQFqIQ8gCyEJIAohDCANDQALCwJAIAhBAXENACAGIBFBA2wiA2oiAiAAIBFqLQAAQYWVAWxBCHYiACAKIAtBA2xqQYKACGoiBEESdiIFQaXMAWxBCHZqIgZBmu8AayIIQQZ2Qf8BQQAgBkGa7wBPGyAIQYCAAUkbOgACIAIgACAEQQJ2Qf8BcSIEQZqCAmxBCHZqIgZBlYoBayIIQQZ2Qf8BQQAgBkGVigFPGyAIQYCAAUkbOgAAIAIgACAEQZMybEEIdiAFQYjoAGxBCHZqayIAQYTEAGoiAkEGdkH/AUEAIABB/Lt/ThsgAkGAgAFJGzoAASABRQ0AIAMgB2oiACABIBFqLQAAQYWVAWxBCHYiASALIApBA2xqQYKACGoiAkESdiIDQaXMAWxBCHZqIgRBmu8AayIFQQZ2Qf8BQQAgBEGa7wBPGyAFQYCAAUkbOgACIAAgASACQQJ2Qf8BcSICQZqCAmxBCHZqIgRBlYoBayIFQQZ2Qf8BQQAgBEGVigFPGyAFQYCAAUkbOgAAIAAgASACQZMybEEIdiADQYjoAGxBCHZqayIAQYTEAGoiAUEGdkH/AUEAIABB/Lt/ThsgAUGAgAFJGzoAAQsLyw8BEn8gBiAALQAAQYWVAWxBCHYiCyAELQAAIAUtAABBEHRyIg0gAi0AACADLQAAQRB0ciIJQQNsakGCgAhqIgxBEnYiCkGI6ABsQQh2IAxBAnZB/wFxIgxBkzJsQQh2amsiEUGExABqIg9BBnZB/wFBACARQfy7f04bIA9BgIABSRsiEUEFdiAKQaXMAWxBCHYgC2oiCkGa7wBrIg9BBnZB+AFBACAKQZrvAE8bIA9BgIABSRtB+AFxcjoAACAGIBFBA3RB4AFxIAxBmoICbEEIdiALaiILQZWKAWsiDEEJdkEfQQAgC0GVigFPGyAMQYCAAUkbcjoAASABBEAgByABLQAAQYWVAWxBCHYiCyAJIA1BA2xqQYKACGoiDEESdiIKQaXMAWxBCHZqIhFBmu8AayIPQQZ2QfgBQQAgEUGa7wBPGyAPQYCAAUkbQfgBcSALIAxBAnZB/wFxIgxBkzJsQQh2IApBiOgAbEEIdmprIgpBhMQAaiIRQQZ2Qf8BQQAgCkH8u39OGyARQYCAAUkbIgpBBXZyOgAAIAcgCkEDdEHgAXEgCyAMQZqCAmxBCHZqIgtBlYoBayIMQQl2QR9BACALQZWKAU8bIAxBgIABSRtyOgABCyAIQQFrIRECQCAIQQNIBEAgDSELIAkhDAwBC0EBIBFBAXUiCyALQQFMGyEaQQEhCgNAIAYgCkEBdCIPQQFrIhBBAXQiEmoiFiAAIBBqLQAAQYWVAWxBCHYiDiAEIApqLQAAIAUgCmotAABBEHRyIgsgAiAKai0AACADIApqLQAAQRB0ciIMIA1qIhkgCWpqQYiAIGoiFyAZQQF0akEDdiIZIAlqIhhBEXYiE0GI6ABsQQh2IBhBAXZB/wFxIhhBkzJsQQh2amsiFEGExABqIhVBBnZB/wFBACAUQfy7f04bIBVBgIABSRsiFEEFdiATQaXMAWxBCHYgDmoiE0Ga7wBrIhVBBnZB+AFBACATQZrvAE8bIBVBgIABSRtB+AFxcjoAACAWIBRBA3RB4AFxIBhBmoICbEEIdiAOaiIOQZWKAWsiFkEJdkEfQQAgDkGVigFPGyAWQYCAAUkbcjoAASAGIApBAnQiFmoiGCAAIA9qLQAAQYWVAWxBCHYiDiAXIAkgC2pBAXRqQQN2IhcgDGoiCUERdiITQYjoAGxBCHYgCUEBdkH/AXEiCUGTMmxBCHZqayIUQYTEAGoiFUEGdkH/AUEAIBRB/Lt/ThsgFUGAgAFJGyIUQQV2IBNBpcwBbEEIdiAOaiITQZrvAGsiFUEGdkH4AUEAIBNBmu8ATxsgFUGAgAFJG0H4AXFyOgAAIBggFEEDdEHgAXEgCUGaggJsQQh2IA5qIglBlYoBayIOQQl2QR9BACAJQZWKAU8bIA5BgIABSRtyOgABIAEEQCAHIBJqIg4gASAQai0AAEGFlQFsQQh2IgkgDSAXaiINQRF2IhBBpcwBbEEIdmoiEkGa7wBrIhdBBnZB+AFBACASQZrvAE8bIBdBgIABSRtB+AFxIAkgDUEBdkH/AXEiDUGTMmxBCHYgEEGI6ABsQQh2amsiEEGExABqIhJBBnZB/wFBACAQQfy7f04bIBJBgIABSRsiEEEFdnI6AAAgDiAQQQN0QeABcSAJIA1BmoICbEEIdmoiCUGVigFrIg1BCXZBH0EAIAlBlYoBTxsgDUGAgAFJG3I6AAEgByAWaiINIAEgD2otAABBhZUBbEEIdiIJIAsgGWoiD0ERdiIQQaXMAWxBCHZqIg5Bmu8AayISQQZ2QfgBQQAgDkGa7wBPGyASQYCAAUkbQfgBcSAJIA9BAXZB/wFxIg9BkzJsQQh2IBBBiOgAbEEIdmprIhBBhMQAaiIOQQZ2Qf8BQQAgEEH8u39OGyAOQYCAAUkbIhBBBXZyOgAAIA0gEEEDdEHgAXEgCSAPQZqCAmxBCHZqIglBlYoBayINQQl2QR9BACAJQZWKAU8bIA1BgIABSRtyOgABCyAKIBpHIQ8gCkEBaiEKIAwhCSALIQ0gDw0ACwsCQCAIQQFxDQAgBiARQQF0IgJqIgMgACARai0AAEGFlQFsQQh2IgAgCyAMQQNsakGCgAhqIgRBEnYiBUGlzAFsQQh2aiIGQZrvAGsiCEEGdkH4AUEAIAZBmu8ATxsgCEGAgAFJG0H4AXEgACAEQQJ2Qf8BcSIEQZMybEEIdiAFQYjoAGxBCHZqayIFQYTEAGoiBkEGdkH/AUEAIAVB/Lt/ThsgBkGAgAFJGyIFQQV2cjoAACADIAVBA3RB4AFxIAAgBEGaggJsQQh2aiIAQZWKAWsiA0EJdkEfQQAgAEGVigFPGyADQYCAAUkbcjoAASABRQ0AIAIgB2oiAiABIBFqLQAAQYWVAWxBCHYiACAMIAtBA2xqQYKACGoiAUESdiIDQaXMAWxBCHZqIgRBmu8AayIFQQZ2QfgBQQAgBEGa7wBPGyAFQYCAAUkbQfgBcSAAIAFBAnZB/wFxIgFBkzJsQQh2IANBiOgAbEEIdmprIgNBhMQAaiIEQQZ2Qf8BQQAgA0H8u39OGyAEQYCAAUkbIgNBBXZyOgAAIAIgA0EDdEHgAXEgACABQZqCAmxBCHZqIgBBlYoBayIBQQl2QR9BACAAQZWKAU8bIAFBgIABSRtyOgABCwv7DwESfyAALQAAIQogAi0AACEMIAMtAAAhDiAELQAAIQ0gBS0AACEQIAZB/wE6AAAgBiAKQYWVAWxBCHYiCyANIBBBEHRyIg0gDCAOQRB0ciIKQQNsakGCgAhqIgxBAnZB/wFxIg5BmoICbEEIdmoiEEGVigFrIglBBnZB/wFBACAQQZWKAU8bIAlBgIABSRs6AAMgBiAMQRJ2Qf8BcSIMQaXMAWxBCHYgC2oiEEGa7wBrIglBBnZB/wFBACAQQZrvAE8bIAlBgIABSRs6AAEgBiALIAxBiOgAbEEIdiAOQZMybEEIdmprIgtBhMQAaiIMQQZ2Qf8BQQAgC0H8u39OGyAMQYCAAUkbOgACIAEEQCABLQAAIQsgB0H/AToAACAHIAtBhZUBbEEIdiILIAogDUEDbGpBgoAIaiIMQQJ2Qf8BcSIOQZqCAmxBCHZqIhBBlYoBayIJQQZ2Qf8BQQAgEEGVigFPGyAJQYCAAUkbOgADIAcgCyAMQRJ2Qf8BcSIMQaXMAWxBCHZqIhBBmu8AayIJQQZ2Qf8BQQAgEEGa7wBPGyAJQYCAAUkbOgABIAcgCyAOQZMybEEIdiAMQYjoAGxBCHZqayILQYTEAGoiDEEGdkH/AUEAIAtB/Lt/ThsgDEGAgAFJGzoAAgsgCEEBayEQAkAgCEEDSARAIA0hCyAKIQwMAQtBASAQQQF1IgsgC0EBTBshGUEBIQ4DQCAAIA5BAXQiFUEBayISai0AACELIAIgDmotAAAhDCADIA5qLQAAIRYgBCAOai0AACERIAUgDmotAAAhEyAGIBJBAnQiGmoiCUH/AToAACAJIAtBhZUBbEEIdiIPIBEgE0EQdHIiCyAMIBZBEHRyIgwgDWoiFiAKampBiIAgaiIRIBZBAXRqQQN2IhYgCmoiE0EBdkH/AXEiF0GaggJsQQh2aiIUQZWKAWsiGEEGdkH/AUEAIBRBlYoBTxsgGEGAgAFJGzoAAyAJIBNBEXZB/wFxIhNBpcwBbEEIdiAPaiIUQZrvAGsiGEEGdkH/AUEAIBRBmu8ATxsgGEGAgAFJGzoAASAJIA8gE0GI6ABsQQh2IBdBkzJsQQh2amsiCUGExABqIg9BBnZB/wFBACAJQfy7f04bIA9BgIABSRs6AAIgACAVai0AACEPIAYgDkEDdCITaiIJQf8BOgAAIAkgD0GFlQFsQQh2Ig8gESAKIAtqQQF0akEDdiIRIAxqIgpBAXZB/wFxIhdBmoICbEEIdmoiFEGVigFrIhhBBnZB/wFBACAUQZWKAU8bIBhBgIABSRs6AAMgCSAPIApBEXZB/wFxIgpBiOgAbEEIdiAXQZMybEEIdmprIhdBhMQAaiIUQQZ2Qf8BQQAgF0H8u39OGyAUQYCAAUkbOgACIAkgCkGlzAFsQQh2IA9qIgpBmu8AayIJQQZ2Qf8BQQAgCkGa7wBPGyAJQYCAAUkbOgABIAEEQCABIBJqLQAAIQkgByAaaiIKQf8BOgAAIAogCUGFlQFsQQh2IgkgDSARaiINQQF2Qf8BcSISQZqCAmxBCHZqIg9BlYoBayIRQQZ2Qf8BQQAgD0GVigFPGyARQYCAAUkbOgADIAogCSANQRF2Qf8BcSINQaXMAWxBCHZqIg9Bmu8AayIRQQZ2Qf8BQQAgD0Ga7wBPGyARQYCAAUkbOgABIAogCSASQZMybEEIdiANQYjoAGxBCHZqayIKQYTEAGoiDUEGdkH/AUEAIApB/Lt/ThsgDUGAgAFJGzoAAiABIBVqLQAAIQ0gByATaiIKQf8BOgAAIAogDUGFlQFsQQh2Ig0gCyAWaiIJQQF2Qf8BcSIVQZqCAmxBCHZqIhJBlYoBayIPQQZ2Qf8BQQAgEkGVigFPGyAPQYCAAUkbOgADIAogDSAVQZMybEEIdiAJQRF2Qf8BcSIJQYjoAGxBCHZqayIVQYTEAGoiEkEGdkH/AUEAIBVB/Lt/ThsgEkGAgAFJGzoAAiAKIA0gCUGlzAFsQQh2aiIKQZrvAGsiDUEGdkH/AUEAIApBmu8ATxsgDUGAgAFJGzoAAQsgDiAZRyEJIA5BAWohDiAMIQogCyENIAkNAAsLAkAgCEEBcQ0AIAAgEGotAAAhAiAGIBBBAnQiA2oiAEH/AToAACAAIAJBhZUBbEEIdiICIAsgDEEDbGpBgoAIaiIEQQJ2Qf8BcSIFQZqCAmxBCHZqIgZBlYoBayIIQQZ2Qf8BQQAgBkGVigFPGyAIQYCAAUkbOgADIAAgAiAEQRJ2Qf8BcSIEQaXMAWxBCHZqIgZBmu8AayIIQQZ2Qf8BQQAgBkGa7wBPGyAIQYCAAUkbOgABIAAgAiAFQZMybEEIdiAEQYjoAGxBCHZqayIAQYTEAGoiAkEGdkH/AUEAIABB/Lt/ThsgAkGAgAFJGzoAAiABRQ0AIAEgEGotAAAhASADIAdqIgBB/wE6AAAgACABQYWVAWxBCHYiASAMIAtBA2xqQYKACGoiAkECdkH/AXEiA0GaggJsQQh2aiIEQZWKAWsiBUEGdkH/AUEAIARBlYoBTxsgBUGAgAFJGzoAAyAAIAEgAkESdkH/AXEiAkGlzAFsQQh2aiIEQZrvAGsiBUEGdkH/AUEAIARBmu8ATxsgBUGAgAFJGzoAASAAIAEgA0GTMmxBCHYgAkGI6ABsQQh2amsiAEGExABqIgFBBnZB/wFBACAAQfy7f04bIAFBgIABSRs6AAILC+sOARJ/IAYgAC0AAEGFlQFsQQh2IgogBC0AACAFLQAAQRB0ciILIAItAAAgAy0AAEEQdHIiCUEDbGpBgoAIaiIMQQJ2Qf8BcSIPQZqCAmxBCHZqIhBBlYoBayIOQQZ2QfABQQAgEEGVigFPGyAOQYCAAUkbQQ9yOgABIAYgDEESdiIMQaXMAWxBCHYgCmoiEEGa7wBrIg5BBnZB8AFBACAQQZrvAE8bIA5BgIABSRtB8AFxIAogDEGI6ABsQQh2IA9BkzJsQQh2amsiCkGExABqIgxBCnZBD0EAIApB/Lt/ThsgDEGAgAFJG3I6AAAgAQRAIAcgAS0AAEGFlQFsQQh2IgogCSALQQNsakGCgAhqIgxBAnZB/wFxIg9BmoICbEEIdmoiEEGVigFrIg5BBnZB8AFBACAQQZWKAU8bIA5BgIABSRtBD3I6AAEgByAKIAxBEnYiDEGlzAFsQQh2aiIQQZrvAGsiDkEGdkHwAUEAIBBBmu8ATxsgDkGAgAFJG0HwAXEgCiAPQZMybEEIdiAMQYjoAGxBCHZqayIKQYTEAGoiDEEKdkEPQQAgCkH8u39OGyAMQYCAAUkbcjoAAAsgCEEBayEQAkAgCEEDSARAIAshCiAJIQwMAQtBASAQQQF1IgogCkEBTBshGkEBIQ8DQCAGIA9BAXQiDkEBayIVQQF0IhFqIhIgACAVai0AAEGFlQFsQQh2Ig0gBCAPai0AACAFIA9qLQAAQRB0ciIKIAIgD2otAAAgAyAPai0AAEEQdHIiDCALaiIXIAlqakGIgCBqIhYgF0EBdGpBA3YiFyAJaiITQQF2Qf8BcSIYQZqCAmxBCHZqIhRBlYoBayIZQQZ2QfABQQAgFEGVigFPGyAZQYCAAUkbQQ9yOgABIBIgE0ERdiISQaXMAWxBCHYgDWoiE0Ga7wBrIhRBBnZB8AFBACATQZrvAE8bIBRBgIABSRtB8AFxIA0gEkGI6ABsQQh2IBhBkzJsQQh2amsiDUGExABqIhJBCnZBD0EAIA1B/Lt/ThsgEkGAgAFJG3I6AAAgBiAPQQJ0IhJqIhMgACAOai0AAEGFlQFsQQh2Ig0gFiAJIApqQQF0akEDdiIWIAxqIglBAXZB/wFxIhhBmoICbEEIdmoiFEGVigFrIhlBBnZB8AFBACAUQZWKAU8bIBlBgIABSRtBD3I6AAEgEyAJQRF2IglBpcwBbEEIdiANaiITQZrvAGsiFEEGdkHwAUEAIBNBmu8ATxsgFEGAgAFJG0HwAXEgDSAJQYjoAGxBCHYgGEGTMmxBCHZqayIJQYTEAGoiDUEKdkEPQQAgCUH8u39OGyANQYCAAUkbcjoAACABBEAgByARaiINIAEgFWotAABBhZUBbEEIdiIJIAsgFmoiC0EBdkH/AXEiFUGaggJsQQh2aiIRQZWKAWsiFkEGdkHwAUEAIBFBlYoBTxsgFkGAgAFJG0EPcjoAASANIAkgC0ERdiILQaXMAWxBCHZqIg1Bmu8AayIRQQZ2QfABQQAgDUGa7wBPGyARQYCAAUkbQfABcSAJIBVBkzJsQQh2IAtBiOgAbEEIdmprIglBhMQAaiILQQp2QQ9BACAJQfy7f04bIAtBgIABSRtyOgAAIAcgEmoiCyABIA5qLQAAQYWVAWxBCHYiCSAKIBdqIg5BAXZB/wFxIhVBmoICbEEIdmoiDUGVigFrIhFBBnZB8AFBACANQZWKAU8bIBFBgIABSRtBD3I6AAEgCyAJIA5BEXYiC0GlzAFsQQh2aiIOQZrvAGsiDUEGdkHwAUEAIA5Bmu8ATxsgDUGAgAFJG0HwAXEgCSAVQZMybEEIdiALQYjoAGxBCHZqayIJQYTEAGoiC0EKdkEPQQAgCUH8u39OGyALQYCAAUkbcjoAAAsgDyAaRyEOIA9BAWohDyAMIQkgCiELIA4NAAsLAkAgCEEBcQ0AIAYgEEEBdCICaiIDIAAgEGotAABBhZUBbEEIdiIAIAogDEEDbGpBgoAIaiIEQQJ2Qf8BcSIFQZqCAmxBCHZqIgZBlYoBayIIQQZ2QfABQQAgBkGVigFPGyAIQYCAAUkbQQ9yOgABIAMgACAEQRJ2IgNBpcwBbEEIdmoiBEGa7wBrIgZBBnZB8AFBACAEQZrvAE8bIAZBgIABSRtB8AFxIAAgBUGTMmxBCHYgA0GI6ABsQQh2amsiAEGExABqIgNBCnZBD0EAIABB/Lt/ThsgA0GAgAFJG3I6AAAgAUUNACACIAdqIgIgASAQai0AAEGFlQFsQQh2IgAgDCAKQQNsakGCgAhqIgFBAnZB/wFxIgNBmoICbEEIdmoiBEGVigFrIgVBBnZB8AFBACAEQZWKAU8bIAVBgIABSRtBD3I6AAEgAiAAIAFBEnYiAUGlzAFsQQh2aiICQZrvAGsiBEEGdkHwAUEAIAJBmu8ATxsgBEGAgAFJG0HwAXEgACADQZMybEEIdiABQYjoAGxBCHZqayIAQYTEAGoiAUEKdkEPQQAgAEH8u39OGyABQYCAAUkbcjoAAAsL+w8BEn8gAC0AACEKIAItAAAhDCADLQAAIQ4gBC0AACENIAUtAAAhECAGQf8BOgADIAYgCkGFlQFsQQh2IgsgDSAQQRB0ciINIAwgDkEQdHIiCkEDbGpBgoAIaiIMQQJ2Qf8BcSIOQZqCAmxBCHZqIhBBlYoBayIJQQZ2Qf8BQQAgEEGVigFPGyAJQYCAAUkbOgACIAYgDEESdkH/AXEiDEGlzAFsQQh2IAtqIhBBmu8AayIJQQZ2Qf8BQQAgEEGa7wBPGyAJQYCAAUkbOgAAIAYgCyAMQYjoAGxBCHYgDkGTMmxBCHZqayILQYTEAGoiDEEGdkH/AUEAIAtB/Lt/ThsgDEGAgAFJGzoAASABBEAgAS0AACELIAdB/wE6AAMgByALQYWVAWxBCHYiCyAKIA1BA2xqQYKACGoiDEECdkH/AXEiDkGaggJsQQh2aiIQQZWKAWsiCUEGdkH/AUEAIBBBlYoBTxsgCUGAgAFJGzoAAiAHIAsgDEESdkH/AXEiDEGlzAFsQQh2aiIQQZrvAGsiCUEGdkH/AUEAIBBBmu8ATxsgCUGAgAFJGzoAACAHIAsgDkGTMmxBCHYgDEGI6ABsQQh2amsiC0GExABqIgxBBnZB/wFBACALQfy7f04bIAxBgIABSRs6AAELIAhBAWshEAJAIAhBA0gEQCANIQsgCiEMDAELQQEgEEEBdSILIAtBAUwbIRlBASEOA0AgACAOQQF0IhVBAWsiEmotAAAhCyACIA5qLQAAIQwgAyAOai0AACEWIAQgDmotAAAhESAFIA5qLQAAIRMgBiASQQJ0IhpqIglB/wE6AAMgCSALQYWVAWxBCHYiDyARIBNBEHRyIgsgDCAWQRB0ciIMIA1qIhYgCmpqQYiAIGoiESAWQQF0akEDdiIWIApqIhNBAXZB/wFxIhdBmoICbEEIdmoiFEGVigFrIhhBBnZB/wFBACAUQZWKAU8bIBhBgIABSRs6AAIgCSATQRF2Qf8BcSITQaXMAWxBCHYgD2oiFEGa7wBrIhhBBnZB/wFBACAUQZrvAE8bIBhBgIABSRs6AAAgCSAPIBNBiOgAbEEIdiAXQZMybEEIdmprIglBhMQAaiIPQQZ2Qf8BQQAgCUH8u39OGyAPQYCAAUkbOgABIAAgFWotAAAhDyAGIA5BA3QiE2oiCUH/AToAAyAJIA9BhZUBbEEIdiIPIBEgCiALakEBdGpBA3YiESAMaiIKQQF2Qf8BcSIXQZqCAmxBCHZqIhRBlYoBayIYQQZ2Qf8BQQAgFEGVigFPGyAYQYCAAUkbOgACIAkgDyAKQRF2Qf8BcSIKQYjoAGxBCHYgF0GTMmxBCHZqayIXQYTEAGoiFEEGdkH/AUEAIBdB/Lt/ThsgFEGAgAFJGzoAASAJIApBpcwBbEEIdiAPaiIKQZrvAGsiCUEGdkH/AUEAIApBmu8ATxsgCUGAgAFJGzoAACABBEAgASASai0AACEJIAcgGmoiCkH/AToAAyAKIAlBhZUBbEEIdiIJIA0gEWoiDUEBdkH/AXEiEkGaggJsQQh2aiIPQZWKAWsiEUEGdkH/AUEAIA9BlYoBTxsgEUGAgAFJGzoAAiAKIAkgDUERdkH/AXEiDUGlzAFsQQh2aiIPQZrvAGsiEUEGdkH/AUEAIA9Bmu8ATxsgEUGAgAFJGzoAACAKIAkgEkGTMmxBCHYgDUGI6ABsQQh2amsiCkGExABqIg1BBnZB/wFBACAKQfy7f04bIA1BgIABSRs6AAEgASAVai0AACENIAcgE2oiCkH/AToAAyAKIA1BhZUBbEEIdiINIAsgFmoiCUEBdkH/AXEiFUGaggJsQQh2aiISQZWKAWsiD0EGdkH/AUEAIBJBlYoBTxsgD0GAgAFJGzoAAiAKIA0gFUGTMmxBCHYgCUERdkH/AXEiCUGI6ABsQQh2amsiFUGExABqIhJBBnZB/wFBACAVQfy7f04bIBJBgIABSRs6AAEgCiANIAlBpcwBbEEIdmoiCkGa7wBrIg1BBnZB/wFBACAKQZrvAE8bIA1BgIABSRs6AAALIA4gGUchCSAOQQFqIQ4gDCEKIAshDSAJDQALCwJAIAhBAXENACAAIBBqLQAAIQIgBiAQQQJ0IgNqIgBB/wE6AAMgACACQYWVAWxBCHYiAiALIAxBA2xqQYKACGoiBEECdkH/AXEiBUGaggJsQQh2aiIGQZWKAWsiCEEGdkH/AUEAIAZBlYoBTxsgCEGAgAFJGzoAAiAAIAIgBEESdkH/AXEiBEGlzAFsQQh2aiIGQZrvAGsiCEEGdkH/AUEAIAZBmu8ATxsgCEGAgAFJGzoAACAAIAIgBUGTMmxBCHYgBEGI6ABsQQh2amsiAEGExABqIgJBBnZB/wFBACAAQfy7f04bIAJBgIABSRs6AAEgAUUNACABIBBqLQAAIQEgAyAHaiIAQf8BOgADIAAgAUGFlQFsQQh2IgEgDCALQQNsakGCgAhqIgJBAnZB/wFxIgNBmoICbEEIdmoiBEGVigFrIgVBBnZB/wFBACAEQZWKAU8bIAVBgIABSRs6AAIgACABIAJBEnZB/wFxIgJBpcwBbEEIdmoiBEGa7wBrIgVBBnZB/wFBACAEQZrvAE8bIAVBgIABSRs6AAAgACABIANBkzJsQQh2IAJBiOgAbEEIdmprIgBBhMQAaiIBQQZ2Qf8BQQAgAEH8u39OGyABQYCAAUkbOgABCwv7DwESfyAALQAAIQogAi0AACEMIAMtAAAhDiAELQAAIQ0gBS0AACEQIAZB/wE6AAMgBiAKQYWVAWxBCHYiCyANIBBBEHRyIg0gDCAOQRB0ciIKQQNsakGCgAhqIgxBEnZB/wFxIg5BpcwBbEEIdmoiEEGa7wBrIglBBnZB/wFBACAQQZrvAE8bIAlBgIABSRs6AAIgBiAMQQJ2Qf8BcSIMQZqCAmxBCHYgC2oiEEGVigFrIglBBnZB/wFBACAQQZWKAU8bIAlBgIABSRs6AAAgBiALIA5BiOgAbEEIdiAMQZMybEEIdmprIgtBhMQAaiIMQQZ2Qf8BQQAgC0H8u39OGyAMQYCAAUkbOgABIAEEQCABLQAAIQsgB0H/AToAAyAHIAtBhZUBbEEIdiILIAogDUEDbGpBgoAIaiIMQRJ2Qf8BcSIOQaXMAWxBCHZqIhBBmu8AayIJQQZ2Qf8BQQAgEEGa7wBPGyAJQYCAAUkbOgACIAcgCyAMQQJ2Qf8BcSIMQZqCAmxBCHZqIhBBlYoBayIJQQZ2Qf8BQQAgEEGVigFPGyAJQYCAAUkbOgAAIAcgCyAMQZMybEEIdiAOQYjoAGxBCHZqayILQYTEAGoiDEEGdkH/AUEAIAtB/Lt/ThsgDEGAgAFJGzoAAQsgCEEBayEQAkAgCEEDSARAIA0hCyAKIQwMAQtBASAQQQF1IgsgC0EBTBshGUEBIQ4DQCAAIA5BAXQiFUEBayISai0AACELIAIgDmotAAAhDCADIA5qLQAAIRYgBCAOai0AACERIAUgDmotAAAhEyAGIBJBAnQiGmoiCUH/AToAAyAJIAtBhZUBbEEIdiIPIBEgE0EQdHIiCyAMIBZBEHRyIgwgDWoiFiAKampBiIAgaiIRIBZBAXRqQQN2IhYgCmoiE0ERdkH/AXEiF0GlzAFsQQh2aiIUQZrvAGsiGEEGdkH/AUEAIBRBmu8ATxsgGEGAgAFJGzoAAiAJIBNBAXZB/wFxIhNBmoICbEEIdiAPaiIUQZWKAWsiGEEGdkH/AUEAIBRBlYoBTxsgGEGAgAFJGzoAACAJIA8gF0GI6ABsQQh2IBNBkzJsQQh2amsiCUGExABqIg9BBnZB/wFBACAJQfy7f04bIA9BgIABSRs6AAEgACAVai0AACEPIAYgDkEDdCITaiIJQf8BOgADIAkgD0GFlQFsQQh2Ig8gESAKIAtqQQF0akEDdiIRIAxqIgpBEXZB/wFxIhdBpcwBbEEIdmoiFEGa7wBrIhhBBnZB/wFBACAUQZrvAE8bIBhBgIABSRs6AAIgCSAPIBdBiOgAbEEIdiAKQQF2Qf8BcSIKQZMybEEIdmprIhdBhMQAaiIUQQZ2Qf8BQQAgF0H8u39OGyAUQYCAAUkbOgABIAkgCkGaggJsQQh2IA9qIgpBlYoBayIJQQZ2Qf8BQQAgCkGVigFPGyAJQYCAAUkbOgAAIAEEQCABIBJqLQAAIQkgByAaaiIKQf8BOgADIAogCUGFlQFsQQh2IgkgDSARaiINQRF2Qf8BcSISQaXMAWxBCHZqIg9Bmu8AayIRQQZ2Qf8BQQAgD0Ga7wBPGyARQYCAAUkbOgACIAogCSANQQF2Qf8BcSINQZqCAmxBCHZqIg9BlYoBayIRQQZ2Qf8BQQAgD0GVigFPGyARQYCAAUkbOgAAIAogCSANQZMybEEIdiASQYjoAGxBCHZqayIKQYTEAGoiDUEGdkH/AUEAIApB/Lt/ThsgDUGAgAFJGzoAASABIBVqLQAAIQ0gByATaiIKQf8BOgADIAogDUGFlQFsQQh2Ig0gCyAWaiIJQRF2Qf8BcSIVQaXMAWxBCHZqIhJBmu8AayIPQQZ2Qf8BQQAgEkGa7wBPGyAPQYCAAUkbOgACIAogDSAJQQF2Qf8BcSIJQZMybEEIdiAVQYjoAGxBCHZqayIVQYTEAGoiEkEGdkH/AUEAIBVB/Lt/ThsgEkGAgAFJGzoAASAKIA0gCUGaggJsQQh2aiIKQZWKAWsiDUEGdkH/AUEAIApBlYoBTxsgDUGAgAFJGzoAAAsgDiAZRyEJIA5BAWohDiAMIQogCyENIAkNAAsLAkAgCEEBcQ0AIAAgEGotAAAhAiAGIBBBAnQiA2oiAEH/AToAAyAAIAJBhZUBbEEIdiICIAsgDEEDbGpBgoAIaiIEQRJ2Qf8BcSIFQaXMAWxBCHZqIgZBmu8AayIIQQZ2Qf8BQQAgBkGa7wBPGyAIQYCAAUkbOgACIAAgAiAEQQJ2Qf8BcSIEQZqCAmxBCHZqIgZBlYoBayIIQQZ2Qf8BQQAgBkGVigFPGyAIQYCAAUkbOgAAIAAgAiAEQZMybEEIdiAFQYjoAGxBCHZqayIAQYTEAGoiAkEGdkH/AUEAIABB/Lt/ThsgAkGAgAFJGzoAASABRQ0AIAEgEGotAAAhASADIAdqIgBB/wE6AAMgACABQYWVAWxBCHYiASAMIAtBA2xqQYKACGoiAkESdkH/AXEiA0GlzAFsQQh2aiIEQZrvAGsiBUEGdkH/AUEAIARBmu8ATxsgBUGAgAFJGzoAAiAAIAEgAkECdkH/AXEiAkGaggJsQQh2aiIEQZWKAWsiBUEGdkH/AUEAIARBlYoBTxsgBUGAgAFJGzoAACAAIAEgAkGTMmxBCHYgA0GI6ABsQQh2amsiAEGExABqIgFBBnZB/wFBACAAQfy7f04bIAFBgIABSRs6AAELCwQAQQALqyACGH8BfgJ/AkAgACgCKCIHKAIAKAIAIgRBDEsNAEEBIAR0QbogcUUNACAHQgA3AiggB0IANwIwQQshASAHQShqDAELIAdCADcCKCAHQgA3AjBBDEELIARBC2tBfEkiCRshASAHQShqCyEDAkAgBygCFCAAIAEQMkUNAAJAIARBC2tBfEkgCXINAEGQ2wAoAgBBC0YNAEGw4QBBPTYCAEGs4QBBPjYCAEGc4QBBPTYCAEGU4QBBPjYCAEG44QBBPzYCAEG04QBBwAA2AgBBqOEAQcEANgIAQaThAEE/NgIAQaDhAEHAADYCAEGY4QBBwgA2AgBBkOEAQcMANgIAQZDbAEELNgIACwJAAkACQAJAAkACQAJAIAAoAlwEQCAHKAIAIgwoAgAiAkEBayEBIARBCk0EQCABQQxPDQRBACEJQZ0QIAF2QQFxRQ0EDAULIAFBDE8NAUEAIQRBnRAgAXZBAXFFDQEMAgsCQCAEQQpNBEBBlNsAKAIAQQtHBEBBuOIAQcQANgIAQbTiAEHFADYCAEGw4gBBxgA2AgBBrOIAQccANgIAQajiAEHIADYCAEGk4gBBxAA2AgBBoOIAQcUANgIAQZziAEHGADYCAEGY4gBByQA2AgBBlOIAQccANgIAQZDiAEHKADYCAEGU2wBBCzYCAAsgB0HLADYCLCAAKAI4RQ0BIAAoAgwiBUEBaiIBQX5xIAVqIgBBgYD8/wdPDQYgAyAAEBYiADYCACAARQRAQQAPCyAHQcwANgIsIAcgADYCBCAHIAAgBWoiADYCCCAHIAAgAUEBdWo2AgxBkNsAKAIAQQtGDQFBsOEAQT02AgBBrOEAQT42AgBBnOEAQT02AgBBlOEAQT42AgBBuOEAQT82AgBBtOEAQcAANgIAQajhAEHBADYCAEGk4QBBPzYCAEGg4QBBwAA2AgBBmOEAQcIANgIAQZDhAEHDADYCAEGQ2wBBCzYCAAwBCyAHQc0ANgIsC0EBIQUgCQ0HAkACQCAEQQVrDgYAAQEBAQABCyAHQc4ANgIwDAcLIAdBzwBB0AAgBEEKSyIAGzYCMCAADQcMBgsgAkELa0F8SSEECyAAKAJgIghBAWoiDkF+cSIVQQF0IhYgCEEBdCIQakECdEEAIAhBA3QiFCAEG2oiAUGbAkHvAiAEG2oiAkGBgPz/B08NAiAAKAIQIQ0gACgCDCEJIAAoAmQhCiADIAIQFiIGNgIAIAZFDQUgByABIAZqQR9qQWBxIgI2AhggByACQagBajYCICAHIAJB1ABqNgIcIAdBACACQfwBaiAEGzYCJCAMKAIQIQMgAiAMKAIgNgJIIAIgAzYCRCACQgA3AjwgAiAKNgI4IAIgCDYCNCACIA02AjAgAiAJNgIsIAIgCiANSiILNgIEIAIgCCAJSiIDNgIAIAIgCUEBayAIIAMbIgU2AiggAiAIQQFrIhcgCSADGyIBNgIkIAJBATYCCCADRQRAIAJCgICAgBAgBayAPgIMCyACIAogC2siAzYCICACIA0gC2siBTYCHAJAIAsEQCADIQUgASEDDAELIAJCgICAgBAgCq1CIIYgASAFbKyAIhkgGUKAgICAEFobPgIUCyACIAY2AkwgAiAFNgIYIAIgBiAIQQJ0ajYCUCACQoCAgIAQIAOsgD4CECAGQQAgFBAVIRhBiNsAKAIAQQtHBEBBjOEAQRs2AgBBiOEAQRw2AgBBhOEAQR02AgBBgOEAQR42AgBBiNsAQQs2AgALIAwoAhQhAyAHKAIcIgYgDCgCJDYCSCAGIAM2AkQgBkIANwI8IAYgCkEBakEBdSIPNgI4IAYgDkEBdSILNgI0IAYgDUEBakEBdSISNgIwIAYgCUEBakEBdSIRNgIsIAYgDyASSiINNgIEIAYgCyARSiIONgIAIAYgEUEBayALIA4bIhM2AiggBiALQQFrIBEgDhsiATYCJCAGQQE2AgggDkUEQCAGQoCAgIAQIBOsgD4CDAsgBiAPIA1rIgU2AiAgBiASIA1rIgM2AhwgBSECIAEhCSANRQRAIAZCgICAgBAgD61CIIYgASADbKyAIhkgGUKAgICAEFobPgIUIAUhCSADIQILIAYgEEECdCAYaiIQNgJMIAYgAjYCGCAGIBAgC0ECdGo2AlAgBkKAgICAECAJrIA+AhAgEEEAIAtBA3QiEBAVIQZBiNsAKAIAQQtHBEBBjOEAQRs2AgBBiOEAQRw2AgBBhOEAQR02AgBBgOEAQR42AgBBiNsAQQs2AgALIAwoAhghCSAHKAIgIgIgDCgCKDYCSCACIAk2AkQgAkIANwI8IAIgDzYCOCACIAs2AjQgAiASNgIwIAIgETYCLCACIA02AgQgAiAONgIAIAIgEzYCKCACIAE2AiQgAkEBNgIIIA5FBEAgAkKAgICAECATrIA+AgwLIBVBAnQgBmohCSACIAU2AiAgAiADNgIcAkAgDQRAIAUhAyABIQUMAQsgAkKAgICAECAPrUIghiABIANsrIAiGSAZQoCAgIAQWhs+AhQLIAIgCTYCTCACIAM2AhggAiAJIAtBAnRqNgJQIAJCgICAgBAgBayAPgIQIAlBACAQEBUaQYjbACgCAEELRwRAQYzhAEEbNgIAQYjhAEEcNgIAQYThAEEdNgIAQYDhAEEeNgIAQYjbAEELNgIACyAHQdEANgIsQQEhBSAEDQUgDCgCHCEBIAAoAgwhAyAAKAIQIQUgBygCJCIEIAwoAiw2AkggBCABNgJEIARCADcCPCAEIAo2AjggBCAINgI0IAQgBTYCMCAEIAM2AiwgBCAFIApIIgE2AgQgBCADIAhIIgI2AgAgBEEBNgIIIAQgA0EBayAIIAIbIgk2AiggBCAXIAMgAhsiADYCJCACRQRAIARCgICAgBAgCayAPgIMCyAWQQJ0IAZqIQIgBCAKIAFrIgM2AiAgBCAFIAFrIgU2AhwCQCABBEAgAyEFIAAhAwwBCyAEQoCAgIAQIAqtQiCGIAAgBWysgCIZIBlCgICAgBBaGz4CFAsgBCACNgJMIAQgBTYCGCAEIAIgCEECdGo2AlAgBEKAgICAECADrIA+AhAgAkEAIBQQFRpBiNsAKAIAQQtHBEBBjOEAQRs2AgBBiOEAQRw2AgBBhOEAQR02AgBBgOEAQR42AgBBiNsAQQs2AgALIAdB0gA2AjAMBAsgAkELa0F8SSEJCyAAKAJgIgZBBmwiFSAGQQN0Ig8gCRsiBEECdCAGQQNsIhYgBkECdCIXIAkbaiIBQZsCQe8CIAkbaiICQYGA/P8HSQ0BCyADQQA2AgBBAA8LIAAoAhAhCyAAKAIMIQwgACgCZCEKIAMgAhAWIgI2AgAgAkUNASAHIAEgAmpBH2pBYHEiATYCGCAHIAFBqAFqNgIgIAcgAUHUAGo2AhwgB0EAIAFB/AFqIAkbNgIkIAFBADYCSCABIAIgBEECdGoiDjYCRCABQgA3AjwgASAKNgI4IAEgBjYCNCABIAs2AjAgASAMNgIsIAEgCiALSiIINgIEIAEgBiAMSiIDNgIAIAEgDEEBayAGIAMbIgU2AiggASAGQQFrIhQgDCADGyIENgIkIAFBATYCCCADRQRAIAFCgICAgBAgBayAPgIMCyABIAogCGsiBTYCICABIAsgCGsiAzYCHAJAIAgEQCAFIQMgBCEFDAELIAFCgICAgBAgCq1CIIYgAyAEbKyAIhkgGUKAgICAEFobPgIUCyABIAI2AkwgASADNgIYIAEgAiAGQQJ0ajYCUCABQoCAgIAQIAWsgD4CECACQQAgDxAVIRFBiNsAKAIAQQtHBEBBjOEAQRs2AgBBiOEAQRw2AgBBhOEAQR02AgBBgOEAQR42AgBBiNsAQQs2AgALIAcoAhwiCEEANgJIIAggBiAOajYCRCAIQgA3AjwgCCAKNgI4IAggBjYCNCAIIAtBAWpBAXUiEjYCMCAIIAxBAWpBAXUiDTYCLCAIIAogEkoiDDYCBCAIIAYgDUoiCzYCACAIQQE2AgggCCANQQFrIAYgCxsiEzYCKCAIIBQgDSALGyIENgIkIAtFBEAgCEKAgICAECATrIA+AgwLIAggCiAMayIDNgIgIAggEiAMayIFNgIcIAMhASAEIQIgDEUEQCAIQoCAgIAQIAqtQiCGIAQgBWysgCIZIBlCgICAgBBaGz4CFCADIQIgBSEBCyAIIAZBAXQiGEECdCARaiIQNgJMIAggATYCGCAIIBAgBkECdGo2AlAgCEKAgICAECACrIA+AhAgEEEAIA8QFRpBiNsAKAIAQQtHBEBBjOEAQRs2AgBBiOEAQRw2AgBBhOEAQR02AgBBgOEAQR42AgBBiNsAQQs2AgALIAcoAiAiAUEANgJIIAEgDiAYajYCRCABQgA3AjwgASAKNgI4IAEgBjYCNCABIBI2AjAgASANNgIsIAEgDDYCBCABIAs2AgAgASATNgIoIAEgBDYCJCABQQE2AgggC0UEQCABQoCAgIAQIBOsgD4CDAsgF0ECdCARaiECIAEgAzYCICABIAU2AhwCQCAMBEAgAyEFIAQhAwwBCyABQoCAgIAQIAqtQiCGIAQgBWysgCIZIBlCgICAgBBaGz4CFAsgASACNgJMIAEgBTYCGCABIAIgBkECdGo2AlAgAUKAgICAECADrIA+AhAgAkEAIA8QFRpBiNsAKAIAQQtHBEBBjOEAQRs2AgBBiOEAQRw2AgBBhOEAQR02AgBBgOEAQR42AgBBiNsAQQs2AgALIAdB0wA2AixBjNsAKAIAQQtHBEBB3OEAQdQANgIAQdThAEHVADYCAEH44QBB1gA2AgBB9OEAQdcANgIAQfDhAEHUADYCAEHs4QBB1QA2AgBB6OEAQdgANgIAQeThAEHWADYCAEHg4QBB1wA2AgBB2OEAQdkANgIAQdDhAEHaADYCAEGM2wBBCzYCAAtBASEFIAkNASAAKAIMIQUgACgCECEBIAcoAiQiA0EANgJIIAMgDiAWajYCRCADQgA3AjwgAyAKNgI4IAMgBjYCNCADIAE2AjAgAyAFNgIsIANBATYCCCADIAEgCkgiAjYCBCADIAUgBkgiBDYCACADIAVBAWsgBiAEGyIJNgIoIAMgFCAFIAQbIgA2AiQgBEUEQCADQoCAgIAQIAmsgD4CDAsgFUECdCARaiEFIAMgCiACayIENgIgIAMgASACayIJNgIcAkAgAgRAIAQhCSAAIQQMAQsgA0KAgICAECAKrUIghiAAIAlsrIAiGSAZQoCAgIAQWhs+AhQLIAMgBTYCTCADIAk2AhggAyAFIAZBAnRqNgJQIANCgICAgBAgBKyAPgIQIAVBACAPEBUaQYjbACgCAEELRwRAQYzhAEEbNgIAQYjhAEEcNgIAQYThAEEdNgIAQYDhAEEeNgIAQYjbAEELNgIACyAHQdsANgIwIAdB3ABB3ABB3QAgBygCACgCACIAQQpGGyAAQQVGGzYCNAtBASEFQfjaACgCAEELRg0AQfjaAEELNgIACyAFC1cBA38CQCAAKAIMQQBMDQAgACgCEEEATA0AIAAgACgCKCIBIAEoAiwRBQAhAiABKAIwIgMEQCAAIAEgAiADEQYAGgsgASABKAIQIAJqNgIQQQEhAQsgAQsLAEGU3wAoAgAQAwsLAEGQ3wAoAgAQAwsHACAAKAIECwUAQbYJCxYAIABFBEBBAA8LIABBtNYAEDpBAEcLGgAgACABKAIIIAUQGQRAIAEgAiADIAQQOQsLpwEAIAAgASgCCCAEEBkEQAJAIAEoAgQgAkcNACABKAIcQQFGDQAgASADNgIcCw8LAkAgACABKAIAIAQQGUUNAAJAIAIgASgCEEcEQCABKAIUIAJHDQELIANBAUcNASABQQE2AiAPCyABIAI2AhQgASADNgIgIAEgASgCKEEBajYCKAJAIAEoAiRBAUcNACABKAIYQQJHDQAgAUEBOgA2CyABQQQ2AiwLCxgAIAAgASgCCEEAEBkEQCABIAIgAxA3CwsxACAAIAEoAghBABAZBEAgASACIAMQNw8LIAAoAggiACABIAIgAyAAKAIAKAIcEQEAC4gCACAAIAEoAgggBBAZBEACQCABKAIEIAJHDQAgASgCHEEBRg0AIAEgAzYCHAsPCwJAIAAgASgCACAEEBkEQAJAIAIgASgCEEcEQCABKAIUIAJHDQELIANBAUcNAiABQQE2AiAPCyABIAM2AiACQCABKAIsQQRGDQAgAUEAOwE0IAAoAggiACABIAIgAkEBIAQgACgCACgCFBEMACABLQA1BEAgAUEDNgIsIAEtADRFDQEMAwsgAUEENgIsCyABIAI2AhQgASABKAIoQQFqNgIoIAEoAiRBAUcNASABKAIYQQJHDQEgAUEBOgA2DwsgACgCCCIAIAEgAiADIAQgACgCACgCGBECAAsLNwAgACABKAIIIAUQGQRAIAEgAiADIAQQOQ8LIAAoAggiACABIAIgAyAEIAUgACgCACgCFBEMAAudAQEBfyMAQUBqIgMkAAJ/QQEgACABQQAQGQ0AGkEAIAFFDQAaQQAgAUHU1QAQOiIBRQ0AGiADQQxqQQBBNBAVGiADQQE2AjggA0F/NgIUIAMgADYCECADIAE2AgggASADQQhqIAIoAgBBASABKAIAKAIcEQEAIAMoAiAiAEEBRgRAIAIgAygCGDYCAAsgAEEBRgshACADQUBrJAAgAAsKACAAIAFBABAZCzkAA0BB6OcAKAIAIgAEQEHo5wAgACgCCDYCACAAKAIEIAAoAgARAAAgABASDAELC0Hh5wBBADoAAAsGAEGAggQLJAEBf0HE4gAoAgAiAARAA0AgACgCABEKACAAKAIEIgANAAsLC4UBAQN/AkAgACgCBCICIgBBA3EEQANAIAAtAABFDQIgAEEBaiIAQQNxDQALCwNAIAAiAUEEaiEAIAEoAgAiA0F/cyADQYGChAhrcUGAgYKEeHFFDQALA0AgASIAQQFqIQEgAC0AAA0ACwsgACACa0EBaiIAEBYiAQR/IAEgAiAAEBQFQQALC9MBAQF+IAAgAC0A3wEgAEEZay0AACAALQC/ASAAQRprLQAAIAAtAJ8BIABBG2stAAAgAC0AfyAAQRxrLQAAIAAtAF8gAEEday0AACAALQA/IABBHmstAAAgAC0AHyAAQR9rLQAAIABBIGstAAAgAEEBay0AAGpqampqampqampqampqakEIakEEdq1C/wGDQoGChIiQoMCAAX4iATcA4AEgACABNwDAASAAIAE3AKABIAAgATcAgAEgACABNwBgIAAgATcAQCAAIAE3ACAgACABNwAAC9cIARJ/IABB78MAIABBIWstAABrIgIgAEEBay0AAGoiASAAQSBrIgstAAAiA2otAAA6AAAgACABIABBH2siDC0AACIEai0AADoAASAAIAEgAEEeayINLQAAIgVqLQAAOgACIAAgASAAQR1rIg4tAAAiBmotAAA6AAMgACABIABBHGsiDy0AACIHai0AADoABCAAIAEgAEEbayIQLQAAIghqLQAAOgAFIAAgASAAQRprIhEtAAAiCWotAAA6AAYgACABIABBGWsiEi0AACIKai0AADoAByAAIAogAiAALQAfaiIBai0AADoAJyAAIAEgCWotAAA6ACYgACABIAhqLQAAOgAlIAAgASAHai0AADoAJCAAIAEgBmotAAA6ACMgACABIAVqLQAAOgAiIAAgASAEai0AADoAISAAIAEgA2otAAA6ACAgACAKIAIgAC0AP2oiAWotAAA6AEcgACABIAlqLQAAOgBGIAAgASAIai0AADoARSAAIAEgB2otAAA6AEQgACABIAZqLQAAOgBDIAAgASAFai0AADoAQiAAIAEgBGotAAA6AEEgACABIANqLQAAOgBAIAAgAiAALQBfaiIBIAstAAAiA2otAAA6AGAgACABIAwtAAAiBGotAAA6AGEgACABIA0tAAAiBWotAAA6AGIgACABIA4tAAAiBmotAAA6AGMgACABIA8tAAAiB2otAAA6AGQgACABIBAtAAAiCGotAAA6AGUgACABIBEtAAAiCWotAAA6AGYgACABIBItAAAiCmotAAA6AGcgACAKIAIgAC0Af2oiAWotAAA6AIcBIAAgASAJai0AADoAhgEgACABIAhqLQAAOgCFASAAIAEgB2otAAA6AIQBIAAgASAGai0AADoAgwEgACABIAVqLQAAOgCCASAAIAEgBGotAAA6AIEBIAAgASADai0AADoAgAEgACAKIAIgAC0AnwFqIgFqLQAAOgCnASAAIAEgCWotAAA6AKYBIAAgASAIai0AADoApQEgACABIAdqLQAAOgCkASAAIAEgBmotAAA6AKMBIAAgASAFai0AADoAogEgACABIARqLQAAOgChASAAIAEgA2otAAA6AKABIAAgAiAALQC/AWoiASALLQAAIgtqLQAAOgDAASAAIAEgDC0AACIDai0AADoAwQEgACABIA0tAAAiDGotAAA6AMIBIAAgASAOLQAAIgRqLQAAOgDDASAAIAEgDy0AACINai0AADoAxAEgACABIBAtAAAiBWotAAA6AMUBIAAgASARLQAAIg5qLQAAOgDGASAAIAEgEi0AACIGai0AADoAxwEgACAGIAIgAC0A3wFqIgJqLQAAOgDnASAAIAIgDmotAAA6AOYBIAAgAiAFai0AADoA5QEgACACIA1qLQAAOgDkASAAIAIgBGotAAA6AOMBIAAgAiAMai0AADoA4gEgACACIANqLQAAOgDhASAAIAIgC2otAAA6AOABC0gBAX4gACAAQSBrKQAAIgE3AOABIAAgATcAwAEgACABNwCgASAAIAE3AIABIAAgATcAYCAAIAE3AEAgACABNwAgIAAgATcAAAu0AQAgACAAMQAfQoGChIiQoMCAAX43ACAgACAAMQA/QoGChIiQoMCAAX43AEAgACAAMQBfQoGChIiQoMCAAX43AGAgACAAMQB/QoGChIiQoMCAAX43AIABIAAgADEAnwFCgYKEiJCgwIABfjcAoAEgACAAMQC/AUKBgoSIkKDAgAF+NwDAASAAIAAxAN8BQoGChIiQoMCAAX43AOABIAAgAEEBazEAAEKBgoSIkKDAgAF+NwAAC4sBAQF+IAAgAC0A3wEgAC0AvwEgAC0AnwEgAC0AfyAALQBfIAAtAD8gAEEBay0AACAALQAfampqampqakEEakEDdq1C/wGDQoGChIiQoMCAAX4iATcA4AEgACABNwDAASAAIAE3AKABIAAgATcAgAEgACABNwBgIAAgATcAQCAAIAE3ACAgACABNwAAC50BAQF+IAAgAEEZay0AACAAQRprLQAAIABBG2stAAAgAEEcay0AACAAQR1rLQAAIABBHmstAAAgAEEgay0AACAAQR9rLQAAampqampqakEEakEDdq1C/wGDQoGChIiQoMCAAX4iATcA4AEgACABNwDAASAAIAE3AKABIAAgATcAgAEgACABNwBgIAAgATcAQCAAIAE3ACAgACABNwAACwcAIAARDwALhgEAIABCgIGChIiQoMCAfzcA4AEgAEKAgYKEiJCgwIB/NwDAASAAQoCBgoSIkKDAgH83AKABIABCgIGChIiQoMCAfzcAgAEgAEKAgYKEiJCgwIB/NwBgIABCgIGChIiQoMCAfzcAQCAAQoCBgoSIkKDAgH83ACAgAEKAgYKEiJCgwIB/NwAAC48EAQF+IAAgAEERay0AACAALQDfAyAAQRJrLQAAIAAtAL8DIABBE2stAAAgAC0AnwMgAEEUay0AACAALQD/AiAAQRVrLQAAIAAtAN8CIABBFmstAAAgAC0AvwIgAEEXay0AACAALQCfAiAAQRhrLQAAIAAtAP8BIABBGWstAAAgAC0A3wEgAEEaay0AACAALQC/ASAAQRtrLQAAIAAtAJ8BIABBHGstAAAgAC0AfyAAQR1rLQAAIAAtAF8gAEEeay0AACAALQA/IABBH2stAAAgAC0AHyAAQQFrLQAAIABBIGstAABqampqampqampqampqampqampqampqampqampqampqQRBqQQV2rUL/AYNCgYKEiJCgwIABfiIBNwAIIAAgATcAACAAIAE3ACAgACABNwAoIAAgATcAQCAAIAE3AEggACABNwBgIAAgATcAaCAAIAE3AIABIAAgATcAiAEgACABNwCgASAAIAE3AKgBIAAgATcAwAEgACABNwDIASAAIAE3AOgBIAAgATcA4AEgACABNwCIAiAAIAE3AIACIAAgATcAqAIgACABNwCgAiAAIAE3AMgCIAAgATcAwAIgACABNwDoAiAAIAE3AOACIAAgATcAiAMgACABNwCAAyAAIAE3AKgDIAAgATcAoAMgACABNwDIAyAAIAE3AMADIAAgATcA6AMgACABNwDgAwukAwETfyAAQRFrIQMgAEESayEEIABBE2shBSAAQRRrIQYgAEEVayEHIABBFmshCCAAQRdrIQkgAEEYayEKIABBGWshCyAAQRprIQwgAEEbayENIABBHGshDiAAQR1rIQ8gAEEeayEQIABBH2shESAAQSBrIRJB78MAIABBIWstAABrIRMDQCAAIBMgAEEBay0AAGoiASASLQAAai0AADoAACAAIAEgES0AAGotAAA6AAEgACABIBAtAABqLQAAOgACIAAgASAPLQAAai0AADoAAyAAIAEgDi0AAGotAAA6AAQgACABIA0tAABqLQAAOgAFIAAgASAMLQAAai0AADoABiAAIAEgCy0AAGotAAA6AAcgACABIAotAABqLQAAOgAIIAAgASAJLQAAai0AADoACSAAIAEgCC0AAGotAAA6AAogACABIActAABqLQAAOgALIAAgASAGLQAAai0AADoADCAAIAEgBS0AAGotAAA6AA0gACABIAQtAABqLQAAOgAOIAAgASADLQAAai0AADoADyAAQSBqIQAgAkEBaiICQRBHDQALC5cCAgJ+AX8gACAAQSBrIgMpAAAiATcAACAAIAE3ACAgACABNwBAIAAgATcAYCAAIAE3AIABIAAgATcAoAEgACABNwDAASAAIAE3AOABIAAgAykACCIBNwAIIAAgATcAKCAAIAE3AEggACABNwBoIAAgATcAiAEgACABNwCoASAAIAE3AMgBIAAgATcA6AEgACADKQAIIgE3AIgCIAAgAykAACICNwCAAiAAIAE3AKgCIAAgAjcAoAIgACABNwDIAiAAIAI3AMACIAAgATcA6AIgACACNwDgAiAAIAI3AIADIAAgATcAiAMgACABNwCoAyAAIAI3AKADIAAgAjcAwAMgACABNwDIAyAAIAE3AOgDIAAgAjcA4AMLigQBAX4gACAAMQAfQoGChIiQoMCAAX4iATcAICAAIAE3ACggACAAMQA/QoGChIiQoMCAAX4iATcAQCAAIAE3AEggACAAMQBfQoGChIiQoMCAAX4iATcAYCAAIAE3AGggACAAMQB/QoGChIiQoMCAAX4iATcAgAEgACABNwCIASAAIAAxAJ8BQoGChIiQoMCAAX4iATcAqAEgACABNwCgASAAIABBAWsxAABCgYKEiJCgwIABfiIBNwAAIAAgATcACCAAIAAxAL8BQoGChIiQoMCAAX4iATcAyAEgACABNwDAASAAIAAxAN8BQoGChIiQoMCAAX4iATcA6AEgACABNwDgASAAIAAxAP8BQoGChIiQoMCAAX4iATcAiAIgACABNwCAAiAAIAAxAJ8CQoGChIiQoMCAAX4iATcAqAIgACABNwCgAiAAIAAxAL8CQoGChIiQoMCAAX4iATcAyAIgACABNwDAAiAAIAAxAN8CQoGChIiQoMCAAX4iATcA6AIgACABNwDgAiAAIAAxAP8CQoGChIiQoMCAAX4iATcAiAMgACABNwCAAyAAIAAxAJ8DQoGChIiQoMCAAX4iATcAqAMgACABNwCgAyAAIAAxAL8DQoGChIiQoMCAAX4iATcAyAMgACABNwDAAyAAIAAxAN8DQoGChIiQoMCAAX4iATcA6AMgACABNwDgAwv/AgEBfiAAIAAtAN8DIAAtAL8DIAAtAJ8DIAAtAP8CIAAtAN8CIAAtAL8CIAAtAJ8CIAAtAP8BIAAtAN8BIAAtAL8BIAAtAJ8BIAAtAH8gAC0AXyAALQA/IABBAWstAAAgAC0AH2pqampqampqampqampqakEIakEEdq1C/wGDQoGChIiQoMCAAX4iATcAACAAIAE3AAggACABNwAoIAAgATcAICAAIAE3AEggACABNwBAIAAgATcAaCAAIAE3AGAgACABNwCIASAAIAE3AIABIAAgATcAqAEgACABNwCgASAAIAE3AMgBIAAgATcAwAEgACABNwDoASAAIAE3AOABIAAgATcAiAIgACABNwCAAiAAIAE3AKgCIAAgATcAoAIgACABNwDIAiAAIAE3AMACIAAgATcA6AIgACABNwDgAiAAIAE3AIgDIAAgATcAgAMgACABNwCoAyAAIAE3AKADIAAgATcAyAMgACABNwDAAyAAIAE3AOgDIAAgATcA4AMLoQMBAX4gACAAQRFrLQAAIABBEmstAAAgAEETay0AACAAQRRrLQAAIABBFWstAAAgAEEWay0AACAAQRdrLQAAIABBGGstAAAgAEEZay0AACAAQRprLQAAIABBG2stAAAgAEEcay0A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IAIgAigC/BE2AqQBAkAgA0ECRgRAIAIoAoASIQMgAiACKAKwATYCgBIgAiADNgKwAQwBCyACICwQKwsgAQRAIAIoAtQRIQEgAiACKAKsATYC1BEgAiABNgKsAQsgAigChAEiAQRAIAIoAogBIAIoAowBIAERBQAhASACIAIoApABIAFFcjYCkAELIAIgAigCmAFBAWoiAUEAIAEgAigCnAFHGzYCmAEMAgsgAiABNgKoASACIAIoAvwRNgKkASACICwQKyACIAlBJGoQLw0BC0EAIQMgAigCAA0FIAJBgxE2AgggAkIGNwIADAULIAIgAigC/BFBAWoiGTYC/BEgGSACKAK0AkgNAAsLIAIoApQBQQBKBEBBACEDIAIoApABDQMLQQEhAwwCC0EAIQMgAigCAA0BIAJBthE2AgggAkIHNwIADAELQQAhAyACKAIADQAgAkG0EDYCCCACQgE3AgALQQEhASACKAKUAUEASgRAIAIoApABRSEBCyAJKAJYIgQEQCAJQSRqIAQRAAALIAEgA3ENAgsgAkEANgKAASACKAK4EhASIAJCADcCuBIgAigCqBIiAQRAIAEoAhQiAwRAIAMQHSADEBILIAEQEgsgAkEANgKoEiACKALwERASIAJCADcCDCACQgA3AvARIAJCADcCFCACQgA3AhwgAkEANgIkIAJBADYCBAsgAigCACEBDAELQQAhASACQQA2AgQLIAJBADYCgAEgAigCuBIQEiACQgA3ArgSIAIoAqgSIgMEQCADKAIUIgQEQCAEEB0gBBASCyADEBILIAJBADYCqBIgAigC8BEQEgsgAhASIAEEQCAMKAJgIgNFDQEgAygCDEEATARAIAMoAlAQEgsgA0EANgJQDAELQQAhASAMKAJ0IgNFDQAgAygCMEUNACAMKAJgIgNFBEBBAiEBDAELIAMoAghBAWshBiADKAIQIQgCQCADKAIAQQpNBEAgAyAIIAYgA0EUaiIEKAIAIgNsajYCEAwBCyADQQAgAygCICIEazYCICADQQAgAygCJCIKazYCJCADQQAgAygCKCIFazYCKCADIAggBCAGbGo2AhAgAyADKAIUIAogBkEBdSIEbGo2AhQgAyADKAIYIAQgBWxqNgIYIAMoAhwiCEUNASADIAggA0EsaiIEKAIAIgMgBmxqNgIcCyAEQQAgA2s2AgALIAlBsAFqJAAgAQ0AIAwoAhgiAUUNAAJAQaDfAC0AAA0AQaDfAEEBOgAAQZDfAEGACBAENgIAQQYQJkGU3wBB/QoQBDYCAEEHECZBoN8ALQAADQBBoN8AQQE6AABBkN8AQYAIEAQ2AgBBBhAmQZTfAEH9ChAENgIAQQcQJgsgDCABNgIMIAwgKiArbEECdDYCCEGQ3wAoAgBBAUG8EiAMQQhqIgQQByIDEAggDCArNgIYIAwgKjYCECAMIAM2AgggAEGU3wAoAgBBA0HAEiAEEAc2AgAgAxADIAEQEgwBCyAAQQI2AgALIAxBwAFqJAALvwIBB38gACAAQR9rLQAAIgVBAWoiASAAQR5rLQAAIgJqQQF2IgM6AEAgACABIABBIGstAAAiBmpBAXY6AAAgACACIABBHWstAAAiAWpBAWpBAXYiBDoAQSAAIAM6AAEgACABIABBHGstAAAiA2pBAWpBAXYiBzoAQiAAIAQ6AAIgACAHOgADIAAgBSABQQJqIgRqIAJBAXRqQQJ2Igc6AGAgACAGIAJBAmoiAmogBUEBdGpBAnY6ACAgACADIAIgAUEBdGpqQQJ2IgU6AGEgACAHOgAhIABBGWstAAAhBiAAQRprLQAAIQIgACAAQRtrLQAAIgEgBCADQQF0ampBAnYiBDoAYiAAIAU6ACIgACAGIAEgAkEBdGpqQQJqQQJ2OgBjIAAgAiADIAFBAXRqakECakECdjoAQyAAIAQ6ACMLsAIBCX8gACAALQAfIgMgAC0APyIEakEBakEBdiICOgBiIAAgBCAALQBfIgdqQQFqQQF2OgBgIAAgAjoAQCAAIABBAWstAAAiBkEBaiIBIABBIWstAAAiAmpBAXYiBToAIiAAIAEgA2pBAXYiAToAQiAAIAU6AAAgACABOgAgIAAgAEEgay0AACIBIAZBAmoiBSACQQF0ampBAnYiCDoAIyAAIABBHmstAAAgASAAQR9rLQAAIglBAXRqakECakECdjoAAyAAIAkgAiABQQF0ampBAmpBAnY6AAIgACACIANBAmoiASAGQQF0ampBAnYiAjoAQyAAIAg6AAEgACAEIAVqIANBAXRqQQJ2IgM6AGMgACACOgAhIAAgASAHaiAEQQF0akECdjoAYSAAIAM6AEEL2QEBBn8gACAALQBfIgE6AGMgACABOgBiIAAgAToAYSAAIAE6AGAgACAALQAfIgRBAWoiAyAALQA/IgJqQQF2IgU6ACAgACADIABBAWstAAAiBmpBAXY6AAAgACABIAJqQQFqQQF2IgM6AEAgACAFOgACIAAgAzoAIiAAIAEgBGogAkEBdGpBAmpBAnYiAzoAISAAIAYgAkECaiICaiAEQQF0akECdjoAASAAIAEgAmogAUEBdGpBAnYiAjoAQSAAIAM6AAMgACACOgAjIAAgAToAQyAAIAE6AEILbgEBfyAAIAAtAF8gAEEday0AACAALQA/IABBHmstAAAgAC0AHyAAQR9rLQAAIABBIGstAAAgAEEBay0AAGpqampqampBBGpBA3ZB/wFxQYGChAhsIgE2AGAgACABNgBAIAAgATYAICAAIAE2AAALpAIBBn8gAEHvwwAgAEEhay0AAGsiAiAAQQFrLQAAaiIBIABBIGstAAAiA2otAAA6AAAgACABIABBH2stAAAiBGotAAA6AAEgACABIABBHmstAAAiBWotAAA6AAIgACABIABBHWstAAAiBmotAAA6AAMgACAGIAIgAC0AH2oiAWotAAA6ACMgACABIAVqLQAAOgAiIAAgASAEai0AADoAISAAIAEgA2otAAA6ACAgACAGIAIgAC0AP2oiAWotAAA6AEMgACABIAVqLQAAOgBCIAAgASAEai0AADoAQSAAIAEgA2otAAA6AEAgACAGIAIgAC0AX2oiAmotAAA6AGMgACACIAVqLQAAOgBiIAAgAiAEai0AADoAYSAAIAIgA2otAAA6AGAL4gEBBn8gACAAQRxrLQAAIABBHmstAAAiAkECaiIDIABBHWstAAAiAUEBdGpqQQJ2IgQ6AGMgACABIABBH2stAAAiBUECaiIGIAJBAXRqakECdiICOgBiIAAgAyAAQSBrLQAAIgFqIAVBAXRqQQJ2IgM6AGEgACAGIABBIWstAABqIAFBAXRqQQJ2IgE6AGAgACAEOgBDIAAgAjoAQiAAIAM6AEEgACABOgBAIAAgBDoAIyAAIAI6ACIgACADOgAhIAAgAToAICAAIAQ6AAMgACACOgACIAAgAzoAASAAIAE6AAALpgIBBX8gACAALQBfIAAtAB8iAUECaiIDIAAtAD8iAkEBdGpqQQJ2OgBgIAAgAiAAQQFrLQAAIgRBAmoiBSABQQF0ampBAnYiAToAYSAAIAE6AEAgACAAQSFrLQAAIgIgAyAEQQF0ampBAnYiAToAYiAAIAE6AEEgACABOgAgIAAgBSAAQSBrLQAAIgNqIAJBAXRqQQJ2IgE6AGMgACABOgBCIAAgAToAISAAIAE6AAAgAEEday0AACEFIABBHmstAAAhASAAIAIgAEEfay0AACIEaiADQQF0akECakECdiICOgBDIAAgAjoAIiAAIAI6AAEgACABIANqIARBAXRqQQJqQQJ2IgI6ACMgACACOgACIAAgBCAFaiABQQF0akECakECdjoAAwujAgEFfyAAIABBHWstAAAiAkECaiIFIABBH2stAAAiA2ogAEEeay0AACIBQQF0akECdiIEOgAgIAAgAUECaiIBIABBIGstAABqIANBAXRqQQJ2OgAAIAAgAEEcay0AACIDIAEgAkEBdGpqQQJ2IgE6AEAgACAEOgABIAAgAToAISAAIABBG2stAAAiBCAFIANBAXRqakECdiICOgBgIAAgAToAAiAAIAI6AEEgACACOgAiIAAgAjoAAyAAIABBGmstAAAiAiADIARBAXRqakECakECdiIDOgBhIAAgAEEZay0AACIBIAQgAkEBdGpqQQJqQQJ2IgQ6AGIgACADOgAjIAAgAzoAQiAAIAEgAmogAUEBdGpBAmpBAnY6AGMgACAEOgBDCy8AIAAgARAhIABBIGogAUEEahAhIABBQGsgAUGAAWoQISAAQeAAaiABQYQBahAhC08BAX8gAC8BACICBEAgAiABECALIAAvASAiAgRAIAIgAUEEahAgCyAALwFAIgIEQCACIAFBgAFqECALIAAvAWAiAARAIAAgAUGEAWoQIAsLqQIBBH8jAEEQayICJAAgASgCACIEQfD///8HSQRAAkACQCAEQQtPBEAgBEEPckEBaiIFEDghAyACIAVBgICAgHhyNgIIIAIgAzYCACACIAQ2AgQgAyAEaiEFDAELIAIgBDoACyACIARqIQUgAiEDIARFDQELIAMgAUEEaiAEEBQaCyAFQQA6AAAgAkEMaiACIAARAwAgAigCDBAIIAIoAgwiABADIAIsAAtBAEgEQCACKAIAEBILIAJBEGokACAADwtB2AAQFkHQAGoiA0Hk2gA2AgAgA0GQ2QA2AgBBGRA4IgFBADYCCCABQoyAgIDAATcCACABQQxqIgBBlwopAAA3AAUgAUGSCikAADcADCADIAA2AgQgA0HA2QA2AgAgA0Hg2QBBPBANAAvkEgETfwJAIAEgACgCbCIDayICQQBMDQAgACgCCCIIKAIAIQsgACgCECAAKAJkIgUgA2xBAnRqIQYgACgCFCEJAkAgACgCsAEiBEEASgRAIAAgBEEBayICQRRsakG0AWogAyABIAYgCRAnIARBAUYNAQNAIAAgAkEBayIGQRRsakG0AWogAyABIAkgCRAnIAJBAUshBCAGIQIgBA0ACwwBCyAGIAlGDQAgCSAGIAIgBWxBAnQQFBoLIAgoAlgiBiABIAEgBkobIgYgCCgCVCICIAAoAmwiAyACIANKIgUbIgRMDQAgCCAGIARrIgY2AhAgCCAEIAJrNgIIIAggCCgCUCAIKAJMIgprIgQ2AgwgCSALQQJ0IhAgAiADa2xBACAFG2ogCkECdGohCyAAKAIMIgIoAgAiEUEKTQRAIAIoAhAgAigCFCINIAAoAnRsaiEKAkAgCCgCXARAIAZBAEwEQEEAIQgMAgtBACEJQQAhCANAIAsgCSAQbGoiAyAQIAAoAowCIgIoAiwgAigCICIEIAIoAhhqQQFrIARtIgQgBiAJayICIAIgBEobEEEgACgCjAIgAiADIBAQGyAJaiEJQQAhBQJAIAAoAowCIgNBQGsiDigCACADKAI4Tg0AIAogCCANbGohEyADKAI0IQwgAygCRCESA0AgAygCGEEASg0BQYjhACECAkACQCADKAIEDQBBjOEAIQIgAygCFA0AIAMoAjQgAygCCGxBAEwNASADKAJMIQdBACECA0AgAygCRCACaiAHIAJBAnQiBGooAgA6AAAgAygCTCIHIARqQQA2AgAgAkEBaiICIAMoAjQgAygCCGxIDQALDAELIAMgAigCABEAAAsgAyADKAIYIAMoAhxqNgIYIAMgAygCRCADKAJIajYCRCAOIA4oAgBBAWo2AgBBACECIAxBAEoEQANAIBIgAkECdGoiFCgCACIEQf///3dNBEBBACEHIBQgBEGAgIAITwR/IARBgICAeHFBgICAeCAEQRh2biIHIARB/wFxbEGAgIAEakEYdnIgByAEQQh2Qf8BcWxBgICABGpBEHZBgP4DcXIgByAEQRB2Qf8BcWxBgICABGpBCHZBgID8B3FyBUEACzYCAAsgAkEBaiICIAxHDQALCyASIAwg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b2wAZW1zY3JpcHRlbjo6dmFsAGJhZCBwYXJ0aXRpb24gbGVuZ3RoAHVuc2lnbmVkIGxvbmcAc3RkOjp3c3RyaW5nAGJhc2ljX3N0cmluZwBzdGQ6OnN0cmluZwBzdGQ6OnUxNnN0cmluZwBzdGQ6OnUzMnN0cmluZwBkb3VibGUAZGVjb2RlAEJhZCBjb2RlIHdvcmQAdm9pZABGcmFtZSBzZXR1cCBmYWlsZWQASW1hZ2VEYXRhAFZQOFgAV0VCUABWUDhMAE9LAEFMUEgAUklGRgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxzaG9ydD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dW5zaWduZWQgc2hvcnQ+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGludD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dW5zaWduZWQgaW50PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxmbG9hdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dWludDhfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8aW50OF90PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1aW50MTZfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8aW50MTZfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dWludDMyX3Q+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGludDMyX3Q+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGNoYXI+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVuc2lnbmVkIGNoYXI+AHN0ZDo6YmFzaWNfc3RyaW5nPHVuc2lnbmVkIGNoYXI+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHNpZ25lZCBjaGFyPgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxsb25nPgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1bnNpZ25lZCBsb25nPgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxkb3VibGU+AEluY29ycmVjdCBrZXlmcmFtZSBwYXJhbWV0ZXJzLgBUcnVuY2F0ZWQgaGVhZGVyLgBubyBtZW1vcnkgZHVyaW5nIGZyYW1lIGluaXRpYWxpemF0aW9uLgBOb3QgYSBrZXkgZnJhbWUuAEZyYW1lIG5vdCBkaXNwbGF5YWJsZS4AT3V0cHV0IGFib3J0ZWQuAFByZW1hdHVyZSBlbmQtb2YtZmlsZSBlbmNvdW50ZXJlZC4AUHJlbWF0dXJlIGVuZC1vZi1wYXJ0aXRpb24wIGVuY291bnRlcmVkLgBDb3VsZCBub3QgZGVjb2RlIGFscGhhIGRhdGEuAG51bGwgVlA4SW8gcGFzc2VkIHRvIFZQOEdldEhlYWRlcnMoKQBWUDggAAAAwCgAAHwnAABpaWkA6CsAAGlpAAA4KQAAwCgAAOgrAADoKwAAAAAAAP///////////////////////////////////////////7D2////////////3/H8///////////5/f3////////////0/P//////////6v7+///////////9///////////////2/v//////////7/3+///////////+//7////////////4/v//////////+//+///////////////////////////9/v//////////+/7+///////////+//7////////////+/f/+////////+v/+//7////////+/////////////////////////////////////////////////////////9n/////////////4fzx/f///v/////q+vH6/f/9/v/////+////////////3/7+///////////u/f7+///////////4/v//////////+f7////////////////////////////9////////////9/7////////////////////////////9/v///////////P/////////////////////////////+/v///////////f/////////////////////////////+/f//////////+v/////////////+/////////////////////////////////////////////////////////7r7+v//////////6vv0/v/////////7+/P9/v/+///////9/v//////////7P3+///////////7/f3+/v/////////+/v///////////v7+///////////////////////////+/////////////v7////////////+/////////////////////////////v////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////j/////////////+v78/v/////////4/vn9///////////9/f//////////9v39///////////8/vv+/v/////////+/P//////////+P79///////////9//7+///////////7/v//////////9fv+///////////9/f7////////////7/f///////////P3+/////////////v/////////////8////////////+f/+//////////////7//////////////f//////////+v///////////////////////////////////////////v///////////////////////////4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgP2I/v/k24CAgICAvYHy/+PV/9uAgIBqfuP81tH//4CAgAFi+P/s4v//gICAtYXu/t3q/5qAgIBOhsr3xrT/24CAgAG5+f/z/4CAgICAuJb3/+zggICAgIBNbtj/7OaAgICAgAFl+//x/4CAgICAqovx/OzR//+AgIAldMTz5P///4CAgAHM/v/1/4CAgICAz6D6/+6AgICAgIBmZ+f/06uAgICAgAGY/P/w/4CAgICAsYfz/+rhgICAgIBQgdP/wuCAgICAgAEB/4CAgICAgICA9gH/gICAgICAgID/gICAgICAgICAgMYj7d/Bu6KgkZs+gy3G3ayw3J383QFEL5LQlafdov/fgAGV8f/d4P//gICAuI3q/d7c/8eAgIBRY7XysL75yv//gAGB6P3WxfLE//+AY3nS+snG/8qAgIAXW6Pyqrv30v//gAHI9v/q/4CAgICAbbLx/+f1//+AgIAsgsn9zcD//4CAgAGE7/vb0f+lgICAXojh+9q+//+AgIAWZK71uqH/x4CAgAG2+f/o64CAgICAfI/x/+PqgICAgIAjTbX7wdP/zYCAgAGd9//s5///gICAeY3r/+Hj//+AgIAtY7z7w9n/4ICAgAEB+//V/4CAgICAywH4//+AgICAgICJAbH/4P+AgICAgP0J+PvP0P/AgICArw3g88G5+cb//4BJEavdobPsp//qgAFf9/3Ut///gICA71r0+tPR//+AgICbTcP4vMP//4CAgAEY7/va2//NgICAyTPb/8S6gICAgIBFLr7vydr/5ICAgAG/+///gICAgICA36X5/9X/gICAgICNfPj//4CAgICAgAEQ+P//gICAgICAviTm/+z/gICAgICVAf+AgICAgICAgAHi/4CAgICAgICA98D/gICAgICAgIDwgP+AgICAgICAgAGG/P//gICAgICA1T76//+AgICAgIA3Xf+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgMoY1eu6v9yg8K//fia26Km45K7/u4A9Lorbl7Lwqv/YgAFw5vrHv/ef//+Apm3k/NPX/66AgIAnTaLorLT1sv//gAE03PbGx/nc//+AfEq/87fB+t3//4AYR4Lbmqrztv//gAG24fnb8P/ggICAlZbi/NjN/6uAgIAcbKryt8L+3///gAFR5vzMy//AgICAe2bR97zE/+mAgIAUX5nzpK3/y4CAgAHe+P/Y1YCAgICAqK/2/OvN//+AgIAvdNf/09T//4CAgAF57P3U1v//gICAjVTV/MnK/9uAgIAqUKDworn/zYCAgAEB/4CAgICAgICA9AH/gICAgICAgIDuAf+AgICAgICAgOd4MFlzcXiYcJizQH6qdi5GX69Fj1BVUkibZzg6CqvavRENmHIaEaMswxUKrXkYUMMaPixAVZBHCiar1ZAiGqouNxOIoCHORz8UCHJy0AwJ4lEoC2C2VB0QJIa3WYliZWqllEi7ZIKdbyBLUEJmp2NKPijqgCk1CbLxjRoIa0orGpJJpjEXnUEmaaAzNB9zgGhPDBvZ/1cRB1dERyxyMw+6Fy8pDm62txURwkItGWbFvRcSFlhYk5YqLi3EzStht3VVJiOzPSc1yFcaFSvoqzgiM2hyZh1dTSccVas6pVpiQCIWdM4XIiumSWs2IBozAVErH0QZahZAqyThciITFWaEvBBMfD4STl9VOTIwM8FlI5/Xb1kubzyUH6zb5BUSb3BxTVWz/yZ4cigqAcT10QoZbVgrHYym1SUrmj0/HptDLUQB0WRQCCuaATMaR45OThD/gCLFqykoBWbTtwQB3TMyEajRwBcZUoofJKsbpiYs5UNXOqlScxo7sz87WrQ7pl1JmigoFXSP0SInry8PELci3zEtty4RIbcGYg8gtzkuFhiAATYRJUEgSXMcgBeAzSgDCXMzwBIG31clCXM7TUAVL2g3LNoJNjWC4kBaRs0oKRcaOTY5cLgFKSam1R4iGoWYdAoghicTNd0aciBJ/x8JQeoCDwF2SUsgDDPA/6ArM1gfI0NmVTe6VTgVF287zS0lwDcmRnxJZgEiYn1iKlhoVXWvUl9UNVmAZHFlLUtPey8zgFGrATkRBUdmOTUpMSYhDXk5SRoBVSkKQ4pNblovcnMVAgpm/6YXBmUdEApVgGXEGjkSCmZm1SIUK3UUDySjgEQBGmY9RyUiNR/zwEU8RyZJdxzeJUQtgCIBLwv1qz4RE0aSVTc+RiUrJZpko1WgAT8JXIgcQCDJVUsPCQlA/7h3EFYGHAVA/xn4ATgIEYSJ/zd0gDoPFFKHORp5KKQyH4mahRkj2jNnLIODex8GnlYoQIeU4C23gBYaEYPwmg4B0S0QFVtA3gcBxTgVJ5s8ihdm1VMMDTbA/0QvHFUaVVWAgCCSqxILBz+QqwQE9iMbCpKuqwwagL5QI2O0UH42LVV+L1ewMykUIGVLgIt2knSAVTgpD7DsVSUJPkceEXd2/xESimUmPIo3RisajpIkEx6r/2EbFIotPT7bAVG8QCApFHWXjhQVo3ATDD3DgDAEGABBoSoLEQH/Av4DBAb9Bfz7+gf5CPj3AEHAKgu1BQQFBgcICQoKCwwNDg8QERESExQUFRUWFhcXGBkZGhscHR4fICEiIyQlJSYnKCkqKywtLi4vMDEyMzQ1Njc4OTo7PD0+P0BBQkNERUZHSElKS0xMTU5PUFFSU1RVVldYWVtdX2BiZGVmaGpsbnBydHZ6fH6AgoSGiIqMj5GUl5qdBAAFAAYABwAIAAkACgALAAwADQAOAA8AEAARABIAEwAUABUAFgAXABgAGQAaABsAHAAdAB4AHwAgACEAIgAjACQAJQAmACcAKAApACoAKwAsAC0ALgAvADAAMQAyADMANAA1ADYANwA4ADkAOgA8AD4AQABCAEQARgBIAEoATABOAFAAUgBUAFYAWABaAFwAXgBgAGIAZABmAGgAagBsAG4AcAByAHQAdwB6AH0AgACDAIYAiQCMAI8AkgCVAJgAmwCeAKEApACnAKoArQCxALUAuQC9AMEAxQDJAM0A0QDVANkA3QDhAOUA6gDvAPUA+QD+AAMBCAENARIBFwEcAQgHBgQEAgICAQEBAQACCAAAAAQACAAMAIAAhACIAIwAAAEEAQgBDAGAAYQBiAGMAQABBAgFAgMGCQwNCgcLDg8QFwAAFBcAABkXAAAfFwAArZSMALCbjIcAtJ2NhoIA/v7z5sSxmYyFgoEAAAAAAACKC4wLjguSC5oLqgvKCwoMjAyMDYwPjBMAAAAAAAAAABESAAECAwQFEAYHCAkKCwwNDg8CAwcDAwsAAAAAAAAAGAcXGSgGJykWGiYqOAU3ORUbNjolK0gER0kUHDU7RkokLFhFSzQ8A1dZEx1WWiMtRExVWzM9aAJnaRIeZmoiLlRcQ01lazI+eAF3eVNdER9kbEJOdnohL3V7MT9jbVJeAHR8QU8QIGJuMHN9UV9Acn5hb1Bxf2BwAwQDBAQCAgQEBAIBAQBBgDAL4BGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGCg4SFhoeIiYqLjI2Oj5CRkpOUlZaXmJmam5ydnp+goaKjpKWmp6ipqqusra6vsLGys7S1tre4ubq7vL2+v8DBwsPExcbHyMnKy8zNzs/Q0dLT1NXW19jZ2tvc3d7f4OHi4+Tl5ufo6err7O3u7/Dx8vP09fb3+Pn6+/z9/v8AAQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyAhIiMkJSYnKCkqKywtLi8wMTIzNDU2Nzg5Ojs8PT4/QEFCQ0RFRkdISUpLTE1OT1BRUlNUVVZXWFlaW1xdXl9gYWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXp7fH1+f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f38AAAAAAAAAAPDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDx8vP09fb3+Pn6+/z9/v8AAQIDBAUGBwgJCgsMDQ4PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PAEHwwwAL4wgBAgMEBQYHCAkKCwwNDg8QERITFBUWFxgZGhscHR4fICEiIyQlJicoKSorLC0uLzAxMjM0NTY3ODk6Ozw9Pj9AQUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVpbXF1eX2BhYmNkZWZnaGlqa2xtbm9wcXJzdHV2d3h5ent8fX5/gIGCg4SFhoeIiYqLjI2Oj5CRkpOUlZaXmJmam5ydnp+goaKjpKWmp6ipqqusra6vsLGys7S1tre4ubq7vL2+v8DBwsPExcbHyMnKy8zNzs/Q0dLT1NXW19jZ2tvc3d7f4OHi4+Tl5ufo6err7O3u7/Dx8vP09fb3+Pn6+/z9/v////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8AAP/+/fz7+vn49/b19PPy8fDv7u3s6+rp6Ofm5eTj4uHg397d3Nva2djX1tXU09LR0M/OzczLysnIx8bFxMPCwcC/vr28u7q5uLe2tbSzsrGwr66trKuqqainpqWko6KhoJ+enZybmpmYl5aVlJOSkZCPjo2Mi4qJiIeGhYSDgoGAf359fHt6eXh3dnV0c3JxcG9ubWxramloZ2ZlZGNiYWBfXl1cW1pZWFdWVVRTUlFQT05NTEtKSUhHRkVEQ0JBQD8+PTw7Ojk4NzY1NDMyMTAvLi0sKyopKCcmJSQjIiEgHx4dHBsaGRgXFhUUExIREA8ODQwLCgkIBwYFBAMCAQABAgMEBQYHCAkKCwwNDg8QERITFBUWFxgZGhscHR4fICEiIyQlJicoKSorLC0uLzAxMjM0NTY3ODk6Ozw9Pj9AQUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVpbXF1eX2BhYmNkZWZnaGlqa2xtbm9wcXJzdHV2d3h5ent8fX5/gIGCg4SFhoeIiYqLjI2Oj5CRkpOUlZaXmJmam5ydnp+goaKjpKWmp6ipqqusra6vsLGys7S1tre4ubq7vL2+v8DBwsPExcbHyMnKy8zNzs/Q0dLT1NXW19jZ2tvc3d7f4OHi4+Tl5ufo6err7O3u7/Dx8vP09fb3+Pn6+/z9/v8AAAAAAAEAAAADAAAABwAAAA8AAAAfAAAAPwAAAH8AAAD/AAAA/wEAAP8DAAD/BwAA/w8AAP8fAAD/PwAA/38AAP//AAD//wEA//8DAP//BwD//w8A//8fAP//PwD//38A////AEHgzAALjQ4wUuENhhizA8usX3dqYogcVVw4aCi4sxT4/oVKS7jdSZfz/GSJAlVcAAApStrBfg2rt0BZfVeSVHLKGU5pjNM4Ze4BDF91oTJS9jdUMiy7WrFXqg/nM/Vz2u5faOLMY3WDDplu7acwR8bZwE88FWtJ+gMUTwz7GlQyC5lzHMvXJgY3zG/Yd7ssKi92dd3MJWRhVLMkFYd9CqgUBCJnvx4UgxW0VuMC5XNvscpEQk0mKPuuunPt61AK+7ZqHQvUOg1oO9s1gx4IK5Vrznfw5YFRvDuFeJSUnwA87eUnTlN0M19fMjEyYmFzaWNfc3RyaW5nSWNOU18xMWNoYXJfdHJhaXRzSWNFRU5TXzlhbGxvY2F0b3JJY0VFRUUAAPQsAAA8JwAATlN0M19fMjEyYmFzaWNfc3RyaW5nSWhOU18xMWNoYXJfdHJhaXRzSWhFRU5TXzlhbGxvY2F0b3JJaEVFRUUAAPQsAACEJwAATlN0M19fMjEyYmFzaWNfc3RyaW5nSXdOU18xMWNoYXJfdHJhaXRzSXdFRU5TXzlhbGxvY2F0b3JJd0VFRUUAAPQsAADMJwAATlN0M19fMjEyYmFzaWNfc3RyaW5nSURzTlNfMTFjaGFyX3RyYWl0c0lEc0VFTlNfOWFsbG9jYXRvcklEc0VFRUUAAAD0LAAAFCgAAE5TdDNfXzIxMmJhc2ljX3N0cmluZ0lEaU5TXzExY2hhcl90cmFpdHNJRGlFRU5TXzlhbGxvY2F0b3JJRGlFRUVFAAAA9CwAAGAoAABOMTBlbXNjcmlwdGVuM3ZhbEUAAPQsAACsKAAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJY0VFAAD0LAAAyCgAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SWFFRQAA9CwAAPAoAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0loRUUAAPQsAAAYKQAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJc0VFAAD0LAAAQCkAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SXRFRQAA9CwAAGgpAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0lpRUUAAPQsAACQKQAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJakVFAAD0LAAAuCkAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SWxFRQAA9CwAAOApAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0ltRUUAAPQsAAAIKgAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJZkVFAAD0LAAAMCoAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SWRFRQAA9CwAAFgqAABOMTBfX2N4eGFiaXYxMTZfX3NoaW1fdHlwZV9pbmZvRQAAAAA0LQAAgCoAACQtAABOMTBfX2N4eGFiaXYxMTdfX2NsYXNzX3R5cGVfaW5mb0UAAAA0LQAAsCoAAKQqAABOMTBfX2N4eGFiaXYxMTdfX3BiYXNlX3R5cGVfaW5mb0UAAAA0LQAA4CoAAKQqAABOMTBfX2N4eGFiaXYxMTlfX3BvaW50ZXJfdHlwZV9pbmZvRQA0LQAAECsAAAQrAAAAAAAAhCsAAGMAAABkAAAAZQAAAGYAAABnAAAATjEwX19jeHhhYml2MTIzX19mdW5kYW1lbnRhbF90eXBlX2luZm9FADQtAABcKwAApCoAAHYAAABIKwAAkCsAAGIAAABIKwAAnCsAAGMAAABIKwAAqCsAAGgAAABIKwAAtCsAAGEAAABIKwAAwCsAAHMAAABIKwAAzCsAAHQAAABIKwAA2CsAAGkAAABIKwAA5CsAAGoAAABIKwAA8CsAAGwAAABIKwAA/CsAAG0AAABIKwAACCwAAHgAAABIKwAAFCwAAHkAAABIKwAAICwAAGYAAABIKwAALCwAAGQAAABIKwAAOCwAAE4xMF9fY3h4YWJpdjEyMF9fc2lfY2xhc3NfdHlwZV9pbmZvRQAAAAA0LQAARCwAANQqAABTdDlleGNlcHRpb24AAAAAAAAAAKwsAAA8AAAAaAAAAGkAAABTdDExbG9naWNfZXJyb3IANC0AAJwsAABULQAAAAAAAOAsAAA8AAAAagAAAGkAAABTdDEybGVuZ3RoX2Vycm9yAAAAADQtAADMLAAArCwAAAAAAADUKgAAYwAAAGsAAABlAAAAZgAAAGwAAABtAAAAbgAAAG8AAABTdDl0eXBlX2luZm8AAAAA9CwAABQtAAAAAAAAbCwAAGMAAABwAAAAZQAAAGYAAABsAAAAcQAAAHIAAABzAAAA9CwAAHgsAAAAAAAAVC0AAHQAAAB1AAAAdgBB8NoACyrwMwEAdC0AAHgtAAB8LQAAgC0AAIQtAACILQAAjC0AAJAtAACULQAAmC0=");

// src/pmtiles.mjs
function tileId(z, x, y) {
  let id = (4 ** z - 1) / 3;
  for (let s = 2 ** (z - 1); s >= 1; s /= 2) {
    const rx = x >= s ? 1 : 0, ry = y >= s ? 1 : 0;
    id += s * s * (3 * rx ^ ry);
    x -= rx * s;
    y -= ry * s;
    if (!ry) [x, y] = rx ? [s - 1 - y, s - 1 - x] : [y, x];
  }
  return id;
}
function directory(bytes) {
  let at = 0;
  const num2 = () => {
    let v = 0, k = 1, b;
    do {
      b = bytes[at++];
      v += (b & 127) * k;
      k *= 128;
    } while (b > 127);
    return v;
  };
  const n = num2(), out = Array.from({ length: n }, () => ({}));
  let id = 0;
  for (const e of out) e.id = id += num2();
  for (const e of out) e.run = num2();
  for (const e of out) e.length = num2();
  out.forEach((e, i) => {
    const v = num2();
    e.offset = v ? v - 1 : out[i - 1].offset + out[i - 1].length;
  });
  return out;
}

// src/height.mjs
var HOST2 = "https://s3.us-west-2.amazonaws.com/us-west-2.opendata.source.coop/mapterhorn/mapterhorn/";
var SIZE = 512;
var FINE = 13;
async function open(name) {
  const read = async (from, length) => Buffer.from(await (await get(HOST2 + name, { Range: `bytes=${from}-${from + length - 1}` })).arrayBuffer());
  let head;
  try {
    head = await read(0, 16384);
  } catch (e) {
    if (e.status === 404 || e.status === 403) return null;
    throw e;
  }
  if (head.toString("latin1", 0, 7) !== "PMTiles") return null;
  const at = (p) => Number(head.readBigUInt64LE(p)), unpack = (b) => head[97] === 2 ? gunzipSync(b) : b, root = directory(unpack(head.subarray(at(8), at(8) + at(16)))), leaves = /* @__PURE__ */ new Map();
  return {
    top: head[101],
    async tile(z, x, y) {
      const id = tileId(z, x, y);
      let dir = root;
      for (let depth = 0; depth < 4; depth++) {
        const e = dir.findLast((e2) => e2.id <= id);
        if (!e) return null;
        if (e.run) return id < e.id + e.run ? read(at(56) + e.offset, e.length) : null;
        if (!leaves.has(e.offset)) leaves.set(e.offset, read(at(40) + e.offset, e.length).then((b) => directory(unpack(b))));
        dir = await leaves.get(e.offset);
      }
      return null;
    }
  };
}
var ready;
async function pixels(webp) {
  globalThis.ImageData ??= class {
    constructor(data2, width2, height) {
      Object.assign(this, { data: data2, width: width2, height });
    }
  };
  await (ready ??= WebAssembly.compile(webp_dec_default2).then((m) => init(m)));
  const { data, width } = await decode2(webp.buffer.slice(webp.byteOffset, webp.byteOffset + webp.length));
  if (width !== SIZE) throw new Error("The height map has an unexpected tile size");
  return Float32Array.from({ length: SIZE * SIZE }, (_, i) => data[i * 4] * 256 + data[i * 4 + 1] + data[i * 4 + 2] / 256 - 32768);
}
async function fetchHeight([w, s, e, n], { margin = 50, log = () => {
} } = {}) {
  const lon0 = (w + e) / 2, lat0 = (s + n) / 2, kx = 111320 * Math.cos(lat0 * Math.PI / 180), rx = (e - w) / 2 * kx + margin, ry = (n - s) / 2 * 111250 + margin;
  const step = Math.max(rx, ry) > 330 ? 2 : 1, W = Math.ceil(2 * rx / step) + 1, H = Math.ceil(2 * ry / step) + 1;
  const pixel = (x, y, z) => {
    const k = 2 ** z * SIZE, lat = (lat0 + y / 111250) * Math.PI / 180;
    return [(lon0 + x / kx + 180) / 360 * k - 0.5, (1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2 * k - 0.5];
  };
  const files = /* @__PURE__ */ new Map(), file = (name) => {
    if (!files.has(name)) files.set(name, open(name));
    return files.get(name);
  };
  for (const z of [16, 15, 14, 13, 12]) {
    const [x0, y0] = pixel(-rx, ry, z), [x1, y1] = pixel(rx + step, -ry - step, z), tiles = /* @__PURE__ */ new Map(), T2 = (v2) => Math.floor(v2 / SIZE), jobs = [];
    for (let x = T2(x0); x <= T2(x1 + 1); x++) for (let y = T2(y0); y <= T2(y1 + 1); y++) jobs.push((async () => {
      const f = await file(z >= FINE ? `6-${x >> z - 6}-${y >> z - 6}.pmtiles` : "planet.pmtiles"), t = f && f.top >= z ? await f.tile(z, x, y) : null;
      if (t) tiles.set(`${x},${y}`, await pixels(t));
    })());
    await Promise.all(jobs);
    if (tiles.size < jobs.length) continue;
    const px = (x, y) => tiles.get(`${T2(x)},${T2(y)}`)[(y - T2(y) * SIZE) * SIZE + (x - T2(x) * SIZE)], v = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const [x, y] = pixel(-rx + i * step, -ry + j * step, z), a = Math.floor(x), b = Math.floor(y), p = x - a, q = y - b;
      v[j * W + i] = (px(a, b) * (1 - p) + px(a + 1, b) * p) * (1 - q) + (px(a, b + 1) * (1 - p) + px(a + 1, b + 1) * p) * q;
    }
    const low = v.reduce((a, b) => Math.min(a, b)), high = v.reduce((a, b) => Math.max(a, b));
    if (low < -500 || high > 9e3 || high - low > 600) throw new Error("The height map of this area is damaged");
    log(`height: ${low.toFixed(1)} to ${high.toFixed(1)} m above sea level`);
    return { x0: -rx, y0: -ry, step, w: W, h: H, base: low, zoom: z, cm: Buffer.from(Uint16Array.from(v, (q) => Math.round((q - low) * 100)).buffer).toString("base64") };
  }
  log("height: no data here, the ground stays flat");
  return null;
}

// src/edits.mjs
function applyEdits(map, edits, project) {
  if (!edits) return map;
  const bad = [], gone = new Map(Object.entries(edits.remove ?? {})), add = edits.add ?? [], known = new Set(map.building.map((b) => b.id));
  for (const [id, why] of gone) if (!known.has(id)) bad.push(`remove ${id}: no such building`);
  else if (typeof why !== "string" || !why.trim()) bad.push(`remove ${id}: say how you know`);
  add.forEach((b, i) => {
    if (!Array.isArray(b.ring) || b.ring.length < 3 || b.ring.length > 200 || !b.ring.every((p) => Array.isArray(p) && p.length === 2 && p.every((v) => Number.isFinite(v) && Math.abs(v) < 5e3))) bad.push(`add ${i}: ring must be a list of [east, north] in metres`);
    if (typeof b.source !== "string" || !b.source.trim()) bad.push(`add ${i}: source (say how you know)`);
    if (b.floors !== void 0 && !(Number.isInteger(b.floors) && b.floors > 0 && b.floors <= 60)) bad.push(`add ${i}: floors`);
  });
  if (bad.length) throw new Error(`edits.json: ${bad.join("; ")}`);
  const back2 = project.back;
  return { ...map, building: [...map.building.filter((b) => !gone.has(b.id)), ...add.map((b, i) => ({ id: b.id ?? `new-${i}-${b.ring[0].map(Math.round).join("_")}`, geometry: { type: "Polygon", coordinates: [[...b.ring, b.ring[0]].map(back2)] }, num_floors: b.floors ?? null, names: b.name ? { primary: b.name } : null, class: b.class ?? null, sources: [{ dataset: "edit", update_time: b.date ?? map.release }], fresh: true }))] };
}

// src/layout.mjs
var sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
var dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
var cross = (a, b) => a[0] * b[1] - a[1] * b[0];
var ROADS = /* @__PURE__ */ new Set(["pedestrian", "living_street", "residential", "unclassified", "tertiary", "secondary", "primary", "trunk"]);
var MINOR = /* @__PURE__ */ new Set(["service", "footway", "path", "steps", "track"]);
var WIDTH = { pedestrian: 7, living_street: 5, residential: 6, unclassified: 6, tertiary: 7, secondary: 9, primary: 11, trunk: 14, service: 3.6, footway: 1.8, path: 1.6, steps: 2, track: 3 };
function projector([lon0, lat0]) {
  const kx = 111320 * Math.cos(lat0 * Math.PI / 180);
  const P = ([lon, lat]) => [(lon - lon0) * kx, (lat - lat0) * 111250];
  P.back = ([x, y]) => [lon0 + x / kx, lat0 + y / 111250];
  return P;
}
function crossing(p, d, a, b) {
  const e = sub(b, a), k = cross(d, e);
  if (Math.abs(k) < 1e-9) return null;
  const t = cross(sub(a, p), e) / k, u = cross(sub(a, p), d) / k;
  return t >= 0 && u >= 0 && u <= 1 ? t : null;
}
function area(ring) {
  let s = 0;
  for (let i = 0; i < ring.length; i++) s += cross(ring[i], ring[(i + 1) % ring.length]);
  return s / 2;
}
function inside(p, ring) {
  let r = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
  }
  return r;
}
function toSegment(p, a, b) {
  const d = sub(b, a), l = d[0] ** 2 + d[1] ** 2, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l)) : 0;
  return dist(p, [a[0] + d[0] * t, a[1] + d[1] * t]);
}
function clean(ring, ccw = true) {
  let r = ring.map((p) => [p[0], p[1]]);
  if (dist(r[0], r.at(-1)) < 0.01) r.pop();
  if (area(r) < 0 === ccw) r.reverse();
  for (let again = true; again && r.length > 3; ) {
    again = false;
    for (let i = 0; i < r.length && r.length > 3; i++) {
      const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length];
      if (toSegment(r[i], a, b) < 0.25) {
        r.splice(i, 1);
        again = true;
        i--;
      }
    }
  }
  return r;
}
function straight(b, depth = 0.9) {
  const E = b.edges, n = E.length, long = (e) => e.main && e.L >= 1.8, drop = /* @__PURE__ */ new Set();
  for (let i = 0; i < n; i++) {
    if (!long(E[i]) || drop.has(i)) continue;
    let last = i;
    for (let k = 1; k < n - 1; k++) {
      const e = E[(i + k) % n], q = (p, o2) => Math.abs((p[0] - E[i].a[0]) * o2[0] + (p[1] - E[i].a[1]) * o2[1]), off = Math.max(q(e.a, E[i].out), q(E[(i + k + 1) % n].a, E[i].out));
      if (off > depth) break;
      if (long(e) && e.t[0] * E[i].t[0] + e.t[1] * E[i].t[1] > 0.985) last = i + k;
      else if (e.L > 1.5) break;
    }
    for (let k = i + 1; k <= last; k++) drop.add(k % n);
  }
  const ring = b.ring.filter((_, i) => !drop.has(i));
  return drop.size && ring.length > 2 ? ring : null;
}
var lines = (g) => g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : [];
var polygons = (g) => g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
function layout(map, { street } = {}) {
  const [w, s, e, n] = map.box, P = projector([(w + e) / 2, (s + n) / 2]);
  const roads = [], minor = [];
  for (const r of map.segment) {
    if (!ROADS.has(r.class) && !MINOR.has(r.class)) continue;
    const name = r.names?.primary ?? null;
    for (const l of lines(r.geometry)) (ROADS.has(r.class) ? roads : minor).push({ name, class: r.class, line: l.map(P) });
  }
  const wanted = street?.toLocaleLowerCase();
  const main2 = wanted ? roads.filter((r) => r.name?.toLocaleLowerCase().includes(wanted)) : roads;
  if (wanted && !main2.length) throw new Error(`No street called "${street}" in this area. Found: ${[...new Set(roads.map((r) => r.name).filter(Boolean))].join(", ") || "none"}`);
  const buildings = [];
  for (const b of map.building) {
    if (b.is_underground) continue;
    polygons(b.geometry).forEach((poly, i) => {
      const ring = clean(poly[0].map(P));
      if (ring.length < 3 || area(ring) < 12) return;
      const holes = poly.slice(1).map((h) => clean(h.map(P), false)).filter((h) => h.length > 2 && Math.abs(area(h)) > 6);
      buildings.push({ holes, id: i ? `${b.id}-${i}` : b.id, ring, floors: b.num_floors ?? null, height: b.height ?? null, wall: b.facade_color ?? null, material: b.facade_material ?? null, roofShape: b.roof_shape ?? null, roofColor: b.roof_color ?? null, name: b.names?.primary ?? null, class: b.class ?? null, fresh: !!b.fresh, seen: b.sources?.map((s2) => s2.update_time).filter(Boolean).sort().at(-1)?.toString().slice(0, 10) ?? null, subtype: b.subtype ?? null });
    });
  }
  const boxes = buildings.map((b) => [Math.min(...b.ring.map((p) => p[0])), Math.min(...b.ring.map((p) => p[1])), Math.max(...b.ring.map((p) => p[0])), Math.max(...b.ring.map((p) => p[1]))]);
  const nearest = (p, d, skip2, max) => {
    let best = max;
    const q = [p[0] + d[0] * max, p[1] + d[1] * max];
    const bb = [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])];
    buildings.forEach((o2, j) => {
      if (j === skip2 || boxes[j][0] > bb[2] || boxes[j][2] < bb[0] || boxes[j][1] > bb[3] || boxes[j][3] < bb[1]) return;
      if (inside(p, o2.ring)) best = 0;
      for (let i = 0; i < o2.ring.length; i++) {
        const t = crossing(p, d, o2.ring[i], o2.ring[(i + 1) % o2.ring.length]);
        if (t !== null && t < best) best = t;
      }
    });
    return best;
  };
  const edge2 = (ring, k) => {
    const a = ring[k], c = ring[(k + 1) % ring.length], L = dist(a, c), t = [(c[0] - a[0]) / L, (c[1] - a[1]) / L];
    return { a, L, t, out: [t[1], -t[0]] };
  };
  const walls = (b, i) => {
    b.inner = b.holes.flatMap((h) => h.map((_, k) => {
      const e2 = edge2(h, k), p = [e2.a[0] + e2.t[0] * e2.L / 2 + e2.out[0] * 0.2, e2.a[1] + e2.t[1] * e2.L / 2 + e2.out[1] * 0.2];
      let free = 20;
      for (let q = 0; q < h.length; q++) {
        const x = crossing(p, e2.out, h[q], h[(q + 1) % h.length]);
        if (x !== null && x < free) free = x;
      }
      return { ...e2, free, street: null };
    }));
    b.edges = b.ring.map((a, k) => {
      const c = b.ring[(k + 1) % b.ring.length], L = dist(a, c), t = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], out = [t[1], -t[0]];
      const mid = [(a[0] + c[0]) / 2 + out[0] * 0.3, (a[1] + c[1]) / 2 + out[1] * 0.3];
      const free = nearest(mid, out, i, 26);
      let road = null;
      if (L >= 1.8) for (const r of roads) for (let q = 1; q < r.line.length; q++) {
        const x = crossing(mid, out, r.line[q - 1], r.line[q]);
        if (x !== null && x < 26 && x <= free && (!road || (main2.includes(r) - road.main || road.away - x) > 0)) road = { name: r.name, away: x, main: main2.includes(r) };
      }
      return { a, L, t, out, free, street: road?.name ?? (road ? "" : null), main: !!road?.main };
    });
    b.street = b.edges.some((x) => x.main);
  };
  buildings.forEach((b, i) => {
    walls(b, i);
    const r = b.street && straight(b);
    if (r) {
      b.ring = r;
      walls(b, i);
    }
  });
  const near = wanted ? buildings.filter((b) => main2.some((r) => r.line.some((p, q) => q && b.ring.some((v) => toSegment(v, r.line[q - 1], p) < 45)))) : buildings;
  if (wanted && near.length) {
    const pts = near.flatMap((b) => b.ring), lo = [0, 1].map((k) => Math.min(...pts.map((p) => p[k])) - 10), hi = [0, 1].map((k) => Math.max(...pts.map((p) => p[k])) + 10), known = new Set(near);
    for (const b of buildings) if (!known.has(b) && b.ring.every((p) => p[0] > lo[0] && p[0] < hi[0] && p[1] > lo[1] && p[1] < hi[1])) {
      b.far = true;
      near.push(b);
    }
  }
  const points = (rows, pick) => rows.filter((r) => r.geometry?.type === "Point").map((r) => ({ at: P(r.geometry.coordinates), ...pick(r) }));
  const close = (p, max) => main2.some((r) => r.line.some((q, i) => i && toSegment(p, r.line[i - 1], q) < max));
  const barriers = map.infrastructure.filter((o2) => ["fence", "wall", "hedge", "retaining_wall"].includes(o2.class)).flatMap((o2) => (polygons(o2.geometry).length ? polygons(o2.geometry).map((p) => p[0]) : lines(o2.geometry)).map((l) => ({ kind: o2.class, line: l.map(P) })));
  const rails = map.segment.filter((r) => r.class === "tram").flatMap((r) => lines(r.geometry).map((l) => l.map(P)));
  const lawns = (map.land_use ?? []).filter((r) => ["grass", "garden", "flowerbed", "park", "village_green"].includes(r.class)).flatMap((r) => polygons(r.geometry).map((g) => ({ kind: r.class, ring: clean(g[0].map(P)), holes: g.slice(1).map((h) => clean(h.map(P), false)) }))).filter((g) => g.ring.length > 2 && area(g.ring) > 1);
  return {
    rails,
    lawns,
    barriers,
    trees: points((map.land ?? []).filter((r) => r.class === "tree"), (r) => ({ height: r.height ?? null })).filter((t) => close(t.at, 60)),
    crossings: points(map.infrastructure.filter((o2) => o2.class === "crossing"), () => ({})),
    latitude: (s + n) / 2,
    release: map.release,
    box: map.box,
    buildings: near,
    roads,
    drives: minor.filter((r) => r.class === "service"),
    paths: minor.filter((r) => r.class !== "service"),
    project: P,
    parkings: map.infrastructure.filter((o2) => o2.class === "parking").flatMap((o2) => polygons(o2.geometry).map((p) => clean(p[0].map(P)))).filter((r) => r.length > 2),
    squares: (map.land_use ?? []).filter((o2) => ["pedestrian", "plaza"].includes(o2.class)).flatMap((o2) => polygons(o2.geometry).map((p) => clean(p[0].map(P)))).filter((r) => r.length > 2),
    streets: main2,
    places: points(map.place.filter((p) => p.operating_status !== "permanently_closed" && (p.confidence ?? 0) >= 0.5), (r) => ({ id: r.id, kind: r.basic_category })),
    numbers: points(map.address, (r) => ({ street: r.street, number: r.number })),
    objects: points(map.infrastructure.filter((o2) => ["street_lamp", "bench", "waste_basket", "bollard", "traffic_signals", "bus_stop", "bicycle_parking", "fire_hydrant"].includes(o2.class)), (r) => ({ kind: r.class })).filter((o2) => !wanted || main2.some((r) => r.line.some((p, q) => q && toSegment(o2.at, r.line[q - 1], p) < 16)))
  };
}

// src/cards.mjs
import { createHash } from "node:crypto";

// node_modules/earcut/src/earcut.js
var steiners = /* @__PURE__ */ new Set();
var splitStack = [];
var filteredOut = false;
var ringsArea = 0;
var earsArea = 0;
function earcut(data, holeIndices, dim = 2) {
  const hasHoles = holeIndices && holeIndices.length;
  const outerLen = hasHoles ? holeIndices[0] * dim : data.length;
  if (steiners.size) steiners.clear();
  ringsArea = earsArea = 0;
  let outerNode = linkedList(data, 0, outerLen, dim, true);
  const triangles = [];
  if (!outerNode || outerNode.next === outerNode.prev) return triangles;
  let minX = 0, minY = 0, invSize = 0;
  if (hasHoles) outerNode = eliminateHoles(data, holeIndices, outerNode, dim);
  if (data.length > 80 * dim) {
    minX = data[0];
    minY = data[1];
    let maxX = minX;
    let maxY = minY;
    for (let i = dim; i < outerLen; i += dim) {
      const x = data[i];
      const y = data[i + 1];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
    invSize = Math.max(maxX - minX, maxY - minY);
    invSize = invSize !== 0 ? 32767 / invSize : 0;
  }
  earcutLinked(outerNode, triangles, minX, minY, invSize);
  while (splitStack.length) earcutLinked(
    /** @type {Node} */
    splitStack.pop(),
    triangles,
    minX,
    minY,
    invSize
  );
  return triangles;
}
function linkedList(data, start, end, dim, clockwise) {
  let last = null;
  const sum = signedArea(data, start, end, dim);
  ringsArea += clockwise ? Math.abs(sum) : -Math.abs(sum);
  if (clockwise === sum > 0) {
    for (let i = start; i < end; i += dim) last = insertNode(i / dim | 0, data[i], data[i + 1], last);
  } else {
    for (let i = end - dim; i >= start; i -= dim) last = insertNode(i / dim | 0, data[i], data[i + 1], last);
  }
  if (last && equals2(last, last.next)) {
    removeNode(last);
    last = last.next;
  }
  return last;
}
function filterPoints(start, end = start) {
  const full = end === start;
  let p = start, again;
  do {
    again = false;
    if (p !== p.next && (steiners.size === 0 || !steiners.has(p)) && (equals2(p, p.next) || area2(p.prev, p, p.next) === 0)) {
      if (full || p === end) end = p.prev;
      filteredOut = true;
      removeNode(p);
      p = p.prev;
      again = true;
    } else if (full || p !== end) {
      p = p.next;
      again = !full;
    }
  } while (again || p !== end);
  return end;
}
function earcutLinked(ear, triangles, minX, minY, invSize) {
  if (invSize) indexCurve(ear, minX, minY, invSize);
  let stop = ear, cured = false, convex = invSize ? isConvex(ear) : false;
  let sum = 0;
  while (ear.prev !== ear.next) {
    const prev = ear.prev;
    const next = ear.next;
    const earArea = area2(prev, ear, next);
    if (earArea < 0 && (convex || (invSize ? isEarHashed(ear, minX, minY, invSize) : isEar(ear)))) {
      triangles.push(prev.i, ear.i, next.i);
      sum -= earArea;
      removeNode(ear);
      ear = next;
      stop = next;
      continue;
    }
    convex = false;
    ear = next;
    if (ear === stop) {
      filteredOut = false;
      ear = filterPoints(ear);
      if (filteredOut) {
        stop = ear;
        continue;
      }
      if (!cured) {
        ear = cureLocalIntersections(ear, triangles);
        stop = ear;
        cured = true;
        continue;
      }
      splitEarcut(ear);
      break;
    }
  }
  earsArea += sum;
}
function isConvex(start) {
  let p = start;
  do {
    if (area2(p.prev, p, p.next) >= 0) return false;
    p = p.next;
  } while (p !== start);
  return true;
}
function isEar(ear) {
  const a = ear.prev, b = ear, c = ear.next, ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y, x0 = Math.min(ax, bx, cx), y0 = Math.min(ay, by, cy), x1 = Math.max(ax, bx, cx), y1 = Math.max(ay, by, cy);
  let p = c.next;
  while (p !== a) {
    if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && !(ax === p.x && ay === p.y) && pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area2(p.prev, p, p.next) >= 0) return false;
    p = p.next;
  }
  return true;
}
function isEarHashed(ear, minX, minY, invSize) {
  const a = ear.prev, b = ear, c = ear.next, ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y, x0 = Math.min(ax, bx, cx), y0 = Math.min(ay, by, cy), x1 = Math.max(ax, bx, cx), y1 = Math.max(ay, by, cy), minZ = zOrder(x0, y0, minX, minY, invSize), maxZ = zOrder(x1, y1, minX, minY, invSize);
  let p = ear.prevZ;
  while (p && p.z >= minZ) {
    if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p !== c && !(ax === p.x && ay === p.y) && pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area2(p.prev, p, p.next) >= 0) return false;
    p = p.prevZ;
  }
  let n = ear.nextZ;
  while (n && n.z <= maxZ) {
    if (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n !== c && !(ax === n.x && ay === n.y) && pointInTriangle(ax, ay, bx, by, cx, cy, n.x, n.y) && area2(n.prev, n, n.next) >= 0) return false;
    n = n.nextZ;
  }
  return true;
}
function cureLocalIntersections(start, triangles) {
  let p = start;
  let cured = false;
  do {
    const a = p.prev, b = p.next.next;
    if (intersects(a, p, p.next, b, false) && locallyInside(a, b) && locallyInside(b, a)) {
      triangles.push(a.i, p.i, b.i);
      earsArea += Math.abs(area2(a, p, b));
      removeNode(p);
      removeNode(p.next);
      p = start = b;
      cured = true;
    }
    p = p.next;
  } while (p !== start);
  return cured ? filterPoints(p) : p;
}
function splitEarcut(start) {
  let a = start;
  do {
    let b = a.next.next;
    while (b !== a.prev) {
      if (a.i !== b.i && isValidDiagonal(a, b)) {
        let c = splitPolygon(a, b);
        a = filterPoints(a, a.next);
        c = filterPoints(c, c.next);
        splitStack.push(c, a);
        return;
      }
      b = b.next;
    }
    a = a.next;
  } while (a !== start);
}
var indexActive = false;
function eliminateHoles(data, holeIndices, outerNode, dim) {
  const queue = [];
  for (let i = 0, len = holeIndices.length; i < len; i++) {
    const start = holeIndices[i] * dim;
    const end = i < len - 1 ? holeIndices[i + 1] * dim : data.length;
    const list2 = (
      /** @type {Node} */
      linkedList(data, start, end, dim, false)
    );
    if (list2 === list2.next) steiners.add(list2);
    queue.push(getLeftmost(list2));
  }
  queue.sort(compareXYSlope);
  buildBlockIndex(data.length / dim, holeIndices.length);
  indexSegment(outerNode, outerNode);
  indexActive = true;
  for (let i = 0; i < queue.length; i++) {
    outerNode = eliminateHole(queue[i], outerNode);
  }
  indexActive = false;
  return filterPoints(outerNode);
}
function compareXYSlope(a, b) {
  return a.x - b.x || a.y - b.y || (a.next.y - a.y) / (a.next.x - a.x) - (b.next.y - b.y) / (b.next.x - b.x);
}
function eliminateHole(hole2, outerNode) {
  const bridge = findHoleBridge(hole2, outerNode);
  if (!bridge) {
    return outerNode;
  }
  const bridgeReverse = splitPolygon(bridge, hole2);
  const bridge2 = bridgeReverse.next;
  indexSegment(bridge, bridge2.next);
  filterPoints(bridgeReverse.prev, bridgeReverse);
  const a = bridge.prev;
  if (area2(a, bridge, hole2) === 0 && (a.x - bridge.x) * (hole2.x - bridge.x) + (a.y - bridge.y) * (hole2.y - bridge.y) < 0) return bridge;
  return filterPoints(bridge, bridge.next);
}
var K = 16;
var blockBBox = new Float64Array(0);
var numBlocks = 0;
var blockHead = [];
var blockStop = [];
function buildBlockIndex(maxNodes, numHoles) {
  const maxBlocks = Math.ceil((maxNodes + 2 * numHoles) / K) + numHoles + 2;
  if (blockBBox.length < maxBlocks * 4) blockBBox = new Float64Array(maxBlocks * 4);
  numBlocks = 0;
}
function indexSegment(head, stop) {
  let p = head;
  do {
    const b = numBlocks++;
    blockHead[b] = p;
    let minX = p.x, minY = p.y, maxX = p.x, maxY = p.y;
    let k = 0;
    do {
      const c = p.next;
      p.z = b;
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
      p = c;
    } while (++k < K && p !== stop);
    blockStop[b] = p;
    const g = b * 4;
    blockBBox[g] = minX;
    blockBBox[g + 1] = minY;
    blockBBox[g + 2] = maxX;
    blockBBox[g + 3] = maxY;
  } while (p !== stop);
}
function growBlock(head, tail) {
  const g = head.z * 4;
  if (tail.x < blockBBox[g]) blockBBox[g] = tail.x;
  if (tail.y < blockBBox[g + 1]) blockBBox[g + 1] = tail.y;
  if (tail.x > blockBBox[g + 2]) blockBBox[g + 2] = tail.x;
  if (tail.y > blockBBox[g + 3]) blockBBox[g + 3] = tail.y;
}
function liveBlockStop(b) {
  let stop = blockStop[b];
  while (stop.prev.next !== stop) stop = stop.next;
  blockStop[b] = stop;
  return stop;
}
function liveBlockHead(b) {
  let head = blockHead[b];
  while (head.prev.next !== head) head = head.next;
  blockHead[b] = head;
  return head;
}
function findHoleBridge(hole2, outerNode) {
  let p = outerNode;
  const hx = hole2.x;
  const hy = hole2.y;
  let qx = -Infinity;
  let m;
  if (equals2(hole2, p)) return p;
  for (let b = 0, g = 0; b < numBlocks; b++, g += 4) {
    if (hy < blockBBox[g + 1] || hy > blockBBox[g + 3] || blockBBox[g] > hx || blockBBox[g + 2] <= qx) continue;
    const stop = liveBlockStop(b);
    p = liveBlockHead(b);
    do {
      if (equals2(hole2, p.next)) return p.next;
      else if (hy <= p.y && hy >= p.next.y && p.next.y !== p.y) {
        const x = p.x + (hy - p.y) * (p.next.x - p.x) / (p.next.y - p.y);
        if (x <= hx && x > qx) {
          qx = x;
          m = p.x < p.next.x ? p : p.next;
          if (x === hx) return m;
        }
      }
      p = p.next;
    } while (p !== stop);
  }
  if (!m) return null;
  const mx = m.x;
  const my = m.y;
  const tminY = Math.min(hy, my);
  const tmaxY = Math.max(hy, my);
  let tanMin = Infinity;
  for (let b = 0, g = 0; b < numBlocks; b++, g += 4) {
    if (blockBBox[g + 2] < mx || blockBBox[g] > hx || blockBBox[g + 3] < tminY || blockBBox[g + 1] > tmaxY) continue;
    const stop = liveBlockStop(b);
    p = liveBlockHead(b);
    do {
      if (hx >= p.x && p.x >= mx && hx !== p.x && pointInTriangle(hy < my ? hx : qx, hy, mx, my, hy < my ? qx : hx, hy, p.x, p.y)) {
        const tan = Math.abs(hy - p.y) / (hx - p.x);
        if ((locallyInside(p, hole2) || p.y === hy && p.next.y === hy && p.next.x > hx) && (tan < tanMin || tan === tanMin && (p.x > m.x || p.x === m.x && sectorContainsSector(m, p)))) {
          m = p;
          tanMin = tan;
        }
      }
      p = p.next;
    } while (p !== stop);
  }
  return m;
}
function sectorContainsSector(m, p) {
  return area2(m.prev, m, p.prev) < 0 && area2(p.next, m, m.next) < 0;
}
var sortArr = [];
var sortBuf = [];
var zArr = new Uint32Array(0);
var zBuf = new Uint32Array(0);
var counts = new Uint32Array(256);
function indexCurve(start, minX, minY, invSize) {
  let p = start;
  let n = 0;
  do {
    p.z = zOrder(p.x, p.y, minX, minY, invSize);
    sortArr[n++] = p;
    p = p.next;
  } while (p !== start);
  sortNodes(n);
  let prev = null;
  for (let i = 0; i < n; i++) {
    const node = sortArr[i];
    node.prevZ = prev;
    if (prev) prev.nextZ = node;
    prev = node;
  }
  prev.nextZ = null;
  sortArr.fill(
    /** @type {Node} */
    /** @type {unknown} */
    null,
    0,
    n
  );
  sortBuf.fill(
    /** @type {Node} */
    /** @type {unknown} */
    null,
    0,
    n
  );
}
function sortNodes(n) {
  if (n <= 32) {
    for (let i = 1; i < n; i++) {
      const node = sortArr[i], z = node.z;
      let j = i - 1;
      while (j >= 0 && sortArr[j].z > z) {
        sortArr[j + 1] = sortArr[j];
        j--;
      }
      sortArr[j + 1] = node;
    }
    return;
  }
  if (zArr.length < n) {
    zArr = new Uint32Array(n);
    zBuf = new Uint32Array(n);
    sortBuf = new Array(n);
  }
  for (let i = 0; i < n; i++) zArr[i] = sortArr[i].z;
  radixPass(n, sortArr, zArr, sortBuf, zBuf, 0);
  radixPass(n, sortBuf, zBuf, sortArr, zArr, 8);
  radixPass(n, sortArr, zArr, sortBuf, zBuf, 16);
  radixPass(n, sortBuf, zBuf, sortArr, zArr, 24);
}
function radixPass(n, src, srcZ, dst, dstZ, shift) {
  counts.fill(0);
  for (let i = 0; i < n; i++) counts[srcZ[i] >>> shift & 255]++;
  let sum = 0;
  for (let b = 0; b < 256; b++) {
    const c = counts[b];
    counts[b] = sum;
    sum += c;
  }
  for (let i = 0; i < n; i++) {
    const z = srcZ[i];
    const pos = counts[z >>> shift & 255]++;
    dst[pos] = src[i];
    dstZ[pos] = z;
  }
}
function zOrder(x, y, minX, minY, invSize) {
  x = (x - minX) * invSize | 0;
  y = (y - minY) * invSize | 0;
  x = (x | x << 8) & 16711935;
  x = (x | x << 4) & 252645135;
  x = (x | x << 2) & 858993459;
  x = (x | x << 1) & 1431655765;
  y = (y | y << 8) & 16711935;
  y = (y | y << 4) & 252645135;
  y = (y | y << 2) & 858993459;
  y = (y | y << 1) & 1431655765;
  return x | y << 1;
}
function getLeftmost(start) {
  let p = start, leftmost = start;
  do {
    if (p.x < leftmost.x || p.x === leftmost.x && p.y < leftmost.y) leftmost = p;
    p = p.next;
  } while (p !== start);
  return leftmost;
}
function pointInTriangle(ax, ay, bx, by, cx, cy, px, py) {
  return (cx - px) * (ay - py) >= (ax - px) * (cy - py) && (ax - px) * (by - py) >= (bx - px) * (ay - py) && (bx - px) * (cy - py) >= (cx - px) * (by - py);
}
function isValidDiagonal(a, b) {
  const zeroLength = equals2(a, b) && area2(a.prev, a, a.next) > 0 && area2(b.prev, b, b.next) > 0;
  return a.next.i !== b.i && (zeroLength || locallyInside(a, b) && locallyInside(b, a) && // // locally visible
  (area2(a.prev, a, b.prev) !== 0 || area2(a, b.prev, b) !== 0)) && // no opposite-facing sectors
  !intersectsPolygon(a, b) && (zeroLength || middleInside(a, b));
}
function area2(p, q, r) {
  return (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
}
function equals2(p1, p2) {
  return p1.x === p2.x && p1.y === p2.y;
}
function intersects(p1, q1, p2, q2, includeBoundary = true) {
  const o1 = area2(p1, q1, p2);
  const o2 = area2(p1, q1, q2);
  const o3 = area2(p2, q2, p1);
  const o4 = area2(p2, q2, q1);
  if ((o1 > 0 && o2 < 0 || o1 < 0 && o2 > 0) && (o3 > 0 && o4 < 0 || o3 < 0 && o4 > 0)) return true;
  if (!includeBoundary) return false;
  if (o1 === 0 && onSegment(p1, p2, q1)) return true;
  if (o2 === 0 && onSegment(p1, q2, q1)) return true;
  if (o3 === 0 && onSegment(p2, p1, q2)) return true;
  if (o4 === 0 && onSegment(p2, q1, q2)) return true;
  return false;
}
function onSegment(p, q, r) {
  return q.x <= Math.max(p.x, r.x) && q.x >= Math.min(p.x, r.x) && q.y <= Math.max(p.y, r.y) && q.y >= Math.min(p.y, r.y);
}
function intersectsPolygon(a, b) {
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  const maxY = Math.max(a.y, b.y);
  let p = a;
  do {
    const n = p.next;
    if (p.x > maxX && n.x > maxX || p.x < minX && n.x < minX || p.y > maxY && n.y > maxY || p.y < minY && n.y < minY) {
      p = n;
      continue;
    }
    if (p.i !== a.i && n.i !== a.i && p.i !== b.i && n.i !== b.i && intersects(p, n, a, b)) return true;
    p = n;
  } while (p !== a);
  return false;
}
function locallyInside(a, b) {
  return area2(a.prev, a, a.next) < 0 ? area2(a, b, a.next) >= 0 && area2(a, a.prev, b) >= 0 : area2(a, b, a.prev) < 0 || area2(a, a.next, b) < 0;
}
function middleInside(a, b) {
  let p = a;
  let inside2 = false;
  const px = (a.x + b.x) / 2;
  const py = (a.y + b.y) / 2;
  do {
    const n = p.next;
    if (p.y > py !== n.y > py && px < (n.x - p.x) * (py - p.y) / (n.y - p.y) + p.x)
      inside2 = !inside2;
    p = n;
  } while (p !== a);
  return inside2;
}
function splitPolygon(a, b) {
  const a2 = createNode(a.i, a.x, a.y), b2 = createNode(b.i, b.x, b.y), an = a.next, bp = b.prev;
  a.next = b;
  b.prev = a;
  a2.next = an;
  an.prev = a2;
  b2.next = a2;
  a2.prev = b2;
  bp.next = b2;
  b2.prev = bp;
  return b2;
}
function insertNode(i, x, y, last) {
  const p = createNode(i, x, y);
  if (!last) {
    p.prev = p;
    p.next = p;
  } else {
    p.next = last.next;
    p.prev = last;
    last.next.prev = p;
    last.next = p;
  }
  return p;
}
function removeNode(p) {
  p.next.prev = p.prev;
  p.prev.next = p.next;
  if (p.prevZ) p.prevZ.nextZ = p.nextZ;
  if (p.nextZ) p.nextZ.prevZ = p.prevZ;
  if (indexActive) growBlock(p.prev, p.next);
}
function createNode(i, x, y) {
  return (
    /** @type {Node} */
    /** @type {unknown} */
    {
      i,
      // vertex index in coordinates array
      x,
      y,
      // vertex coordinates
      prev: null,
      // previous and next vertex nodes in a polygon ring
      next: null,
      z: 0,
      // z-order curve value; doubles as owning block in the hole-bridge index during eliminateHoles
      prevZ: null,
      // previous and next nodes in z-order
      nextZ: null
    }
  );
}
function signedArea(data, start, end, dim) {
  const y0 = data[start + 1];
  let sum = 0;
  for (let i = start, j = end - dim; i < end; i += dim) {
    sum += (data[j] - data[i]) * (data[i + 1] - y0 + (data[j + 1] - y0));
    j = i;
  }
  return sum;
}

// src/mesh.mjs
var lin = Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
var cache = /* @__PURE__ */ new Map();
function rgb(hex3) {
  let c = cache.get(hex3);
  if (!c) cache.set(hex3, c = [1, 3, 5].map((i) => lin[parseInt(hex3.slice(i, i + 2), 16)]));
  return c;
}
var darker = (h, k) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
var Buffer3 = class {
  constructor() {
    this.pos = [];
    this.nor = [];
    this.col = [];
    this.idx = [];
    this.uv = [];
  }
  get triangles() {
    return this.idx.length / 3;
  }
};
function append(b, a) {
  const n = b.pos.length / 3;
  for (const k of ["pos", "nor", "col", "uv"]) for (const v of a[k]) b[k].push(v);
  for (const i of a.idx) b.idx.push(i + n);
}
var Mesh = class {
  constructor() {
    this.groups = {};
  }
  merge(from, to) {
    if (!this.groups[from]) return;
    append(this.groups[to] ??= new Buffer3(), this.groups[from]);
    delete this.groups[from];
  }
  join(other) {
    for (const [k, g] of Object.entries(other.groups)) append(this.groups[k] ??= new Buffer3(), g);
  }
  lift(z) {
    for (const g of Object.values(this.groups)) for (let i = 2; i < g.pos.length; i += 3) g.pos[i] += z;
  }
  // uv gives every point a place in a painted picture. Without it the surface is laid over the wall by size.
  face(group, points, color, shade = 1, uv = null) {
    const g = this.groups[group] ??= new Buffer3(), n = g.pos.length / 3, c = rgb(color);
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const l = Math.hypot(nx, ny, nz);
    if (l < 1e-7) return;
    points.forEach((p, i) => {
      const s = typeof shade === "number" ? shade : shade[i];
      g.pos.push(p[0], p[1], p[2]);
      g.nor.push(nx / l, ny / l, nz / l);
      g.col.push(Math.min(1, c[0] * s), Math.min(1, c[1] * s), Math.min(1, c[2] * s));
    });
    if (uv) for (const q of uv) g.uv.push(q[0], q[1]);
    for (let i = 2; i < points.length; i++) g.idx.push(n, n + i - 1, n + i);
  }
  // A rounded skin over rows of points. Neighbouring faces share their light, so it looks smooth.
  // Points run counter-clockwise when seen from outside: along a row first, then to the next row.
  skin(group, rows, color, shade = () => 1) {
    const g = this.groups[group] ??= new Buffer3(), n = g.pos.length / 3, w = rows[0].length, c = rgb(color), N2 = rows.map((r) => r.map(() => [0, 0, 0])), tri = [];
    for (let j = 1; j < rows.length; j++) for (let i = 1; i < w; i++) for (const t of [[[j - 1, i - 1], [j - 1, i], [j, i]], [[j - 1, i - 1], [j, i], [j, i - 1]]]) {
      const [a, b, d] = t.map(([y, x2]) => rows[y][x2]), u = [0, 1, 2].map((k) => b[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - a[k]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      if (Math.hypot(...x) < 1e-9) continue;
      for (const [y, q] of t) for (let k = 0; k < 3; k++) N2[y][q][k] += x[k];
      tri.push(...t.map(([y, q]) => n + y * w + q));
    }
    rows.forEach((r, j) => r.forEach((p, i) => {
      const l = Math.hypot(...N2[j][i]) || 1, s = shade(p, j, i);
      g.pos.push(...p);
      g.nor.push(...N2[j][i].map((v) => v / l));
      g.col.push(...c.map((v) => Math.min(1, v * s)));
    }));
    g.idx.push(...tri);
  }
  // Any flat outline, with holes, lying on height z.
  flat(group, ring, holes, z, color, shade = 1, down = false) {
    const all = [ring, ...holes], pts = all.flat(), at = [];
    let k = 0;
    for (const h of all) {
      if (k) at.push(k);
      k += h.length;
    }
    const t = earcut(pts.flat(), at);
    for (let i = 0; i < t.length; i += 3) {
      let [a, b, c] = [pts[t[i]], pts[t[i + 1]], pts[t[i + 2]]];
      if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0 !== down) [b, c] = [c, b];
      this.face(group, [a, b, c].map((p) => [p[0], p[1], typeof z === "function" ? z(p) : z]), color, shade);
    }
  }
};
var Side = class {
  constructor(mesh, edge2) {
    this.m = mesh;
    this.o = edge2.a;
    this.t = edge2.t;
    this.n = edge2.out;
  }
  at(u, d, z) {
    return [this.o[0] + this.t[0] * u + this.n[0] * d, this.o[1] + this.t[1] * u + this.n[1] * d, z];
  }
  // A flat piece facing out. s0 is its brightness at the bottom, s1 at the top.
  wall(g, c, u0, u1, z0, z1, { d = 0, s0 = 1, s1 = 1 } = {}) {
    if (u1 - u0 > 2e-3 && z1 - z0 > 2e-3) this.m.face(g, [this.at(u0, d, z0), this.at(u1, d, z0), this.at(u1, d, z1), this.at(u0, d, z1)], c, [s0, s0, s1, s1]);
  }
  // The same with a cell [left, top, right, bottom] of a painted picture on it.
  card(g, c, u0, u1, z0, z1, [l, t, r, b], { d = 0, s0 = 1, s1 = 1 } = {}) {
    this.m.face(g, [this.at(u0, d, z0), this.at(u1, d, z0), this.at(u1, d, z1), this.at(u0, d, z1)], c, [s0, s0, s1, s1], [[l, b], [r, b], [r, t], [l, t]]);
  }
  // A block stuck to something: only the listed faces. f front, l left, r right, t top, b bottom, k back.
  box(g, c, u0, u1, d0, d1, z0, z1, faces = "flrtb", k = 1) {
    if (u1 - u0 < 2e-3 || z1 - z0 < 2e-3 || d1 - d0 < 2e-3) return;
    const p = (u, d, z) => this.at(u, d, z), F = (q, s) => this.m.face(g, q, c, s);
    for (const f of faces) {
      if (f === "f") F([p(u0, d1, z0), p(u1, d1, z0), p(u1, d1, z1), p(u0, d1, z1)], [0.94 * k, 0.94 * k, k, k]);
      if (f === "k") F([p(u1, d0, z0), p(u0, d0, z0), p(u0, d0, z1), p(u1, d0, z1)], 0.9 * k);
      if (f === "l") F([p(u0, d0, z0), p(u0, d1, z0), p(u0, d1, z1), p(u0, d0, z1)], [0.72 * k, 0.92 * k, 0.95 * k, 0.75 * k]);
      if (f === "r") F([p(u1, d1, z0), p(u1, d0, z0), p(u1, d0, z1), p(u1, d1, z1)], [0.92 * k, 0.72 * k, 0.75 * k, 0.95 * k]);
      if (f === "t") F([p(u0, d1, z1), p(u1, d1, z1), p(u1, d0, z1), p(u0, d0, z1)], [0.96 * k, 0.96 * k, 0.78 * k, 0.78 * k]);
      if (f === "b") F([p(u0, d0, z0), p(u1, d0, z0), p(u1, d1, z0), p(u0, d1, z0)], [0.5 * k, 0.5 * k, 0.75 * k, 0.75 * k]);
    }
  }
  gable(g, c, u0, u1, d0, d1, z, h) {
    const m = (u0 + u1) / 2, p = (u, d, q) => this.at(u, d, q);
    this.m.face(g, [p(u0, d1, z), p(u1, d1, z), p(m, d1, z + h)], c);
    this.m.face(g, [p(u0, d0, z), p(u0, d1, z), p(m, d1, z + h), p(m, d0, z + h)], c, 0.95);
    this.m.face(g, [p(u1, d1, z), p(u1, d0, z), p(m, d0, z + h), p(m, d1, z + h)], c, 0.95);
  }
  // A sloped sheet from the line (d0,z0) up to (d1,z1), with its lower edge visible.
  slope(g, c, u0, u1, [d0, z0], [d1, z1], thick, back2 = false) {
    const p = (u, d, z) => this.at(u, d, z), q = back2 ? [p(u1, d0, z0), p(u0, d0, z0), p(u0, d1, z1), p(u1, d1, z1)] : [p(u0, d0, z0), p(u1, d0, z0), p(u1, d1, z1), p(u0, d1, z1)];
    this.m.face(g, q, c, [0.9, 0.9, 1, 1]);
    if (!thick) return;
    this.m.face(g, back2 ? [p(u1, d0, z0 - thick), p(u0, d0, z0 - thick), p(u0, d0, z0), p(u1, d0, z0)] : [p(u0, d0, z0 - thick), p(u1, d0, z0 - thick), p(u1, d0, z0), p(u0, d0, z0)], c, 0.7);
    this.m.face(g, back2 ? [p(u0, d0, z0 - thick), p(u1, d0, z0 - thick), p(u1, d1, z1 - thick), p(u0, d1, z1 - thick)] : [p(u1, d0, z0 - thick), p(u0, d0, z0 - thick), p(u0, d1, z1 - thick), p(u1, d1, z1 - thick)], c, 0.45);
    for (const u of [u0, u1]) this.m.face(g, u === u0 !== back2 ? [p(u, d1, z1 - thick), p(u, d0, z0 - thick), p(u, d0, z0), p(u, d1, z1)] : [p(u, d0, z0 - thick), p(u, d1, z1 - thick), p(u, d1, z1), p(u, d0, z0)], c, 0.8);
  }
};
function tube(m, g, c, [x, y], r0, r1, z0, z1, n = 8, cap = false, s0 = 1, s1 = 1) {
  const p = (r, i, z) => {
    const a = 2 * Math.PI * i / n;
    return [x + r * Math.cos(a), y + r * Math.sin(a), z];
  };
  for (let i = 0; i < n; i++) m.face(g, r1 < 2e-3 ? [p(r0, i, z0), p(r0, i + 1, z0), [x, y, z1]] : r0 < 2e-3 ? [[x, y, z0], p(r1, i + 1, z1), p(r1, i, z1)] : [p(r0, i, z0), p(r0, i + 1, z0), p(r1, i + 1, z1), p(r1, i, z1)], c, r1 < 2e-3 ? [s0, s0, s1] : r0 < 2e-3 ? [s0, s1, s1] : [s0, s0, s1, s1]);
  if (cap) m.face(g, Array.from({ length: n }, (_, i) => p(r1, i, z1)), c, s1);
}

// src/paint.mjs
var import_jpeg_js2 = __toESM(require_jpeg_js(), 1);
import { deflateSync } from "node:zlib";

// src/textures.mjs
var import_jpeg_js = __toESM(require_jpeg_js(), 1);
var N = 512;
var lattice = (x, y, s) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 144665) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 2 ** 32;
};
function noise(u, v, n, seed) {
  const x = u * n, y = v * n, a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, p = f * f * (3 - 2 * f), q = g * g * (3 - 2 * g), w = (k) => (k % n + n) % n, L = (i, j) => lattice(w(i), w(j), seed);
  return (L(a, b) * (1 - p) + L(a + 1, b) * p) * (1 - q) + (L(a, b + 1) * (1 - p) + L(a + 1, b + 1) * p) * q;
}
var layers = (u, v, n, k, seed) => {
  let s = 0, w = 0.5, t = 0;
  for (let i = 0; i < k; i++) {
    s += w * noise(u, v, n * 2 ** i, seed + i);
    t += w;
    w /= 2;
  }
  return s / t;
};
var edge = (d, w) => {
  const x = Math.max(0, Math.min(1, d / w));
  return x * x * (3 - 2 * x);
};
function blocks(u, v, across, rows, shift) {
  const y = v * rows, j = Math.floor(y), x = u * across + j % 2 * shift, i = Math.floor(x), fx = x - i, fy = y - j, r = rows / across;
  return { d: Math.min(fx * r, (1 - fx) * r, fy, 1 - fy), id: lattice((i % across + across) % across, j, 7), fx, fy };
}
var SURFACES = {
  plaster: { size: [3, 3], bump: 1.1, rough: 0.92, f: (u, v) => {
    const a = layers(u, v, 4, 4, 1), b = layers(u, v, 64, 3, 9);
    return [0.84 + 0.2 * a - 0.05 * b, b * 0.6 + a * 0.5];
  } },
  concrete: { size: [3, 3], bump: 1.6, rough: 0.9, f: (u, v) => {
    const a = layers(u, v, 5, 5, 21), b = noise(u, v, 90, 23), hole2 = edge(b - 0.06, 0.08);
    return [(0.8 + 0.24 * a) * (0.8 + 0.2 * hole2), hole2 * 0.5 + a * 0.2];
  } },
  brick: { size: [1, 0.9], bump: 5, rough: 0.88, f: (u, v) => {
    const b = blocks(u, v, 4, 12, 0.5), j = edge(b.d - 0.03, 0.09), g = layers(u, v, 48, 3, 31);
    return [j * (0.78 + 0.22 * b.id + 0.08 * (g - 0.5)) + (1 - j) * (0.72 + 0.1 * g), j * (0.85 + 0.15 * b.id) + g * 0.18];
  } },
  stone: { size: [1.2, 1.2], bump: 5, rough: 0.8, f: (u, v) => {
    const b = blocks(u, v, 8, 10, 0.5), g = layers(u, v, 32, 3, 41), j = edge(b.d - 0.02 - 0.05 * g, 0.2);
    return [(0.5 + 0.5 * j) * (0.74 + 0.28 * b.id + 0.12 * (g - 0.5)), j * (0.8 + 0.2 * b.id) + g * 0.25];
  } },
  pavement: { size: [1.6, 1.6], bump: 3, rough: 0.86, f: (u, v) => {
    const b = blocks(u, v, 4, 4, 0.5), g = layers(u, v, 64, 3, 51), a = layers(u, v, 6, 3, 57), j = edge(b.d - 0.012, 0.03);
    return [(0.62 + 0.38 * j) * (0.86 + 0.12 * b.id + 0.1 * (g - 0.5) + 0.08 * (a - 0.5)), j * 0.9 + g * 0.14 + 0.06 * b.id];
  } },
  roof: { size: [1.32, 1.4], bump: 7, rough: 0.82, f: (u, v) => {
    const x = u * 6, y = v * 4, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, id = lattice(i, j, 61), g = layers(u, v, 32, 3, 63), h = Math.sin(Math.PI * fx) ** 0.7 * 0.7 + fy * 0.5;
    return [(0.7 + 0.2 * id + 0.12 * (g - 0.5)) * (0.7 + 0.32 * edge(fx * (1 - fx), 0.14)) * (0.72 + 0.28 * edge(1 - fy, 0.08)) + 0.06, h + g * 0.08];
  } },
  metal: { size: [1.2, 1.2], bump: 4, rough: 0.5, metal: 0.35, f: (u, v) => {
    const x = Math.abs(u * 2 % 1 - 0.5), s = 1 - edge(x, 0.03), a = layers(u, v, 4, 4, 71);
    return [0.82 + 0.2 * a - 0.15 * s, s + a * 0.12];
  } },
  asphalt: { size: [2, 2], bump: 2.4, rough: 0.93, f: (u, v) => {
    const g = layers(u, v, 128, 2, 81), a = layers(u, v, 4, 4, 83);
    return [0.68 + 0.26 * g + 0.2 * (a - 0.3), g];
  } },
  grass: { size: [2, 2], bump: 5, rough: 0.97, f: (u, v) => {
    const g = layers(u, v, 96, 2, 91), a = layers(u, v, 6, 4, 93);
    return [0.55 + 0.4 * g + 0.25 * (a - 0.4), g + a * 0.4];
  } },
  wood: { size: [0.6, 0.6], bump: 2, rough: 0.7, f: (u, v) => {
    const g = noise(u, v * 24, 6, 95), a = Math.sin((noise(u, v, 4, 97) + v * 14) * 6.28) * 0.5 + 0.5;
    return [0.76 + 0.14 * g + 0.12 * a, a * 0.5 + g * 0.3];
  } }
};
var cache2 = /* @__PURE__ */ new Map();
function surface(name) {
  if (cache2.has(name)) return cache2.get(name);
  const { f, bump } = SURFACES[name], tone = Buffer.alloc(N * N * 4), bumps = Buffer.alloc(N * N * 4), h = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const [t, z] = f((i + 0.5) / N, (j + 0.5) / N), o2 = (j * N + i) * 4, c = Math.max(0, Math.min(255, Math.round(t * 255)));
    h[j * N + i] = z;
    tone[o2] = tone[o2 + 1] = tone[o2 + 2] = c;
    tone[o2 + 3] = 255;
  }
  const at = (i, j) => h[(j + N) % N * N + (i + N) % N];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -(at(i + 1, j) - at(i - 1, j)) * bump * 0.5, y = (at(i, j + 1) - at(i, j - 1)) * bump * 0.5, l = Math.hypot(x, y, 1), o2 = (j * N + i) * 4;
    bumps[o2] = Math.round((x / l * 0.5 + 0.5) * 255);
    bumps[o2 + 1] = Math.round((y / l * 0.5 + 0.5) * 255);
    bumps[o2 + 2] = Math.round((1 / l * 0.5 + 0.5) * 255);
    bumps[o2 + 3] = 255;
  }
  const pack2 = (data, q) => import_jpeg_js.default.encode({ data, width: N, height: N }, q).data, out = { tone: pack2(tone, 82), bumps: pack2(bumps, 88) };
  cache2.set(name, out);
  return out;
}

// src/paint.mjs
var hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
var clamp = (v) => Math.max(0, Math.min(1, v));
var soft = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
var Sheet = class {
  constructor(cols, rows, w, h) {
    Object.assign(this, { cols, rows, w, h, W: cols * w, H: rows * h });
    this.px = new Uint8Array(this.W * this.H * 4);
  }
  cell(n) {
    this.ox = n % this.cols * this.w;
    this.oy = Math.floor(n / this.cols) * this.h;
    return this;
  }
  // f(u, v) returns [r, g, b, a] with a from 0 to 1, or null to leave the point alone.
  fill(f, x0 = 0, y0 = 0, x1 = 1, y1 = 1) {
    const { w, h, px, W } = this;
    for (let j = Math.max(0, Math.floor(y0 * h)); j < Math.min(h, Math.ceil(y1 * h)); j++) for (let i = Math.max(0, Math.floor(x0 * w)); i < Math.min(w, Math.ceil(x1 * w)); i++) {
      const c = f((i + 0.5) / w, (j + 0.5) / h);
      if (!c) continue;
      const o2 = ((this.oy + j) * W + this.ox + i) * 4, a = c[3] ?? 1, b = px[o2 + 3] / 255, t = a + b * (1 - a);
      if (t <= 0) continue;
      for (let k = 0; k < 3; k++) px[o2 + k] = Math.max(0, Math.min(255, Math.round((c[k] * a + px[o2 + k] * b * (1 - a)) / t)));
      px[o2 + 3] = Math.round(t * 255);
    }
    return this;
  }
  rect(c, x0, y0, x1, y1, a = 1, shade = () => 1) {
    const [r, g, b] = hex(c);
    return this.fill((u, v) => {
      const s = shade((u - x0) / (x1 - x0), (v - y0) / (y1 - y0));
      return [r * s, g * s, b * s, a];
    }, x0, y0, x1, y1);
  }
  oval(c, x, y, rx, ry, a = 1, blur2 = 0.08, shade = () => 1) {
    const [r, g, b] = hex(c);
    return this.fill((u, v) => {
      const d = Math.hypot((u - x) / rx, (v - y) / ry), k = 1 - soft(1 - blur2, 1, d);
      if (k <= 0) return null;
      const s = shade((u - x) / rx, (v - y) / ry);
      return [r * s, g * s, b * s, a * k];
    }, x - rx, y - ry, x + rx, y + ry);
  }
  stroke(c, pts, r, a = 1) {
    const col = hex(c), q = this.h / this.w;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dx = x1 - x0, dy = (y1 - y0) * q, l = dx * dx + dy * dy || 1e-9;
      this.fill((u, v) => {
        const px = u - x0, py = (v - y0) * q, t = clamp((px * dx + py * dy) / l), d = Math.hypot(px - dx * t, py - dy * t), k = 1 - soft(r * 0.75, r, d);
        return k > 0 ? [...col, a * k] : null;
      }, Math.min(x0, x1) - r, Math.min(y0, y1) - r / q, Math.max(x0, x1) + r, Math.max(y0, y1) + r / q);
    }
    return this;
  }
};
var cellAt = ({ cols, rows, trim = 0.012 }, n) => {
  const c = n % cols, r = Math.floor(n / cols);
  return [(c + trim) / cols, (r + trim) / rows, (c + 1 - trim) / cols, (r + 1 - trim) / rows];
};
var WINDOWS = { cols: 8, rows: 2, dark: 12, lit: 4 };
function windows() {
  const S = new Sheet(8, 2, 256, 512), folds = (n, d = 0.16) => (u, v) => 1 - d + d * Math.sin(u * n * 6.283 + Math.sin(v * 3 + u * 9) * 0.5);
  const room = (r, lamp) => {
    const w = lamp ? hex(r.pick(["#b98f52", "#a98a5a", "#c09a5e"])) : [26, 30, 33], cx = r.range(0.3, 0.7);
    S.fill((u, v) => {
      const back2 = u > 0.14 && u < 0.86 && v > 0.12 && v < 0.8, l = lamp ? 0.45 + 0.75 * Math.exp(-6 * ((u - cx) ** 2 + (v - 0.18) ** 2)) : 0.8 + 0.5 * (1 - v);
      const k = l * (back2 ? 1 : v >= 0.8 ? 0.6 : 0.78);
      return [w[0] * k, w[1] * k, w[2] * k];
    });
    for (let i = 0; i < 2; i++) {
      const x = r.range(0.12, 0.7), y = r.range(0.45, 0.62);
      S.rect(lamp ? "#5a3f26" : "#15191b", x, y, x + r.range(0.12, 0.3), 0.8, 0.85);
    }
    if (r.next() < 0.6) S.rect(lamp ? "#7d6a4a" : "#2c3335", 0.36, 0.3, 0.6, 0.44, 0.9);
    if (lamp) {
      S.rect("#3a2b1c", cx - 8e-3, 0, cx + 8e-3, 0.14);
      S.oval("#fff0c8", cx, 0.17, 0.1, 0.035, 1, 0.4);
    }
  };
  const net = (a, y0 = 0, y1 = 1, c = "#cfd0cb", k = 14) => S.rect(c, 0, y0, 1, y1, a, folds(k)), drapes = (c, w, a = 1) => {
    S.rect(c, 0, 0, w, 1, a, folds(3.2, 0.3));
    S.rect(c, 1 - w, 0, 1, 1, a, folds(3.2, 0.3));
  };
  const plants = (r) => {
    for (let i = 0; i < 3; i++) {
      const x = 0.18 + i * 0.3 + r.range(-0.05, 0.05), p = r.pick(["#8a4a30", "#c9c4b8", "#5a6266"]);
      S.rect(p, x - 0.06, 0.88, x + 0.06, 1, 1, (u) => 1.1 - 0.5 * Math.abs(u - 0.4));
      for (let q = 0; q < 26; q++) S.oval(r.pick(["#3d5a2c", "#547238", "#2f4823"]), x + r.range(-0.1, 0.1), 0.86 - Math.abs(r.range(-0.12, 0.12)), 0.035, 0.012, 0.95, 0.3);
    }
  };
  const blind = (c, y1) => {
    S.rect(c, 0, 0, 1, y1, 1, (u, v) => 0.86 + 0.14 * v);
    S.rect(c, 0, y1 - 0.018, 1, y1, 1, () => 0.6);
  };
  const scene = [
    () => {
    },
    (r) => plants(r),
    () => net(0.72),
    () => drapes("#8c8272", 0.24),
    () => {
      net(0.8, 0.5);
    },
    () => blind("#b9b3a3", 0.52),
    () => {
      for (let i = 0; i < 40; i++) S.rect("#c6c6c0", 0, i / 40, 1, (i + 0.62) / 40, 0.92, (u, v) => 0.7 + 0.35 * v);
    },
    (r) => {
      net(0.6);
      drapes("#6f4a44", 0.17);
      plants(r);
    },
    () => {
      net(0.45);
      drapes("#a9a08c", 0.2);
    },
    () => blind("#d3cfc4", 0.97),
    (r) => {
      net(0.66, 0.42);
      plants(r);
    },
    () => {
      drapes("#53606a", 0.3);
    },
    () => net(0.4, 0, 1, "#e6cf9d"),
    () => drapes("#8a5a3a", 0.2),
    (r) => {
      drapes("#a08a62", 0.16);
      plants(r);
    },
    () => blind("#e0bf80", 0.62)
  ];
  scene.forEach((f, n) => {
    const r = dice(`window${n}`);
    S.cell(n);
    room(r, n >= WINDOWS.dark);
    f(r);
    S.fill((u, v) => [150, 172, 192, (n >= WINDOWS.dark ? 0.06 : 0.2) * soft(0.75, 0, v + u * 0.25)]);
  });
  return S;
}
var SHOPS = { cols: 4, rows: 3 };
var ROOM = { clothes: 0, food: 1, bakery: 2, books: 3, pharmacy: 4, tables: 5, cafe: 6, office: 7, beauty: 8, electronics: 9, flowers: 10, plain: 11 };
var OF = { fashion_and_apparel_store: "clothes", second_hand_store: "clothes", food_and_beverage_store: "food", convenience_store: "food", grocery_store: "food", shopping: "food", bakery: "bakery", books_music_and_video_store: "books", library: "books", printing_service: "books", pharmacy_and_drug_store: "pharmacy", restaurant: "tables", casual_eatery: "tables", bar: "tables", fast_food_restaurant: "tables", cafe: "cafe", coffee_shop: "cafe", bank_or_credit_union: "office", real_estate_service: "office", travel_service: "office", financial_service: "office", personal_or_beauty_service: "beauty", wellness_service: "beauty", electronics_store: "electronics", flowers_and_gifts_store: "flowers" };
var roomOf = (kind) => Object.hasOwn(OF, kind ?? "") ? OF[kind] : "plain";
var shopCell = (room) => cellAt({ ...SHOPS, trim: 6e-3 }, ROOM[room]);
function shops() {
  const S = new Sheet(4, 3, 512, 384), wall = (c, floor2 = "#6d5a45") => {
    S.rect(c, 0, 0, 1, 0.86, 1, (u, v) => 1.08 - 0.25 * v - 0.25 * Math.abs(u - 0.5));
    S.rect(floor2, 0, 0.86, 1, 1, 1, (u, v) => 0.6 + 0.4 * v);
    for (let i = 0; i < 5; i++) S.oval("#fff6de", 0.1 + i * 0.2, 0.03, 0.05, 0.02, 0.95, 0.6);
  };
  const shelves = (r, rows, item, x0 = 0.03, x1 = 0.97, y0 = 0.14, y1 = 0.84, wood = "#8f7a5c") => {
    S.rect("#2b241d", x0, y0, x1, y1, 0.55);
    const h = (y1 - y0) / rows;
    for (let i = 0; i < rows; i++) {
      const y = y0 + (i + 1) * h;
      for (let x = x0 + 8e-3; x < x1 - 0.02; ) x += item(r, x, y, h);
      S.rect(wood, x0, y - 0.012, x1, y + 8e-3);
    }
    for (let x = x0; x <= x1 + 1e-3; x += (x1 - x0) / 4) S.rect(wood, x - 5e-3, y0, x + 5e-3, y1, 1, () => 0.8);
  };
  const GOODS = ["#a63c2e", "#d0a63a", "#3d6a8c", "#e0dccf", "#4c7a44", "#c96f2f", "#6a3f63", "#22384f", "#c9c2b0", "#8c2f3b"], box = (r, x, y, h) => {
    const w = r.range(0.014, 0.034), k = r.range(0.45, 0.86) * h, c = r.pick(GOODS);
    if (r.next() < 0.06) return w;
    S.rect(c, x, y - k - 0.012, x + w, y - 0.012, 1, (u) => 1.1 - 0.35 * u);
    S.rect("#efe9da", x + w * 0.2, y - k * 0.65, x + w * 0.8, y - k * 0.4, 0.6);
    return w + 3e-3;
  };
  const book = (r, x, y, h) => {
    const w = r.range(6e-3, 0.013), k = r.range(0.62, 0.88) * h;
    S.rect(r.pick(GOODS), x, y - k - 0.012, x + w, y - 0.012, 1, (u) => 1 - 0.3 * Math.abs(u - 0.5));
    return w + 15e-4;
  };
  const table = (x, c = "#4b3524") => {
    S.rect(c, x - 0.07, 0.68, x + 0.07, 0.7);
    S.rect(c, x - 8e-3, 0.7, x + 8e-3, 0.88);
    for (const d of [-0.1, 0.1]) {
      S.rect("#2f251d", x + d - 0.028, 0.6, x + d + 0.028, 0.9, 1, (u) => 0.8 + 0.4 * u);
    }
    S.oval("#e9e2cf", x, 0.67, 0.02, 0.014);
  };
  const draw = {
    clothes: (r) => {
      wall("#cfc8bb", "#8a7a66");
      for (const y of [0.2, 0.52]) {
        S.rect("#3a3a3c", 0.05, y, 0.95, y + 8e-3);
        for (let x = 0.06; x < 0.93; x += r.range(0.012, 0.022)) {
          const c = r.pick(["#2c2f36", "#7c8791", "#a8937b", "#5a3036", "#c9c1b4", "#37473d", "#8c6f52", "#1e2f49", "#b7a7a0"]), k = r.range(0.17, 0.26);
          S.rect(c, x, y + 0.02, x + 0.016, y + k, 1, (u) => 1.1 - 0.5 * u);
        }
      }
    },
    food: (r) => {
      wall("#d8d6cc", "#9a9488");
      shelves(r, 6, box);
    },
    bakery: (r) => {
      wall("#c9ab7c", "#7a6248");
      const loaf = (q, x, y, h) => {
        const w = q.range(0.035, 0.06);
        S.oval(q.pick(["#a8672c", "#c08a44", "#8a4f22", "#d0a05c"]), x + w / 2, y - 0.012 - h * 0.22, w / 2, h * 0.24, 1, 0.2, (a, b) => 1 - 0.35 * b);
        return w + 4e-3;
      };
      shelves(r, 5, loaf, 0.06, 0.94, 0.12, 0.62, "#6d4a2a");
      S.rect("#5b3d26", 0, 0.68, 1, 0.98);
      S.rect("#cfd6d3", 0, 0.62, 1, 0.69, 0.45);
    },
    books: (r) => {
      wall("#b7a88e", "#5c4632");
      shelves(r, 7, book, 0.02, 0.98, 0.08, 0.86, "#5a4028");
    },
    pharmacy: (r) => {
      wall("#e4ebe6", "#b9beb9");
      shelves(r, 7, (q, x, y, h) => {
        const w = q.range(0.012, 0.024);
        S.rect(q.pick(["#f1f3f1", "#dfe9e4", "#8fb7a4", "#c8d8e4", "#4f8d74", "#d9b8a8"]), x, y - h * 0.62, x + w, y - 0.012, 1, (u) => 1.05 - 0.2 * u);
        return w + 3e-3;
      }, 0.04, 0.96, 0.12, 0.66, "#e8eeea");
      S.rect("#f0f2ef", 0.1, 0.7, 0.9, 0.98, 1, (u, v) => 1 - 0.25 * v);
      S.rect("#3f8a68", 0.1, 0.7, 0.9, 0.72);
    },
    tables: (r) => {
      wall("#7a4b36", "#4a3728");
      S.rect("#3b2a20", 0, 0.55, 1, 0.86, 0.7);
      for (let i = 0; i < 4; i++) S.rect(r.pick(["#c9b089", "#3d4a4a", "#93735a"]), 0.08 + i * 0.24, 0.2, 0.2 + i * 0.24, 0.42, 1, (u, v) => 0.8 + 0.4 * Math.sin(u * 5 + v * 7));
      for (let i = 0; i < 4; i++) {
        S.rect("#1f1a16", 0.139 + i * 0.24, 0, 0.142 + i * 0.24, 0.42);
        S.oval("#ffd894", 0.14 + i * 0.24, 0.45, 0.026, 0.03, 1, 0.5);
        table(0.14 + i * 0.24);
      }
    },
    cafe: (r) => {
      wall("#8d9a8d", "#8a6a48");
      S.rect("#23282a", 0.08, 0.1, 0.5, 0.34);
      for (let i = 0; i < 6; i++) S.rect("#d9d6cc", 0.11, 0.14 + i * 0.03, 0.11 + r.range(0.14, 0.34), 0.147 + i * 0.03, 0.8);
      shelves(r, 3, (q, x, y, h) => {
        S.rect(q.pick(["#e6dfd0", "#8a5a3a", "#40544c", "#c9a56a"]), x, y - h * 0.5, x + 0.02, y - 0.012);
        return 0.027;
      }, 0.56, 0.95, 0.1, 0.5);
      S.rect("#6b4a30", 0, 0.6, 1, 0.98, 1, (u, v) => 1 - 0.2 * v);
      S.rect("#d8d2c4", 0, 0.585, 1, 0.605);
      S.rect("#9aa0a2", 0.62, 0.48, 0.76, 0.59);
    },
    office: (r) => {
      wall("#c3c9cd", "#6b7076");
      for (let i = 0; i < 3; i++) {
        S.rect(["#2d5f8c", "#8fa7b5", "#d9dcdc"][i], 0.08 + i * 0.3, 0.16, 0.3 + i * 0.3, 0.46, 1, (u, v) => 1 - 0.3 * v);
        S.rect("#e8e6df", 0.05 + i * 0.32, 0.66, 0.3 + i * 0.32, 0.69);
        S.rect("#5b6166", 0.05 + i * 0.32, 0.69, 0.3 + i * 0.32, 0.88, 0.8);
        S.rect("#14181b", 0.14 + i * 0.32, 0.55, 0.22 + i * 0.32, 0.65);
      }
    },
    beauty: (r) => {
      wall("#dccfca", "#a59a90");
      for (let i = 0; i < 4; i++) {
        S.rect("#f7efe2", 0.05 + i * 0.24, 0.14, 0.21 + i * 0.24, 0.56);
        S.rect("#93a3a8", 0.065 + i * 0.24, 0.165, 0.195 + i * 0.24, 0.535, 1, (u, v) => 0.8 + 0.4 * u * v);
        S.rect("#3a3334", 0.09 + i * 0.24, 0.62, 0.17 + i * 0.24, 0.8);
        S.rect("#8a8d90", 0.125 + i * 0.24, 0.8, 0.135 + i * 0.24, 0.92);
      }
    },
    electronics: (r) => {
      wall("#3a4046", "#4a4d50");
      for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
        S.rect("#0d0f11", 0.04 + i * 0.24, 0.12 + j * 0.3, 0.24 + i * 0.24, 0.36 + j * 0.3);
        const c = r.pick(["#2f6fa8", "#b9582f", "#3f8a5a", "#7a4a96", "#c9a53f"]);
        S.rect(c, 0.048 + i * 0.24, 0.132 + j * 0.3, 0.232 + i * 0.24, 0.348 + j * 0.3, 1, (u, v) => 0.5 + 0.9 * Math.abs(Math.sin(u * 3 + v * 4 + i)));
      }
      S.rect("#c9ccce", 0, 0.76, 1, 0.79);
    },
    flowers: (r) => {
      wall("#a9b39a", "#6a6a5c");
      for (let j = 0; j < 3; j++) {
        const y = 0.42 + j * 0.2;
        for (let x = 0.05; x < 0.96; x += 0.075) {
          const c = r.pick(["#c23b4e", "#e3b23c", "#e8e2d6", "#a8579a", "#e07a3c"]);
          S.rect("#5f666a", x - 0.022, y, x + 0.022, y + 0.09);
          for (let q = 0; q < 16; q++) S.oval(q < 7 ? "#3f6130" : c, x + r.range(-0.035, 0.035), y - r.range(0, 0.13), 0.012, 0.015, 1, 0.3);
        }
      }
    },
    plain: (r) => {
      wall("#b9b4a8", "#7a6a56");
      shelves(r, 4, box, 0.08, 0.44, 0.2, 0.8);
      S.rect("#8a745a", 0.56, 0.62, 0.92, 0.9, 1, (u, v) => 1 - 0.3 * v);
      S.rect("#d9d2c2", 0.62, 0.2, 0.86, 0.48);
    }
  };
  for (const [name, n] of Object.entries(ROOM)) {
    S.cell(n);
    draw[name](dice(`shop ${name}`));
  }
  return S;
}
var MARKS = { cols: 4, rows: 4, trim: 0.02 };
var MARK = { streak: [0, 1, 2], splash: [3, 4], damp: [5], bare: [6], crack: [7], tag: [8, 9], posters: [10], manhole: [11], drain: [12], stain: [13], patch: [14], leaves: [15] };
var markCell = (kind, r) => cellAt(MARKS, r.pick(MARK[kind]));
function marks() {
  const S = new Sheet(4, 4, 256, 256), brim = (u, v, w = 0.08) => Math.min(soft(0, w, u), soft(0, w, 1 - u), soft(0, w, v), soft(0, w, 1 - v));
  for (const n of MARK.streak) S.cell(n).fill((u, v) => {
    const a = noise(u, v * 0.08, 28, 200 + n), b = noise(u, v * 0.2, 9, 210 + n), side2 = 1 + 1.4 * (soft(0.22, 0, u) + soft(0.78, 1, u)), k = soft(0.5, 0.95, a * 0.6 + b * 0.5) * side2 * (1 - v) ** 1.5 * soft(0, 0.03, u) * soft(0, 0.03, 1 - u);
    return [46, 42, 36, clamp(k * 0.75)];
  });
  for (const n of MARK.splash) S.cell(n).fill((u, v) => {
    const a = layers(u, v, 5, 4, 220 + n), h = 1 - v, k = soft(0.25 + 0.7 * a, 0, h);
    return [52, 47, 39, clamp(k * 0.62)];
  });
  S.cell(5).fill((u, v) => {
    const a = layers(u, v, 3, 4, 231), d = Math.hypot(u - 0.5, v - 0.5) * 2, k = soft(1, 0.35, d + (a - 0.5) * 1.1);
    return [70, 66, 54, clamp(k * 0.42 * (0.6 + 0.8 * layers(u, v, 14, 2, 233)))];
  });
  S.cell(6).fill((u, v) => {
    const a = layers(u, v, 4, 4, 241), d = Math.hypot(u - 0.5, v - 0.5) * 2.1 + (a - 0.5) * 1.3, k = 1 - soft(0.7, 0.73, d);
    if (k <= 0) return null;
    const y = v * 13, j = Math.floor(y), x = u * 4 + j % 2 / 2, gap = Math.min(x % 1 * 3.2, (1 - x % 1) * 3.2, y % 1, 1 - y % 1) < 0.09, id = dice(`${j},${Math.floor(x)}`).next(), s = (d > 0.62 ? 0.55 : 0.8) * (0.8 + 0.3 * id), c = gap ? [150, 142, 128] : [146, 82, 62];
    return [c[0] * s, c[1] * s, c[2] * s, k];
  });
  {
    const r = dice("crack");
    S.cell(7);
    for (let q = 0; q < 3; q++) {
      let x = r.range(0.35, 0.65), y = 0.03, w = 8e-3;
      const p = [[x, y]];
      while (y < 0.95 && w > 2e-3) {
        x = Math.max(0.05, Math.min(0.95, x + r.range(-0.07, 0.07)));
        y += r.range(0.03, 0.08);
        w *= 0.95;
        p.push([x, y]);
      }
      S.stroke("#2b2722", p, q ? 4e-3 : 7e-3, 0.8);
    }
  }
  for (const n of MARK.tag) {
    const r = dice(`tag${n}`), c = n === 8 ? "#23262e" : "#7d2f3c", pts = [];
    S.cell(n);
    let x = 0.08;
    while (x < 0.9) {
      const h = r.range(0.12, 0.26);
      for (let q = 0; q <= 8; q++) {
        const a = q / 8 * 6.283 * r.range(0.7, 1);
        pts.push([x + 0.055 * Math.sin(a) + q * 0.012, 0.5 - h * Math.cos(a) * 0.8 + r.range(-0.02, 0.02)]);
      }
      x += 0.15;
    }
    S.stroke(c, pts, 0.014, 0.88);
    S.stroke(c, [[0.1, 0.8], [0.5, 0.77], [0.92, 0.82]], 0.011, 0.85);
    for (let q = 0; q < 5; q++) {
      const [a, b] = r.pick(pts);
      S.stroke(c, [[a, b], [a, Math.min(0.97, b + r.range(0.08, 0.22))]], 5e-3, 0.7);
    }
  }
  {
    const r = dice("posters");
    S.cell(10);
    for (let q = 0; q < 6; q++) {
      const x = 0.05 + q % 3 * 0.31 + r.range(-0.02, 0.02), y = 0.05 + Math.floor(q / 3) * 0.47 + r.range(-0.02, 0.02), c = r.pick(["#c9a53f", "#a8392f", "#2f4f70", "#d9d4c6", "#40624c", "#1f2226"]), w = 0.27, h = 0.42;
      S.rect(c, x, y, x + w, y + h, 0.96, (u, v) => 0.85 + 0.2 * noise(u, v, 5, 250 + q));
      S.oval(r.pick(["#e8dfc9", "#1c1e22", "#d06a3a"]), x + w / 2, y + h * 0.36, w * 0.32, h * 0.2, 0.9, 0.05);
      for (let t = 0; t < 4; t++) S.rect(c === "#d9d4c6" ? "#33363a" : "#efe9db", x + 0.03, y + h * (0.64 + t * 0.075), x + 0.03 + r.range(0.1, 0.21), y + h * (0.675 + t * 0.075), 0.85);
      if (r.next() < 0.5) S.fill((u, v) => u + v > x + w + y + h - 0.12 + 0.05 * noise(u, v, 20, 3) ? [176, 168, 152, 1] : null, x + w * 0.4, y + h * 0.5, x + w, y + h);
    }
  }
  S.cell(11).fill((u, v) => {
    const d = Math.hypot(u - 0.5, v - 0.5) * 2, k = 1 - soft(0.95, 0.99, d);
    if (k <= 0) return null;
    const x = u * 14 % 1, y = v * 14 % 1, s = d > 0.86 ? 0.75 : d > 0.8 ? 0.35 : (Math.floor(u * 14) + Math.floor(v * 14)) % 2 ? Math.abs(x - 0.5) < 0.3 ? 0.95 : 0.6 : Math.abs(y - 0.5) < 0.3 ? 0.95 : 0.6;
    return [92 * s, 88 * s, 84 * s, k];
  });
  S.cell(12).fill((u, v) => {
    const s = brim(u, v, 0.01) < 1 ? 0.8 : u < 0.08 || u > 0.92 || v < 0.08 || v > 0.92 || Math.abs(v - 0.5) < 0.03 ? 0.85 : u * 9 % 1 < 0.5 ? 0.12 : 0.8;
    return [86 * s, 84 * s, 82 * s, 1];
  });
  S.cell(13).fill((u, v) => {
    const a = layers(u, v, 4, 4, 261), d = Math.hypot(u - 0.5, v - 0.5) * 2, k = soft(0.95, 0.2, d + (a - 0.5) * 1.2);
    return [24, 23, 22, clamp(k * 0.5)];
  });
  S.cell(14).fill((u, v) => {
    const w = 0.02 * noise(u, v, 12, 271), b = Math.min(u, 1 - u, v, 1 - v) - w;
    if (b < 0) return null;
    const g = layers(u, v, 60, 2, 273), s = b < 0.02 ? 0.35 : 0.72 + 0.35 * g;
    return [62 * s, 62 * s, 64 * s, 0.92];
  });
  {
    const r = dice("leaves");
    S.cell(15);
    for (let q = 0; q < 60; q++) {
      const x = 0.5 + r.range(-0.45, 0.45) * r.next() ** 0.5, y = 0.5 + r.range(-0.45, 0.45) * r.next() ** 0.5, a = r.range(0, 3.14), l = r.range(0.012, 0.024);
      S.stroke(r.pick(["#8a6a34", "#6d5a2c", "#9a7a3c", "#5c4a2a", "#747a3a"]), [[x - l * Math.cos(a), y - l * Math.sin(a)], [x + l * Math.cos(a), y + l * Math.sin(a)]], 0.011, 0.95);
    }
  }
  return S;
}
function png({ px, W, H }) {
  const table = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    return n >>> 0;
  }), crc = (b) => {
    let c = 4294967295;
    for (const v of b) c = table[(c ^ v) & 255] ^ c >>> 8;
    return (c ^ 4294967295) >>> 0;
  };
  const part2 = (type, data) => {
    const b = Buffer.concat([Buffer.from(type), data]), n = Buffer.alloc(4), e = Buffer.alloc(4);
    n.writeUInt32BE(data.length);
    e.writeUInt32BE(crc(b));
    return Buffer.concat([n, b, e]);
  }, head = Buffer.alloc(13), raw = Buffer.alloc((W * 4 + 1) * H);
  head.writeUInt32BE(W, 0);
  head.writeUInt32BE(H, 4);
  head[8] = 8;
  head[9] = 6;
  for (let y = 0; y < H; y++) {
    const o2 = y * (W * 4 + 1);
    raw[o2] = 1;
    for (let x = 0; x < W * 4; x++) {
      const i = y * W * 4 + x;
      raw[o2 + 1 + x] = px[i] - (x < 4 ? 0 : px[i - 4]) & 255;
    }
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part2("IHDR", head), part2("IDAT", deflateSync(raw, { level: 9 })), part2("IEND", Buffer.alloc(0))]);
}
var cache3 = /* @__PURE__ */ new Map();
function picture(name) {
  if (!cache3.has(name)) {
    const S = { windows, shops, marks }[name]();
    if (name === "marks") {
      for (let i = 0; i < S.px.length; i++) if (i % 4 < 3) S.px[i] &= 248;
      else if (S.px[i] < 250) S.px[i] &= 248;
    }
    cache3.set(name, name === "marks" ? { type: "image/png", data: png(S), sheet: S } : { type: "image/jpeg", data: import_jpeg_js2.default.encode({ data: S.px, width: S.W, height: S.H }, 86).data, sheet: S });
  }
  return cache3.get(name);
}

// src/ornament.mjs
var LEAD = "#4d5a5c";
function balusters(F, c, u0, u1, d, z, h = 0.8) {
  const n = Math.max(1, Math.round((u1 - u0) / 2.6)), w = (u1 - u0) / n;
  F.box("trim", c, u0, u1, d - 0.26, d, z, z + 0.12, "fkt");
  F.box("trim", c, u0, u1, d - 0.28, d + 0.02, z + h - 0.12, z + h);
  for (let i = 0; i <= n; i++) {
    const u = Math.min(u1 - 0.32, Math.max(u0, u0 + i * w - 0.16));
    F.box("trim", c, u, u + 0.32, d - 0.29, d + 0.03, z, z + h + 0.05, "flrkt");
  }
  for (let i = 0; i < n; i++) {
    const a = u0 + i * w + 0.2, b = u0 + (i + 1) * w - 0.2, k = Math.max(1, Math.round((b - a) / 0.24));
    for (let q = 0; q < k; q++) {
      const u = a + (q + 0.5) * (b - a) / k;
      F.box("trim", c, u - 0.06, u + 0.06, d - 0.19, d - 0.07, z + 0.12, z + h - 0.12, "flrk", 0.9);
    }
  }
}
function lunette(F, c, u0, u1, d, z, h) {
  const n = 8, m = (u0 + u1) / 2, w = (u1 - u0) / 2, p = Array.from({ length: n + 1 }, (_, i) => {
    const x = -1 + 2 * i / n;
    return [m + w * x, z + h * (1 - x * x)];
  });
  F.m.face("trim", [F.at(u0, d, z), F.at(u1, d, z), ...p.slice(1, -1).reverse().map(([u, y]) => F.at(u, d, y))], c);
  const f = ([u, y]) => F.at(m + (u - m) * 0.72, d + 4e-3, z + 0.05 + (y - z) * 0.62);
  F.m.face("trim", [f(p[0]), f(p[n]), ...p.slice(1, -1).reverse().map(f)], c, 0.72);
  for (let i = 1; i <= n; i++) F.m.face("trim", [F.at(p[i - 1][0], d, p[i - 1][1]), F.at(p[i][0], d, p[i][1]), F.at(p[i][0], 0, p[i][1]), F.at(p[i - 1][0], 0, p[i - 1][1])], c, 0.95);
}
function finial(F, c, u, d, z, h) {
  const o2 = F.at(u, d, 0);
  tube(F.m, "trim", c, o2, 0.2, 0.16, z, z + h * 0.25, 6, true);
  tube(F.m, "trim", c, o2, 0.08, 0.17, z + h * 0.25, z + h * 0.45, 6);
  tube(F.m, "trim", c, o2, 0.17, 0.02, z + h * 0.45, z + h, 6);
}
var half = {
  pointed: [[0, 0.08], [1, 1]],
  round: [[0, 0.1], [0.12, 0.42], [0.3, 0.7], [0.55, 0.9], [1, 1]],
  stepped: [[0, 0.25], [0.24, 0.25], [0.26, 0.5], [0.49, 0.5], [0.51, 0.75], [0.74, 0.75], [0.76, 1], [1, 1]],
  scroll: [[0, 0.06], [0.1, 0.2], [0.3, 0.26], [0.42, 0.36], [0.46, 0.55], [0.56, 0.66], [0.62, 0.7], [0.64, 0.82], [0.8, 0.94], [1, 1]]
};
var GABLES = [...Object.keys(half), "dome"];
function tower(F, k, { u0, u1, z, wall, trim, far }) {
  const w = u1 - u0, h = k.height ?? 4, m = (u0 + u1) / 2, d0 = -w + 0.05, d1 = 0.05, c = k.wall ?? wall, o2 = F.at(m, (d0 + d1) / 2, 0), y = z + h, R = w * 0.5, [l, t, e, b] = cellAt(WINDOWS, 5);
  F.box("wall", c, u0, u1, d0, d1, z - 0.4, y, "flrk");
  F.box("trim", trim, u0 - 0.3, u1 + 0.3, d0 - 0.3, d1 + 0.3, y - 0.3, y, "flrtbk");
  F.box("trim", trim, u0 - 0.12, u1 + 0.12, d0 - 0.12, d1 + 0.12, y - 0.55, y - 0.3, "flrbk");
  F.box("trim", trim, u0 - 0.1, u1 + 0.1, d0 - 0.1, d1 + 0.1, z, z + 0.25, "flrtk");
  const rows = Array.from({ length: 8 }, (_, j) => {
    const a = j / 7 * 1.5, r = R * (j ? Math.cos(a) * 1.04 : 1), g2 = y + R * 1.25 * Math.sin(a);
    return Array.from({ length: 13 }, (_2, i) => {
      const q = 2 * Math.PI * i / 12;
      return [o2[0] + r * Math.cos(q), o2[1] + r * Math.sin(q), g2];
    });
  });
  F.m.skin("roof", rows, k.roof ?? LEAD, (_, j) => 0.75 + j * 0.035);
  const g = y + R * 1.22, s = k.spire ?? 2;
  tube(F.m, "trim", trim, o2, 0.3, 0.16, g, g + s * 0.2, 8);
  tube(F.m, "trim", trim, o2, 0.09, 0.09, g + s * 0.2, g + s * 0.4, 6);
  tube(F.m, "trim", "#9a7f3c", o2, 0.06, 0.24, g + s * 0.4, g + s * 0.48, 8);
  tube(F.m, "trim", "#9a7f3c", o2, 0.24, 0.05, g + s * 0.48, g + s * 0.56, 8);
  tube(F.m, "trim", trim, o2, 0.05, 0.01, g + s * 0.56, g + s, 5);
  if (far) return;
  const C = [[u0, d1], [u1, d1], [u1, d0], [u0, d0]].map(([u, d]) => F.at(u, d, 0)), sides = [[C[0], C[1]], [C[1], C[2]], [C[3], C[0]]].map(([a, b2]) => {
    const t2 = [(b2[0] - a[0]) / w, (b2[1] - a[1]) / w];
    return new Side(F.m, { a, t: t2, out: [t2[1], -t2[0]] });
  });
  for (const G of sides) {
    const m2 = w / 2, a = w * 0.17, p = z + 0.9, q = y - 1.5, arc = Array.from({ length: 9 }, (_, i) => {
      const x = Math.PI * i / 8;
      return [m2 + a * Math.cos(x), q + a * Math.sin(x)];
    }), poly = [[m2 - a, p], [m2 + a, p], ...arc];
    F.m.face("trim", poly.map(([u, v]) => G.at(m2 + (u - m2) * 1.35, 0.02, v + (v > q ? 0.12 : v === p ? -0.12 : 0))), trim);
    F.m.face("window", poly.map(([u, v]) => G.at(u, 0.04, v)), "#ffffff", 0.85, poly.map(([u, v]) => [l + (u - m2 + a) / (2 * a) * (e - l), b + (v - p) / (q + a - p) * (t - b)]));
    for (const u of [0.1, w - 0.45]) G.box("trim", trim, u, u + 0.35, 0, 0.14, z + 0.25, y - 0.55, "flr");
    G.gable("trim", trim, m2 - w * 0.3, m2 + w * 0.3, 0, 0.22, y - 1.05, 0.42);
  }
  balusters(F, trim, u0 - 0.1, u1 + 0.1, d1 + 0.35, z, 0.7);
}
function crown(F, k, { u0, u1, z, wall, trim, far = false }) {
  if (k.shape === "dome") return tower(F, k, { u0, u1, z, wall, trim, far });
  const h = k.height ?? 2.4, m = (u0 + u1) / 2, w = (u1 - u0) / 2, T2 = 0.34, left = half[k.shape ?? "pointed"].map(([x, y2]) => [m - w * (1 - x), z + h * y2]), line = [...left, ...left.slice(0, -1).reverse().map(([u, y2]) => [2 * m - u, y2])], p = (u, d, y2) => F.at(u, d, y2), c = k.wall ?? wall;
  const top2 = (u) => {
    const i = Math.max(1, line.findIndex((q) => q[0] >= u - 1e-6)), [a, b] = [line[i - 1], line[i]];
    return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0] || 1);
  };
  for (let i = 1; i < line.length; i++) {
    const [a, y2] = line[i - 1], [b, x] = line[i], v = 0.14;
    F.m.face("wall", [p(a, 0.02, z), p(b, 0.02, z), p(b, 0.02, x), p(a, 0.02, y2)], c);
    F.m.face("wall", [p(b, -T2, z), p(a, -T2, z), p(a, -T2, y2), p(b, -T2, x)], c, 0.85);
    F.m.face("trim", [p(a, 0.12, y2), p(b, 0.12, x), p(b, -T2, x), p(a, -T2, y2)], trim);
    if (!far) {
      const s = (q) => Math.max(z, q - v);
      F.m.face("trim", [p(a, 0.12, s(y2)), p(b, 0.12, s(x)), p(b, 0.12, x), p(a, 0.12, y2)], trim, 0.95);
      F.m.face("trim", [p(b, 0.12, s(x)), p(a, 0.12, s(y2)), p(a, 0.02, s(y2)), p(b, 0.02, s(x))], trim, 0.5);
    }
  }
  for (const [u, s] of [[u0, 1], [u1, 0]]) {
    const y2 = s ? line[0][1] : line.at(-1)[1];
    F.m.face("wall", s ? [p(u, -T2, z), p(u, 0.02, z), p(u, 0.02, y2), p(u, -T2, y2)] : [p(u, 0.02, z), p(u, -T2, z), p(u, -T2, y2), p(u, 0.02, y2)], c, 0.8);
  }
  if (k.spire) {
    const o2 = F.at(m, -T2 / 2, 0), y2 = z + h, s = k.spire;
    tube(F.m, "trim", trim, o2, 0.42, 0.42, y2 - 0.1, y2 + s * 0.18, 8, true);
    tube(F.m, "roof", LEAD, o2, 0.55, 0.5, y2 + s * 0.18, y2 + s * 0.24, 8);
    tube(F.m, "roof", LEAD, o2, 0.5, 0.12, y2 + s * 0.24, y2 + s * 0.55, 8);
    tube(F.m, "roof", LEAD, o2, 0.2, 0.02, y2 + s * 0.55, y2 + s, 6);
  } else if (!far) finial(F, trim, m, -T2 / 2, z + h, 0.9);
  if (far) return;
  for (const u of [u0 + 0.2, u1 - 0.2]) finial(F, trim, u, -T2 / 2, top2(u), 0.8);
  const R = Math.min(w * 0.36, h * 0.24, 0.75), y = z + h * (k.shape === "pointed" || !k.shape ? 0.36 : 0.46), ring = (r, d, n = 20) => Array.from({ length: n }, (_, i) => p(m + r * Math.sin(-2 * Math.PI * i / n), d, y + r * Math.cos(2 * Math.PI * i / n)));
  if (R < 0.22) return;
  F.m.face("trim", ring(R * 1.22, 0.05), trim);
  if (k.clock) {
    F.m.face("trim", ring(R, 0.07), "#ece8dc");
    const hand = (a, l, t) => {
      const s = Math.sin(a), e = Math.cos(a), q = (x, v) => p(m + s * v + e * x, 0.09, y + e * v - s * x);
      F.m.face("trim", [q(-t, -0.08), q(t, -0.08), q(t, l), q(-t, l)], "#1b1c1e");
    };
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * i / 6, s = Math.sin(a), e = Math.cos(a), q = (x, v) => p(m + s * v + e * x, 0.08, y + e * v - s * x), t = i % 3 ? 0.015 : 0.03;
      F.m.face("trim", [q(-t, R * 0.78), q(t, R * 0.78), q(t, R * 0.94), q(-t, R * 0.94)], "#1b1c1e");
    }
    hand(-1.05, R * 0.5, 0.035);
    hand(1.05, R * 0.78, 0.025);
  } else {
    const [l, t, e, b] = cellAt(WINDOWS, 3);
    F.m.face("window", ring(R, 0.07), "#ffffff", 0.9, Array.from({ length: 20 }, (_, i) => [(l + e) / 2 - (e - l) / 2 * Math.sin(2 * Math.PI * i / 20), (t + b) / 2 - (b - t) / 2 * Math.cos(2 * Math.PI * i / 20)]));
  }
}

// src/cards.mjs
var WALLS = ["#c4ad84", "#cbb996", "#ab9880", "#a97c66", "#9aa18e", "#d0c7b1", "#938b86", "#c6b081", "#94a2ab", "#bd9c88", "#b1b0aa", "#d8d2c4"];
var FRAMES = ["#e6e4df", "#e6e4df", "#e6e4df", "#5a3a2c", "#3c4641"];
var TRIMS = ["#c4bba9", "#aca495", "#cfccc4"];
var DOORS = ["#553521", "#2f453d", "#6b4a35"];
var ROOFS = ["#8a4c39", "#6f7376", "#7b5045"];
var HEX = /^#[0-9a-f]{6}$/i;
var num = (a, b) => (v) => typeof v === "number" && v >= a && v <= b;
var int = (a, b) => (v) => Number.isInteger(v) && v >= a && v <= b;
var one = (...o2) => (v) => o2.includes(v);
var hex2 = (v) => typeof v === "string" && HEX.test(v);
var bool = (v) => typeof v === "boolean";
var part = (more) => (v) => {
  const all = { bay: int(0, 60), bays: int(1, 60), ...more };
  return !!v && typeof v === "object" && !Array.isArray(v) && all.bay(v.bay) && Object.entries(v).every(([k, x]) => Object.hasOwn(all, k) && all[k](x));
};
var EXTRAS = {
  accent: hex2,
  shopFrame: hex2,
  heads: one("none", "flat", "pointed", "round"),
  rail: one("iron", "stone"),
  frieze: bool,
  bands: bool,
  balustrade: bool,
  wide: (v) => Array.isArray(v) && v.length <= 60 && v.every((b) => Array.isArray(b) && b.length === 2 && int(0, 60)(b[0]) && num(0.5, 3)(b[1])),
  centre: part({ wall: hex2 }),
  crown: part({ shape: one(...GABLES), height: num(0.6, 9), wall: hex2, roof: hex2, clock: bool, spire: num(1, 9) }),
  oriel: part({ from: int(1, 60), to: int(1, 60), shape: one("square", "slanted", "round"), depth: num(0.4, 1.6), glass: bool, wall: hex2, roof: hex2 })
};
var FIELDS = {
  floors: int(1, 60),
  wall: hex2,
  wallMaterial: one("plaster", "brick", "concrete", "stone"),
  ground: hex2,
  trim: hex2,
  frame: hex2,
  door: hex2,
  roofColor: hex2,
  roof: one("pitched", "flat"),
  bays: int(1, 60),
  windowWidth: num(0.5, 4),
  windowHeight: num(0.6, 4),
  floorHeight: num(2.4, 6),
  groundHeight: num(2.4, 8),
  style: one("tenement", "panel", "modern", "house", "shed"),
  arches: (v) => bool(v) || Array.isArray(v) && v.length <= 60 && v.every(int(0, 60)),
  ornament: int(0, 2),
  surround: bool,
  shops: bool,
  gate: int(-1, 60),
  balconies: (v) => Array.isArray(v) && v.length <= 300 && v.every((b) => Array.isArray(b) && b.length === 2 && b.every(int(0, 60))),
  dormers: bool,
  condition: int(0, 2)
};
var STREET = { lamp: one("lantern", "double"), baskets: bool, road: hex2, slabs: hex2, strip: num(1, 12), kerb: bool, lights: bool };
function checkCard(card, id = "") {
  const bad = [], all = id.startsWith("street:") ? STREET : { ...FIELDS, ...EXTRAS };
  for (const [k, v] of Object.entries(card)) {
    if (k === "source" || k === "note") {
      if (typeof v !== "string" || v.length > 500) bad.push(k);
    } else if (!Object.hasOwn(all, k)) bad.push(`${k} (unknown)`);
    else if (!all[k](v)) bad.push(k);
  }
  if (Object.keys(card).some((k) => Object.hasOwn(all, k)) && !card.source) bad.push("source (say where the look comes from)");
  if (bad.length) throw new Error(`Card ${id}: check ${bad.join(", ")}`);
  return card;
}
function dice(id) {
  let a = createHash("sha256").update(String(id)).digest().readUInt32LE(0);
  const next = () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 2 ** 32;
  };
  return { next, range: (x, y) => x + (y - x) * next(), pick: (l) => l[Math.floor(next() * l.length)] };
}
var darker2 = (h, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
var PANELS = ["#cfc8b8", "#c9cdc9", "#d6cdb4", "#c4c2bd"];
var ACCENTS = ["#a9694f", "#7f9a8c", "#c7a45a", "#7c91a8", "#a8aaa4"];
var MODERN = ["#8b8d8f", "#b7b2a8", "#5e6265", "#a08872"];
function kindOf(b, size = 200, free = 0) {
  const f = b.floors ?? (b.height ? b.height / 3.2 : 0);
  if (/garage|shed|carport|guardhouse|service|hut|roof|kiosk/.test(b.class ?? "") || size < 28) return "shed";
  if (/house|detached|terrace|bungalow|cabin/.test(b.class ?? "") || size < 220 && free > 0.8 && f && f <= 2) return "house";
  if (f > 5 && (free > 0.6 || f > 8)) return "panel";
  if (/office|retail|commercial|supermarket|industrial|warehouse|hospital|parking/.test(b.class ?? "") || f > 5) return "modern";
  return "tenement";
}
function style(b, card = {}, width = 20, size = 200, free = 0) {
  const r = dice(b.id), map = {};
  if (b.floors) map.floors = Math.max(1, Math.min(60, Math.round(b.floors)));
  if (hex2(b.wall)) map.wall = b.wall;
  if (hex2(b.roofColor)) map.roofColor = b.roofColor;
  if (b.roofShape) map.roof = b.roofShape === "flat" ? "flat" : "pitched";
  if (["brick", "concrete", "stone", "plaster"].includes(b.material)) map.wallMaterial = b.material;
  const kind = card.style ?? kindOf(b, size, free), old = kind === "tenement", modern2 = !old, by = (o2) => o2[kind] ?? o2.any, wall = r.pick(by({ panel: PANELS, modern: MODERN, any: WALLS }));
  const guess = {
    floors: b.height ? Math.max(1, Math.round(b.height / 3.6)) : by({ shed: 1, house: 2, panel: 5, any: 3 }),
    style: kind,
    arches: old && r.next() < 0.3,
    wall,
    wallMaterial: by({ panel: "concrete", any: old && r.next() < 0.12 ? "brick" : "plaster" }),
    ground: kind === "panel" ? r.pick(ACCENTS) : modern2 ? card.wall ?? map.wall ?? wall : r.next() < 0.6 ? darker2(card.wall ?? map.wall ?? wall, 0.8) : "#8f8b84",
    trim: r.pick(TRIMS),
    frame: r.pick(FRAMES),
    door: r.pick(DOORS),
    roofColor: r.pick(ROOFS),
    roof: old || kind === "house" ? "pitched" : "flat",
    windowWidth: by({ panel: 1.7, house: 1.2, any: r.range(1.1, 1.32) }),
    windowHeight: modern2 ? 1.45 : r.range(1.95, 2.25),
    floorHeight: by({ modern: 3.4, any: modern2 ? 2.8 : r.range(3.4, 3.8) }),
    groundHeight: by({ modern: 4.1, shed: 2.9, any: modern2 ? 2.9 : r.range(4.1, 4.6) }),
    ornament: modern2 ? 0 : r.pick([1, 2, 2]),
    surround: !modern2,
    shops: old && r.next() < 0.75,
    dormers: !modern2 && r.next() < 0.4,
    condition: b.age === "new" ? 0 : r.pick([0, 1, 1, 1, 2])
  };
  const s = { ...guess, ...map, ...card };
  if (s.wallMaterial === "brick" && !card.wall && !map.wall) s.wall = r.pick(["#8e5140", "#9a5c46", "#7d4a3c"]);
  s.bays = card.bays ?? Math.max(1, Math.round(width / r.range(2.4, 2.9)));
  s.gate = card.gate ?? (s.bays > 4 ? Math.floor(s.bays / 2) : -1);
  if (!card.balconies) {
    const up = r.next() < 0.6 && !modern2 ? 1 + Math.floor(r.next() * 2) : 0;
    s.balconies = [];
    for (let f = 1; f <= Math.min(up, s.floors - 1); f++) for (const i of s.bays > 5 ? [1, Math.floor(s.bays / 2), s.bays - 2] : [Math.floor(s.bays / 2)]) s.balconies.push([f, i]);
  }
  s.windowWidth = Math.min(s.windowWidth, width / s.bays * 0.8);
  s.windowHeight = Math.min(s.windowHeight, s.floorHeight - 0.9);
  const from = (k) => Object.hasOwn(card, k) ? "card" : Object.hasOwn(map, k) ? "map" : "guess";
  s.origin = Object.fromEntries(Object.keys(FIELDS).map((k) => [k, from(k)]));
  return s;
}

// src/signs.mjs
var T = {
  restaurant: ["RESTAURACJA", "RESTAURANT"],
  casual_eatery: ["BISTRO", "BISTRO"],
  fast_food_restaurant: ["BAR", "SNACK BAR"],
  bar: ["PUB", "PUB"],
  cafe: ["KAWIARNIA", "CAF\xC9"],
  coffee_shop: ["KAWIARNIA", "COFFEE"],
  personal_or_beauty_service: ["SALON URODY", "BEAUTY SALON"],
  pharmacy_and_drug_store: ["APTEKA", "PHARMACY"],
  fashion_and_apparel_store: ["ODZIE\u017B", "CLOTHING"],
  electronics_store: ["ELEKTRONIKA", "ELECTRONICS"],
  books_music_and_video_store: ["KSI\u0118GARNIA", "BOOKSHOP"],
  art_gallery: ["GALERIA", "GALLERY"],
  travel_service: ["BIURO PODR\xD3\u017BY", "TRAVEL"],
  real_estate_service: ["NIERUCHOMO\u015ACI", "ESTATE AGENT"],
  bank_or_credit_union: ["BANK", "BANK"],
  hotel: ["HOTEL", "HOTEL"],
  food_and_beverage_store: ["DELIKATESY", "DELICATESSEN"],
  convenience_store: ["SKLEP", "SHOP"],
  grocery_store: ["SPO\u017BYWCZY", "GROCERY"],
  flowers_and_gifts_store: ["KWIATY", "FLOWERS"],
  second_hand_store: ["ANTYKI", "ANTIQUES"],
  printing_service: ["DRUKARNIA", "PRINTING"],
  bakery: ["PIEKARNIA", "BAKERY"],
  shopping: ["SKLEP", "SHOP"],
  specialty_store: ["SKLEP", "SHOP"],
  library: ["BIBLIOTEKA", "LIBRARY"],
  hardware_home_and_garden_store: ["DOM I OGR\xD3D", "HOME & GARDEN"],
  musical_instrument_and_pro_audio_store: ["MUZYCZNY", "MUSIC SHOP"],
  arts_crafts_and_hobby_store: ["PLASTYCZNY", "ART SUPPLIES"],
  shipping_or_delivery_service: ["PRZESY\u0141KI", "PARCELS"]
};
var signFor = (kind, lang = "pl") => Object.hasOwn(T, kind ?? "") ? T[kind][lang === "pl" ? 0 : 1] : null;

// src/terrain.mjs
var smooth = (t) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};
function blur(v, w, h, sigma) {
  const r = Math.ceil(sigma * 2.5), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma))), sum = k.reduce((a, b) => a + b), t = new Float32Array(v.length), out = new Float32Array(v.length), at = (q, n) => q < 0 ? 0 : q >= n ? n - 1 : q;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (let i = -r; i <= r; i++) s += k[i + r] * v[y * w + at(x + i, w)];
    t[y * w + x] = s / sum;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (let i = -r; i <= r; i++) s += k[i + r] * t[at(y + i, h) * w + x];
    out[y * w + x] = s / sum;
  }
  return out;
}
function median(v, w, h, r) {
  const out = new Float32Array(v.length), near = new Float32Array(9);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0;
    for (const j of [-r, 0, r]) for (const i of [-r, 0, r]) near[n++] = v[Math.max(0, Math.min(h - 1, y + j)) * w + Math.max(0, Math.min(w - 1, x + i))];
    near.sort();
    out[y * w + x] = near[4];
  }
  return out;
}
var FLAT = { sea: 0, natural: () => 0, soft: () => 0 };
function surface2(map) {
  const g = map.height;
  if (!g) return FLAT;
  const raw = Buffer.from(g.cm, "base64"), cm = new Uint16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), m = Float32Array.from(cm, (q) => q / 100);
  const coarse = g.zoom < 13, first = coarse ? m : median(m, g.w, g.h, Math.round(2 / g.step)), fine = blur(first, g.w, g.h, (coarse ? 14 : 1.2) / g.step), wide = blur(fine, g.w, g.h, (coarse ? 6 : 3) / g.step);
  const pick = (v) => ([x, y]) => {
    const a = Math.max(0, Math.min(g.w - 1.001, (x - g.x0) / g.step)), b = Math.max(0, Math.min(g.h - 1.001, (y - g.y0) / g.step)), i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, o2 = j * g.w + i;
    return (v[o2] * (1 - p) + v[o2 + 1] * p) * (1 - q) + (v[o2 + g.w] * (1 - p) + v[o2 + g.w + 1] * p) * q;
  };
  return { sea: g.base, natural: pick(fine), soft: pick(wide) };
}
function terrain(map, roads) {
  const s = surface2(map), CELL2 = 16, REACH2 = 9, grid = /* @__PURE__ */ new Map();
  for (const r of roads) for (let i = 1; i < r.line.length; i++) {
    const a = r.line[i - 1], b = r.line[i], half2 = WIDTH[r.class] / 2, m = half2 + REACH2, seg = { a, b, half: half2, foot: r.class === "pedestrian", flush: r.look?.kerb === false };
    for (let x = Math.floor((Math.min(a[0], b[0]) - m) / CELL2); x <= Math.floor((Math.max(a[0], b[0]) + m) / CELL2); x++) for (let y = Math.floor((Math.min(a[1], b[1]) - m) / CELL2); y <= Math.floor((Math.max(a[1], b[1]) + m) / CELL2); y++) {
      const k = `${x},${y}`;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(seg);
    }
  }
  const segments = (p) => grid.get(`${Math.floor(p[0] / CELL2)},${Math.floor(p[1] / CELL2)}`) ?? [];
  const edge2 = (p) => {
    let d = REACH2;
    for (const q of segments(p)) {
      const x = toSegment(p, q.a, q.b) - q.half;
      if (x < d) d = x;
    }
    return d;
  };
  const low = s === FLAT ? 0 : null;
  let shift = low ?? s.soft([0, 0]);
  const road = (p) => {
    let sum = 0, total = 0, most = 0;
    for (const q of segments(p)) {
      const d = [q.b[0] - q.a[0], q.b[1] - q.a[1]], l = d[0] ** 2 + d[1] ** 2, t = l ? Math.max(0, Math.min(1, ((p[0] - q.a[0]) * d[0] + (p[1] - q.a[1]) * d[1]) / l)) : 0, c = [q.a[0] + d[0] * t, q.a[1] + d[1] * t], away2 = dist(p, c);
      const w = 1 - smooth((away2 - q.half) / 6);
      if (w <= 0) continue;
      const k = w / (0.3 + away2) ** 2;
      sum += k * s.soft(c);
      total += k;
      most = Math.max(most, w);
    }
    const n = most < 1 ? s.natural(p) : 0;
    return (total ? sum / total * most + n * (1 - most) : n) - shift;
  };
  const raise = (p) => {
    let car2 = 40, foot = 40;
    for (const q of segments(p)) {
      const x = toSegment(p, q.a, q.b) - q.half;
      if (q.flush && x < 12) return 0.011;
      if (q.foot) foot = Math.min(foot, x);
      else car2 = Math.min(car2, x);
    }
    return 0.03 + 0.08 * smooth((foot - car2 + 3) / 6);
  };
  return { real: s !== FLAT, zero: s.sea + shift, edge: edge2, road, raise, walk: (p) => road(p) + raise(p) };
}
function pieces(points, ok = () => true) {
  const out = [];
  let a = 0;
  const fits = (i, j) => {
    const A = points[i], B = points[j], L = dist(A, B) || 1;
    for (let q = i + 1; q < j; q++) {
      const P = points[q], t = dist(A, P) / L;
      if (toSegment(P, A, B) > 0.2 || Math.abs(A[2] + (B[2] - A[2]) * t - P[2]) > 0.025) return false;
    }
    return true;
  };
  for (let i = 1; i < points.length; i++) {
    if (!ok(points[i - 1], points[i])) {
      if (i - 1 > a) out.push([points[a], points[i - 1]]);
      a = i;
      continue;
    }
    if (!fits(a, i)) {
      out.push([points[a], points[i - 1]]);
      a = i - 1;
    }
  }
  if (a < points.length - 1) out.push([points[a], points.at(-1)]);
  return out;
}

// src/plan.mjs
var CREDIT = "\xA9 OpenStreetMap contributors, Overture Maps Foundation, \xA9 Mapterhorn";
var away = (p, b) => inside(p, b.ring) ? 0 : Math.min(...b.ring.map((q, i) => toSegment(p, q, b.ring[(i + 1) % b.ring.length])));
var front = (b) => [...b.edges].filter((e) => e.street !== null).sort((x, y) => y.main - x.main || y.L - x.L)[0];
function floor(b, g) {
  const f = front(b), walls = f ? [f] : b.edges, z = walls.flatMap((e) => Array.from({ length: Math.ceil(e.L) + 1 }, (_, i) => {
    const u = Math.min(i, e.L);
    return g.walk([e.a[0] + e.t[0] * u + e.out[0] * 0.15, e.a[1] + e.t[1] * u + e.out[1] * 0.15]);
  })).sort((x, y) => x - y);
  return Math.max(z[Math.floor((z.length - 1) * 0.7)], z.at(-1) - 0.6) + 0.01;
}
function plan(map, { street, cards = {}, edits, roofs: roofs2 = {}, research } = {}) {
  const [w, s, e, n] = map.box, l = layout(applyEdits(map, edits, projector([(w + e) / 2, (s + n) / 2])), { street });
  const near = (p, max) => {
    let best, d = max;
    for (const b of l.buildings) {
      const q = away(p, b);
      if (q < d) {
        d = q;
        best = b;
      }
    }
    return best;
  };
  for (const b of l.buildings) {
    b.kinds = [];
    b.places = [];
    b.number = null;
    if (!b.roofColor && roofs2[b.id]) b.roofColor = roofs2[b.id];
  }
  for (const p of l.places) {
    const b = near(p.at, 4), hours = research?.places?.[p.id]?.hours;
    if (b) {
      b.kinds.push(p.kind);
      b.places.push({ id: p.id, category: p.kind, at: p.at, ...typeof hours === "string" && { hours } });
    }
  }
  for (const n2 of l.numbers) {
    const b = near(n2.at, 4), on = b && front(b)?.street;
    if (b && !b.number && n2.number && (!on || !n2.street || n2.street.toLocaleLowerCase().includes(on.toLocaleLowerCase().replace(/^(ulica|ul\.)\s+/, "")))) b.number = n2.number;
  }
  for (const b of l.buildings) {
    const round2 = b.edges.reduce((s2, e2) => s2 + e2.L, 0), free = b.edges.reduce((s2, e2) => s2 + (e2.free > 2.5 ? e2.L : 0), 0) / round2;
    b.card = checkCard(cards[b.id] ?? {}, b.id);
    b.style = style(b, b.card, front(b)?.L ?? Math.max(...b.edges.map((e2) => e2.L)), area(b.ring), free);
  }
  for (const [k, c] of Object.entries(cards)) if (k.startsWith("street:")) {
    const n2 = k.slice(7).toLocaleLowerCase(), own = l.roads.filter((r) => r.name?.toLocaleLowerCase().includes(n2));
    checkCard(c, k);
    if (!n2 || !own.length) throw new Error(`Card ${k}: there is no such street here`);
    for (const r of own) r.look = c;
  }
  l.ground = terrain(map, l.roads);
  for (const b of l.buildings) b.base = floor(b, l.ground);
  l.buildings.forEach((b, i) => {
    const c = b.style.origin.wall === "guess" && l.buildings.slice(0, i).some((o2) => o2.style.wall === b.style.wall && dist(o2.ring[0], b.ring[0]) < 45);
    if (c) b.style = { ...b.style, wall: style({ ...b, id: `${b.id}#2` }, { ...b.card, style: b.style.style }).wall };
  });
  return l;
}
function collision(b, height) {
  let best = null;
  for (const e of b.edges) {
    const u = b.ring.map((p) => (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1]), v = b.ring.map((p) => (p[0] - e.a[0]) * e.out[0] + (p[1] - e.a[1]) * e.out[1]), r = { u0: Math.min(...u), u1: Math.max(...u), v0: Math.min(...v), v1: Math.max(...v), e };
    r.area = (r.u1 - r.u0) * (r.v1 - r.v0);
    if (!best || r.area < best.area) best = r;
  }
  const box = (e, u0, u1, v0, v1) => {
    const u = (u0 + u1) / 2, v = (v0 + v1) / 2;
    return { at: [e.a[0] + e.t[0] * u + e.out[0] * v, e.a[1] + e.t[1] * u + e.out[1] * v], size: [u1 - u0, height, v1 - v0], turn: Math.atan2(e.t[1], e.t[0]) * 180 / Math.PI };
  };
  if (!b.holes.length && area(b.ring) / best.area > 0.93) return [box(best.e, best.u0, best.u1, best.v0, best.v1)];
  return [...b.edges, ...b.inner].filter((e) => e.L > 0.4).map((e) => box(e, 0, e.L, -0.6, 0));
}
var facade = (b, l, lang) => ({ street: front(b)?.street || "Building", signs: [...new Map(b.kinds.map((q) => [signFor(q, lang), { text: signFor(q, lang), room: roomOf(q), category: q }])).values()].filter((q) => q.text), number: b.number, below: (p) => l.ground.walk(p) - b.base });
function extent(l) {
  const pts = l.buildings.flatMap((b) => b.ring);
  if (!pts.length) throw new Error("No buildings were found here");
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs) - 12, Math.min(...ys) - 12, Math.max(...xs) + 12, Math.max(...ys) + 12];
}

// src/house.mjs
var DEP = 0.24;
var IRON = "#25272a";
var STONE = "#6a6763";
var pane = (r) => {
  const lit = r.next() < 0.13, n = lit ? WINDOWS.dark + Math.floor(r.next() * WINDOWS.lit) : Math.floor(r.next() * WINDOWS.dark);
  return { group: lit ? "lit" : "window", cell: cellAt(WINDOWS, n) };
};
var ramp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
function top(a, b, z, rise) {
  if (rise < 0.03) return [[a, z], [b, z]];
  const n = rise > 0.3 ? 8 : 5, w = (b - a) / 2, R = (w * w + rise * rise) / (2 * rise), c = (a + b) / 2, h = Math.asin(Math.min(1, w / R)), full = rise >= w - 0.01;
  return Array.from({ length: n + 1 }, (_, i) => {
    const q = full ? Math.PI / 2 * (1 - 2 * i / n) : h * (1 - 2 * i / n);
    return [c - (full ? w : R) * Math.sin(q), z - rise + (full ? w * Math.cos(q) : R * Math.cos(q) - (R - rise))];
  });
}
var inset = (line, a, b, w) => {
  const c = (a + b) / 2, k = (b - a - 2 * w) / (b - a);
  return line.map(([u, z]) => [c + (u - c) * k, z - w]);
};
function opening(F, o2, look2, r, { bars = "cross", glass, dep = DEP, clear = false } = {}) {
  const { a, b, z0 } = o2, line = o2.line, zs = line[0][1], p = (u, d2, z) => F.at(u, d2, z), face = (g, q2, c2, s) => F.m.face(g, q2, c2, s), wall = o2.color;
  face("wall", [p(a, 0, z0), p(a, -dep, z0), p(a, -dep, zs), p(a, 0, zs)], wall, [0.9, 0.55, 0.5, 0.85]);
  face("wall", [p(b, -dep, z0), p(b, 0, z0), p(b, 0, zs), p(b, -dep, zs)], wall, [0.55, 0.9, 0.85, 0.5]);
  for (let i = 1; i < line.length; i++) {
    const [u, y] = line[i - 1], [v, z] = line[i];
    face("wall", [p(u, -dep, y), p(v, -dep, z), p(v, 0, z), p(u, 0, y)], wall, [0.42, 0.42, 0.7, 0.7]);
  }
  if (z0 > 0.02) face("wall", [p(a, 0, z0), p(b, 0, z0), p(b, -dep, z0), p(a, -dep, z0)], look2.trim, [0.95, 0.95, 0.7, 0.7]);
  const w = 0.07, fr = look2.frame, d = -dep + 0.04, inn = inset(line, a, b, w), q = (u, z) => p(u, d, z);
  face("trim", [q(a, z0), q(a + w, z0 + w), inn[0].length && q(...inn[0]), q(...line[0])], fr, [0.85, 0.85, 0.75, 0.6]);
  face("trim", [q(b - w, z0 + w), q(b, z0), q(...line.at(-1)), q(...inn.at(-1))], fr, [0.85, 0.85, 0.6, 0.75]);
  face("trim", [q(a, z0), q(b, z0), q(b - w, z0 + w), q(a + w, z0 + w)], fr, 0.9);
  for (let i = 1; i < line.length; i++) face("trim", [q(...inn[i - 1]), q(...inn[i]), q(...line[i]), q(...line[i - 1])], fr, 0.6);
  const gd = d - 0.025, zt = inn[0][1], lo = r.range(0.8, 1.1), flat = [[a + w, z0 + w], [b - w, z0 + w], ...[...inn].reverse()], pts = flat.map(([u, z]) => p(u, gd, z));
  if (clear) face("pane", pts, "#ffffff");
  else if (glass) face("glass", pts, glass, [lo, lo, ...inn.map(() => lo * 0.7)]);
  else {
    const { group, cell: [l, t, e, s] } = pane(r), hi = Math.max(...inn.map((k) => k[1]));
    F.m.face(group, pts, "#ffffff", [lo, lo, ...inn.map(() => lo * 0.75)], flat.map(([u, z]) => [l + (u - a - w) / (b - a - 2 * w) * (e - l), s + (z - z0 - w) / (hi - z0 - w) * (t - s)]));
  }
  const bar = (u0, u1, y0, y1) => F.box("trim", fr, u0, u1, d - 0.02, d + 0.02, y0, y1, "f", 0.88), c = (a + b) / 2, crown2 = Math.max(...inn.map((k) => k[1]));
  if (bars === "cross" || bars === "half") {
    bar(c - 0.035, c + 0.035, z0 + w, crown2);
    if (bars === "cross") {
      const t = z0 + (zt - z0) * 0.72;
      bar(a + w, c - 0.035, t - 0.03, t + 0.03);
      bar(c + 0.035, b - w, t - 0.03, t + 0.03);
    }
  } else if (bars === "side") {
    const u = a + (b - a) * 0.36;
    bar(u - 0.035, u + 0.035, z0 + w, zt);
  }
}
function simple(F, o2, look2, r) {
  const { a, b, z0 } = o2, z1 = o2.line[0][1], d = -0.14, p = (u, e2, z) => F.at(u, e2, z), c = (a + b) / 2;
  F.m.face("wall", [p(a, 0, z0), p(a, d, z0), p(a, d, z1), p(a, 0, z1)], o2.color, 0.65);
  F.m.face("wall", [p(b, d, z0), p(b, 0, z0), p(b, 0, z1), p(b, d, z1)], o2.color, 0.65);
  F.m.face("wall", [p(a, d, z1), p(b, d, z1), p(b, 0, z1), p(a, 0, z1)], o2.color, 0.5);
  F.m.face("trim", [p(a, 0, z0), p(b, 0, z0), p(b, d, z0), p(a, d, z0)], look2.trim, 0.85);
  F.wall("trim", look2.frame, a, b, z0, z1, { d, s0: 0.85, s1: 0.65 });
  const { group, cell: [l, t, e, s] } = pane(r), m = (l + e) / 2;
  F.card(group, "#ffffff", a + 0.08, c - 0.04, z0 + 0.08, z1 - 0.08, [l, t, m, s], { d: d + 0.03, s1: 0.75 });
  F.card(group, "#ffffff", c + 0.04, b - 0.08, z0 + 0.08, z1 - 0.08, [m, t, e, s], { d: d + 0.03, s1: 0.75 });
}
function above(F, o2, z, s1) {
  for (let i = 1; i < o2.line.length; i++) {
    const [u, y] = o2.line[i - 1], [v, x] = o2.line[i];
    if (z - Math.min(x, y) > 4e-3) F.m.face("wall", [F.at(u, 0, y), F.at(v, 0, x), F.at(v, 0, z), F.at(u, 0, z)], o2.color, [1, 1, s1, s1]);
  }
}
function surround(F, o2, c, t, d) {
  const { a, b, z0, line } = o2, zs = line[0][1];
  F.box("trim", c, a - t, a, 0, d, z0, zs, "flr");
  F.box("trim", c, b, b + t, 0, d, z0, zs, "flr");
  const m = (a + b) / 2, k = (b - a + 2 * t) / (b - a), out = line.length === 2 ? [[a - t, line[0][1] + t], [b + t, line[1][1] + t]] : line.map(([u, z]) => [m + (u - m) * k, z + t * (0.25 + 0.75 * Math.min(1, (z - zs) / 0.2))]);
  for (let i = 1; i < line.length; i++) {
    const A = line[i - 1], B = line[i], C = out[i], D = out[i - 1];
    F.m.face("trim", [F.at(A[0], d, A[1]), F.at(B[0], d, B[1]), F.at(C[0], d, C[1]), F.at(D[0], d, D[1])], c, 1);
    F.m.face("trim", [F.at(D[0], d, D[1]), F.at(C[0], d, C[1]), F.at(C[0], 0, C[1]), F.at(D[0], 0, D[1])], c, 0.85);
  }
  if (line.length === 2) {
    F.m.face("trim", [F.at(a - t, d, zs), F.at(a, d, zs), F.at(a - t, d, zs + t)], c, 1);
    F.m.face("trim", [F.at(b, d, zs), F.at(b + t, d, zs), F.at(b + t, d, zs + t)], c, 1);
  }
}
function railing(F, u0, u1, d, z, h = 1, solid = null) {
  if (solid) {
    F.box("trim", solid, u0, u1, d - 0.05, d, z, z + h, "fkt");
    for (const u of [u0, u1 - 0.05]) F.box("trim", solid, u, u + 0.05, 0, d, z, z + h, "lrt");
    return;
  }
  const n = Math.max(2, Math.round((u1 - u0) / 0.17)), k = 0.011;
  const post2 = (u, e) => {
    F.box("trim", IRON, u - k, u + k, e - k, e + k, z, z + h, "flr");
  };
  for (let i = 0; i <= n; i++) post2(u0 + 0.02 + (u1 - u0 - 0.04) * i / n, d - 0.02);
  F.box("trim", IRON, u0, u1, d - 0.05, d + 0.01, z + h, z + h + 0.05, "flrtk");
  F.box("trim", IRON, u0, u1, d - 0.03, d - 0.01, z + 0.1, z + 0.13, "ft");
  for (const u of [u0, u1]) {
    const m = Math.max(1, Math.round(d / 0.2));
    for (let i = 1; i < m; i++) post2(u, d * i / m);
    F.box("trim", IRON, u - 0.03, u + 0.03, 0, d, z + h, z + h + 0.05, "lrt");
  }
}
function balcony(F, look2, a, b, z, low, stone) {
  const u0 = a - 0.42, u1 = b + 0.42;
  F.box("trim", look2.trim, u0, u1, 0, 0.95, z - 0.12, z + 0.02);
  for (const u of [a - 0.2, b + 0.06]) {
    const h = low ? 0.16 : 0.42, p = (x, d, y) => F.at(x, d, y), c = look2.trim;
    for (const [v, s] of [[u, 1], [u + 0.14, 0]]) F.m.face("trim", s ? [p(v, 0, z - 0.12 - h), p(v, 0.62, z - 0.12), p(v, 0, z - 0.12)] : [p(v, 0, z - 0.12 - h), p(v, 0, z - 0.12), p(v, 0.62, z - 0.12)], c, 0.75);
    F.m.face("trim", [p(u, 0, z - 0.12 - h), p(u + 0.14, 0, z - 0.12 - h), p(u + 0.14, 0.62, z - 0.12), p(u, 0.62, z - 0.12)], c, 0.7);
  }
  if (stone) {
    balusters(F, look2.trim, u0, u1, 0.95, z + 0.02, 0.95);
    for (const u of [u0, u1 - 0.14]) F.box("trim", look2.trim, u, u + 0.14, 0, 0.7, z + 0.02, z + 0.97, "lrt");
  } else railing(F, u0, u1, 0.93, z + 0.02);
}
function steps(F, u0, u1) {
  const drop = -F.below((u0 + u1) / 2), n = Math.ceil(drop / 0.17);
  if (drop > 0.07) for (let i = 0; i < n; i++) F.box("wall", "#8a867f", u0, u1, 0, (n - i) * 0.3, -drop - 0.1, -drop * i / n, "flrt", 0.95);
}
var heightOf = (s) => s.groundHeight + s.floorHeight * (s.floors - 1);
function pier(F, c, u0, u1, z0, z1, H, { courses = 0, s = 1 } = {}) {
  const tone = (z) => s * ramp(0.68, 1, z / 1.1) * ramp(0.8, 1, (H - z) / 0.9), cuts = [z0, ...[1.1, H - 0.9].filter((z) => z > z0 + 0.05 && z < z1 - 0.05), z1];
  if (!courses) {
    for (let i = 1; i < cuts.length; i++) F.wall("wall", c, u0, u1, cuts[i - 1], cuts[i], { s0: tone(cuts[i - 1]), s1: tone(cuts[i]) });
    return;
  }
  const n = Math.max(1, Math.round((z1 - z0) / courses)), h = (z1 - z0) / n;
  for (let i = 0; i < n; i++) {
    const y = z0 + i * h;
    F.wall("wall", c, u0, u1, y, y + h - 0.035, { s0: tone(y), s1: tone(y + h) });
    F.wall("wall", c, u0, u1, y + h - 0.035, y + h, { s0: 0.5 * tone(y), s1: 0.62 * tone(y) });
  }
}
function bays(L, s) {
  const w = Array.from({ length: s.bays }, (_, i) => s.wide?.find((b) => b[0] === i)?.[1] ?? 1), k = L / w.reduce((a, b) => a + b, 0), x = [0];
  for (const v of w) x.push(x.at(-1) + v * k);
  return (i) => x[Math.max(0, Math.min(s.bays, i))];
}
function piers(F, c, u0, u1, z0, z1, H, o2) {
  const t = o2?.tint;
  if (!t || t.u1 <= u0 || t.u0 >= u1) return pier(F, c, u0, u1, z0, z1, H, o2);
  const a = Math.max(u0, t.u0), b = Math.min(u1, t.u1);
  if (a - u0 > 2e-3) pier(F, c, u0, a, z0, z1, H, o2);
  pier(F, t.color, a, b, z0, z1, H, o2);
  if (u1 - b > 2e-3) pier(F, c, b, u1, z0, z1, H, o2);
}
function row(F, L, holes, c, z0, z1, H, o2 = {}) {
  F.holes?.push(...holes);
  let u = 0;
  for (const h of holes) {
    piers(F, c, u, h.a, z0, z1, H, o2);
    u = h.b;
    if (h.z0 > z0 + 4e-3) {
      const sill = h.sill !== false, m = Math.max(z0, h.z0 - 0.7);
      if (m > z0 + 0.05) pier(F, h.color, h.a, h.b, z0, m, H);
      F.wall("wall", h.color, h.a, h.b, m, h.z0, { s0: ramp(0.68, 0.98, m / 1.1), s1: sill ? 0.76 : 0.95 });
    }
    const eave = H - 0.9, most = Math.max(...h.line.map((q) => q[1]));
    if (z1 > eave + 0.05 && eave > most + 0.05) {
      above(F, h, eave, 1);
      F.wall("wall", h.color, h.a, h.b, eave, z1, { s1: ramp(0.8, 1, (H - z1) / 0.9) });
    } else above(F, h, z1, ramp(0.8, 1, (H - z1) / 0.9));
  }
  piers(F, c, u, L, z0, z1, H, o2);
}
var hole = (a, b, z0, z1, rise, color, more) => ({ a, b, z0, line: top(a, b, z1, rise), color, ...more });
function shopRoom(F, h, room, r) {
  const deep = Math.max(0.9, Math.min(2.6, (F.deep ?? 3) - 0.5)), { a, b, z0 } = h, zt = h.line[0][1], f = Math.min(z0, 0.05), top2 = zt + 0.25, d0 = -0.24, d1 = -deep, p = (u, d, z) => F.at(u, d, z), [l, t, e, s] = shopCell(room), g = (q2, k, uv) => F.m.face("shop", q2, "#ffffff", k, uv), flip = r.next() < 0.5, [x0, x1] = flip ? [e, l] : [l, e], wide = Math.min(1, (b - a) / 4.5), m0 = x0 + (x1 - x0) * r.range(0, 1 - wide), m1 = m0 + (x1 - x0) * wide, q = (x1 - x0) * 0.3;
  g([p(a, d1, f), p(b, d1, f), p(b, d1, top2), p(a, d1, top2)], [0.8, 0.8, 1, 1], [[m0, s], [m1, s], [m1, t], [m0, t]]);
  g([p(a, d0, f), p(a, d1, f), p(a, d1, top2), p(a, d0, top2)], [0.6, 0.75, 0.9, 0.7], [[x0 + q, s], [x0, s], [x0, t], [x0 + q, t]]);
  g([p(b, d1, f), p(b, d0, f), p(b, d0, top2), p(b, d1, top2)], [0.75, 0.6, 0.7, 0.9], [[x1, s], [x1 - q, s], [x1 - q, t], [x1, t]]);
  const floor2 = s - (s - t) * 0.04;
  g([p(a, d0, f), p(b, d0, f), p(b, d1, f), p(a, d1, f)], [0.8, 0.8, 0.9, 0.9], [[l, floor2], [e, floor2], [e, floor2], [l, floor2]]);
  g([p(a, d1, top2), p(b, d1, top2), p(b, d0, top2), p(a, d0, top2)], 0.85, [[x0, t + (s - t) * 0.07], [x1, t + (s - t) * 0.07], [x1, t], [x0, t]]);
  const y = Math.max(z0, 0.3), c = r.pick(["#8c7a62", "#d6d0c4", "#4a4540"]);
  F.box("trim", c, a + 0.06, b - 0.06, -0.85, -0.27, f, y, "fkt", 0.8);
  const at = (u) => p(u, -0.56, 0), tone = r.pick(["#33363d", "#7a4a3c", "#c8bda8", "#3c5a56", "#a88a5a"]);
  for (let u = a + 0.45; u < b - 0.3; u += room === "clothes" ? r.range(0.75, 1) : r.range(0.32, 0.6)) {
    const o2 = at(u);
    if (room === "clothes") {
      const w = r.pick(["#2c3038", "#8a5a48", "#c9c0b0", "#4a6258", tone]);
      tube(F.m, "trim", "#ddd6c8", o2, 0.05, 0.06, y, y + 0.75, 6);
      tube(F.m, "trim", darker(w, 0.7), o2, 0.15, 0.13, y + 0.42, y + 0.85, 8);
      tube(F.m, "trim", w, o2, 0.12, 0.19, y + 0.85, y + 1.32, 8);
      tube(F.m, "trim", w, o2, 0.19, 0.05, y + 1.32, y + 1.42, 8);
      tube(F.m, "trim", "#ddd6c8", o2, 0.05, 0.09, y + 1.42, y + 1.56, 7);
      tube(F.m, "trim", "#ddd6c8", o2, 0.09, 0.03, y + 1.56, y + 1.68, 7);
    } else if (["tables", "cafe", "flowers"].includes(room)) {
      if (r.next() < 0.6) {
        tube(F.m, "trim", r.pick(["#8a4a30", "#d3ccbd", "#4a5256"]), o2, 0.08, 0.12, y, y + 0.2, 8, true);
        for (let i = 0; i < 9; i++) {
          const x = i * 2.4, k = r.range(0.1, 0.24), v = [o2[0] + Math.cos(x) * k, o2[1] + Math.sin(x) * k, y + r.range(0.32, 0.62)], n = [Math.sin(x) * 0.05, -Math.cos(x) * 0.05];
          for (const w of [1, -1]) F.m.face("trim", [[o2[0] - n[0] * w, o2[1] - n[1] * w, y + 0.2], [o2[0] + n[0] * w, o2[1] + n[1] * w, y + 0.2], v], room === "flowers" && i % 2 ? r.pick(["#c23b4e", "#e3b23c", "#d9d2c4"]) : "#4a6a34", 0.9);
        }
      }
    } else {
      const w = r.range(0.1, 0.2), k = r.range(0.15, 0.42);
      F.box("trim", r.pick(["#a63c2e", "#d0a63a", "#3d6a8c", "#dcd6c8", "#4c7a44", "#22384f", tone]), u - w, u + w, -0.7, -0.44, y, y + k, "flrt");
      if (r.next() < 0.5) F.box("trim", "#e6e0d2", u - w * 0.6, u + w * 0.6, -0.66, -0.48, y + k, y + k + 0.16, "flrt");
    }
  }
}
function shopFront(F, look2, h, r, signs) {
  if (h.door) {
    opening(F, { ...h, z0: 0.02 }, { ...look2, frame: look2.shopFrame }, r, { bars: "none", dep: 0.3, clear: true });
    steps(F, h.a, h.b);
    const u = h.hinge ? h.a + 0.2 : h.b - 0.24;
    F.box("trim", "#9a9c9d", u, u + 0.04, -0.24, -0.19, 0.95, 1.35, "flrt");
    return;
  }
  opening(F, h, { ...look2, frame: look2.shopFrame }, r, { bars: h.b - h.a > 1.9 ? "side" : "none", dep: 0.2, clear: true });
  const zt = h.line[0][1], sign = signs.shift(), text = sign?.text, board = r.pick(["#1f2528", "#21352c", "#4f2023", "#1d2c3f", "#3c342b", "#b9ae94"]);
  const room = sign?.room ?? r.pick(["plain", "clothes", "food", "office", "books"]), span = h.span ?? h, dr = h.door0 ?? { a: h.a, b: h.b };
  F.doors.push({ kind: "shop", u: (dr.a + dr.b) / 2, room, category: sign?.category ?? null });
  shopRoom(F, { ...h, a: span.a, b: span.b }, room, r);
  F.box("trim", board, span.a - 0.05, span.b + 0.05, 0, 0.09, zt + 0.1, zt + 0.6);
  if (text) F.texts.push({ text, at: F.at((span.a + span.b) / 2, 0.1, zt + 0.35), t: F.t, n: F.n, w: span.b - span.a, h: 0.42, dark: board === "#b9ae94" });
  if (r.next() < 0.28) {
    const c = r.pick(["#5f2022", "#2b4436", "#a89c7f", "#2d3e55"]);
    F.slope("trim", c, h.a, h.b, [1.15, zt - 0.42], [0.02, zt + 0.08], 0.02);
    F.box("trim", c, h.a, h.b, 1.13, 1.15, zt - 0.62, zt - 0.42, "fk");
  }
}
function shopHoles(a, b, z1, color, left) {
  if (b - a < 2.3) return [hole(a, b, 0.45, z1, 0, color, { kind: "shop", sill: false })];
  const door = left ? { a, b: a + 1.05 } : { a: b - 1.05, b }, win = left ? { a: a + 1.25, b } : { a, b: b - 1.25 }, D = hole(door.a, door.b, 0, z1, 0, color, { kind: "shop", door: true, hinge: left, sill: false }), W = hole(win.a, win.b, 0.45, z1, 0, color, { kind: "shop", sill: false, span: { a, b }, door0: door });
  return left ? [D, W] : [W, D];
}
function gateway(F, s, look2, h, number) {
  F.doors.push({ kind: "gate", u: (h.a + h.b) / 2 });
  const d = -0.42, { a, b, line } = h, zs = line[0][1], c = (a + b) / 2, p = (u, e, z) => F.at(u, e, z);
  F.m.face("wall", [p(a, 0, 0), p(a, d, 0), p(a, d, zs), p(a, 0, zs)], h.color, [0.65, 0.4, 0.45, 0.8]);
  F.m.face("wall", [p(b, d, 0), p(b, 0, 0), p(b, 0, zs), p(b, d, zs)], h.color, [0.4, 0.65, 0.8, 0.45]);
  for (let i = 1; i < line.length; i++) {
    const [u, y2] = line[i - 1], [v, z] = line[i];
    F.m.face("wall", [p(u, d, y2), p(v, d, z), p(v, 0, z), p(u, 0, y2)], h.color, [0.35, 0.35, 0.65, 0.65]);
  }
  F.m.face("trim", [p(a, d, 0), p(b, d, 0), ...[...line].reverse().map(([u, z]) => p(u, d, z))], s.door, [0.6, 0.6, ...line.map(() => 0.55)]);
  const y = zs - 0.55, dark = darker(s.door, 0.72);
  for (const [u0, u1] of [[a + 0.08, c - 0.04], [c + 0.04, b - 0.08]]) {
    F.box("trim", s.door, u0, u1, d, d + 0.05, 0.06, y, "flrt", 0.95);
    for (const [z0, z1] of [[0.2, 0.85], [0.98, y - 0.12]]) {
      F.wall("trim", dark, u0 + 0.12, u1 - 0.12, z0, z1, { d: d + 0.052, s0: 0.8, s1: 0.6 });
      F.box("trim", s.door, u0 + 0.19, u1 - 0.19, d + 0.05, d + 0.075, z0 + 0.07, z1 - 0.07, "flrtb");
    }
  }
  F.box("trim", s.door, a, b, d, d + 0.08, y, y + 0.08, "ftb");
  F.box("trim", "#8b7a4b", c + 0.09, c + 0.12, d + 0.05, d + 0.11, 1, 1.18, "flr");
  const fan = line.map(([u, z]) => [c + (u - c) * 0.86, y + 0.1 + (z - y - 0.1) * 0.86]);
  F.m.face("glass", [p(c + (a - c) * 0.86, d + 0.012, y + 0.12), p(c + (b - c) * 0.86, d + 0.012, y + 0.12), ...fan.reverse().map(([u, z]) => p(u, d + 0.012, z))], "#20282d", 0.9);
  F.wall("wall", STONE, a, b, 0, 0.05, { d: d + 0.02 });
  if (s.surround) {
    surround(F, h, s.trim, 0.18, 0.09);
    const k = Math.max(...line.map((q) => q[1]));
    F.box("trim", s.trim, c - 0.13, c + 0.13, 0, 0.17, k - 0.06, k + 0.34);
  }
  if (number) {
    const u = b + 0.3;
    F.box("trim", "#1c3c74", u, u + 0.34, 0, 0.02, 2.15, 2.43);
    F.texts.push({ text: number, at: F.at(u + 0.17, 0.03, 2.29), t: F.t, n: F.n, w: 0.3, h: 0.22 });
  }
}
function cornice(F, L, s, H, l = 0, rr = 0) {
  const c = s.trim, lit = s.ornament > 0;
  if (!lit) {
    F.box("trim", c, -l, L + rr, 0, 0.16, H - 0.14, H + 0.04);
    return;
  }
  F.box("trim", c, 0, L, 0, 0.1, H - 0.5, H - 0.4, "fbt");
  F.box("trim", c, -l, L + rr, 0, 0.32, H - 0.18, H - 0.09, "flrb");
  F.box("trim", c, -l, L + rr, 0, 0.46, H - 0.09, H + 0.04);
  const step = s.ornament > 1 ? 0.46 : 0.8;
  for (let u = 0.18; u < L - 0.2; u += step) F.box("trim", c, u, u + 0.15, 0, 0.27, H - 0.36, H - 0.18, "flrb");
}
function quoins(F, L, s, z0, z1) {
  let i = 0;
  for (let z = z0; z < z1 - 0.3; z += 0.4, i++) {
    const w = i % 2 ? 0.34 : 0.52;
    F.box("trim", s.trim, 0, w, 0, 0.035, z, z + 0.36, "frtb");
    F.box("trim", s.trim, L - w, L, 0, 0.035, z, z + 0.36, "fltb");
  }
}
var pipe = (F, u, z0, z1) => {
  F.box("trim", "#6f7376", u, u + 0.1, 0.05, 0.15, z0, z1, "flr");
  for (const z of [1.9, 5.2, 8.5]) if (z < z1) F.box("trim", "#5d6164", u - 0.02, u + 0.12, 0, 0.17, z, z + 0.05, "flrtb");
};
function oriel(F, o2, s, { u0, u1, z0, z1, fh }, r) {
  const D = o2.depth ?? 0.95, m = (u0 + u1) / 2, w = (u1 - u0) / 2, c = o2.wall ?? s.accent ?? s.wall, t = s.trim, k = Math.min(D * 0.8, w * 0.5);
  const foot = o2.shape === "round" ? Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (1 - i / 8);
    return [m + w * Math.cos(a), D * Math.sin(a)];
  }) : o2.shape === "square" ? [[u0, 0], [u0, D], [u1, D], [u1, 0]] : [[u0, 0], [u0 + k, D], [u1 - k, D], [u1, 0]];
  const ring = (e, z) => foot.map(([u, d]) => F.at(m + (u - m) * e, d * e, z)), look2 = { trim: t, frame: s.frame }, floors = Math.max(1, Math.round((z1 - z0) / fh)), h = (z1 - z0) / floors, top2 = o2.roof ?? (o2.shape === "round" ? "#4d5a5c" : s.roofColor);
  for (let i = 1; i < foot.length; i++) {
    const A = F.at(...foot[i - 1], 0), B = F.at(...foot[i], 0), W = Math.hypot(B[0] - A[0], B[1] - A[1]), T2 = [(B[0] - A[0]) / W, (B[1] - A[1]) / W], G = new Side(F.m, { a: A, t: T2, out: [T2[1], -T2[0]] });
    for (let f = 0; f < floors; f++) {
      const z = z0 + f * h, e = o2.glass ? 0.07 : Math.max(0.16, W * 0.16), lo = o2.glass ? 0.35 : 0.8, hi = h - (o2.glass ? 0.2 : 0.45);
      if (W < 0.5) {
        pier(G, c, 0, W, z, z + h, 99);
        continue;
      }
      const q = hole(e, W - e, z + lo, z + hi, 0, c, { sill: false });
      row(G, W, [q], c, z, z + h, 99);
      opening(G, q, look2, r, { dep: 0.12, bars: W > 1.4 ? "cross" : W > 0.8 ? "half" : "none", ...o2.glass && { glass: "#3c5a52" } });
      if (!o2.glass) {
        G.box("trim", t, 0, W, 0, 0.06, z + lo - 0.1, z + lo - 0.02, "fbt");
        if (W > 1) G.box("trim", s.accent ?? t, e, W - e, 0, 0.035, z + 0.2, z + lo - 0.2, "flrtb");
      }
    }
    for (const [z, y, d] of [[z0 - 0.04, z0 + 0.12, 0.08], ...Array.from({ length: floors - 1 }, (_, f) => [z0 + (f + 1) * h - 0.07, z0 + (f + 1) * h + 0.05, 0.05]), [z1 - 0.16, z1 + 0.02, 0.14]]) G.box("trim", t, 0, W, 0, d, z, y, "ftb");
  }
  for (const [e, z, f, y, g, color] of [[0.35, z0 - Math.min(1, D), 1, z0, "trim", t], [1.1, z1, 0.35, z1 + 0.55, "roof", top2]]) {
    const a = ring(e, z), b = ring(f, y);
    for (let i = 1; i < a.length; i++) F.m.face(g, [a[i - 1], a[i], b[i], b[i - 1]], color, g === "trim" ? [0.55, 0.55, 0.75, 0.75] : 0.95);
  }
  F.m.face("roof", ring(0.35, z1 + 0.55), top2);
  F.m.face("trim", ring(0.35, z0 - Math.min(1, D)).reverse(), t, 0.5);
}
function tenement(F, L, s, r, signs, number) {
  const { bays: n, groundHeight: gh, floorHeight: fh, floors, windowWidth: ww, windowHeight: wh } = s, X = bays(L, s), bw = L / n, H = heightOf(s), balc = new Set(s.balconies.map((b) => b.join())), look2 = { trim: s.trim, frame: s.frame, shopFrame: s.shopFrame ?? "#202225" }, accent = s.accent ?? s.trim, round2 = (f) => Array.isArray(s.arches) && s.arches.includes(f), part2 = (k) => ({ u0: X(Math.min(n - 1, k.bay)), u1: X(k.bay + (k.bays ?? 1)) }), mid = s.centre && { ...part2(s.centre), color: s.centre.wall ?? s.wall }, bay = s.oriel && { ...part2(s.oriel), from: Math.min(floors - 1, s.oriel.from ?? 1), to: Math.min(floors - 1, s.oriel.to ?? floors - 1) }, courses = s.ornament > 0 && !s.shops ? 0.42 : s.ornament > 1 ? 0.42 : 0;
  const holes = [];
  for (let i = 0; i < n; ) {
    const gate = i === s.gate, wide = !gate && s.shops && i + 1 < n && i + 1 !== s.gate && bw < 3.4 ? 2 : 1, u0 = X(i), u1 = X(i + wide), c = (u0 + u1) / 2;
    if (gate) {
      const w = Math.min(2.7, (u1 - u0) * 0.86) / 2, z = Math.min(gh - 0.55, 3.7);
      holes.push(hole(c - w, c + w, 0, z, round2(0) ? w : s.arches === true ? Math.min(w, 0.9) : 0.25, s.ground, { kind: "gate" }));
    } else if (s.shops) holes.push(...shopHoles(u0 + 0.3, u1 - 0.3, gh - 0.95, s.ground, i % 2 === 0));
    else {
      const w = Math.min(ww, bw * 0.8) / 2;
      holes.push(hole(c - w, c + w, 1.1, Math.min(gh - 0.55, 1.1 + wh), round2(0) ? w : s.arches === true ? 0.2 : 0, s.ground, { kind: "window" }));
    }
    i += wide;
  }
  row(F, L, holes, s.ground, 0, floors > 1 ? gh : H, floors > 1 ? 99 : H, { courses });
  for (const h of holes) {
    if (h.kind === "gate") {
      gateway(F, s, look2, h, number);
      steps(F, h.a, h.b);
    } else if (h.kind === "shop") shopFront(F, look2, h, r, signs);
    else {
      opening(F, h, look2, r);
      F.box("trim", s.trim, h.a - 0.1, h.b + 0.1, 0, 0.1, h.z0 - 0.09, h.z0);
      if (s.ornament > 1) {
        const c = (h.a + h.b) / 2, z = Math.max(...h.line.map((q) => q[1]));
        F.box("trim", s.trim, c - 0.11, c + 0.11, 0, 0.07, z - 0.02, z + 0.3);
      }
    }
  }
  let u = 0;
  for (const h of [...holes.filter((h2) => h2.kind === "gate"), { a: L + 0 }]) {
    F.box("wall", STONE, u, h.a - (h.b ? 0.2 : 0), 0, 0.06, 0, 0.4, "flrt", 0.8);
    u = h.b + 0.2;
  }
  if (floors > 1) {
    F.box("trim", s.trim, 0, L, 0, 0.15, gh - 0.16, gh);
    if (s.ornament) F.box("trim", s.trim, 0, L, 0, 0.07, gh - 0.28, gh - 0.16, "flrb");
    for (let f = 1; f < floors; f++) {
      const z = gh + fh * (f - 1), last = f === floors - 1, line = [];
      for (let i = 0; i < n; i++) {
        const c = (X(i) + X(i + 1)) / 2, door = balc.has(`${f},${i}`), y = Math.min(z + 0.8 + wh, z + fh - 0.32);
        line.push(hole(c - ww / 2, c + ww / 2, door ? z + 0.04 : z + 0.8, y, round2(f) ? ww / 2 : s.arches === true && (last || f === 1) ? 0.22 : 0, mid && c > mid.u0 && c < mid.u1 ? mid.color : s.wall, { door, i }));
      }
      if (bay && f >= bay.from && f <= bay.to) {
        for (let i = line.length - 1; i >= 0; i--) if (line[i].b > bay.u0 && line[i].a < bay.u1) line.splice(i, 1);
      }
      row(F, L, line, s.wall, z, z + fh, H, { tint: mid });
      for (const h of line) {
        opening(F, h, look2, r);
        const { a, b, i } = h, zt = h.line[0][1], hi = Math.max(...h.line.map((q) => q[1])), c = (a + b) / 2, t = 0.13;
        if (h.door) balcony(F, look2, a, b, z + 0.02, f === 1, s.rail === "stone");
        else {
          F.box("trim", s.trim, a - 0.15, b + 0.15, 0, 0.13, h.z0 - 0.09, h.z0);
          if (s.frieze || s.ornament > 1 && f === 1) F.box("trim", accent, a, b, 0, 0.03, z + 0.18, h.z0 - 0.2, "flrtb");
          if (s.frieze) F.box("trim", accent, c - 0.14, c + 0.14, 0.03, 0.08, z + 0.24, h.z0 - 0.26, "flrtb", 1.04);
        }
        if (s.surround) {
          surround(F, h, s.trim, t, 0.055);
          if (s.heads !== "none" && s.ornament && hi + 0.42 < z + fh && (f === 1 || s.ornament > 1 && !last)) {
            F.box("trim", s.trim, a - t - 0.06, b + t + 0.06, 0, 0.18, hi + 0.26, hi + 0.33);
            F.box("trim", s.trim, a - t, b + t, 0, 0.1, hi + 0.2, hi + 0.26, "flrb");
            for (const q of [a - t, b + t - 0.11]) F.box("trim", s.trim, q, q + 0.11, 0, 0.11, hi - 0.02, hi + 0.2, "flr");
            const up = Math.min(0.42, z + fh - hi - 0.38), all = s.heads === "pointed" || !s.heads && s.ornament > 1 && (i % 2 === 0 || n < 5);
            if (f === 1 && up > 0.18) {
              if (s.heads === "round") lunette(F, s.trim, a - t - 0.1, b + t + 0.1, 0.24, hi + 0.33, up);
              else if (all) F.gable("trim", s.trim, a - t - 0.1, b + t + 0.1, 0, 0.24, hi + 0.33, up);
            }
          } else if (s.ornament) F.box("trim", s.trim, c - 0.08, c + 0.08, 0, 0.09, zt + (h.line.length > 2 ? 0.12 : -0.01), Math.min(hi + 0.26, z + fh));
        }
      }
      if (!last && s.ornament) F.box("trim", s.trim, 0, L, 0, 0.07, z + fh - 0.08, z + fh);
    }
    if (s.bands) for (let f = 1; f < floors; f++) for (const k of [0.3, 0.62]) {
      const z = gh + fh * (f - 1) + fh * k;
      let u2 = 0;
      for (const h of [...F.holes.filter((h2) => h2.i !== void 0 && h2.z0 < z && h2.line[0][1] > z), ...bay && f >= bay.from && f <= bay.to ? [{ a: bay.u0, b: bay.u1 }] : [], { a: L + 0.2 }].sort((p, q) => p.a - q.a)) {
        F.box("trim", accent, u2, h.a - 0.2, 0, 0.012, z, z + 0.16, "f");
        u2 = h.b + 0.2;
      }
    }
    if (mid) for (const u2 of [mid.u0, mid.u1]) {
      const a = Math.max(0, Math.min(L - 0.36, u2 - 0.18));
      F.box("trim", s.trim, a, a + 0.36, 0, 0.1, gh, H - 0.5, "flr");
      F.box("trim", s.trim, a - 0.05, a + 0.41, 0, 0.15, H - 0.78, H - 0.5, "flrb");
    }
    if (bay) {
      const z0 = gh + fh * (bay.from - 1), z1 = Math.min(gh + fh * bay.to, H - 0.55);
      F.holes.push({ a: bay.u0, b: bay.u1, z0, line: [[bay.u0, z1], [bay.u1, z1]], sill: false });
      oriel(F, s.oriel, s, { u0: bay.u0 + 0.12, u1: bay.u1 - 0.12, z0, z1, fh }, r);
    }
    if (s.frieze) {
      const z0 = Math.max(...F.holes.filter((h) => h.i !== void 0).map((h) => Math.max(...h.line.map((q) => q[1])))) + 0.2;
      if (H - 0.52 - z0 > 0.12) {
        F.box("trim", accent, 0, L, 0, 0.03, z0, H - 0.52, "fbt");
        for (let i = 0; i <= n; i++) {
          const u2 = Math.max(0.05, Math.min(L - 0.45, X(i) - 0.2));
          F.box("trim", s.trim, u2, u2 + 0.4, 0, 0.09, z0, H - 0.52, "flrb");
        }
      }
    }
    if (s.ornament > 1 && L > 8) quoins(F, L, s, gh + 0.05, H - 0.55);
  }
  cornice(F, L, s, H);
  pipe(F, L - 0.22, 0.1, H - 0.18);
  attic(F, L, s, H);
}
function attic(F, L, s, H, far = false) {
  const X = bays(L, s), k = s.crown, u0 = k && X(Math.min(s.bays - 1, k.bay)), u1 = k && X(k.bay + (k.bays ?? 1));
  if (s.balustrade) {
    for (const [a, b] of k ? [[0, u0], [u1, L]] : [[0, L]]) if (b - a > 0.7) {
      if (far) F.box("trim", s.trim, a, b, 0.05, 0.3, H + 0.04, H + 0.84, "flrtk");
      else balusters(F, s.trim, a, b, 0.32, H + 0.04);
    }
  }
  if (k) crown(F, k, { u0, u1, z: H + 0.04, wall: s.wall, trim: s.accent ?? s.trim, far });
}
function panel(F, L, s, r, signs, number) {
  const { floors, floorHeight: fh, groundHeight: gh } = s, n = Math.max(1, Math.round(L / 3)), bw = L / n, H = heightOf(s), look2 = { trim: s.trim, frame: s.frame }, loggia = (i) => L > 9 && i % 4 === 1, entry = (i) => L > 9 && i % 8 === 3, accent = s.ground;
  for (let f = 0; f < floors; f++) {
    const z = f ? gh + fh * (f - 1) : 0, h = f ? fh : gh, line = [];
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * bw;
      if (!f && entry(i)) line.push(hole(c - 0.8, c + 0.8, 0, 2.3, 0, s.wall, { kind: "entry" }));
      else if (f && loggia(i)) line.push(hole(c - 1.1, c + 1.1, z + 0.02, z + 2.25, 0, s.wall, { kind: "loggia", sill: false }));
      else {
        const w = Math.min(entry(i) ? 0.45 : s.windowWidth / 2, bw * 0.42);
        line.push(hole(c - w, c + w, z + 0.88, z + 0.88 + Math.min(s.windowHeight, h - 1.2), 0, s.wall, {}));
      }
    }
    row(F, L, line, s.wall, z, z + h, H);
    for (const q of line) {
      if (q.kind === "entry") {
        F.doors.push({ kind: "door", u: (q.a + q.b) / 2 });
        steps(F, q.a - 0.2, q.b + 0.2);
        opening(F, q, { ...look2, frame: s.door }, r, { bars: "half", glass: "#2b3338" });
        F.box("trim", s.trim, q.a - 0.5, q.b + 0.5, 0, 1.4, 2.55, 2.7);
        if (number) F.texts.push({ text: number, at: F.at(q.b + 0.4, 0.01, 2.1), t: F.t, n: F.n, w: 0.4, h: 0.3, dark: true });
      } else {
        opening(F, q, look2, r, { bars: q.kind ? "side" : "half" });
        if (q.kind) {
          F.box("trim", s.trim, q.a - 0.1, q.b + 0.1, 0, 1.05, z - 0.1, z + 0.02);
          railing(F, q.a - 0.1, q.b + 0.1, 1.05, z + 0.02, 1, r.next() < 0.85 ? accent : darker(accent, 0.8));
        } else F.box("trim", "#8d9092", q.a - 0.05, q.b + 0.05, 0, 0.06, q.z0 - 0.04, q.z0, "fltb");
      }
    }
    if (f) F.wall("wall", s.wall, 0, L, z - 0.018, z + 0.018, { d: 4e-3, s0: 0.45, s1: 0.55 });
  }
  for (let i = 1; i < n; i++) F.wall("wall", s.wall, i * bw - 0.015, i * bw + 0.015, 0.3, H - 0.1, { d: 4e-3, s0: 0.5, s1: 0.5 });
  F.box("wall", STONE, 0, L, 0, 0.04, 0, 0.35, "fltr", 0.85);
  F.box("trim", "#7b7f82", 0, L, 0, 0.08, H - 0.05, H + 0.12);
}
function modern(F, L, s, r, signs, number) {
  const { floors, floorHeight: fh, groundHeight: gh } = s, n = Math.max(1, Math.round(L / 3.2)), bw = L / n, H = heightOf(s), look2 = { trim: s.trim, frame: s.frame, shopFrame: "#1d2023" };
  for (let f = 0; f < floors; f++) {
    const z = f ? gh + fh * (f - 1) : 0, h = f ? fh : gh, line = [], m = (i) => f ? 0.2 : i === Math.floor(n / 2) ? 0.5 : 0.2;
    for (let i = 0; i < n; i++) line.push(...f ? [hole(i * bw + m(i), (i + 1) * bw - m(i), z + 0.55, z + h - 0.3, 0, s.wall, { sill: false })] : shopHoles(i * bw + m(i), (i + 1) * bw - m(i), h - 0.95, s.wall, i % 2 === 0));
    row(F, L, line, s.wall, z, z + h, H);
    for (const q of line) if (f) {
      opening(F, q, look2, r, { bars: "half", dep: 0.3 });
      F.box("trim", s.trim, q.a, q.b, 0, 0.05, q.z0 - 0.05, q.z0, "ftb");
    } else shopFront(F, look2, q, r, signs);
    if (f) F.box("trim", s.trim, 0, L, 0, 0.06, z - 0.12, z + 0.08);
  }
  if (number) F.texts.push({ text: number, at: F.at(0.6, 0.02, 2.3), t: F.t, n: F.n, w: 0.4, h: 0.3 });
  F.box("trim", s.trim, 0, L, 0, 0.1, H - 0.08, H + 0.18);
}
function cottage(F, L, s, r, signs, number) {
  const n = Math.max(1, Math.round(L / 3.1)), bw = L / n, H = heightOf(s), door = Math.floor(n / 2), look2 = { trim: s.trim, frame: s.frame };
  for (let f = 0; f < s.floors; f++) {
    const z = f ? s.groundHeight + s.floorHeight * (f - 1) : 0, h = f ? s.floorHeight : s.groundHeight, line = [];
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * bw, d = !f && i === door, w = d ? 0.52 : Math.min(s.windowWidth / 2, bw * 0.4);
      line.push(hole(c - w, c + w, d ? 0.16 : z + 0.95, d ? 2.3 : z + 0.95 + Math.min(1.4, h - 1.3), 0, s.wall, { d }));
    }
    row(F, L, line, s.wall, z, z + h, H);
    for (const q of line) {
      if (q.d) {
        F.doors.push({ kind: "door", u: (q.a + q.b) / 2 });
        steps(F, q.a - 0.3, q.b + 0.3);
        opening(F, q, { ...look2, frame: s.door }, r, { bars: "none", glass: darker(s.door, 0.8) });
        F.box("wall", STONE, q.a - 0.3, q.b + 0.3, 0, 0.9, 0, 0.15);
        F.slope("roof", s.roofColor, q.a - 0.4, q.b + 0.4, [1.1, 2.45], [0, 2.85], 0.06);
        if (number) F.texts.push({ text: number, at: F.at(q.b + 0.35, 0.01, 1.8), t: F.t, n: F.n, w: 0.35, h: 0.28, dark: true });
      } else {
        opening(F, q, look2, r, { bars: "half" });
        F.box("trim", s.trim, q.a - 0.08, q.b + 0.08, 0, 0.12, q.z0 - 0.06, q.z0);
        surround(F, q, s.trim, 0.09, 0.03);
      }
    }
  }
  F.box("wall", STONE, 0, L, 0, 0.04, 0, 0.35, "flrt", 0.85);
  F.box("trim", "#5f6366", -0.3, L + 0.3, 0.32, 0.44, H - 0.06, H + 0.04, "flrb");
}
function shed(F, L, s, r) {
  const H = heightOf(s), n = Math.max(1, Math.floor(L / 3.2)), bw = L / n, line = [];
  if (L > 3) for (let i = 0; i < n; i++) {
    const c = (i + 0.5) * bw;
    line.push(hole(c - 1.2, c + 1.2, 0, Math.min(2.4, H - 0.3), 0, s.wall, {}));
  }
  row(F, L, line, s.wall, 0, H, H);
  for (const q of line) {
    F.doors.push({ kind: "door", u: (q.a + q.b) / 2 });
    const p = (u, z2) => F.at(u, -0.12, z2), z = q.line[0][1];
    F.m.face("trim", [p(q.a, 0), p(q.b, 0), p(q.b, z), p(q.a, z)], s.door, [0.7, 0.7, 0.95, 0.95]);
    for (let y = 0.5; y < z - 0.2; y += 0.5) F.wall("trim", s.door, q.a, q.b, y, y + 0.03, { d: -0.115, s0: 0.5, s1: 0.5 });
    for (const u of [q.a, q.b]) F.m.face("wall", u === q.a ? [F.at(u, 0, 0), F.at(u, -0.12, 0), F.at(u, -0.12, z), F.at(u, 0, z)] : [F.at(u, -0.12, 0), F.at(u, 0, 0), F.at(u, 0, z), F.at(u, -0.12, z)], s.wall, 0.6);
  }
  F.box("trim", s.trim, 0, L, 0, 0.12, H - 0.1, H + 0.06);
}
function plain(F, L, s, r) {
  const H = heightOf(s), n = Math.max(1, Math.floor(L / 3.4)), bw = L / n, w = Math.min(1.1, s.windowWidth, L * 0.5) / 2, look2 = { trim: s.trim, frame: s.frame };
  for (let f = 0; f < s.floors; f++) {
    const z = f ? s.groundHeight + s.floorHeight * (f - 1) : 0, h = f ? s.floorHeight : s.groundHeight, line = [];
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * bw;
      line.push(hole(c - w, c + w, z + 0.95, z + 0.95 + Math.min(1.5, h - 1.3), 0, s.wall, {}));
    }
    row(F, L, line, s.wall, z, z + h, H);
    for (const q of line) simple(F, q, look2, r);
  }
  F.box("trim", s.trim, 0, L, 0, 0.12, H - 0.08, H + 0.04, "flrb");
}
function distant(F, L, s, r) {
  const H = heightOf(s), shop = s.shops && F.street, n = Math.max(1, Math.min(60, F.street ? Math.round(s.bays * L / F.front) : Math.floor(L / 3.2))), bw = L / n, w = Math.min(1.1, s.windowWidth, bw * 0.7) / 2, h = Math.min(1.9, s.windowHeight), gh = s.floors > 1 ? s.groundHeight : H;
  if (F.street) {
    pier(F, s.ground, 0, L, 0, gh, 99);
    if (gh < H) pier(F, s.wall, 0, L, gh, H, H);
  } else pier(F, s.wall, 0, L, 0, H, H);
  for (let f = 0; f < s.floors; f++) for (let i = 0; i < n; i++) {
    const z = (f ? s.groundHeight + s.floorHeight * (f - 1) : 0) + (F.street ? 0.8 : 0.95), c = (i + 0.5) * bw;
    if (!f && shop) {
      const [l, t, e, v] = shopCell(r.pick(["plain", "clothes", "food", "office"])), k = (e - l) * 0.55, x = l + (e - l - k) * r.next();
      F.card("shop", "#ffffff", c - bw / 2 + 0.25, c + bw / 2 - 0.25, 0.45, gh - 0.95, [x, t, x + k, v], { d: 0.04, s0: 0.5, s1: 0.4 });
      continue;
    }
    F.wall("trim", F.street && s.surround ? s.trim : s.frame, c - w - 0.1, c + w + 0.1, z - 0.1, z + h + 0.1, { d: 0.02, s0: 0.95, s1: 0.85 });
    const q = pane(r);
    F.card(q.group, "#ffffff", c - w, c + w, z, z + h, q.cell, { d: 0.04, s1: 0.75 });
  }
  F.box("trim", s.trim, 0, L, 0, F.street && s.ornament ? 0.4 : 0.12, H - 0.12, H + 0.04, "flrb");
  if (F.main) attic(F, L, s, H, true);
}
function depthOf(b, e) {
  const p = [e.a[0] + e.t[0] * e.L / 2 - e.out[0] * 0.2, e.a[1] + e.t[1] * e.L / 2 - e.out[1] * 0.2];
  let d = 0;
  while (d < 40 && inside([p[0] - e.out[0] * d, p[1] - e.out[1] * d], b.ring)) d += 0.25;
  return d;
}
function roof(F, b, L, s, r, depth) {
  const H = heightOf(s), flat = s.roof === "flat" || L < 4;
  F.m.flat("cap", b.ring, b.holes, H + 0.04, flat ? "#4b4c4f" : "#63676a");
  if (flat) {
    for (const e of [...b.edges, ...b.inner]) {
      const G = new Side(F.m, e);
      G.box("trim", s.trim, 0, e.L, -0.22, 0, H + 0.04, H + 0.42, "fkt");
    }
    for (let q = 0, k = L > 9 ? 1 + Math.floor(r.next() * 3) : 0; q < k; q++) {
      const u = 1.5 + r.next() * (L - 4), d = -Math.min(depth - 2, 2 + r.next() * 5);
      if (d < -1.5) {
        F.box("cap", "#7c7f80", u, u + 1.1, d - 0.8, d, H + 0.04, H + 1 + r.next(), "flrtk");
        F.box("trim", "#8a8e90", u + 1.8, u + 2, d - 0.2, d, H + 0.04, H + 1.5, "flrtk");
      }
    }
    return;
  }
  const gable = depth < 17, run = gable ? depth / 2 : 4.2, h = gable ? Math.min(4.6, run * 0.66) : 2.6, over = s.style === "house" ? 0.45 : 0.5, side2 = s.style === "house" ? 0.35 : 0.04, z = H + 0.05, fall = h / run * over, c = s.roofColor, back2 = gable ? depth : 2 * run;
  F.slope("roof", c, -side2, L + side2, [over, z - (s.style === "house" ? fall : 0)], [-run, H + h], 0.12);
  F.slope("roof", c, -side2, L + side2, [-back2 - 0.35, z - (s.style === "house" ? fall : 0)], [-run, H + h], 0.12, true);
  const p = (u, d, q) => F.at(u, d, q), end = [-back2, H];
  for (const u of [0, L]) {
    const q = [p(u, 0, H), p(u, -run, H + h - 0.1), p(u, ...end)];
    F.m.face("wall", u ? [q[0], q[2], q[1]] : [q[0], q[1], q[2]], s.wall, [0.85, 0.95, 0.85]);
  }
  F.box("roof", darker(c, 0.85), -side2, L + side2, -run - 0.13, -run + 0.13, H + h - 0.06, H + h + 0.09, "flrtk");
  if (s.dormers && L > 9 && run > 3) {
    const n = Math.floor(L / 5);
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * L / n, d1 = -0.9, y = H + 0.05 + h * 0.9 / run + 0.05, k = 0.62, end2 = -run * 0.85, q = hole(m - 0.4, m + 0.4, y + 0.2, y + 1.15, 0, s.wall, {}), G = new Side(F.m, { a: p(0, d1, 0), t: F.t, out: F.n });
      G.wall("wall", s.wall, m - k, q.a, y - 0.3, y + 1.3);
      G.wall("wall", s.wall, q.b, m + k, y - 0.3, y + 1.3);
      G.wall("wall", s.wall, q.a, q.b, y - 0.3, q.z0);
      G.wall("wall", s.wall, q.a, q.b, y + 1.15, y + 1.3);
      opening(G, q, { trim: s.trim, frame: s.frame }, r, { bars: "half", dep: 0.1 });
      F.box("wall", s.wall, m - k, m + k, end2, d1, y - 0.3, y + 1.3, "lr", 0.85);
      F.gable("roof", c, m - k - 0.12, m + k + 0.12, end2 - 0.4, d1 + 0.18, y + 1.3, 0.48);
    }
  }
  for (let q = 0, k = 1 + Math.floor(r.next() * 2); q < k; q++) {
    const u = 0.8 + r.next() * Math.max(0.1, L - 2.6), t = H + h + 0.9 + r.next() * 0.5;
    F.box("wall", "#74443a", u, u + 0.9, -run - 1, -run - 0.4, H + h * 0.5, t, "flrk", 0.9);
    F.box("trim", "#77736d", u - 0.07, u + 0.97, -run - 1.07, -run - 0.33, t, t + 0.1, "flrtkb");
    for (const v of [0.12, 0.52]) F.box("trim", "#8a4b3a", u + v, u + v + 0.24, -run - 0.82, -run - 0.58, t + 0.1, t + 0.42, "flrtk");
  }
}
function weather(F, L, s, r, front2) {
  const wear = s.condition ?? 1, H = heightOf(s), D = 7e-3, free = (a, b, z0, z1) => a > 0.05 && b < L - 0.05 && z0 >= 0 && z1 < H && !F.holes.some((h2) => h2.a < b && h2.b > a && h2.z0 < z1 && Math.max(...h2.line.map((q) => q[1])) > z0), put = (kind, a, b, z0, z1, k = 1) => F.card("mark", "#ffffff", a, b, z0, z1, markCell(kind, r), { d: D, s0: k, s1: k });
  if (!wear || !F.holes.length) return;
  for (const h2 of F.holes) if (h2.z0 > 1 && h2.sill !== false && r.next() < 0.3 + 0.3 * wear) {
    const l = r.range(0.45, 0.7) * wear, z = h2.z0 - 0.08;
    put("streak", h2.a - 0.12, h2.b + 0.12, Math.max(0.05, z - l - 0.3), z);
  }
  const n = Math.max(1, Math.round(L / 2.2)), w = L / n, h = 0.35 + 0.35 * wear;
  for (let i = 0; i < n; i++) if (free(Math.max(0.06, i * w), Math.min(L - 0.06, (i + 1) * w), 0.01, h)) put("splash", i * w, (i + 1) * w, 5e-3, h);
  for (let i = 0; i < Math.ceil(L * s.floors * wear / 22); i++) {
    const k = r.next() < 0.45 ? "damp" : r.next() < 0.5 ? "crack" : "bare", q = k === "damp" ? r.range(0.9, 2) : r.range(0.5, 1.1), u = r.range(0.2, Math.max(0.3, L - q - 0.2)), z = r.next() < 0.6 ? r.range(0.05, 1.4) : r.range(0.3, H - q - 0.8);
    if ((k !== "bare" || wear > 1 && s.wallMaterial === "plaster") && free(u, u + q, z, z + q)) put(k, u, u + q, z, z + q);
  }
  for (let i = 0, k = front2 ? 0.12 * wear : 0.35 * wear; i < Math.ceil(L / 8); i++) if (r.next() < k) {
    const post2 = front2 && r.next() < 0.5, q = post2 ? 1.1 : r.range(1.1, 1.9), z = post2 ? 1 : r.range(0.5, 0.9), u = r.range(0.1, Math.max(0.2, L - q - 0.1));
    if (free(u, u + q, z, z + q * (post2 ? 1 : 0.7))) put(post2 ? "posters" : "tag", u, u + q, z, z + q * (post2 ? 1 : 0.7));
  }
}
var KIND = { tenement, panel, modern, house: cottage, shed };
function house(b, s, { signs = [], number = null, below = () => 0, far = b.far } = {}) {
  const m = new Mesh(), texts = [], doors = [], r = dice(`${b.id}/parts`), fronts = b.edges.filter((e2) => e2.street !== null).sort((x, y) => y.main - x.main || y.L - x.L), main2 = fronts[0], H = heightOf(s);
  const side2 = (e2) => {
    const F = new Side(m, e2);
    F.texts = texts;
    F.holes = [];
    F.doors = [];
    F.deep = 3;
    F.below = (u) => below([e2.a[0] + e2.t[0] * u + e2.out[0] * 0.15, e2.a[1] + e2.t[1] * u + e2.out[1] * 0.15]);
    return F;
  };
  for (const e2 of b.edges) {
    if (far) {
      const F2 = side2(e2);
      F2.street = e2.street !== null && !b.far;
      F2.front = main2?.L ?? e2.L;
      F2.main = e2 === main2 && !b.far;
      if ((F2.street || e2.free > 2.5) && e2.L > 2) distant(F2, e2.L, s, r);
      else pier(F2, s.wall, 0, e2.L, 0, H, H);
      continue;
    }
    const F = side2(e2), around = ["house", "panel"].includes(s.style) && e2.free > 2.5 && e2.L > 3;
    if (e2 === main2 || around || e2.street !== null && e2.L >= 1.8) {
      const q = e2 === main2 ? s : { ...s, bays: Math.max(1, Math.round(s.bays * e2.L / (main2?.L ?? e2.L))), gate: -1, balconies: [], oriel: null, crown: null, centre: null, shops: s.shops && e2.street !== null };
      q.windowWidth = Math.min(s.windowWidth, e2.L / q.bays * 0.8);
      if (e2 !== main2) q.wide = null;
      F.deep = depthOf(b, e2);
      KIND[s.style](F, e2.L, q, r, e2 === main2 ? [...signs] : [], e2 === main2 ? number : null);
      for (const d of F.doors) doors.push({ ...d, at: F.at(d.u, 0, 0), n: F.n });
      weather(F, e2.L, q, dice(`${b.id}/wear${b.edges.indexOf(e2)}`), true);
    } else if (e2.free > 3 && e2.L > 2.4 && s.style !== "shed") {
      plain(F, e2.L, s, r);
      weather(F, e2.L, s, dice(`${b.id}/wear${b.edges.indexOf(e2)}`), false);
    } else pier(F, s.wall, 0, e2.L, 0, H, H);
  }
  for (const e2 of b.inner) e2.L > 2.4 && e2.free > 3 && !far ? plain(side2(e2), e2.L, s, r) : pier(side2(e2), s.wall, 0, e2.L, 0, H, H);
  for (const e2 of [...b.edges, ...b.inner]) {
    const F = side2(e2), n = Math.ceil(e2.L / 4);
    for (let i = 0; i < n; i++) {
      const u = e2.L * i / n, v = e2.L * (i + 1) / n, y = F.below(u), z = F.below(v);
      if (Math.min(y, z) < -0.02) m.face("wall", [F.at(u, 0.01, Math.min(0, y) - 0.25), F.at(v, 0.01, Math.min(0, z) - 0.25), F.at(v, 0.01, 0.02), F.at(u, 0.01, 0.02)], STONE, [0.7, 0.7, 0.95, 0.95]);
    }
  }
  const e = main2 ?? [...b.edges].sort((x, y) => y.L - x.L)[0];
  roof(side2(e), b, e.L, far ? { ...s, dormers: false } : s, dice(`${b.id}/roof`), depthOf(b, e));
  if (far) m.merge("trim", "wall");
  return { mesh: m, texts, doors, height: H };
}

// src/street.mjs
var import_polygon_clipping = __toESM(require_polygon_clipping_cjs(), 1);

// src/things.mjs
var o = [0, 0];
var I = "#26292c";
var side = (m) => new Side(m, { a: [0, 0], t: [1, 0], out: [0, -1] });
var CARS = [
  { long: 4.15, half: 0.88, hood: 0.94, belt: 0.98, roof: 1.47, front: 0.98, a: 0.32, b: -1.55, back: -1.98, tail: 1, wheel: 0.315, axle: [1.28, -1.28] },
  { long: 4.68, half: 0.91, hood: 0.92, belt: 0.97, roof: 1.45, front: 1, a: 0.3, b: -1.05, back: -1.75, tail: 1.03, wheel: 0.33, axle: [1.42, -1.38] },
  { long: 4.9, half: 0.95, hood: 1.16, belt: 1.2, roof: 1.92, front: 1.42, a: 0.86, b: -2.28, back: -2.42, tail: 1.2, wheel: 0.34, axle: [1.55, -1.5] }
];
var PAINT = ["#7d8286", "#1d2023", "#b9bcbd", "#5a1f22", "#22364f", "#d8d8d4"];
var mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
function car(m, c, paint, far) {
  const e = c.long / 2, F = side(m), top2 = (x) => x > c.front ? mix(c.hood, c.hood - 0.2, ((x - c.front) / (e - c.front)) ** 2.2) : x < c.back ? mix(c.tail, c.tail - 0.08, (c.back - x) / (e + c.back)) : c.belt, half2 = (x) => c.half * (1 - 0.13 * Math.max(0, (Math.abs(x) - e + 0.75) / 0.75) ** 2), low = (x) => 0.2 + 0.12 * Math.max(0, (Math.abs(x) - e + 0.6) / 0.6);
  const n = far ? 6 : 18, rows = Array.from({ length: n + 1 }, (_, i) => {
    const x = -e + c.long * i / n, w = half2(x), t = top2(x), b = low(x);
    return [[x, -w * 0.9, b], [x, -w, b + 0.16], [x, -w * 1.005, (b + t) / 2 + 0.05], [x, -w * 0.985, t - 0.1], [x, -w * 0.93, t - 0.02], [x, -w * 0.6, t + 0.025], [x, 0, t + 0.035], [x, w * 0.6, t + 0.025], [x, w * 0.93, t - 0.02], [x, w * 0.985, t - 0.1], [x, w * 1.005, (b + t) / 2 + 0.05], [x, w, b + 0.16], [x, w * 0.9, b]];
  });
  m.skin("carpaint", rows.map((r) => [...r].reverse()), paint, (p) => mix(0.55, 1, (p[2] - 0.2) / 0.45));
  for (const [r, f] of [[rows[0], 1], [rows.at(-1), 0]]) {
    const q = f ? [...r].reverse() : r;
    m.face("carpaint", q, paint, q.map((p) => mix(0.55, 0.95, (p[2] - 0.2) / 0.45)));
  }
  const w0 = c.half * 0.93, w1 = c.half * 0.74, z0 = c.belt - 0.03, z1 = c.roof - 0.05, S = (x, z, s) => [x, s * mix(w0, w1, (z - z0) / (z1 - z0)), z];
  const roof2 = Array.from({ length: far ? 2 : 5 }, (_, i, k = far ? 1 : 4) => {
    const x = mix(c.b, c.a, i / k), d = Math.abs(i / k - 0.5) * 2, z = z1 + 0.05 - 0.035 * d * d;
    return [[x, w1, z1], [x, w1 * 0.86, z - 5e-3], [x, 0, z + 0.02], [x, -w1 * 0.86, z - 5e-3], [x, -w1, z1]];
  });
  m.skin("carpaint", roof2, paint);
  const G = "#14181b", D = "#1a1c1e";
  for (const s of [1, -1]) {
    const q = (pts, g, col, k, out = 0) => {
      const P = pts.map(([x, z]) => {
        const p = S(x, z, s);
        return [p[0], p[1] + s * out, p[2] + out * 0.3];
      });
      m.face(g, s > 0 ? [...P].reverse() : P, col, k);
    };
    q([[c.back, z0], [c.front, z0], [c.a, z1], [c.b, z1]], "carpaint", paint, 0.92);
    const y0 = z0 + 0.06, y1 = z1 - 0.045, L = (x, z) => mix(c.front, c.a, (z - z0) / (z1 - z0)) - x, R = (x, z) => mix(c.back, c.b, (z - z0) / (z1 - z0)) + x, mid = (c.a + c.b) / 2 + 0.12;
    q([[mid + 0.04, y0], [L(0.16, y0), y0], [L(0.1, y1), y1], [mid + 0.04, y1]], "glass", G, [0.8, 0.8, 1.2, 1.2], 8e-3);
    if (c !== CARS[2]) q([[R(0.3, y0), y0], [mid - 0.04, y0], [mid - 0.04, y1], [R(0.16, y1), y1]], "glass", G, [0.8, 0.8, 1.2, 1.2], 8e-3);
    for (const x of c.axle) {
      const r = c.wheel, k = far ? 8 : 16, y = s * (half2(x) + 0.012), ring = (rad, d, z = r) => Array.from({ length: k }, (_, i) => [x + rad * Math.cos(6.2832 * i / k), y + s * d, z + rad * Math.sin(6.2832 * i / k)]), put = (pts, g, col, sh = 1) => m.face(g, s > 0 ? [...pts].reverse() : pts, col, sh);
      put(ring(r + 0.055, -2e-3).map((p) => [p[0], p[1], Math.max(p[2], 0.2)]), "carpaint", "#08090a", 1);
      put(ring(r, 4e-3), "cloth", "#15161a", 1);
      put(ring(r * 0.66, 0.012), "carpaint", "#5c6064", 0.6);
      if (!far) {
        for (let i = 0; i < 5; i++) {
          const a = i * 6.2832 / 5 + 0.3, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], P = (l, t) => [x + (u[0] * l + v[0] * t) * r, y + s * 0.02, r + (u[1] * l + v[1] * t) * r];
          put([P(0.08, -0.09), P(0.64, -0.06), P(0.64, 0.06), P(0.08, 0.09)], "carpaint", "#a3a7aa");
        }
      }
    }
    if (far) continue;
    const Y = (x) => half2(x) * 1.006 + 4e-3, line = (x0, z00, x1, z11, t = 7e-3, col = D) => {
      const P = [[x0 - t, z00], [x0 + t, z00], [x1 + t, z11], [x1 - t, z11]].map(([x, z]) => [x, s * Y(x), z]);
      m.face("carpaint", s > 0 ? [...P].reverse() : P, col);
    };
    const door = (c.a + c.b) / 2 + 0.12;
    line(c.front - 0.18, 0.4, c.front - 0.12, c.belt - 0.12);
    line(door, 0.36, door, c.belt - 0.12);
    if (c !== CARS[2]) line(c.back + 0.45, 0.62, c.back + 0.32, c.belt - 0.12);
    for (const x of [door + 0.2, c.back + 0.62]) {
      const P = [[x - 0.1, c.belt - 0.2], [x + 0.1, c.belt - 0.2], [x + 0.1, c.belt - 0.17], [x - 0.1, c.belt - 0.17]].map(([a, z]) => [a, s * (Y(a) + 0.012), z]);
      m.face("carpaint", s > 0 ? [...P].reverse() : P, darker(paint, 0.8));
    }
    const sill = [[-e + 0.55, 0.25], [e - 0.6, 0.25], [e - 0.6, 0.36], [-e + 0.55, 0.36]].map(([x, z]) => [x, s * Y(x), z]);
    m.face("carpaint", s > 0 ? [...sill].reverse() : sill, D, 0.9);
    const mx = c.front - 0.2, my = c.half + 0.02;
    F.box("carpaint", paint, mx - 0.09, mx + 0.07, s > 0 ? -my - 0.17 : my - 0.03, s > 0 ? -my + 0.03 : my + 0.17, c.belt + 0.02, c.belt + 0.15, "flrtbk");
  }
  const screen = (x0, x1, z00, fwd) => {
    const P = [[x0, -w0 * 0.93, z00], [x0, w0 * 0.93, z00], [x1, w1 * 0.93, z1 - 0.01], [x1, -w1 * 0.93, z1 - 0.01]], Q = [[x0, -w0, z0], [x0, w0, z0], [x1, w1, z1], [x1, -w1, z1]], f = (q) => fwd ? q : [...q].reverse();
    m.face("carpaint", f(Q), D, 0.8);
    m.face("glass", f(P.map((p) => [p[0] + (fwd ? 0.012 : -0.012), p[1], p[2] + 0.012])), G, fwd ? [0.8, 0.8, 1.3, 1.3] : [1.3, 1.3, 0.8, 0.8]);
  };
  screen(c.front, c.a, z0 + 0.05, true);
  screen(c.back, c.b, z0 + 0.05, false);
  for (const [end, lamp, z] of [[1, "#dfe4e6", c.hood - 0.27], [-1, "#7c1216", c.tail - 0.24]]) {
    const y = half2(e) * 0.93, X = end * (e + 0.012), put = (y0, y1, a, b, g, col, k = 1) => {
      const P = [[X, y0, a], [X, y1, a], [X, y1, b], [X, y0, b]];
      m.face(g, end > 0 ? P : [...P].reverse(), col, k);
    };
    for (const s of [1, -1]) put(Math.min(s * y, s * y * 0.55), Math.max(s * y, s * y * 0.55), z - 0.05, z + 0.09, "glass", lamp, 1);
    if (far) continue;
    put(-y * 0.95, y * 0.95, 0.34, 0.46, "carpaint", D);
    if (end > 0) put(-y * 0.5, y * 0.5, z - 0.05, z + 0.06, "carpaint", "#0c0d0e");
    put(-0.26, 0.26, 0.48, 0.59, "sign", "#e4e4de", 0.9);
  }
  m.face("mark", [[-e, -c.half, 0.012], [e, -c.half, 0.012], [e, c.half, 0.012], [-e, c.half, 0.012]], "#ffffff", 1, SHADE);
}
var SHADE = [[0.27, 0.99], [0.48, 0.99], [0.48, 0.77], [0.27, 0.77]].map(([u, v]) => [mix(0.27, 0.48, (u - 0.27) / 0.21), v]);
function post(m, h) {
  tube(m, "metal", "#8b8f92", o, 0.03, 0.03, 0, h, 6, true);
}
var disc = (r, z, d, n = 20) => Array.from({ length: n }, (_, i) => [r * Math.cos(6.2832 * i / n), -d, z + r * Math.sin(6.2832 * i / n)]);
var plate = (m, pts, c) => m.face("sign", pts, c);
var back = (m, pts) => m.face("metal", [...pts].reverse().map((p) => [p[0], 0.028, p[2]]), "#8b8f92", 0.8);
var quad = (x0, z0, x1, z1, d) => [[x0, -d, z0], [x1, -d, z0], [x1, -d, z1], [x0, -d, z1]];
var THINGS = {
  sign_walk: { body: [0.1, 2.8, 0.1], make: (m) => {
    post(m, 2.85);
    const z = 2.45;
    plate(m, quad(-0.3, z - 0.3, 0.3, z + 0.3, 0.035), "#1f4f94");
    back(m, quad(-0.3, z - 0.3, 0.3, z + 0.3, 0));
    plate(m, [[-0.24, -0.038, z - 0.2], [0.24, -0.038, z - 0.2], [0, -0.038, z + 0.24]], "#eceae4");
    plate(m, disc(0.035, z + 0.09, 0.041, 8), "#15171a");
    m.face("sign", [[-0.02, -0.041, z - 0.08], [0.05, -0.041, z - 0.08], [0.03, -0.041, z + 0.05], [-0.02, -0.041, z + 0.05]], "#15171a");
    for (const s of [1, -1]) m.face("sign", s > 0 ? [[0.07, -0.041, z - 0.17], [0.11, -0.041, z - 0.17], [0.03, -0.041, z - 0.06], [0, -0.041, z - 0.06]] : [[-0.1, -0.041, z - 0.17], [-0.06, -0.041, z - 0.17], [0.02, -0.041, z - 0.06], [-0.01, -0.041, z - 0.06]], "#15171a");
  } },
  sign_no: { body: [0.1, 2.7, 0.1], make: (m) => {
    post(m, 2.75);
    const z = 2.4;
    plate(m, disc(0.3, z, 0.035), "#a8252a");
    back(m, disc(0.3, z, 0));
    plate(m, disc(0.235, z, 0.038), "#1f4f94");
    const k = 0.035, r = 0.22;
    m.face("sign", [[-r * 0.7 - k, -0.041, z + r * 0.7 - k], [r * 0.7 - k, -0.041, z - r * 0.7 - k], [r * 0.7 + k, -0.041, z - r * 0.7 + k], [-r * 0.7 + k, -0.041, z + r * 0.7 + k]], "#a8252a");
  } },
  sign_park: { body: [0.1, 2.7, 0.1], make: (m) => {
    post(m, 2.75);
    const z = 2.38;
    plate(m, quad(-0.28, z - 0.28, 0.28, z + 0.28, 0.035), "#1f4f94");
    back(m, quad(-0.28, z - 0.28, 0.28, z + 0.28, 0));
    plate(m, quad(-0.1, z - 0.18, -0.03, z + 0.18, 0.038), "#eceae4");
    const p = Array.from({ length: 9 }, (_, i) => {
      const a = -1.571 + i / 8 * 3.1416;
      return [0.01 + 0.1 * Math.cos(a), z + 0.08 + 0.1 * Math.sin(a)];
    });
    for (let i = 1; i < p.length; i++) m.face("sign", [[p[i - 1][0], p[i - 1][1]], [p[i][0], p[i][1]], [0.01 + (p[i][0] - 0.01) * 0.4, z + 0.08 + (p[i][1] - z - 0.08) * 0.4], [0.01 + (p[i - 1][0] - 0.01) * 0.4, z + 0.08 + (p[i - 1][1] - z - 0.08) * 0.4]].map((q) => [q[0], -0.038, q[1]]), "#eceae4");
  } },
  signal: { body: [0.2, 3.3, 0.2], make: (m, F) => {
    tube(m, "metal", "#3a3d40", o, 0.06, 0.05, 0, 3.3, 8, true);
    F.box("metal", "#17191b", -0.15, 0.15, 0.05, 0.27, 2.35, 3.2, "flrtbk");
    [["#5a1412", 3.04], ["#5a4312", 2.78], ["#2fae62", 2.5]].forEach(([c, z]) => plate(m, disc(0.095, z, 0.275, 12), c));
  } },
  shelter: { body: [3.6, 2.5, 1.3], make: (m, F) => {
    for (const u of [-1.75, 0, 1.7]) F.box("metal", "#3c4144", u, u + 0.06, -0.62, -0.56, 0, 2.4, "flrk");
    for (const u of [-1.75, 1.7]) F.box("metal", "#3c4144", u, u + 0.06, 0.5, 0.56, 0, 2.4, "flrk");
    F.box("metal", "#4a4f52", -1.9, 1.9, -0.75, 0.75, 2.4, 2.5);
    const P = (x, y, z) => [x, y, z];
    for (const f of [0, 1]) {
      const q = [P(-1.72, 0.59, 0.25), P(1.72, 0.59, 0.25), P(1.72, 0.59, 2.3), P(-1.72, 0.59, 2.3)];
      m.face("pane", f ? q : [...q].reverse(), "#ffffff");
      const s = [P(-1.72, 0.55, 0.25), P(-1.72, -0.5, 0.25), P(-1.72, -0.5, 2.3), P(-1.72, 0.55, 2.3)];
      m.face("pane", f ? s : [...s].reverse(), "#ffffff");
    }
    F.box("wood", "#7a5232", -1.3, 1.1, -0.5, -0.15, 0.44, 0.49);
    for (const u of [-1.2, 0.95]) F.box("metal", "#3c4144", u, u + 0.05, -0.45, -0.2, 0, 0.44, "flrk");
  } },
  rack: { body: [1.6, 0.8, 0.7], make: (m) => {
    for (const x of [-0.8, 0, 0.8]) {
      for (const y of [-0.35, 0.35]) tube(m, "metal", "#85898c", [x, y], 0.024, 0.024, 0, 0.78, 6);
      const q = side(m);
      q.box("metal", "#85898c", x - 0.024, x + 0.024, -0.36, 0.36, 0.76, 0.81);
    }
  } },
  hydrant: { body: [0.3, 0.95, 0.3], make: (m) => {
    const R = "#8f2420";
    tube(m, "metal", R, o, 0.12, 0.12, 0, 0.08, 10, true);
    tube(m, "metal", R, o, 0.08, 0.075, 0.08, 0.75, 10);
    tube(m, "metal", R, o, 0.11, 0.1, 0.72, 0.86, 10);
    tube(m, "metal", R, o, 0.1, 0.02, 0.86, 0.95, 10, true);
    const F = side(m);
    F.box("metal", R, -0.17, 0.17, -0.04, 0.04, 0.56, 0.64);
  } },
  planter: { body: [0.9, 0.95, 0.5], make: (m, F) => {
    const r = dice("planter");
    F.box("concrete", "#a39c90", -0.45, 0.45, -0.25, 0.25, 0, 0.45, "flrk");
    m.face("grass", [[-0.42, -0.22, 0.42], [0.42, -0.22, 0.42], [0.42, 0.22, 0.42], [-0.42, 0.22, 0.42]], "#4a3c2c");
    for (let i = 0; i < 90; i++) {
      const x = r.range(-0.4, 0.4), y = r.range(-0.2, 0.2), z = 0.42 + r.range(0.05, 0.5) * (1 - Math.abs(x)), a = r.range(0, 3.14), l = r.range(0.06, 0.12), c = Math.cos(a) * l, s = Math.sin(a) * l;
      m.face("leaf", [[x - c, y - s, z], [x, y, z - 0.03], [x + c, y + s, z + 0.05], [x, y, z + 0.09]], r.pick(["#4b6a2c", "#557633", "#6d8a42", i % 5 ? "#3f5c27" : "#b8455a"]), r.range(0.7, 1));
    }
  } },
  cabinet: { body: [0.8, 1.2, 0.35], make: (m, F) => {
    F.box("trim", "#8f9488", -0.4, 0.4, -0.16, 0.16, 0.1, 1.2);
    F.box("trim", "#5c5f5a", -0.42, 0.42, -0.18, 0.18, 0, 0.1);
    F.box("trim", "#5c5f5a", -3e-3, 3e-3, 0.16, 0.163, 0.14, 1.16, "f");
    F.box("sign", "#d9b22e", -0.27, -0.13, 0.16, 0.164, 0.82, 0.96, "f");
  } }
};
var cafe = (v) => ({ body: [1.7, 0.75, 1.7], make: (m) => {
  const r = dice(`cafe${v}`), C = ["#c9bfa6", "#34493d", "#6b2a2c", ""][v], E = ["#c9bfa6", "#34493d", "#c9bfa6", ""][v];
  if (C) {
    tube(m, "metal", "#5a5d60", o, 0.025, 0.025, 0, 2.6, 6);
    tube(m, "metal", "#3a3d40", o, 0.28, 0.26, 0, 0.07, 12, true);
    for (let i = 0; i < 8; i++) {
      const a = i * 6.2832 / 8 + 0.39, b = a + 0.7854, p = (q, k, z) => [Math.cos(q) * k, Math.sin(q) * k, z], c = i % 2 ? C : E;
      m.face("cloth", [p(a, 1.45, 2.12), p(b, 1.45, 2.12), [0, 0, 2.62]], c, [0.95, 0.95, 1]);
      m.face("cloth", [p(a, 1.45, 1.96), p(b, 1.45, 1.96), p(b, 1.45, 2.12), p(a, 1.45, 2.12)], c, 0.85);
    }
  }
  tube(m, "metal", "#c8c6c0", o, 0.36, 0.36, 0.71, 0.74, 14, true);
  tube(m, "trim", "#e8e4d8", [0.16, 0.1], 0.035, 0.04, 0.74, 0.82, 7);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + r.range(-0.2, 0.2), F = new Side(m, { a: [Math.cos(a) * 0.72, Math.sin(a) * 0.72], t: [-Math.sin(a), Math.cos(a)], out: [Math.cos(a), Math.sin(a)] }), w = "#6b4a2e";
    F.box("wood", w, -0.2, 0.2, -0.2, 0.2, 0.43, 0.46);
    F.box("wood", w, -0.2, 0.2, 0.18, 0.21, 0.6, 0.86);
    for (const u of [-0.19, 0.16]) for (const d of [-0.19, 0.17]) F.box("metal", I, u, u + 0.03, d, d + 0.03, 0, d > 0 ? 0.86 : 0.43, "flrk");
  }
} });
for (let i = 0; i < 4; i++) THINGS[`cafe${i}`] = cafe(i);
for (let i = 0; i < 6; i++) {
  const c = CARS[[0, 1, 0, 2, 1, 0][i]];
  THINGS[`car${i}`] = { body: [c.long, c.roof, c.half * 2], make: (m, F, far) => car(m, c, PAINT[i], far) };
}
function things(names, far) {
  const out = {};
  for (const n of names) if (THINGS[n]) {
    const m = new Mesh(), into = n.startsWith("car") ? "carpaint" : n.startsWith("cafe") ? "cloth" : n === "planter" ? "leaf" : "sign";
    THINGS[n].make(m, side(m), far);
    for (const k of Object.keys(m.groups)) if (!["glass", "pane", "mark", into].includes(k)) m.merge(k, into);
    out[n] = m;
  }
  return out;
}

// src/street.mjs
function ribbon(line, half2) {
  const L = [], R = [];
  line.forEach((p, i) => {
    const a = line[i - 1], b = line[i + 1], dir = (x, y) => {
      const l2 = dist(x, y) || 1;
      return [(y[0] - x[0]) / l2, (y[1] - x[1]) / l2];
    };
    const d0 = a ? dir(a, p) : dir(p, b), d1 = b ? dir(p, b) : d0, m = [-(d0[1] + d1[1]), d0[0] + d1[0]], l = Math.hypot(...m) || 1, n = [m[0] / l, m[1] / l], k = half2 / Math.max(0.5, n[0] * -d0[1] + n[1] * d0[0]);
    L.push([p[0] + n[0] * k, p[1] + n[1] * k]);
    R.push([p[0] - n[0] * k, p[1] - n[1] * k]);
  });
  return [L, R];
}
var even = (line) => {
  const out = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const a = out.at(-1), b = line[i], L = dist(a, b), n = Math.max(1, Math.ceil(L / 3));
    if (L < 0.05) continue;
    for (let q = 1; q <= n; q++) out.push([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]);
  }
  return out;
};
var SURFACE = { pedestrian: ["stone", "#77726b"], living_street: ["stone", "#726e68"] };
var TILE = 96;
var CELL = 4;
function ground(l, box) {
  const g = l.ground, tiles = /* @__PURE__ */ new Map(), ok = (p) => p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3], on = (p, z) => [p[0], p[1], g.road(p) + z], up = (p) => [p[0], p[1], g.walk(p)];
  const at = (p) => {
    const k = `${Math.floor((p[0] - box[0]) / TILE)}_${Math.floor((p[1] - box[1]) / TILE)}`;
    if (!tiles.has(k)) tiles.set(k, new Mesh());
    return tiles.get(k);
  };
  const roads = [...l.roads, ...l.drives].map((r, i) => ({ ...r, i, half: WIDTH[r.class] / 2, line: even(r.line) })).filter((r) => r.line.length > 1);
  const near = (r) => r.line.some(ok), drawn = roads.filter(near), inRoad = (p, skip2) => drawn.some((r) => r.i !== skip2 && r.line.some((q, i) => i && toSegment(p, r.line[i - 1], q) < r.half - 0.1));
  const drives = (p) => drawn.some((r) => r.class === "service" && r.line.some((q, i) => i && toSegment(p, r.line[i - 1], q) < r.half + 0.3));
  drawn.forEach((r) => {
    const look2 = r.look ?? {}, [L, R] = ribbon(r.line, r.half), joins = r.class === "service" && drawn.some((o2) => o2.look?.kerb === false && [r.line[0], r.line.at(-1)].some((p) => o2.line.some((q, i) => i && toSegment(p, o2.line[i - 1], q) < o2.half + 6))), [kind, own] = joins ? ["stone", "#75726d"] : SURFACE[r.class] ?? ["asphalt", r.class === "service" ? "#5a5a5a" : "#4c4d50"], c = look2.road ?? own, z = (r.class === "service" ? 2e-3 : 0.01) + r.i % 6 * 3e-3, n = r.line.length;
    const [KL, KR] = ribbon(r.line, r.half + 0.16), d = dice(`road${r.i}`);
    for (let i = 1; i < n; i++) {
      if (!ok(r.line[i - 1]) || !ok(r.line[i])) continue;
      const M0 = r.line[i - 1], M1 = r.line[i], s = d.range(0.93, 1.05), m = at(M0);
      if (look2.strip) {
        const k = Math.min(r.half - 0.2, look2.strip / 2) / r.half, at2 = (p, q) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], [r0, r1, l0, l1] = [at2(M0, R[i - 1]), at2(M1, R[i]), at2(M0, L[i - 1]), at2(M1, L[i])], slabs = look2.slabs ?? "#b1ada5", y = z + 0.03 * (1 - k);
        m.face(kind, [on(r0, y), on(r1, y), on(M1, z + 0.03), on(M0, z + 0.03)], c, [s * 0.93, s * 0.93, s, s]);
        m.face(kind, [on(M0, z + 0.03), on(M1, z + 0.03), on(l1, y), on(l0, y)], c, [s, s, s * 0.93, s * 0.93]);
        m.face("pavement", [on(R[i - 1], z), on(R[i], z), on(r1, y), on(r0, y)], slabs, s);
        m.face("pavement", [on(l0, y), on(l1, y), on(L[i], z), on(L[i - 1], z)], slabs, s);
      } else {
        m.face(kind, [on(R[i - 1], z), on(R[i], z), on(M1, z + 0.03), on(M0, z + 0.03)], c, [0.72, 0.72, s, s]);
        m.face(kind, [on(M0, z + 0.03), on(M1, z + 0.03), on(L[i], z), on(L[i - 1], z)], c, [s, s, 0.72, 0.72]);
      }
      if (r.class === "service") continue;
      const lie = (kind2, v, half2, long, along = 0.5) => {
        const t = [M1[0] - M0[0], M1[1] - M0[1]], l2 = Math.hypot(...t) || 1, u = t.map((q) => q / l2), c2 = [M0[0] + t[0] * along - u[1] * v, M0[1] + t[1] * along + u[0] * v], [x0, y0, x1, y1] = markCell(kind2, d), p = (a, b) => on([c2[0] + u[0] * a - u[1] * b, c2[1] + u[1] * a + u[0] * b], z + 0.03 * Math.max(0, 1 - Math.abs(v) / r.half) + 0.014);
        m.face("mark", [p(-long, -half2), p(long, -half2), p(long, half2), p(-long, half2)], "#ffffff", 1, [[x0, y1], [x1, y1], [x1, y0], [x0, y0]]);
      };
      if (i % 11 === 4) lie("manhole", d.range(-0.8, 0.8), 0.34, 0.34);
      if (i % 9 === 2) for (const q of [1, -1]) lie("drain", q * (r.half - 0.24), 0.2, 0.3);
      if (d.next() < 0.16) {
        const k = d.range(0.4, 0.9);
        lie("stain", d.range(-r.half + 1, r.half - 1), k, k * d.range(0.8, 1.6));
      }
      if (kind === "asphalt" && d.next() < 0.07) lie("patch", d.range(-r.half + 1.2, r.half - 1.2), d.range(0.4, 0.9), d.range(0.6, 1.2));
      if (d.next() < 0.1) lie("leaves", (d.next() < 0.5 ? 1 : -1) * (r.half - 0.45), 0.4, 0.5);
      for (const [A, B, flip] of [[L, KL, false], [R, KR, true]]) {
        const a = A[i - 1], b = A[i], e = B[i - 1], f = B[i];
        const dip = drives(a) || drives(b);
        const under = inRoad(a, r.i) || inRoad(b, r.i);
        const put = (q, k) => m.face("kerb", flip ? [...q].reverse() : q, "#8f8c86", k), lift = (p) => {
          const [x, y, h] = up(p);
          return [x, y, dip ? Math.min(g.road(p) + 0.03, h + 4e-3) : h + 4e-3];
        };
        if (under) {
          put([on(a, 0), on(b, 0), on(f, 0), on(e, 0)], 0.85);
          continue;
        }
        put([lift(a), lift(b), lift(f), lift(e)], 1);
        put([on(a, 0), on(b, 0), lift(b), lift(a)], 0.7);
      }
    }
  });
  for (const r of drawn.filter((r2) => r2.look?.lights)) {
    const near2 = l.objects.filter((o2) => o2.kind === "street_lamp" && ok(o2.at)).map((o2) => {
      let q = { d: Infinity };
      r.line.forEach((p, i) => {
        const a = r.line[i - 1];
        if (!a) return;
        const d = toSegment(o2.at, a, p);
        if (d < q.d) q = { d, i, side: Math.sign((p[0] - a[0]) * (o2.at[1] - a[1]) - (p[1] - a[1]) * (o2.at[0] - a[0])) };
      });
      return { p: o2.at, ...q };
    }).filter((o2) => o2.d < r.half + 7), used = /* @__PURE__ */ new Set();
    for (const a of near2.filter((o2) => o2.side > 0).sort((x, y) => x.i - y.i)) {
      const b = near2.filter((o2) => o2.side < 0 && !used.has(o2)).sort((x, y) => dist(x.p, a.p) - dist(y.p, a.p))[0];
      if (!b || dist(a.p, b.p) > 26) continue;
      used.add(b);
      const n = 16, z = [a.p, b.p].map((p) => g.walk(p) + 6), m = at(a.p), P = (t) => [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t, z[0] + (z[1] - z[0]) * t - 0.9 * 4 * t * (1 - t)];
      for (let i = 1; i <= n; i++) {
        const A = P((i - 1) / n), B = P(i / n), up2 = (p, h) => [p[0], p[1], p[2] + h];
        m.face("metal", [A, B, up2(B, 0.018), up2(A, 0.018)], "#1d1e20");
        m.face("metal", [B, A, up2(A, 0.018), up2(B, 0.018)], "#1d1e20");
        if (i < n) {
          tube(m, "metal", "#1d1e20", B, 0.022, 0.022, B[2] - 0.12, B[2], 4);
          tube(m, "light", "#ffeecb", B, 0.012, 0.05, B[2] - 0.22, B[2] - 0.12, 5);
        }
      }
    }
  }
  for (const line of l.rails) for (const o2 of [-0.72, 0.72]) {
    const e = even(line), [, C] = ribbon(e, o2), [A] = ribbon(C, 0.035), [, B] = ribbon(C, 0.035);
    for (let i = 1; i < C.length; i++) if (ok(C[i - 1]) && ok(C[i])) at(C[i]).face("metal", [on(B[i - 1], 0.06), on(B[i], 0.06), on(A[i], 0.06), on(A[i - 1], 0.06)], "#6d6f71");
  }
  for (const c of l.crossings) {
    let best;
    for (const r of drawn) if (r.class !== "pedestrian") for (let i = 1; i < r.line.length; i++) {
      const q = toSegment(c.at, r.line[i - 1], r.line[i]);
      if (q < 3 && (!best || q < best.q)) best = { q, r, a: r.line[i - 1], b: r.line[i] };
    }
    if (!best || !ok(c.at)) continue;
    const L = dist(best.a, best.b), t = [(best.b[0] - best.a[0]) / L, (best.b[1] - best.a[1]) / L], out = [t[1], -t[0]];
    for (let d = -best.r.half + 0.4; d < best.r.half - 0.5; d += 1) {
      const p = (u, v) => on([c.at[0] + t[0] * u + out[0] * v, c.at[1] + t[1] * u + out[1] * v], 0.055);
      at(c.at).face("paint", [p(-1.7, d + 0.5), p(1.7, d + 0.5), p(1.7, d), p(-1.7, d)], "#d9d7d0", 0.95);
    }
  }
  for (const { kind, line } of l.barriers) {
    const e = even(line), [h, w, c] = { fence: [1.5, 0.02, "#2e3436"], wall: [2, 0.12, "#a79c8a"], retaining_wall: [1.1, 0.15, "#8f897e"], hedge: [1.3, 0.35, "#46622c"] }[kind];
    for (let i = 1; i < e.length; i++) {
      const [a, b] = [e[i - 1], e[i]], L = dist(a, b), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], z = Math.min(g.walk(a), g.walk(b)), F = new Side(at(a), { a, t, out: [t[1], -t[0]] });
      if (!ok(a) || !ok(b) || l.buildings.some((q) => inside([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q.ring))) continue;
      if (kind === "fence") {
        F.box("metal", c, 0, 0.05, -0.025, 0.025, z, z + h + 0.05, "flrkt");
        for (const q of [0.15, h - 0.1]) F.box("metal", c, 0, L, -0.015, 0.015, z + q, z + q + 0.035, "fkt");
        for (let u = 0.17; u < L; u += 0.17) F.box("metal", c, u, u + 0.016, -8e-3, 8e-3, z + 0.05, z + h, "fk");
      } else {
        F.box(kind === "hedge" ? "grass" : "wall", c, 0, L, -w, w, z - 0.3, z + h, "fkt" + (i === 1 ? "l" : "") + (i === e.length - 1 ? "r" : ""));
        if (kind === "wall") F.box("trim", "#8d8780", 0, L, -w - 0.04, w + 0.04, z + h, z + h + 0.06, "fkt");
      }
    }
  }
  const quads = drawn.flatMap((r) => {
    const [L, R] = ribbon(r.line, r.half + (r.class === "service" ? 0 : 0.16));
    return r.line.slice(1).map((_, i) => [[R[i], R[i + 1], L[i + 1], L[i], R[i]]]);
  }).filter((q) => q[0].some(ok)), lawns = l.lawns.map((g2) => [[...g2.ring, g2.ring[0]], ...g2.holes.map((h) => [...h, h[0]])]);
  const bound = (q) => {
    const x = q[0].map((p) => p[0]), y = q[0].map((p) => p[1]);
    return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
  }, roadBoxes = quads.map(bound), lawnBoxes = lawns.map(bound), hit = (list2, boxes, c) => list2.filter((_, i) => boxes[i][0] < c[2] && boxes[i][2] > c[0] && boxes[i][1] < c[3] && boxes[i][3] > c[1]);
  const houses = l.buildings.map((b) => ({ b, box: bound([b.ring]) }));
  const draw = (m, kind, poly, color) => m.flat(kind, poly[0].slice(0, -1), poly.slice(1).map((h) => h.slice(0, -1)), g.walk, color);
  for (let x = box[0]; x < box[2]; x += CELL) for (let y = box[1]; y < box[3]; y += CELL) {
    const c = [x, y, Math.min(x + CELL, box[2]), Math.min(y + CELL, box[3])], corners = [[c[0], c[1]], [c[2], c[1]], [c[2], c[3]], [c[0], c[3]]], mid = [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2];
    if (houses.some(({ b, box: h }) => h[0] < c[0] && h[2] > c[2] && h[1] < c[1] && h[3] > c[3] && [...corners, mid].every((p) => inside(p, b.ring) && !b.holes.some((q) => inside(p, q))) && ![b.ring, ...b.holes].some((r) => r.some((p) => p[0] > c[0] && p[0] < c[2] && p[1] > c[1] && p[1] < c[3])))) continue;
    const m = at(mid), R = hit(quads, roadBoxes, c), G = hit(lawns, lawnBoxes, c), square2 = [[...corners, corners[0]]], s = dice(`${Math.round(x)},${Math.round(y)}`).range(0.95, 1.04), color = darker("#a09b92", s);
    if (!R.length && !G.length) {
      m.face("pavement", [corners[0], corners[1], corners[2]].map(up), color);
      m.face("pavement", [corners[0], corners[2], corners[3]].map(up), color);
      continue;
    }
    const rest = R.length ? import_polygon_clipping.default.difference(square2, ...R) : [square2];
    if (!rest.length) continue;
    for (const p of G.length ? import_polygon_clipping.default.difference(rest, ...G) : rest) draw(m, "pavement", p, color);
    if (G.length) for (const p of import_polygon_clipping.default.intersection(rest, import_polygon_clipping.default.union(...G))) draw(m, "grass", p, darker("#5d7a3a", s));
  }
  return tiles;
}
function footing(l, box) {
  const g = l.ground, roads = [], tiles = [], ok = (p) => p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3];
  const slab = ([a, b], width) => {
    const L = dist(a, b);
    return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], size: [Math.hypot(L, b[2] - a[2]) + 0.04, width], turn: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, climb: [(b[2] - a[2]) / L, 0] };
  };
  for (const r of l.roads) {
    const line = even(r.line), half2 = WIDTH[r.class] / 2;
    if (line.length < 2) continue;
    for (const p of pieces(line.map((p2) => [...p2, g.road(p2) + 0.03]), (a, b) => ok(a) && ok(b))) roads.push({ ...slab(p, half2 * 2), stone: r.class in SURFACE });
    for (const [off, width] of [[0.9, 1.76], [2.9, 2.3]]) for (const side2 of ribbon(line, half2 + off)) for (const p of pieces(side2.map((p2) => [...p2, g.walk(p2)]), (a, b) => ok(a) && ok(b) && g.edge(a) > off - 0.2 && g.edge(b) > off - 0.2)) tiles.push(slab(p, width));
  }
  const houses = l.buildings.map((b) => ({ b, x: b.ring.map((p) => p[0]), y: b.ring.map((p) => p[1]) })).map(({ b, x, y }) => ({ b, box: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] }));
  const tile = (x, y, w, d) => {
    if (x >= box[2] || y >= box[3]) return;
    const X = Math.min(x + w, box[2]), Y = Math.min(y + d, box[3]), a = (x + X) / 2, b = (y + Y) / 2, reach = Math.hypot(X - x, Y - y) / 2, e = g.edge([a, b]), split = () => {
      const h = w / 2;
      for (const [i, j] of [[0, 0], [h, 0], [0, h], [h, h]]) tile(x + i, y + j, h, h);
    };
    if (e < -reach) return;
    const pts = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) pts.push([x + (X - x) * i / 4, y + (Y - y) * j / 4]);
    if (houses.some(({ b: b2, box: h }) => h[0] < x && h[2] > X && h[1] < y && h[3] > Y && pts.every((p) => inside(p, b2.ring) && !b2.holes.some((q) => inside(p, q))))) return;
    if (w > 4 && (w > 16 || e < reach)) return split();
    const f = e < reach ? (p) => g.road(p) - 0.02 : g.walk, z = pts.map(f), mean = z.reduce((s, q) => s + q) / 25, sx = pts.reduce((s, p, i) => s + (p[0] - a) * (z[i] - mean), 0) / pts.reduce((s, p) => s + (p[0] - a) ** 2, 0), sy = pts.reduce((s, p, i) => s + (p[1] - b) * (z[i] - mean), 0) / pts.reduce((s, p) => s + (p[1] - b) ** 2, 0);
    if (w > 4 && pts.some((p, i) => Math.abs(mean + sx * (p[0] - a) + sy * (p[1] - b) - z[i]) > (e > 8 ? w > 8 ? 0.15 : 0.25 : 0.08))) return split();
    tiles.push({ at: [a, b, mean], size: [(X - x) * Math.hypot(1, sx) + 0.02, (Y - y) * Math.hypot(1, sy) + 0.02], turn: 0, climb: [sx, -sy] });
  };
  for (let x = box[0]; x < box[2]; x += 32) for (let y = box[1]; y < box[3]; y += 32) tile(x, y, 32, 32);
  return { roads, tiles };
}
var BODY = { lamp: [0.26, 5, 0.26], lamp_double: [0.36, 6.4, 0.36], lamp_basket: [0.36, 6.4, 0.36], bench: [1.8, 0.95, 0.56], bin: [0.45, 0.95, 0.45], bollard: [0.18, 0.98, 0.18], tree0: [0.4, 2.5, 0.4], tree1: [0.4, 2.8, 0.4], tree2: [0.4, 3.1, 0.4], ...Object.fromEntries(Object.entries(THINGS).map(([k, t]) => [k, t.body])) };
function kit({ far = false, names = Object.keys(THINGS) } = {}) {
  const out = things(names, far), make = (name, f) => {
    const m = new Mesh(), F = new Side(m, { a: [0, 0], t: [1, 0], out: [0, -1] });
    f(m, F);
    out[name] = m;
  }, I2 = "#26292c", o2 = [0, 0];
  make("lamp", (m) => {
    tube(m, "metal", I2, o2, 0.19, 0.17, 0, 0.18, 8);
    tube(m, "metal", I2, o2, 0.17, 0.12, 0.18, 0.3);
    tube(m, "metal", I2, o2, 0.115, 0.1, 0.3, 0.95);
    tube(m, "metal", I2, o2, 0.13, 0.05, 0.95, 1.1);
    tube(m, "metal", I2, o2, 0.05, 0.038, 1.1, 4.1, 8);
    tube(m, "metal", I2, o2, 0.04, 0.16, 4.1, 4.25);
    tube(m, "metal", I2, o2, 0, 0.16, 4.24, 4.25);
    tube(m, "light", "#ffeecb", o2, 0.13, 0.19, 4.25, 4.75, 6);
    tube(m, "metal", I2, o2, 0.25, 0.09, 4.75, 4.95, 6);
    tube(m, "metal", I2, o2, 0.09, 0, 4.95, 5.12, 6);
  });
  for (const [name, green] of [["lamp_double", false], ["lamp_basket", true]]) make(name, (m) => {
    tube(m, "metal", I2, o2, 0.27, 0.25, 0, 0.12, 10);
    tube(m, "metal", I2, o2, 0.22, 0.17, 0.12, 0.55, 10);
    tube(m, "metal", I2, o2, 0.17, 0.14, 0.55, 1.15, 10);
    tube(m, "metal", I2, o2, 0.18, 0.18, 1.15, 1.25, 10);
    tube(m, "metal", I2, o2, 0.18, 0.08, 1.25, 1.42, 10);
    tube(m, "metal", I2, o2, 0.075, 0.055, 1.42, 6.1, 8);
    tube(m, "metal", I2, o2, 0.1, 0.1, 4.55, 4.7, 8);
    tube(m, "metal", I2, o2, 0.1, 0.05, 6.1, 6.25, 8);
    tube(m, "metal", I2, o2, 0.05, 5e-3, 6.25, 6.6, 6);
    for (const s of [1, -1]) {
      const bend = Array.from({ length: far ? 4 : 8 }, (_, i) => {
        const t = i / (far ? 3 : 7);
        return [s * 1.05 * Math.sin(t * Math.PI / 2), 4.62 + 0.75 * (1 - Math.cos(t * Math.PI / 2)) * 1.05];
      }), k = 0.028;
      const arm = (q) => {
        for (let i = 1; i < q.length; i++) {
          const [a, y] = q[i - 1], [b, z] = q[i], n = [y - z, b - a], l = Math.hypot(...n), u = n[0] / l * k, v = n[1] / l * k, P = (x, d, h2) => [x, d, h2], ring = (x, h2) => [P(x - u, 0, h2 - v), P(x, -k, h2), P(x + u, 0, h2 + v), P(x, k, h2)], A = ring(a, y), B = ring(b, z);
          for (let e = 0; e < 4; e++) {
            const f = (e + 1) % 4;
            m.face("metal", s > 0 ? [A[e], A[f], B[f], B[e]] : [A[f], A[e], B[e], B[f]], I2);
          }
        }
      };
      arm(bend);
      arm([[0, 5.75], [s * 0.62, 5.58], [s * 1.05, 5.41]]);
      const h = [s * 1.05, 0];
      tube(m, "metal", I2, h, 0.03, 0.03, 5.2, 5.45, 6);
      tube(m, "metal", I2, h, 0.13, 0.05, 5.08, 5.22, 10);
      tube(m, "metal", I2, h, 0.31, 0.13, 4.92, 5.08, 12);
      tube(m, "metal", I2, h, 0.29, 0.31, 4.88, 4.92, 12);
      tube(m, "light", "#ffeecb", h, 0.05, 0.24, 4.68, 4.88, 10);
      m.face("light", Array.from({ length: 8 }, (_, i) => [h[0] + 0.05 * Math.cos(-Math.PI * i / 4), h[1] + 0.05 * Math.sin(-Math.PI * i / 4), 4.68]), "#ffeecb");
    }
    if (!green) return;
    const r = dice("basket");
    tube(m, "metal", "#2e2c28", o2, 0.2, 0.42, 3.2, 3.5, 10);
    for (let i = 0, n = far ? 40 : 260; i < n; i++) {
      const w = 1 - 1.45 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(1 - w * w), k = 0.55 * r.range(0.85, 1.12), c = [q * Math.cos(a) * k, q * Math.sin(a) * k, 3.55 + w * 0.42], s = far ? 0.16 : r.range(0.05, 0.085), t = r.next() * 6.3, u = [-Math.sin(a) * Math.cos(t), Math.cos(a) * Math.cos(t), Math.sin(t)], v = [Math.sin(a) * Math.sin(t), -Math.cos(a) * Math.sin(t), Math.cos(t)], at = (e, f) => c.map((h, j) => h + u[j] * e * s + v[j] * f * s);
      m.face("leaf", [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], r.next() < 0.38 ? r.pick(["#c2496a", "#d8d0d6", "#a53a78"]) : r.pick(["#4b6a2c", "#5f7f38", "#3f5c27"]), 0.65 + 0.3 * w + r.range(-0.1, 0.1));
    }
  });
  make("bench", (m, F) => {
    const W = "#7a5232";
    for (let q = 0; q < 4; q++) F.box("wood", darker(W, [1, 0.94, 1.05, 0.97][q]), -0.9, 0.9, -0.25 + q * 0.13, -0.14 + q * 0.13, 0.43, 0.47, "flrtk");
    for (let q = 0; q < 3; q++) F.box("wood", darker(W, [0.96, 1.04, 1][q]), -0.9, 0.9, -0.31, -0.28, 0.56 + q * 0.13, 0.66 + q * 0.13, "flrtbk");
    for (const u of [-0.72, 0.67]) {
      F.box("metal", I2, u, u + 0.05, 0.18, 0.23, 0, 0.43, "flrk");
      F.box("metal", I2, u, u + 0.05, -0.34, -0.29, 0, 0.95, "flrkt");
      F.box("metal", I2, u, u + 0.05, -0.29, 0.23, 0.38, 0.43, "lrb");
    }
  });
  make("bin", (m) => {
    tube(m, "metal", I2, o2, 0.2, 0.23, 0.08, 0.85, 10);
    tube(m, "metal", I2, o2, 0.25, 0.25, 0.85, 0.9, 10);
    tube(m, "metal", "#17191b", o2, 0.25, 0, 0.9, 0.96, 10);
  });
  make("bollard", (m) => {
    tube(m, "metal", I2, o2, 0.085, 0.075, 0, 0.8);
    tube(m, "metal", I2, o2, 0.095, 0.095, 0.8, 0.86);
    tube(m, "metal", I2, o2, 0.075, 0, 0.86, 0.98);
  });
  for (const v of [0, 1, 2]) make(`tree${v}`, (m) => {
    const r = dice(`tree${v}`), B = "#5a4a3a", H = 2.4 + v * 0.3;
    tube(m, "wood", B, o2, 0.2, 0.15, 0, 0.5, 7, false, 0.7, 0.9);
    tube(m, "wood", B, o2, 0.15, 0.11, 0.5, H, 7);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + r.next(), e = [Math.cos(a) * 1.1, Math.sin(a) * 1.1, H + 1.3 + r.next()];
      for (let q = 0; q < 3; q++) {
        const x = 2 * Math.PI * q / 3, y = 2 * Math.PI * (q + 1) / 3;
        m.face("wood", [[0.09 * Math.cos(x), 0.09 * Math.sin(x), H - 0.15], [0.09 * Math.cos(y), 0.09 * Math.sin(y), H - 0.15], e], B, 0.8);
      }
    }
    const balls = [[0, 0, H + 2, 1.5], ...Array.from({ length: 7 }, (_, i) => {
      const a = i * 0.9 + r.next() * 0.5;
      return [Math.cos(a) * r.range(0.8, 1.35), Math.sin(a) * r.range(0.8, 1.35), H + r.range(0.9, 2.9), r.range(0.8, 1.15)];
    })], G = ["#4b6a2c", "#557633", "#3f5c27", "#64803a"];
    for (const [x, y, z, R] of balls) {
      const ring = (i, j) => {
        const p = Math.PI * (j / 5), q = 2 * Math.PI * (i % 7) / 7 + x, k = R * ((far ? 0.92 : 0.72) + 0.12 * Math.sin(5 * q + 3 * p + y));
        return [x + k * Math.sin(p) * Math.cos(q), y + k * Math.sin(p) * Math.sin(q), z + 0.85 * k * Math.cos(p)];
      };
      for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
        const q = [ring(i, j + 1), ring(i + 1, j + 1), ...j ? [ring(i + 1, j)] : [], ring(i, j)], t = (far ? 0.65 : 0.3) + 0.4 * (1 - j / 5);
        m.face("leaf", j < 4 ? q : [q[0], q[2], q[3]], far ? "#4b6a2c" : "#3a5324", t);
      }
      if (far) continue;
      for (let i = 0, n = Math.round(R * 150); i < n; i++) {
        const w = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + r.next() * 0.4, q = Math.sqrt(1 - w * w), N2 = [q * Math.cos(a), q * Math.sin(a), w], k = R * r.range(0.82, 1.1), c = [x + N2[0] * k, y + N2[1] * k, z + N2[2] * k * 0.85];
        const tilt = [N2[0] + r.range(-0.7, 0.7), N2[1] + r.range(-0.7, 0.7), N2[2] + r.range(-0.3, 0.7)], l = Math.hypot(...tilt), T2 = tilt.map((e) => e / l), turn2 = r.next() * Math.PI, U0 = Math.abs(T2[2]) > 0.9 ? [1, 0, 0] : [-T2[1], T2[0], 0], ul = Math.hypot(...U0), u0 = U0.map((e) => e / ul), v0 = [T2[1] * u0[2] - T2[2] * u0[1], T2[2] * u0[0] - T2[0] * u0[2], T2[0] * u0[1] - T2[1] * u0[0]], u = u0.map((e, j) => e * Math.cos(turn2) + v0[j] * Math.sin(turn2)), v2 = v0.map((e, j) => e * Math.cos(turn2) - u0[j] * Math.sin(turn2)), s = r.range(0.1, 0.17);
        const at = (e, f) => c.map((h, j) => h + u[j] * e * s + v2[j] * f * s), tone = 0.5 + 0.5 * Math.max(0, Math.min(1, (c[2] - H) / 3.4)) + r.range(-0.1, 0.12);
        m.face("leaf", [at(-1.4, 0), at(-0.1, -0.62), at(1.4, 0), at(0.1, 0.62)], r.pick(G), tone);
      }
    }
  });
  return out;
}
function placements(l, box, buildings, { cars = 0.45 } = {}) {
  const kind = { street_lamp: "lamp", bench: "bench", waste_basket: "bin", bollard: "bollard", traffic_signals: "signal", bus_stop: "shelter", bicycle_parking: "rack", fire_hydrant: "hydrant" }, out = [];
  const put = (k, p, turn2, size) => {
    if (p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3] && !buildings.some((b) => inside(p, b.ring))) out.push([k, p[0], p[1], l.ground.edge(p) < 0 ? l.ground.road(p) + 0.02 : l.ground.walk(p), turn2, size]);
  };
  for (const o2 of l.objects) {
    let best = Infinity, turn2 = 0, look2 = {};
    for (const r of l.roads) r.line.forEach((q, i) => {
      const p = r.line[i - 1], d = p ? toSegment(o2.at, p, q) : Infinity;
      if (d < best) {
        best = d;
        look2 = r.look ?? {};
        const side2 = (q[0] - p[0]) * (o2.at[1] - p[1]) - (q[1] - p[1]) * (o2.at[0] - p[0]) > 0 ? 0 : 180;
        turn2 = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI + side2;
      }
    });
    if (["signal", "shelter", "hydrant"].includes(kind[o2.kind]) && l.ground.edge(o2.at) < (o2.kind === "bus_stop" ? 1.2 : 0.4)) {
      const a = (turn2 - 90) * Math.PI / 180, k = (o2.kind === "bus_stop" ? 1.2 : 0.4) - l.ground.edge(o2.at);
      put(kind[o2.kind], [o2.at[0] - Math.cos(a) * k, o2.at[1] - Math.sin(a) * k], turn2, 1);
      continue;
    }
    put(o2.kind === "street_lamp" && look2.lamp === "double" ? look2.baskets ? "lamp_basket" : "lamp_double" : kind[o2.kind], o2.at, turn2, 1);
  }
  const clear = (p, r) => !out.some((q) => Math.hypot(q[1] - p[0], q[2] - p[1]) < r) && !buildings.some((b) => inside(p, b.ring)), kerb = (a, b, u, v) => {
    const L = dist(a, b), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    return [a[0] + t[0] * u - t[1] * v, a[1] + t[1] * u + t[0] * v];
  }, angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  for (const c of l.crossings) {
    let q;
    for (const r of l.roads) if (r.class !== "pedestrian") r.line.forEach((p, i) => {
      const a = r.line[i - 1], d = a ? toSegment(c.at, a, p) : 9;
      if (d < 3 && (!q || d < q.d)) q = { d, a, b: p, half: WIDTH[r.class] / 2 };
    });
    if (q) for (const s of [1, -1]) {
      const L = dist(q.a, q.b), t = [(q.b[0] - q.a[0]) / L, (q.b[1] - q.a[1]) / L], p = [c.at[0] + s * (t[1] * (q.half + 0.45) - t[0] * 2.1), c.at[1] + s * (-t[0] * (q.half + 0.45) - t[1] * 2.1)];
      if (clear(p, 1.5)) put("sign_walk", p, angle(q.a, q.b) + (s > 0 ? -90 : 90), 1);
    }
  }
  l.roads.forEach((r, k) => {
    const d = dice(`cars${k}${r.name}`), half2 = WIDTH[r.class] / 2;
    if (!cars || ["pedestrian", "secondary", "primary", "trunk"].includes(r.class)) return;
    const line = even(r.line), long = line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0), at = (u) => {
      for (let i = 1; i < line.length; i++) {
        const q = dist(line[i - 1], line[i]);
        if (u <= q || i === line.length - 1) return [line[i - 1], line[i], u];
        u -= q;
      }
    };
    for (const s of r.class === "living_street" ? [d.next() < 0.5 ? 1 : -1] : [1, -1]) for (let u = 9; u < long - 9; u += d.range(5.4, 6.4)) {
      const [a, b, v] = at(u), p = kerb(a, b, v, s * (half2 - 0.72)), other = l.roads.some((o2, q) => q !== k && o2.line.some((w, i) => i && toSegment(p, o2.line[i - 1], w) < WIDTH[o2.class] / 2 + 4));
      if (d.next() > cars * (r.class === "living_street" ? 0.6 : 1) || other || l.crossings.some((c) => dist(c.at, p) < 7) || l.drives.some((o2) => o2.line.some((w, i) => i && toSegment(p, o2.line[i - 1], w) < 4)) || !clear(p, 2.6)) continue;
      put(`car${Math.floor(d.next() * 6)}`, p, angle(a, b) + (s > 0 ? 180 : 0) + d.range(-1.2, 1.2), 1);
      if (d.next() < 0.08) put(d.next() < 0.5 ? "sign_park" : "sign_no", kerb(a, b, v + 2.8, s * (half2 + 0.4)), angle(a, b) + (s > 0 ? 90 : -90), 1);
    }
  });
  for (const b of buildings) if (!b.far) for (const e of b.edges.filter((e2) => e2.main && e2.L > 6)) {
    const d = dice(`${b.id}/front`), eat = b.kinds?.some((k) => /restaurant|cafe|coffee|bar$|eatery|pub/.test(k ?? "")), at = (u, v) => [e.a[0] + e.t[0] * u + e.out[0] * v, e.a[1] + e.t[1] * u + e.out[1] * v], face = Math.atan2(e.t[1], e.t[0]) * 180 / Math.PI, room = (u, v) => l.ground.edge(at(u, v));
    if (eat && d.next() < 0.6) {
      for (let u = d.range(1.8, Math.max(2, e.L - 6)), n = 0, k = `cafe${Math.floor(d.next() * 4)}`; n < 3 && u < e.L - 1.6; u += d.range(3, 3.5), n++) if (room(u, 2.3) > 1.2 && clear(at(u, 2.3), 1.9)) put(k, at(u, d.range(2.1, 2.5)), d.range(0, 360), 1);
    }
    if (d.next() < 0.3 && room(0.9, 0.5) > 1.4 && clear(at(0.9, 0.45), 1)) put("planter", at(0.9, 0.45), face, 1);
    if (d.next() < 0.14 && room(e.L - 0.8, 0.3) > 1.2 && clear(at(e.L - 0.8, 0.3), 1)) put("cabinet", at(e.L - 0.8, 0.3), face, 1);
  }
  l.trees.forEach((t, i) => {
    const r = dice(`t${i}`);
    put(`tree${Math.floor(r.next() * 3)}`, t.at, r.next() * 360, t.height ? Math.max(0.5, Math.min(3, t.height / 6.2)) : r.range(0.85, 1.35));
  });
  return out;
}

// src/glb.mjs
function pack(content, bin, size) {
  const json2 = Buffer.from(JSON.stringify(content)), j = Buffer.concat([json2, Buffer.alloc((4 - json2.length % 4) % 4, 32)]), head = Buffer.alloc(20), mid = Buffer.alloc(8), total = 20 + j.length + (size ? 8 + size : 0);
  head.writeUInt32LE(1179937895, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(total, 8);
  head.writeUInt32LE(j.length, 12);
  head.writeUInt32LE(1313821514, 16);
  mid.writeUInt32LE(size, 0);
  mid.writeUInt32LE(5130562, 4);
  return Buffer.concat(size ? [head, j, mid, ...bin] : [head, j]);
}

// src/letters.json
var letters_default = { "0": [565, [[23, 350, 23, 350, 25, 409, 32, 460, 43, 508, 57, 551, 75, 588, 97, 621, 121, 649, 149, 671, 179, 689, 212, 702, 246, 709, 282, 712, 282, 712, 358, 702, 420, 671, 472, 622, 512, 549, 534, 460, 542, 350, 542, 350, 540, 291, 533, 240, 523, 193, 507, 149, 489, 112, 468, 80, 442, 51, 414, 29, 383, 11, 349, -2, 313, -9, 276, -12, 276, -12, 236, -9, 201, -1, 168, 13, 138, 32, 112, 55, 89, 84, 68, 117, 52, 155, 40, 197, 30, 245, 25, 295, 23, 350], [173, 350, 173, 350, 174, 303, 175, 260, 178, 221, 181, 184, 187, 152, 194, 125, 203, 100, 213, 80, 226, 64, 240, 52, 256, 45, 275, 43, 275, 43, 297, 45, 316, 51, 333, 60, 347, 74, 359, 92, 369, 114, 377, 142, 383, 173, 387, 209, 390, 251, 391, 298, 392, 350, 392, 350, 392, 397, 390, 440, 388, 479, 384, 516, 379, 548, 373, 576, 364, 600, 353, 620, 340, 636, 323, 648, 304, 655, 282, 657, 282, 657, 262, 655, 244, 649, 229, 640, 216, 626, 205, 608, 196, 586, 188, 558, 182, 527, 178, 491, 175, 448, 174, 402, 173, 350]]], "1": [565, [[466, 43, 466, 0, 120, 0, 120, 43, 137, 50, 154, 57, 171, 63, 188, 68, 205, 73, 222, 77, 222, 77, 222, 536, 226, 595, 207, 590, 188, 586, 168, 583, 147, 581, 127, 581, 106, 581, 106, 581, 101, 618, 138, 629, 176, 641, 217, 656, 258, 673, 296, 692, 332, 712, 332, 712, 366, 712, 366, 77, 383, 73, 400, 68, 416, 63, 433, 56, 450, 50, 466, 43, 466, 43]]], "2": [565, [[178, 633, 141, 478, 107, 478, 103, 489, 98, 500, 94, 513, 88, 527, 83, 541, 78, 555, 73, 570, 68, 584, 63, 599, 59, 613, 55, 626, 52, 638, 52, 638, 78, 657, 108, 675, 142, 690, 181, 702, 225, 710, 274, 712, 274, 712, 310, 710, 341, 706, 369, 698, 395, 687, 417, 674, 436, 659, 452, 641, 465, 622, 475, 601, 482, 578, 486, 555, 487, 530, 487, 530, 484, 489, 474, 451, 459, 415, 438, 378, 416, 345, 390, 313, 361, 281, 332, 252, 302, 225, 271, 198, 243, 174, 217, 151, 217, 151, 165, 116, 165, 112, 226, 118, 398, 118, 447, 230, 481, 230, 483, 213, 485, 194, 488, 174, 490, 152, 492, 131, 494, 110, 496, 88, 498, 67, 499, 48, 500, 29, 501, 13, 501, 0, 501, 0, 43, 0, 43, 64, 61, 81, 81, 98, 102, 118, 125, 139, 147, 161, 169, 185, 192, 210, 214, 235, 236, 262, 258, 290, 277, 318, 295, 346, 311, 375, 325, 403, 337, 432, 345, 462, 350, 490, 352, 518, 352, 518, 349, 553, 339, 582, 323, 608, 300, 627, 272, 638, 239, 642, 239, 642, 228, 642, 218, 641, 209, 640, 199, 638, 189, 636, 178, 633, 178, 633]]], "3": [565, [[257, 53, 257, 53, 273, 54, 287, 58, 302, 64, 316, 72, 329, 81, 342, 93, 353, 107, 362, 122, 370, 138, 375, 156, 379, 175, 380, 194, 380, 194, 379, 216, 375, 235, 369, 253, 360, 268, 350, 282, 339, 293, 325, 303, 311, 311, 296, 317, 280, 321, 264, 323, 248, 324, 248, 324, 190, 324, 190, 364, 340, 560, 374, 595, 374, 599, 320, 593, 169, 593, 130, 491, 96, 491, 93, 506, 89, 523, 86, 541, 82, 561, 79, 580, 76, 599, 73, 618, 70, 637, 69, 655, 67, 672, 66, 687, 66, 700, 66, 700, 502, 700, 502, 651, 329, 440, 286, 396, 286, 394, 320, 401, 351, 398, 379, 392, 405, 384, 429, 372, 449, 358, 468, 342, 483, 322, 496, 302, 507, 280, 514, 255, 519, 230, 520, 203, 520, 203, 518, 170, 510, 140, 499, 113, 482, 87, 463, 65, 441, 45, 415, 28, 387, 14, 357, 3, 324, -6, 290, -10, 256, -12, 256, -12, 236, -11, 216, -10, 196, -7, 176, -4, 157, 0, 140, 5, 122, 11, 106, 17, 92, 24, 78, 32, 66, 40, 55, 48, 55, 48, 92, 152, 121, 152, 126, 147, 131, 141, 138, 134, 145, 126, 152, 117, 160, 109, 167, 100, 175, 92, 182, 83, 189, 75, 195, 67, 201, 61, 201, 61, 208, 60, 216, 58, 224, 56, 233, 54, 244, 53, 257, 53]]], "4": [565, [[513, 43, 513, 0, 204, 0, 204, 43, 237, 53, 267, 61, 296, 67, 296, 67, 296, 180, 0, 180, 0, 225, 383, 712, 437, 712, 437, 245, 560, 245, 560, 180, 437, 180, 437, 67, 463, 61, 488, 53, 513, 43, 513, 43], [296, 245, 296, 458, 306, 528, 303, 528, 265, 458, 120, 271, 80, 238, 151, 245, 296, 245]]], "5": [565, [[408, 700, 455, 755, 489, 755, 489, 744, 489, 731, 488, 716, 487, 700, 486, 683, 484, 667, 482, 650, 480, 635, 477, 620, 474, 605, 472, 594, 469, 585, 469, 585, 195, 585, 177, 442, 260, 442, 296, 440, 328, 435, 358, 428, 386, 416, 411, 402, 433, 386, 452, 365, 468, 343, 481, 319, 491, 290, 496, 260, 498, 228, 498, 228, 496, 191, 488, 157, 477, 127, 460, 98, 441, 73, 418, 52, 391, 32, 363, 17, 331, 5, 296, -5, 260, -10, 223, -12, 223, -12, 185, -10, 150, -4, 117, 7, 87, 20, 61, 33, 40, 48, 40, 48, 82, 147, 111, 147, 116, 142, 121, 136, 127, 129, 133, 121, 140, 114, 146, 106, 153, 98, 159, 90, 165, 82, 171, 74, 176, 67, 181, 61, 181, 61, 188, 59, 194, 57, 200, 55, 206, 54, 213, 53, 222, 53, 222, 53, 242, 54, 260, 58, 278, 64, 295, 72, 309, 81, 323, 93, 334, 107, 344, 122, 352, 139, 358, 157, 362, 176, 363, 197, 363, 197, 361, 220, 357, 240, 350, 259, 339, 275, 327, 290, 313, 302, 296, 313, 279, 321, 259, 328, 238, 332, 216, 335, 194, 336, 194, 336, 107, 335, 147, 700, 408, 700]]], "6": [565, [[536, 215, 536, 215, 534, 181, 527, 150, 517, 121, 502, 94, 484, 70, 464, 50, 440, 31, 415, 16, 387, 4, 356, -5, 324, -10, 292, -12, 292, -12, 252, -10, 215, -3, 183, 8, 152, 23, 126, 41, 103, 62, 83, 87, 67, 115, 55, 145, 45, 179, 40, 213, 38, 250, 38, 250, 42, 312, 53, 369, 71, 422, 96, 473, 126, 518, 160, 560, 200, 598, 243, 631, 291, 660, 342, 685, 395, 704, 449, 718, 449, 718, 464, 675, 428, 662, 395, 647, 364, 629, 334, 608, 307, 585, 283, 559, 260, 529, 241, 498, 225, 465, 211, 428, 202, 389, 196, 349, 196, 349, 202, 358, 209, 366, 217, 375, 226, 383, 236, 390, 247, 398, 260, 404, 274, 410, 289, 415, 305, 418, 323, 420, 342, 421, 342, 421, 369, 419, 394, 415, 419, 408, 442, 398, 462, 385, 480, 369, 496, 350, 510, 329, 521, 305, 529, 277, 534, 247, 536, 215], [386, 203, 386, 203, 375, 287, 342, 335, 287, 351, 287, 351, 265, 349, 246, 343, 229, 334, 214, 321, 203, 308, 194, 293, 194, 293, 192, 283, 191, 272, 190, 261, 189, 248, 188, 236, 188, 225, 188, 225, 189, 202, 191, 181, 194, 160, 199, 139, 205, 120, 213, 104, 223, 88, 234, 75, 247, 64, 261, 56, 278, 51, 296, 49, 296, 49, 312, 50, 326, 55, 338, 62, 349, 71, 358, 82, 366, 95, 372, 110, 377, 126, 381, 144, 384, 163, 385, 183, 386, 203]]], "7": [565, [[156, 583, 117, 481, 83, 481, 80, 496, 76, 513, 73, 533, 70, 553, 67, 574, 64, 594, 61, 615, 58, 634, 56, 654, 54, 672, 53, 687, 53, 700, 53, 700, 521, 700, 521, 653, 486, 597, 456, 545, 430, 495, 406, 444, 386, 395, 368, 345, 352, 293, 338, 240, 327, 186, 316, 127, 306, 66, 298, 0, 298, 0, 156, 0, 183, 97, 214, 188, 249, 276, 290, 365, 335, 452, 384, 540, 384, 540, 421, 588, 371, 583, 156, 583]]], "8": [565, [[35, 157, 35, 157, 40, 202, 55, 241, 80, 275, 114, 304, 153, 327, 198, 345, 198, 345, 160, 370, 128, 396, 101, 426, 80, 459, 68, 494, 64, 533, 64, 533, 66, 559, 71, 582, 80, 605, 92, 626, 106, 644, 124, 661, 145, 676, 168, 688, 195, 699, 224, 706, 255, 711, 288, 712, 288, 712, 320, 711, 349, 707, 376, 700, 401, 691, 423, 680, 443, 667, 461, 652, 475, 635, 486, 616, 494, 595, 499, 573, 501, 550, 501, 550, 496, 511, 483, 477, 461, 446, 431, 419, 398, 398, 360, 383, 360, 383, 388, 367, 412, 352, 435, 337, 455, 321, 472, 305, 487, 289, 500, 272, 510, 254, 519, 236, 524, 216, 528, 196, 529, 175, 529, 175, 527, 149, 522, 125, 513, 102, 500, 80, 484, 60, 465, 43, 441, 26, 416, 13, 387, 3, 353, -6, 318, -10, 279, -12, 279, -12, 242, -10, 209, -6, 178, 1, 148, 11, 123, 23, 101, 37, 81, 53, 65, 70, 52, 90, 42, 112, 37, 134, 35, 157], [387, 146, 387, 146, 386, 168, 381, 187, 375, 204, 365, 220, 354, 234, 342, 248, 327, 260, 311, 272, 294, 284, 275, 295, 256, 306, 236, 318, 236, 318, 215, 298, 199, 277, 188, 254, 181, 229, 176, 205, 175, 182, 175, 182, 176, 166, 178, 150, 181, 134, 186, 118, 192, 104, 201, 92, 211, 80, 222, 70, 235, 61, 250, 54, 268, 50, 287, 49, 287, 49, 303, 50, 318, 53, 331, 57, 342, 63, 353, 70, 362, 79, 369, 88, 376, 98, 381, 110, 384, 122, 386, 134, 387, 146], [200, 554, 200, 554, 204, 523, 215, 495, 234, 470, 259, 446, 287, 425, 320, 406, 320, 406, 337, 424, 350, 443, 360, 464, 366, 486, 370, 510, 371, 536, 371, 536, 368, 572, 360, 600, 348, 623, 330, 639, 310, 648, 286, 651, 286, 651, 258, 648, 237, 638, 221, 623, 209, 602, 202, 580, 200, 554]]], "9": [565, [[38, 482, 38, 482, 40, 516, 46, 546, 56, 575, 70, 602, 87, 626, 107, 648, 130, 667, 156, 682, 184, 695, 216, 705, 249, 710, 284, 712, 284, 712, 322, 710, 356, 703, 388, 693, 418, 677, 443, 659, 466, 638, 486, 612, 502, 584, 515, 553, 524, 517, 529, 480, 531, 441, 531, 441, 528, 379, 518, 323, 503, 270, 481, 218, 455, 173, 424, 132, 387, 94, 346, 62, 302, 35, 251, 12, 199, -3, 144, -12, 144, -12, 121, 31, 193, 57, 251, 93, 298, 139, 335, 196, 360, 260, 376, 331, 376, 331, 362, 315, 345, 302, 326, 290, 303, 281, 276, 276, 246, 274, 246, 274, 217, 276, 191, 280, 166, 287, 141, 297, 119, 310, 100, 327, 82, 346, 67, 368, 55, 392, 45, 420, 40, 450, 38, 482], [188, 488, 188, 488, 189, 469, 191, 450, 195, 433, 200, 416, 206, 401, 214, 387, 224, 374, 234, 364, 246, 356, 260, 349, 275, 345, 291, 344, 291, 344, 311, 345, 328, 349, 344, 356, 358, 364, 370, 375, 379, 387, 379, 387, 380, 397, 381, 407, 382, 419, 383, 432, 383, 444, 383, 456, 383, 456, 382, 482, 381, 507, 378, 531, 373, 554, 367, 574, 360, 593, 351, 609, 341, 623, 329, 635, 315, 644, 299, 649, 282, 651, 282, 651, 251, 646, 228, 633, 210, 611, 198, 578, 190, 538, 188, 488]]], A: [729, [[247, 38, 247, 0, 0, 0, 0, 38, 11, 45, 23, 50, 35, 56, 47, 60, 59, 64, 71, 67, 71, 67, 329, 712, 403, 712, 654, 67, 668, 64, 681, 60, 694, 56, 707, 50, 719, 44, 729, 38, 729, 38, 729, 0, 416, 0, 416, 38, 429, 44, 443, 50, 457, 55, 472, 60, 486, 64, 499, 67, 499, 67, 441, 226, 219, 226, 160, 67, 191, 61, 219, 51, 247, 38, 247, 38], [312, 480, 243, 291, 420, 291, 355, 482, 336, 568, 334, 568, 312, 480]]], B: [649, [[139, 0, 20, 0, 20, 38, 33, 45, 47, 51, 61, 57, 75, 62, 89, 65, 102, 67, 102, 67, 102, 633, 88, 636, 74, 640, 60, 645, 46, 650, 32, 656, 20, 662, 20, 662, 20, 700, 181, 700, 206, 700, 230, 701, 253, 703, 277, 705, 303, 706, 331, 706, 331, 706, 363, 705, 394, 703, 424, 699, 453, 693, 480, 685, 504, 674, 526, 660, 545, 643, 560, 624, 572, 599, 579, 572, 581, 540, 581, 540, 580, 519, 576, 499, 570, 481, 561, 463, 550, 447, 538, 432, 523, 419, 507, 407, 490, 397, 470, 388, 451, 382, 430, 377, 430, 377, 430, 373, 452, 369, 473, 364, 495, 358, 516, 349, 535, 339, 553, 326, 570, 311, 584, 293, 596, 274, 605, 251, 610, 226, 612, 199, 612, 199, 609, 164, 601, 133, 588, 106, 570, 81, 548, 60, 524, 42, 495, 27, 464, 15, 431, 6, 395, -1, 360, -5, 323, -6, 323, -6, 308, -6, 293, -6, 277, -5, 260, -4, 244, -4, 227, -3, 210, -2, 194, -2, 179, -1, 163, 0, 150, 0, 139, 0, 139, 0], [322, 59, 322, 59, 362, 63, 394, 76, 421, 97, 441, 125, 453, 158, 457, 196, 457, 196, 456, 220, 452, 241, 445, 259, 436, 274, 425, 287, 412, 298, 397, 306, 380, 313, 362, 318, 342, 321, 321, 322, 299, 323, 299, 323, 246, 323, 246, 66, 256, 64, 265, 62, 276, 61, 288, 60, 303, 59, 322, 59], [246, 388, 278, 388, 290, 388, 301, 389, 312, 390, 323, 391, 334, 392, 344, 393, 344, 393, 369, 406, 390, 422, 407, 443, 421, 466, 428, 492, 431, 519, 431, 519, 427, 558, 416, 588, 398, 612, 373, 628, 345, 638, 313, 641, 313, 641, 299, 641, 286, 641, 275, 640, 264, 639, 255, 638, 246, 637, 246, 637, 246, 388]]], C: [652, [[491, 70, 540, 210, 581, 210, 584, 198, 586, 186, 589, 172, 591, 156, 593, 140, 595, 124, 596, 106, 597, 90, 598, 73, 599, 57, 599, 42, 599, 28, 599, 28, 573, 15, 544, 4, 512, -3, 476, -8, 440, -11, 404, -12, 404, -12, 349, -10, 300, -3, 254, 9, 210, 25, 172, 47, 139, 74, 109, 107, 85, 144, 65, 187, 50, 236, 42, 291, 39, 351, 39, 351, 42, 413, 52, 466, 68, 515, 89, 558, 114, 595, 144, 627, 178, 654, 215, 675, 256, 692, 299, 703, 344, 710, 389, 712, 389, 712, 432, 711, 472, 708, 509, 703, 543, 695, 571, 687, 596, 677, 596, 677, 596, 665, 595, 652, 595, 636, 593, 619, 592, 601, 590, 584, 587, 565, 584, 547, 582, 530, 578, 512, 576, 498, 573, 485, 573, 485, 531, 485, 476, 636, 469, 639, 459, 642, 447, 644, 433, 646, 420, 647, 406, 647, 406, 647, 379, 645, 353, 640, 329, 631, 305, 617, 284, 600, 265, 578, 247, 551, 233, 521, 221, 486, 212, 444, 207, 400, 205, 350, 205, 350, 212, 260, 231, 188, 262, 130, 305, 87, 357, 61, 417, 53, 417, 53, 435, 54, 451, 55, 465, 58, 476, 61, 485, 65, 491, 70, 491, 70]]], D: [736, [[130, 0, 20, 0, 20, 38, 32, 45, 45, 50, 58, 56, 73, 60, 87, 64, 102, 67, 102, 67, 102, 633, 87, 637, 72, 641, 58, 646, 44, 651, 31, 656, 20, 662, 20, 662, 20, 700, 136, 700, 148, 700, 162, 700, 178, 701, 195, 702, 212, 703, 230, 704, 248, 705, 266, 706, 283, 707, 299, 707, 313, 708, 326, 708, 326, 708, 383, 705, 434, 698, 482, 685, 526, 667, 564, 645, 598, 618, 627, 586, 651, 550, 671, 509, 685, 462, 693, 413, 696, 359, 696, 359, 693, 304, 685, 255, 672, 208, 653, 164, 629, 126, 600, 92, 564, 62, 524, 37, 479, 18, 426, 3, 369, -6, 306, -9, 306, -9, 296, -9, 285, -8, 271, -7, 256, -6, 240, -5, 224, -4, 207, -3, 191, -2, 174, -1, 158, -1, 143, 0, 130, 0, 130, 0], [313, 643, 313, 643, 301, 643, 289, 643, 277, 642, 265, 641, 255, 640, 246, 639, 246, 639, 246, 60, 249, 59, 254, 59, 260, 59, 267, 58, 274, 58, 281, 58, 288, 57, 294, 57, 301, 57, 307, 56, 312, 56, 316, 56, 316, 56, 353, 59, 386, 67, 415, 80, 440, 98, 462, 120, 481, 145, 497, 174, 510, 206, 519, 241, 526, 279, 530, 318, 531, 358, 531, 358, 530, 395, 525, 430, 519, 464, 508, 497, 496, 527, 480, 555, 461, 580, 438, 601, 413, 619, 382, 633, 349, 640, 313, 643]]], E: [604, [[20, 700, 546, 700, 544, 669, 542, 638, 539, 607, 535, 575, 531, 545, 526, 517, 526, 517, 485, 517, 439, 635, 252, 635, 252, 390, 374, 390, 418, 467, 450, 467, 453, 432, 454, 396, 455, 358, 454, 318, 453, 281, 450, 246, 450, 246, 418, 246, 374, 325, 252, 325, 252, 65, 447, 65, 500, 192, 541, 192, 544, 179, 546, 164, 549, 149, 552, 133, 554, 116, 556, 100, 557, 82, 558, 65, 560, 48, 560, 31, 561, 15, 561, 0, 561, 0, 20, 0, 20, 38, 32, 44, 45, 50, 58, 55, 73, 60, 87, 64, 102, 67, 102, 67, 102, 633, 88, 636, 74, 640, 60, 645, 45, 650, 32, 656, 20, 662, 20, 662, 20, 700]]], F: [575, [[242, 307, 242, 67, 273, 61, 301, 51, 329, 38, 329, 38, 329, 0, 20, 0, 20, 38, 31, 44, 42, 49, 54, 55, 66, 59, 79, 63, 92, 67, 92, 67, 92, 633, 77, 637, 64, 641, 52, 646, 40, 651, 30, 657, 20, 662, 20, 662, 20, 700, 543, 700, 543, 686, 542, 672, 541, 657, 540, 640, 538, 625, 537, 609, 535, 592, 533, 576, 531, 561, 528, 545, 526, 531, 523, 517, 523, 517, 482, 517, 436, 635, 242, 635, 242, 372, 379, 372, 424, 449, 454, 449, 456, 431, 458, 413, 460, 394, 460, 374, 461, 355, 461, 336, 461, 336, 460, 316, 459, 297, 459, 278, 457, 260, 456, 243, 454, 228, 454, 228, 424, 228, 379, 307, 242, 307]]], G: [709, [[636, 268, 636, 44, 621, 37, 605, 31, 587, 24, 567, 17, 547, 11, 526, 6, 504, 1, 483, -3, 462, -7, 441, -10, 422, -11, 405, -12, 405, -12, 349, -9, 298, -2, 252, 11, 208, 28, 170, 51, 137, 79, 107, 112, 83, 150, 64, 192, 50, 241, 42, 293, 39, 350, 39, 350, 43, 413, 53, 468, 70, 517, 93, 560, 119, 597, 151, 629, 186, 655, 224, 676, 265, 692, 309, 703, 352, 710, 396, 712, 396, 712, 440, 711, 481, 708, 520, 703, 557, 696, 587, 687, 612, 677, 612, 677, 612, 666, 611, 653, 611, 639, 609, 622, 608, 605, 606, 588, 604, 570, 601, 552, 599, 534, 595, 516, 592, 500, 588, 485, 588, 485, 547, 485, 491, 637, 482, 640, 471, 643, 458, 645, 443, 646, 429, 647, 414, 647, 414, 647, 386, 645, 360, 640, 335, 631, 310, 618, 288, 601, 268, 580, 250, 553, 235, 523, 222, 488, 212, 446, 207, 401, 205, 350, 205, 350, 207, 306, 212, 267, 221, 230, 232, 194, 247, 163, 264, 136, 284, 111, 306, 91, 331, 75, 358, 63, 387, 55, 417, 53, 417, 53, 427, 53, 438, 54, 448, 56, 459, 57, 469, 60, 478, 62, 487, 65, 495, 68, 503, 71, 509, 74, 514, 77, 517, 80, 517, 80, 517, 268, 500, 270, 484, 273, 468, 278, 453, 284, 439, 290, 425, 297, 425, 297, 425, 335, 698, 335, 698, 297, 691, 291, 683, 286, 674, 281, 663, 276, 650, 272, 636, 268, 636, 268]]], H: [769, [[323, 38, 323, 0, 20, 0, 20, 38, 32, 44, 45, 50, 60, 55, 75, 60, 89, 64, 102, 67, 102, 67, 102, 633, 86, 636, 71, 640, 56, 645, 42, 651, 30, 656, 20, 662, 20, 662, 20, 700, 323, 700, 323, 662, 312, 655, 301, 649, 290, 644, 277, 639, 264, 636, 252, 633, 252, 633, 252, 391, 517, 391, 517, 633, 503, 636, 490, 640, 478, 645, 466, 651, 456, 656, 446, 662, 446, 662, 446, 700, 749, 700, 749, 662, 737, 655, 724, 649, 710, 644, 695, 640, 681, 636, 667, 633, 667, 633, 667, 67, 682, 64, 697, 60, 712, 55, 725, 49, 738, 44, 749, 38, 749, 38, 749, 0, 446, 0, 446, 38, 457, 44, 467, 50, 479, 55, 491, 60, 504, 64, 517, 67, 517, 67, 517, 326, 252, 326, 252, 67, 265, 64, 277, 60, 289, 56, 301, 51, 312, 45, 323, 38, 323, 38]]], I: [372, [[342, 38, 342, 0, 30, 0, 30, 38, 57, 51, 84, 61, 111, 67, 111, 67, 111, 633, 97, 636, 83, 639, 69, 644, 55, 650, 42, 656, 30, 662, 30, 662, 30, 700, 342, 700, 342, 662, 329, 655, 316, 649, 303, 644, 288, 639, 274, 635, 261, 633, 261, 633, 261, 67, 275, 64, 288, 60, 303, 56, 317, 51, 330, 45, 342, 38, 342, 38]]], J: [365, [[27, 662, 27, 700, 335, 700, 335, 662, 324, 655, 312, 649, 299, 644, 285, 639, 272, 636, 259, 633, 259, 633, 259, 121, 256, 69, 248, 24, 235, -13, 217, -47, 198, -74, 177, -96, 154, -115, 131, -130, 108, -141, 86, -149, 67, -156, 51, -160, 51, -160, 32, -134, 42, -125, 52, -115, 61, -103, 70, -90, 78, -74, 86, -56, 92, -35, 98, -12, 103, 15, 106, 45, 108, 78, 109, 115, 109, 115, 109, 633, 94, 637, 80, 640, 66, 645, 51, 649, 39, 655, 27, 662, 27, 662]]], K: [710, [[399, 662, 399, 700, 667, 700, 667, 662, 655, 655, 642, 649, 628, 644, 614, 639, 600, 635, 588, 633, 588, 633, 398, 392, 415, 369, 432, 345, 452, 320, 474, 292, 495, 264, 518, 236, 542, 206, 566, 177, 590, 148, 615, 118, 639, 90, 662, 63, 662, 63, 710, 34, 710, 0, 536, 0, 496, 28, 479, 49, 463, 71, 446, 95, 428, 120, 410, 145, 393, 171, 375, 197, 359, 224, 342, 250, 325, 277, 310, 303, 295, 328, 295, 328, 252, 328, 252, 67, 266, 64, 280, 60, 292, 55, 304, 49, 314, 44, 323, 38, 323, 38, 323, 0, 20, 0, 20, 38, 34, 45, 47, 50, 61, 56, 75, 60, 89, 64, 102, 67, 102, 67, 102, 633, 87, 636, 72, 639, 58, 644, 44, 650, 31, 656, 20, 662, 20, 662, 20, 700, 323, 700, 323, 662, 314, 657, 303, 651, 292, 646, 279, 641, 266, 637, 252, 633, 252, 633, 252, 379, 311, 393, 472, 633, 458, 636, 445, 640, 433, 646, 420, 651, 409, 657, 399, 662, 399, 662]]], L: [583, [[20, 662, 20, 700, 348, 700, 348, 662, 333, 655, 318, 649, 302, 644, 284, 639, 268, 635, 252, 633, 252, 633, 252, 65, 445, 65, 512, 244, 553, 244, 556, 227, 558, 210, 561, 190, 563, 169, 565, 147, 566, 125, 567, 102, 568, 80, 569, 58, 569, 36, 569, 17, 569, 0, 569, 0, 20, 0, 20, 38, 35, 46, 50, 52, 64, 57, 77, 61, 90, 65, 102, 67, 102, 67, 102, 633, 71, 640, 44, 650, 20, 662, 20, 662]]], M: [930, [[909, 38, 909, 0, 610, 0, 610, 38, 623, 44, 636, 50, 649, 55, 662, 60, 676, 63, 690, 67, 690, 67, 690, 485, 695, 602, 687, 602, 654, 495, 461, 0, 415, 0, 223, 491, 187, 608, 178, 608, 179, 481, 179, 71, 192, 68, 206, 63, 221, 58, 236, 52, 250, 45, 264, 38, 264, 38, 264, 0, 20, 0, 20, 38, 32, 44, 45, 50, 60, 57, 75, 64, 90, 69, 104, 72, 104, 72, 104, 633, 90, 636, 76, 640, 62, 644, 47, 649, 34, 655, 22, 662, 22, 662, 22, 700, 293, 700, 446, 293, 475, 197, 476, 197, 506, 295, 662, 700, 910, 700, 910, 662, 898, 655, 886, 650, 874, 645, 860, 640, 847, 636, 834, 633, 834, 633, 834, 66, 848, 63, 861, 59, 875, 54, 887, 49, 899, 43, 909, 38, 909, 38]]], N: [758, [[490, 662, 490, 700, 738, 700, 738, 662, 725, 652, 711, 643, 696, 636, 681, 628, 667, 623, 653, 618, 653, 618, 653, -12, 568, -12, 215, 498, 175, 575, 172, 575, 181, 495, 181, 78, 195, 74, 210, 68, 226, 62, 241, 54, 255, 46, 267, 38, 267, 38, 267, 0, 20, 0, 20, 38, 33, 46, 46, 53, 60, 61, 74, 67, 89, 73, 104, 78, 104, 78, 104, 624, 90, 630, 77, 636, 64, 642, 51, 649, 39, 656, 28, 663, 28, 663, 28, 700, 244, 700, 531, 284, 577, 198, 581, 198, 576, 284, 576, 618, 560, 624, 545, 630, 530, 638, 515, 645, 502, 654, 490, 662, 490, 662]]], O: [754, [[39, 350, 39, 350, 42, 402, 49, 449, 61, 495, 78, 538, 100, 576, 126, 610, 158, 640, 193, 665, 232, 685, 277, 700, 325, 709, 377, 712, 377, 712, 431, 709, 478, 700, 522, 685, 562, 664, 597, 639, 628, 610, 654, 574, 675, 536, 692, 495, 704, 448, 712, 400, 714, 350, 714, 350, 711, 298, 704, 251, 692, 206, 675, 162, 653, 124, 628, 91, 596, 60, 561, 35, 522, 15, 477, 0, 429, -9, 377, -12, 377, -12, 323, -9, 276, 0, 232, 15, 191, 36, 157, 61, 126, 91, 99, 126, 78, 164, 61, 206, 49, 252, 41, 300, 39, 350], [209, 350, 209, 350, 210, 308, 213, 269, 219, 232, 227, 196, 238, 165, 251, 138, 267, 113, 285, 92, 306, 76, 330, 63, 356, 55, 386, 53, 386, 53, 414, 56, 438, 63, 459, 76, 478, 93, 494, 113, 508, 138, 520, 166, 529, 197, 536, 232, 540, 270, 543, 309, 544, 350, 544, 350, 543, 392, 540, 431, 535, 469, 527, 504, 517, 535, 505, 563, 489, 587, 471, 608, 451, 625, 426, 637, 399, 645, 369, 647, 369, 647, 339, 644, 314, 637, 292, 625, 272, 607, 256, 587, 243, 563, 231, 534, 223, 503, 217, 469, 212, 430, 210, 391, 209, 350]]], P: [640, [[252, 267, 252, 67, 270, 64, 288, 60, 306, 56, 323, 50, 339, 44, 353, 38, 353, 38, 353, 0, 20, 0, 20, 38, 33, 45, 47, 51, 61, 56, 75, 60, 89, 64, 102, 67, 102, 67, 102, 633, 87, 636, 72, 640, 58, 645, 44, 650, 32, 656, 20, 662, 20, 662, 20, 700, 146, 700, 175, 700, 205, 702, 238, 704, 272, 706, 303, 708, 332, 708, 332, 708, 368, 707, 402, 703, 436, 698, 469, 689, 498, 677, 526, 662, 551, 643, 571, 621, 589, 596, 603, 565, 610, 531, 613, 492, 613, 492, 610, 454, 602, 420, 590, 390, 572, 362, 551, 339, 527, 319, 499, 302, 469, 288, 437, 278, 402, 270, 367, 265, 332, 264, 332, 264, 328, 264, 323, 264, 316, 264, 308, 264, 301, 264, 293, 265, 284, 265, 276, 265, 269, 266, 261, 266, 256, 266, 252, 267, 252, 267], [306, 643, 306, 643, 293, 643, 283, 642, 275, 642, 267, 640, 259, 639, 252, 637, 252, 637, 252, 333, 259, 331, 268, 330, 279, 330, 290, 329, 300, 329, 308, 329, 308, 329, 326, 330, 343, 333, 360, 338, 376, 345, 391, 355, 405, 366, 417, 380, 427, 396, 436, 415, 443, 437, 447, 461, 448, 487, 448, 487, 443, 537, 430, 575, 409, 605, 380, 626, 346, 639, 306, 643]]], Q: [754, [[764, -87, 774, -112, 761, -125, 749, -137, 736, -148, 721, -160, 707, -170, 693, -180, 677, -189, 661, -196, 645, -202, 628, -207, 611, -209, 593, -210, 593, -210, 562, -208, 531, -203, 501, -193, 468, -182, 436, -169, 404, -155, 369, -141, 334, -127, 298, -114, 259, -102, 219, -93, 177, -86, 177, -86, 202, -42, 234, -37, 266, -36, 297, -37, 328, -41, 358, -46, 389, -52, 419, -60, 449, -68, 480, -76, 510, -84, 541, -91, 571, -97, 603, -101, 634, -104, 665, -104, 698, -102, 731, -96, 764, -87, 764, -87], [39, 350, 39, 350, 42, 402, 49, 449, 61, 495, 78, 538, 100, 576, 126, 610, 158, 640, 193, 665, 232, 685, 277, 700, 325, 709, 377, 712, 377, 712, 431, 709, 478, 700, 522, 685, 562, 664, 597, 639, 628, 610, 654, 574, 675, 536, 692, 495, 704, 448, 712, 400, 714, 350, 714, 350, 711, 298, 704, 251, 692, 206, 675, 162, 653, 124, 628, 91, 596, 60, 561, 35, 522, 15, 477, 0, 429, -9, 377, -12, 377, -12, 323, -9, 276, 0, 232, 15, 191, 36, 157, 61, 126, 91, 99, 126, 78, 164, 61, 206, 49, 252, 41, 300, 39, 350], [209, 350, 209, 350, 210, 308, 213, 269, 219, 232, 227, 196, 238, 165, 251, 138, 267, 113, 285, 92, 306, 76, 330, 63, 356, 55, 386, 53, 386, 53, 414, 56, 438, 63, 459, 76, 478, 93, 494, 113, 508, 138, 520, 166, 529, 197, 536, 232, 540, 270, 543, 309, 544, 350, 544, 350, 543, 392, 540, 431, 535, 469, 527, 504, 517, 535, 505, 563, 489, 587, 471, 608, 451, 625, 426, 637, 399, 645, 369, 647, 369, 647, 339, 644, 314, 637, 292, 625, 272, 607, 256, 587, 243, 563, 231, 534, 223, 503, 217, 469, 212, 430, 210, 391, 209, 350]]], R: [697, [[252, 303, 252, 67, 267, 63, 281, 59, 293, 54, 305, 49, 317, 43, 328, 38, 328, 38, 328, 0, 20, 0, 20, 38, 35, 46, 49, 52, 62, 57, 76, 61, 89, 64, 102, 67, 102, 67, 102, 633, 70, 641, 43, 651, 20, 662, 20, 662, 20, 700, 126, 700, 140, 700, 155, 700, 172, 701, 189, 702, 207, 703, 225, 704, 244, 705, 263, 706, 282, 707, 301, 707, 320, 708, 338, 708, 338, 708, 374, 707, 408, 702, 440, 696, 470, 686, 496, 673, 520, 658, 541, 640, 558, 619, 572, 596, 582, 569, 588, 540, 590, 508, 590, 508, 586, 462, 574, 423, 555, 390, 528, 361, 496, 339, 459, 321, 459, 321, 487, 278, 515, 235, 544, 193, 575, 148, 607, 107, 639, 66, 639, 66, 687, 34, 687, 0, 520, 0, 477, 33, 447, 72, 420, 115, 396, 161, 372, 210, 352, 257, 333, 303, 333, 303, 252, 303], [302, 643, 302, 643, 282, 642, 266, 640, 252, 637, 252, 637, 252, 358, 311, 358, 344, 362, 373, 374, 398, 395, 418, 423, 430, 459, 434, 503, 434, 503, 433, 527, 430, 548, 424, 567, 416, 583, 407, 598, 396, 610, 383, 621, 369, 629, 354, 635, 337, 640, 320, 642, 302, 643]]], S: [558, [[116, 230, 157, 83, 166, 76, 176, 69, 188, 63, 203, 57, 221, 54, 241, 53, 241, 53, 276, 56, 306, 66, 333, 82, 353, 103, 365, 130, 369, 161, 369, 161, 366, 185, 358, 205, 346, 223, 328, 240, 308, 255, 286, 269, 261, 283, 236, 297, 209, 311, 182, 325, 156, 341, 132, 359, 109, 379, 89, 401, 73, 426, 59, 454, 52, 485, 49, 521, 49, 521, 51, 553, 57, 581, 67, 606, 81, 629, 97, 649, 117, 666, 139, 680, 164, 692, 191, 701, 221, 707, 252, 711, 284, 712, 284, 712, 324, 711, 362, 708, 398, 704, 432, 697, 463, 688, 492, 677, 492, 677, 491, 663, 490, 648, 489, 631, 487, 613, 484, 596, 482, 580, 479, 563, 476, 547, 474, 532, 470, 517, 468, 505, 465, 494, 465, 494, 424, 494, 378, 631, 369, 635, 357, 639, 343, 642, 326, 645, 310, 646, 294, 647, 294, 647, 267, 644, 244, 637, 223, 625, 207, 608, 197, 587, 194, 561, 194, 561, 197, 536, 205, 515, 218, 497, 236, 479, 256, 463, 278, 448, 303, 433, 329, 419, 357, 405, 385, 389, 411, 373, 435, 355, 458, 335, 478, 313, 495, 290, 509, 262, 516, 231, 519, 197, 519, 197, 511, 134, 489, 83, 452, 43, 398, 12, 333, -6, 253, -12, 253, -12, 231, -12, 210, -10, 189, -8, 167, -5, 147, -1, 127, 3, 108, 8, 91, 13, 76, 18, 62, 24, 51, 29, 42, 35, 42, 35, 43, 51, 45, 67, 47, 85, 50, 103, 53, 120, 56, 138, 59, 155, 62, 172, 65, 188, 68, 204, 72, 217, 75, 230, 75, 230, 116, 230]]], T: [667, [[505, 38, 505, 0, 161, 0, 161, 38, 175, 43, 190, 49, 207, 55, 224, 60, 241, 64, 258, 67, 258, 67, 258, 635, 142, 635, 78, 464, 37, 464, 34, 479, 32, 496, 29, 515, 26, 536, 24, 557, 22, 579, 20, 601, 18, 623, 17, 645, 16, 666, 15, 684, 15, 700, 15, 700, 652, 700, 652, 683, 651, 664, 650, 644, 649, 622, 647, 601, 645, 579, 643, 557, 641, 536, 638, 516, 635, 496, 633, 479, 630, 464, 630, 464, 588, 464, 524, 635, 408, 635, 408, 67, 426, 63, 443, 59, 460, 55, 476, 50, 491, 44, 505, 38, 505, 38]]], U: [715, [[7, 662, 7, 700, 315, 700, 315, 662, 291, 649, 266, 640, 239, 633, 239, 633, 239, 248, 240, 217, 244, 190, 250, 166, 259, 145, 269, 127, 282, 113, 297, 100, 314, 90, 333, 83, 353, 78, 375, 75, 399, 74, 399, 74, 421, 75, 441, 78, 460, 84, 477, 91, 493, 101, 508, 114, 520, 130, 531, 148, 539, 169, 545, 194, 549, 222, 550, 253, 550, 253, 550, 628, 534, 632, 519, 636, 503, 642, 487, 648, 473, 655, 462, 662, 462, 662, 462, 700, 710, 700, 710, 662, 697, 654, 684, 647, 670, 641, 655, 636, 641, 632, 627, 628, 627, 628, 627, 252, 619, 172, 597, 108, 560, 58, 507, 20, 444, -2, 369, -9, 369, -9, 285, -2, 217, 18, 162, 51, 121, 100, 97, 164, 89, 243, 89, 243, 89, 633, 75, 636, 61, 639, 47, 644, 33, 649, 19, 655, 7, 662, 7, 662]]], V: [734, [[438, 241, 564, 633, 548, 637, 533, 641, 519, 646, 504, 651, 492, 657, 480, 662, 480, 662, 480, 700, 734, 700, 734, 662, 725, 657, 715, 651, 703, 646, 689, 641, 676, 637, 662, 633, 662, 633, 432, 0, 333, -12, 75, 633, 61, 637, 48, 641, 35, 646, 22, 651, 10, 656, 0, 662, 0, 662, 0, 700, 333, 700, 333, 662, 321, 657, 308, 651, 295, 646, 280, 641, 266, 637, 251, 633, 251, 633, 391, 239, 414, 145, 416, 145, 438, 241]]], W: [1033, [[785, 292, 865, 633, 837, 639, 810, 649, 781, 662, 781, 662, 781, 700, 1033, 700, 1033, 662, 1021, 655, 1009, 649, 997, 644, 984, 640, 972, 636, 960, 633, 960, 633, 783, 0, 679, -12, 524, 472, 373, 0, 268, -12, 73, 633, 59, 636, 46, 640, 34, 645, 22, 650, 11, 656, 0, 662, 0, 662, 0, 700, 324, 700, 324, 662, 312, 656, 299, 651, 286, 646, 271, 641, 256, 637, 241, 633, 241, 633, 334, 280, 355, 150, 357, 150, 392, 285, 525, 700, 584, 700, 726, 290, 760, 160, 762, 160, 785, 292]]], X: [728, [[435, 662, 435, 700, 683, 700, 683, 662, 673, 657, 662, 651, 652, 646, 640, 641, 628, 637, 615, 633, 615, 633, 437, 372, 644, 67, 659, 63, 673, 59, 686, 55, 698, 49, 710, 44, 721, 38, 721, 38, 721, 0, 397, 0, 397, 38, 408, 44, 419, 49, 431, 55, 443, 59, 455, 63, 468, 67, 468, 67, 326, 287, 194, 66, 208, 63, 221, 60, 233, 56, 245, 51, 257, 45, 268, 38, 268, 38, 268, 0, 12, 0, 12, 38, 35, 50, 57, 60, 80, 67, 80, 67, 281, 352, 93, 633, 80, 637, 68, 641, 57, 646, 46, 651, 35, 657, 24, 662, 24, 662, 24, 700, 341, 700, 341, 662, 332, 657, 322, 652, 311, 648, 298, 642, 284, 638, 269, 633, 269, 633, 391, 432, 511, 633, 497, 636, 484, 640, 471, 646, 458, 651, 446, 657, 435, 662, 435, 662]]], Y: [698, [[453, 662, 453, 700, 698, 700, 698, 662, 687, 656, 676, 650, 665, 645, 652, 639, 639, 636, 627, 633, 627, 633, 433, 293, 433, 67, 447, 65, 460, 61, 473, 57, 485, 51, 498, 44, 509, 38, 509, 38, 509, 0, 201, 0, 201, 38, 213, 44, 226, 50, 239, 55, 254, 60, 268, 64, 283, 67, 283, 67, 283, 292, 81, 633, 66, 636, 51, 640, 38, 645, 24, 651, 12, 656, 0, 662, 0, 662, 0, 700, 328, 700, 328, 662, 318, 657, 307, 651, 296, 646, 283, 641, 269, 637, 254, 633, 254, 633, 397, 365, 533, 633, 518, 637, 503, 641, 489, 646, 475, 651, 464, 657, 453, 662, 453, 662]]], Z: [634, [[475, 65, 537, 211, 579, 211, 582, 196, 584, 180, 587, 164, 589, 145, 591, 127, 593, 109, 595, 89, 596, 71, 598, 52, 598, 33, 599, 16, 599, 0, 599, 0, 35, 0, 35, 65, 423, 635, 175, 635, 116, 492, 74, 492, 71, 508, 68, 524, 65, 542, 62, 561, 60, 580, 58, 599, 56, 618, 55, 636, 54, 654, 53, 671, 53, 686, 53, 700, 53, 700, 587, 700, 587, 635, 201, 65, 475, 65]]], \u0104: [729, [[247, 38, 247, 0, 0, 0, 0, 38, 11, 45, 23, 50, 35, 56, 47, 60, 59, 64, 71, 67, 71, 67, 329, 712, 403, 712, 654, 67, 668, 64, 681, 60, 694, 56, 707, 50, 719, 44, 729, 38, 729, 38, 729, 0, 692, 0, 668, -20, 648, -42, 632, -65, 619, -90, 612, -113, 610, -135, 610, -135, 612, -151, 617, -164, 626, -175, 637, -183, 650, -187, 664, -189, 664, -189, 672, -189, 680, -189, 687, -188, 695, -187, 702, -186, 710, -184, 710, -184, 710, -227, 699, -234, 685, -241, 669, -246, 649, -251, 630, -254, 609, -255, 609, -255, 571, -252, 540, -242, 516, -226, 497, -206, 487, -183, 483, -157, 483, -157, 484, -139, 488, -123, 494, -107, 502, -93, 511, -79, 523, -66, 536, -53, 551, -42, 567, -31, 585, -20, 604, -10, 624, 0, 624, 0, 416, 0, 416, 38, 429, 44, 443, 50, 457, 55, 472, 60, 486, 64, 499, 67, 499, 67, 441, 226, 219, 226, 160, 67, 191, 61, 219, 51, 247, 38, 247, 38], [312, 480, 243, 291, 420, 291, 355, 482, 336, 568, 334, 568, 312, 480]]], \u0106: [652, [[491, 70, 540, 210, 581, 210, 584, 198, 586, 186, 589, 172, 591, 156, 593, 140, 595, 124, 596, 106, 597, 90, 598, 73, 599, 57, 599, 42, 599, 28, 599, 28, 573, 15, 544, 4, 512, -3, 476, -8, 440, -11, 404, -12, 404, -12, 349, -10, 300, -3, 254, 9, 210, 25, 172, 47, 139, 74, 109, 107, 85, 144, 65, 187, 50, 236, 42, 291, 39, 351, 39, 351, 42, 413, 52, 466, 68, 515, 89, 558, 114, 595, 144, 627, 178, 654, 215, 675, 256, 692, 299, 703, 344, 710, 389, 712, 389, 712, 432, 711, 472, 708, 509, 703, 543, 695, 571, 687, 596, 677, 596, 677, 596, 665, 595, 652, 595, 636, 593, 619, 592, 601, 590, 584, 587, 565, 584, 547, 582, 530, 578, 512, 576, 498, 573, 485, 573, 485, 531, 485, 476, 636, 469, 639, 459, 642, 447, 644, 433, 646, 420, 647, 406, 647, 406, 647, 379, 645, 353, 640, 329, 631, 305, 617, 284, 600, 265, 578, 247, 551, 233, 521, 221, 486, 212, 444, 207, 400, 205, 350, 205, 350, 212, 260, 231, 188, 262, 130, 305, 87, 357, 61, 417, 53, 417, 53, 435, 54, 451, 55, 465, 58, 476, 61, 485, 65, 491, 70, 491, 70], [284, 769, 426, 898, 437, 898, 449, 898, 463, 896, 476, 894, 490, 891, 503, 888, 515, 884, 527, 879, 538, 875, 547, 870, 554, 866, 559, 861, 559, 861, 559, 841, 312, 745, 284, 769]]], \u0118: [604, [[20, 700, 546, 700, 544, 669, 542, 638, 539, 607, 535, 575, 531, 545, 526, 517, 526, 517, 485, 517, 439, 635, 252, 635, 252, 390, 374, 390, 418, 467, 450, 467, 453, 432, 454, 396, 455, 358, 454, 318, 453, 281, 450, 246, 450, 246, 418, 246, 374, 325, 252, 325, 252, 65, 447, 65, 500, 192, 541, 192, 544, 182, 546, 169, 549, 154, 551, 136, 553, 118, 555, 99, 556, 80, 557, 61, 559, 43, 559, 26, 560, 12, 561, 0, 561, 0, 523, 0, 499, -20, 479, -42, 463, -65, 450, -90, 443, -113, 441, -135, 441, -135, 443, -151, 448, -164, 457, -175, 469, -183, 481, -187, 495, -189, 495, -189, 503, -189, 511, -189, 518, -188, 526, -187, 533, -186, 541, -184, 541, -184, 541, -227, 530, -234, 516, -241, 500, -246, 481, -251, 462, -254, 441, -255, 441, -255, 403, -252, 372, -242, 347, -226, 328, -206, 318, -183, 314, -157, 314, -157, 319, -122, 332, -92, 354, -65, 384, -42, 417, -20, 456, 0, 456, 0, 20, 0, 20, 38, 32, 44, 45, 50, 58, 55, 73, 60, 87, 64, 102, 67, 102, 67, 102, 633, 88, 636, 74, 640, 60, 645, 45, 650, 32, 656, 20, 662, 20, 662, 20, 700]]], \u0141: [583, [[20, 662, 20, 700, 348, 700, 348, 662, 333, 655, 318, 649, 302, 644, 284, 639, 268, 635, 252, 633, 252, 633, 252, 419, 367, 490, 367, 411, 252, 340, 252, 65, 445, 65, 512, 244, 553, 244, 556, 227, 558, 210, 561, 190, 563, 169, 565, 147, 566, 125, 567, 102, 568, 80, 569, 58, 569, 36, 569, 17, 569, 0, 569, 0, 20, 0, 20, 38, 35, 46, 50, 52, 64, 57, 77, 61, 90, 65, 102, 67, 102, 67, 102, 248, 20, 198, 20, 277, 102, 327, 102, 633, 71, 640, 44, 650, 20, 662, 20, 662]]], \u0143: [758, [[490, 662, 490, 700, 738, 700, 738, 662, 725, 652, 711, 643, 696, 636, 681, 628, 667, 623, 653, 618, 653, 618, 653, -12, 568, -12, 215, 498, 175, 575, 172, 575, 181, 495, 181, 78, 195, 74, 210, 68, 226, 62, 241, 54, 255, 46, 267, 38, 267, 38, 267, 0, 20, 0, 20, 38, 33, 46, 46, 53, 60, 61, 74, 67, 89, 73, 104, 78, 104, 78, 104, 624, 90, 630, 77, 636, 64, 642, 51, 649, 39, 656, 28, 663, 28, 663, 28, 700, 244, 700, 531, 284, 577, 198, 581, 198, 576, 284, 576, 618, 560, 624, 545, 630, 530, 638, 515, 645, 502, 654, 490, 662, 490, 662], [315, 769, 457, 898, 468, 898, 480, 898, 494, 896, 507, 894, 521, 891, 534, 888, 546, 884, 558, 879, 569, 875, 578, 870, 585, 866, 590, 861, 590, 861, 590, 841, 343, 745, 315, 769]]], \u00D3: [754, [[39, 350, 39, 350, 42, 402, 49, 449, 61, 495, 78, 538, 100, 576, 126, 610, 158, 640, 193, 665, 232, 685, 277, 700, 325, 709, 377, 712, 377, 712, 431, 709, 478, 700, 522, 685, 562, 664, 597, 639, 628, 610, 654, 574, 675, 536, 692, 495, 704, 448, 712, 400, 714, 350, 714, 350, 711, 298, 704, 251, 692, 206, 675, 162, 653, 124, 628, 91, 596, 60, 561, 35, 522, 15, 477, 0, 429, -9, 377, -12, 377, -12, 323, -9, 276, 0, 232, 15, 191, 36, 157, 61, 126, 91, 99, 126, 78, 164, 61, 206, 49, 252, 41, 300, 39, 350], [209, 350, 209, 350, 210, 308, 213, 269, 219, 232, 227, 196, 238, 165, 251, 138, 267, 113, 285, 92, 306, 76, 330, 63, 356, 55, 386, 53, 386, 53, 414, 56, 438, 63, 459, 76, 478, 93, 494, 113, 508, 138, 520, 166, 529, 197, 536, 232, 540, 270, 543, 309, 544, 350, 544, 350, 543, 392, 540, 431, 535, 469, 527, 504, 517, 535, 505, 563, 489, 587, 471, 608, 451, 625, 426, 637, 399, 645, 369, 647, 369, 647, 339, 644, 314, 637, 292, 625, 272, 607, 256, 587, 243, 563, 231, 534, 223, 503, 217, 469, 212, 430, 210, 391, 209, 350], [283, 769, 425, 898, 436, 898, 448, 898, 462, 896, 475, 894, 489, 891, 502, 888, 514, 884, 526, 879, 537, 875, 546, 870, 553, 866, 558, 861, 558, 861, 558, 841, 311, 745, 283, 769]]], \u015A: [558, [[116, 230, 157, 83, 166, 76, 176, 69, 188, 63, 203, 57, 221, 54, 241, 53, 241, 53, 276, 56, 306, 66, 333, 82, 353, 103, 365, 130, 369, 161, 369, 161, 366, 185, 358, 205, 346, 223, 328, 240, 308, 255, 286, 269, 261, 283, 236, 297, 209, 311, 182, 325, 156, 341, 132, 359, 109, 379, 89, 401, 73, 426, 59, 454, 52, 485, 49, 521, 49, 521, 51, 553, 57, 581, 67, 606, 81, 629, 97, 649, 117, 666, 139, 680, 164, 692, 191, 701, 221, 707, 252, 711, 284, 712, 284, 712, 324, 711, 362, 708, 398, 704, 432, 697, 463, 688, 492, 677, 492, 677, 491, 663, 490, 648, 489, 631, 487, 613, 484, 596, 482, 580, 479, 563, 476, 547, 474, 532, 470, 517, 468, 505, 465, 494, 465, 494, 424, 494, 378, 631, 369, 635, 357, 639, 343, 642, 326, 645, 310, 646, 294, 647, 294, 647, 267, 644, 244, 637, 223, 625, 207, 608, 197, 587, 194, 561, 194, 561, 197, 536, 205, 515, 218, 497, 236, 479, 256, 463, 278, 448, 303, 433, 329, 419, 357, 405, 385, 389, 411, 373, 435, 355, 458, 335, 478, 313, 495, 290, 509, 262, 516, 231, 519, 197, 519, 197, 511, 134, 489, 83, 452, 43, 398, 12, 333, -6, 253, -12, 253, -12, 231, -12, 210, -10, 189, -8, 167, -5, 147, -1, 127, 3, 108, 8, 91, 13, 76, 18, 62, 24, 51, 29, 42, 35, 42, 35, 43, 51, 45, 67, 47, 85, 50, 103, 53, 120, 56, 138, 59, 155, 62, 172, 65, 188, 68, 204, 72, 217, 75, 230, 75, 230, 116, 230], [233, 769, 375, 898, 386, 898, 398, 898, 412, 896, 425, 894, 439, 891, 452, 888, 464, 884, 476, 879, 487, 875, 496, 870, 503, 866, 508, 861, 508, 861, 508, 841, 261, 745, 233, 769]]], \u0179: [634, [[475, 65, 537, 211, 579, 211, 582, 196, 584, 180, 587, 164, 589, 145, 591, 127, 593, 109, 595, 89, 596, 71, 598, 52, 598, 33, 599, 16, 599, 0, 599, 0, 35, 0, 35, 65, 423, 635, 175, 635, 116, 492, 74, 492, 71, 508, 68, 524, 65, 542, 62, 561, 60, 580, 58, 599, 56, 618, 55, 636, 54, 654, 53, 671, 53, 686, 53, 700, 53, 700, 587, 700, 587, 635, 201, 65, 475, 65], [263, 769, 405, 898, 416, 898, 428, 898, 442, 896, 455, 894, 469, 891, 482, 888, 494, 884, 506, 879, 517, 875, 526, 870, 533, 866, 538, 861, 538, 861, 538, 841, 291, 745, 263, 769]]], \u017B: [634, [[475, 65, 537, 211, 579, 211, 582, 196, 584, 180, 587, 164, 589, 145, 591, 127, 593, 109, 595, 89, 596, 71, 598, 52, 598, 33, 599, 16, 599, 0, 599, 0, 35, 0, 35, 65, 423, 635, 175, 635, 116, 492, 74, 492, 71, 508, 68, 524, 65, 542, 62, 561, 60, 580, 58, 599, 56, 618, 55, 636, 54, 654, 53, 671, 53, 686, 53, 700, 53, 700, 587, 700, 587, 635, 201, 65, 475, 65], [228, 819, 228, 819, 231, 839, 238, 855, 251, 868, 269, 878, 292, 883, 319, 885, 319, 885, 347, 883, 369, 877, 386, 868, 398, 855, 406, 838, 408, 819, 408, 819, 405, 800, 398, 784, 386, 771, 368, 761, 346, 756, 319, 754, 319, 754, 291, 756, 269, 762, 251, 771, 238, 784, 231, 800, 228, 819]]], \u00C9: [604, [[20, 700, 546, 700, 544, 669, 542, 638, 539, 607, 535, 575, 531, 545, 526, 517, 526, 517, 485, 517, 439, 635, 252, 635, 252, 390, 374, 390, 418, 467, 450, 467, 453, 432, 454, 396, 455, 358, 454, 318, 453, 281, 450, 246, 450, 246, 418, 246, 374, 325, 252, 325, 252, 65, 447, 65, 500, 192, 541, 192, 544, 179, 546, 164, 549, 149, 552, 133, 554, 116, 556, 100, 557, 82, 558, 65, 560, 48, 560, 31, 561, 15, 561, 0, 561, 0, 20, 0, 20, 38, 32, 44, 45, 50, 58, 55, 73, 60, 87, 64, 102, 67, 102, 67, 102, 633, 88, 636, 74, 640, 60, 645, 45, 650, 32, 656, 20, 662, 20, 662, 20, 700], [220, 769, 362, 898, 373, 898, 385, 898, 399, 896, 412, 894, 426, 891, 439, 888, 451, 884, 463, 879, 474, 875, 483, 870, 490, 866, 495, 861, 495, 861, 495, 841, 248, 745, 220, 769]]], a: [557, [[470, 145, 470, 145, 470, 131, 470, 118, 471, 107, 471, 96, 472, 85, 473, 73, 473, 73, 542, 63, 542, 28, 533, 24, 522, 20, 510, 16, 495, 12, 481, 8, 467, 5, 451, 1, 437, -2, 422, -4, 408, -7, 395, -9, 383, -10, 383, -10, 349, -10, 343, 6, 339, 21, 337, 36, 336, 53, 335, 71, 334, 92, 334, 92, 329, 92, 325, 79, 319, 66, 312, 54, 303, 41, 293, 31, 282, 21, 268, 11, 254, 4, 238, -3, 220, -8, 202, -11, 182, -12, 182, -12, 160, -11, 140, -8, 121, -2, 103, 6, 87, 15, 72, 26, 59, 39, 48, 53, 39, 70, 32, 88, 28, 107, 27, 127, 27, 127, 29, 156, 35, 180, 44, 201, 58, 220, 76, 235, 98, 249, 125, 260, 156, 269, 192, 276, 233, 282, 280, 286, 331, 289, 331, 289, 334, 342, 331, 384, 324, 415, 310, 438, 288, 451, 259, 455, 259, 455, 238, 454, 220, 451, 202, 445, 202, 445, 155, 325, 111, 325, 106, 334, 101, 343, 96, 353, 91, 363, 86, 374, 82, 386, 77, 397, 74, 409, 71, 421, 68, 433, 66, 445, 64, 456, 64, 456, 92, 472, 125, 486, 162, 497, 204, 505, 246, 510, 289, 512, 289, 512, 325, 511, 356, 506, 382, 500, 405, 490, 423, 479, 439, 466, 451, 450, 460, 433, 467, 415, 472, 395, 474, 374, 475, 353, 475, 353, 475, 314, 474, 278, 473, 245, 471, 211, 470, 178, 470, 145], [245, 68, 245, 68, 259, 69, 270, 72, 281, 76, 291, 82, 299, 88, 307, 95, 313, 103, 318, 111, 323, 119, 326, 127, 329, 135, 331, 142, 331, 142, 331, 242, 301, 241, 276, 239, 254, 236, 235, 232, 220, 226, 207, 220, 197, 211, 189, 201, 184, 191, 180, 178, 178, 164, 177, 148, 177, 148, 179, 124, 185, 105, 195, 89, 209, 77, 225, 70, 245, 68]]], b: [588, [[67, 29, 67, 669, -9, 677, -9, 716, 2, 720, 15, 724, 31, 728, 47, 732, 64, 735, 82, 739, 99, 741, 117, 744, 134, 747, 150, 749, 164, 751, 177, 752, 177, 752, 211, 752, 211, 406, 213, 406, 229, 437, 249, 463, 274, 484, 304, 500, 336, 509, 371, 512, 371, 512, 426, 505, 471, 485, 508, 451, 536, 402, 552, 341, 557, 266, 557, 266, 549, 181, 524, 113, 485, 60, 427, 21, 357, -1, 272, -9, 272, -9, 254, -9, 236, -7, 216, -5, 195, -3, 175, 0, 156, 3, 137, 7, 119, 11, 103, 15, 87, 20, 76, 24, 67, 29, 67, 29], [306, 432, 306, 432, 282, 429, 262, 420, 245, 405, 231, 384, 220, 361, 211, 335, 211, 335, 211, 70, 221, 64, 233, 58, 246, 54, 260, 51, 275, 49, 292, 48, 292, 48, 327, 54, 355, 71, 376, 99, 390, 140, 399, 193, 402, 259, 402, 259, 400, 309, 392, 350, 381, 385, 362, 412, 338, 427, 306, 432]]], c: [484, [[440, 102, 456, 81, 450, 68, 443, 56, 433, 45, 421, 34, 409, 24, 395, 15, 379, 7, 362, 0, 344, -5, 324, -9, 304, -11, 284, -12, 284, -12, 241, -10, 204, -4, 171, 7, 140, 21, 114, 38, 92, 60, 73, 85, 58, 112, 46, 143, 38, 177, 33, 212, 31, 250, 31, 250, 39, 329, 62, 393, 101, 445, 155, 483, 220, 505, 298, 512, 298, 512, 330, 511, 360, 507, 388, 502, 414, 494, 437, 486, 456, 477, 456, 477, 454, 465, 453, 453, 451, 440, 448, 426, 445, 412, 443, 399, 439, 385, 436, 371, 432, 359, 428, 346, 424, 335, 420, 326, 420, 326, 371, 326, 329, 445, 324, 448, 319, 451, 314, 453, 308, 454, 300, 455, 290, 455, 290, 455, 273, 454, 258, 451, 245, 446, 233, 437, 222, 427, 213, 413, 204, 396, 198, 375, 193, 352, 189, 324, 187, 293, 186, 258, 186, 258, 187, 231, 190, 206, 195, 183, 202, 160, 211, 140, 223, 123, 236, 106, 252, 93, 269, 83, 289, 74, 311, 70, 335, 68, 335, 68, 358, 69, 378, 72, 396, 78, 413, 85, 427, 93, 440, 102, 440, 102]]], d: [599, [[376, 99, 372, 99, 368, 84, 362, 70, 354, 57, 345, 44, 334, 32, 323, 22, 310, 12, 297, 4, 282, -3, 266, -8, 250, -11, 233, -12, 233, -12, 171, -5, 122, 16, 83, 51, 53, 101, 37, 164, 31, 242, 31, 242, 33, 285, 39, 323, 49, 358, 63, 389, 80, 417, 100, 441, 123, 462, 149, 479, 178, 492, 210, 502, 244, 507, 280, 509, 280, 509, 292, 509, 302, 509, 311, 508, 319, 507, 326, 506, 334, 506, 341, 504, 347, 503, 354, 501, 360, 498, 367, 496, 375, 493, 375, 493, 375, 669, 299, 677, 299, 716, 310, 720, 322, 724, 338, 727, 354, 730, 371, 733, 389, 737, 407, 740, 425, 742, 442, 745, 459, 748, 473, 750, 485, 752, 485, 752, 519, 752, 519, 71, 585, 63, 585, 28, 575, 23, 563, 19, 549, 15, 534, 11, 519, 7, 503, 4, 487, 1, 472, -2, 457, -4, 442, -7, 430, -9, 419, -10, 419, -10, 385, -10, 376, 99], [281, 68, 281, 68, 304, 71, 323, 78, 340, 90, 355, 109, 366, 133, 375, 165, 375, 165, 375, 434, 365, 439, 355, 443, 343, 447, 328, 450, 312, 451, 294, 452, 294, 452, 258, 446, 231, 428, 211, 400, 197, 358, 189, 308, 186, 247, 186, 247, 189, 196, 196, 153, 208, 117, 226, 89, 250, 73, 281, 68]]], e: [537, [[467, 104, 486, 84, 479, 72, 471, 61, 461, 50, 448, 38, 433, 28, 418, 19, 399, 10, 380, 3, 359, -3, 335, -8, 311, -11, 286, -12, 286, -12, 245, -10, 209, -4, 176, 7, 145, 21, 119, 38, 96, 60, 76, 85, 60, 112, 48, 142, 38, 176, 33, 212, 31, 250, 31, 250, 39, 330, 61, 394, 98, 445, 150, 483, 211, 505, 284, 512, 284, 512, 318, 510, 349, 506, 380, 498, 408, 486, 432, 471, 454, 452, 471, 428, 485, 400, 495, 368, 499, 330, 499, 288, 493, 241, 493, 241, 186, 241, 191, 191, 205, 150, 227, 115, 258, 88, 296, 73, 343, 68, 343, 68, 366, 69, 388, 72, 412, 78, 434, 85, 452, 94, 467, 104, 467, 104], [280, 455, 280, 455, 267, 454, 255, 452, 245, 448, 234, 442, 226, 433, 218, 423, 210, 408, 204, 392, 199, 373, 195, 349, 191, 323, 189, 293, 189, 293, 350, 293, 352, 342, 349, 381, 341, 413, 327, 437, 307, 450, 280, 455]]], f: [372, [[321, 752, 321, 752, 348, 751, 372, 749, 395, 745, 415, 739, 431, 735, 444, 730, 444, 730, 441, 707, 437, 685, 431, 662, 424, 640, 418, 620, 413, 604, 413, 604, 379, 604, 335, 699, 318, 698, 304, 697, 292, 694, 280, 689, 271, 681, 264, 672, 257, 660, 252, 644, 248, 627, 245, 604, 244, 579, 243, 550, 243, 550, 243, 500, 349, 500, 349, 437, 243, 437, 243, 63, 277, 58, 309, 50, 339, 39, 339, 39, 339, 0, 33, 0, 33, 39, 55, 50, 76, 58, 99, 63, 99, 63, 99, 437, 23, 437, 23, 476, 47, 490, 73, 501, 99, 509, 99, 509, 99, 544, 101, 584, 107, 617, 117, 647, 130, 672, 146, 693, 164, 711, 186, 725, 209, 735, 235, 743, 263, 748, 291, 751, 321, 752]]], g: [564, [[264, 512, 264, 512, 306, 510, 341, 506, 372, 499, 399, 489, 420, 477, 437, 465, 437, 465, 471, 496, 506, 519, 545, 536, 545, 536, 550, 532, 554, 527, 559, 522, 564, 515, 567, 508, 571, 501, 574, 494, 577, 486, 579, 479, 581, 472, 582, 466, 582, 461, 582, 461, 569, 437, 464, 437, 471, 426, 478, 414, 485, 401, 490, 384, 493, 367, 494, 347, 494, 347, 492, 325, 488, 305, 480, 285, 469, 266, 455, 249, 438, 234, 416, 219, 393, 208, 366, 198, 334, 191, 301, 186, 264, 185, 264, 185, 253, 185, 243, 185, 234, 186, 225, 186, 217, 187, 210, 188, 210, 188, 207, 184, 204, 179, 202, 174, 199, 168, 197, 162, 197, 157, 197, 157, 200, 146, 208, 137, 221, 130, 239, 123, 259, 117, 282, 112, 308, 106, 334, 100, 362, 94, 390, 86, 416, 78, 441, 68, 465, 55, 485, 41, 503, 25, 517, 5, 526, -18, 529, -44, 529, -44, 527, -70, 520, -94, 509, -115, 493, -135, 474, -152, 452, -167, 425, -181, 397, -192, 366, -200, 331, -207, 296, -211, 260, -212, 260, -212, 217, -211, 180, -207, 148, -201, 118, -193, 93, -184, 72, -173, 54, -160, 40, -147, 30, -132, 22, -116, 17, -100, 16, -84, 16, -84, 17, -66, 21, -50, 27, -36, 36, -23, 46, -11, 58, -1, 72, 9, 88, 17, 105, 24, 123, 31, 142, 37, 163, 42, 163, 42, 153, 45, 143, 48, 134, 52, 125, 56, 117, 61, 109, 67, 102, 73, 96, 79, 91, 87, 87, 95, 85, 103, 84, 113, 84, 113, 85, 122, 88, 130, 92, 139, 98, 147, 105, 154, 113, 162, 122, 168, 131, 175, 141, 181, 151, 186, 161, 191, 171, 195, 171, 195, 131, 208, 98, 226, 71, 250, 50, 280, 38, 314, 34, 353, 34, 353, 41, 400, 62, 439, 96, 470, 143, 494, 199, 507, 264, 512], [390, -76, 390, -76, 388, -59, 383, -45, 374, -32, 361, -22, 347, -13, 331, -5, 313, 1, 293, 7, 273, 13, 250, 18, 229, 24, 208, 30, 208, 30, 192, 16, 180, 3, 171, -10, 165, -25, 161, -40, 160, -58, 160, -58, 164, -87, 174, -110, 192, -129, 216, -144, 245, -152, 280, -155, 280, -155, 315, -152, 342, -144, 363, -131, 378, -115, 387, -96, 390, -76], [178, 348, 178, 348, 180, 316, 186, 290, 196, 269, 211, 254, 234, 245, 264, 242, 264, 242, 294, 245, 316, 254, 332, 270, 342, 291, 348, 317, 350, 348, 350, 348, 348, 382, 341, 408, 331, 429, 315, 443, 293, 452, 264, 455, 264, 455, 234, 452, 211, 443, 196, 429, 186, 408, 180, 381, 178, 348]]], h: [640, [[628, 39, 628, 0, 363, 0, 363, 39, 371, 44, 380, 48, 388, 52, 397, 56, 407, 60, 418, 63, 418, 63, 418, 265, 416, 318, 411, 360, 402, 392, 387, 414, 365, 428, 337, 432, 337, 432, 311, 429, 289, 420, 269, 405, 252, 385, 239, 364, 229, 341, 229, 341, 229, 63, 239, 60, 249, 57, 258, 54, 266, 50, 275, 45, 284, 39, 284, 39, 284, 0, 19, 0, 19, 39, 41, 49, 62, 57, 85, 63, 85, 63, 85, 669, 9, 677, 9, 716, 20, 720, 33, 724, 48, 728, 64, 732, 80, 735, 97, 739, 115, 741, 132, 744, 149, 747, 166, 749, 181, 751, 195, 752, 195, 752, 229, 752, 229, 399, 230, 399, 238, 414, 247, 429, 257, 443, 269, 456, 282, 468, 296, 479, 311, 488, 326, 496, 342, 503, 359, 508, 377, 511, 395, 512, 395, 512, 421, 511, 445, 508, 467, 503, 487, 494, 504, 483, 519, 469, 532, 451, 543, 429, 551, 405, 557, 374, 561, 341, 562, 302, 562, 302, 562, 63, 574, 60, 585, 57, 596, 54, 607, 50, 618, 45, 628, 39, 628, 39]]], i: [332, [[307, 39, 307, 0, 31, 0, 31, 39, 41, 44, 52, 49, 62, 53, 73, 56, 85, 60, 97, 63, 97, 63, 97, 429, 31, 437, 31, 476, 42, 480, 54, 484, 69, 488, 84, 492, 100, 495, 116, 499, 133, 501, 149, 504, 165, 507, 181, 509, 194, 511, 207, 512, 207, 512, 241, 512, 241, 63, 254, 60, 266, 56, 277, 53, 288, 48, 298, 44, 307, 39, 307, 39], [80, 664, 80, 664, 83, 686, 91, 704, 104, 719, 122, 730, 142, 737, 166, 739, 166, 739, 190, 737, 211, 730, 228, 719, 242, 704, 249, 685, 252, 664, 252, 664, 249, 642, 241, 625, 228, 610, 210, 599, 190, 592, 166, 590, 166, 590, 142, 592, 121, 599, 104, 610, 90, 625, 83, 643, 80, 664]]], j: [320, [[97, 24, 97, 429, 31, 437, 31, 476, 42, 481, 54, 485, 68, 489, 83, 493, 99, 496, 115, 500, 132, 502, 148, 505, 165, 507, 180, 509, 194, 511, 207, 512, 207, 512, 241, 512, 241, 43, 240, 12, 236, -15, 230, -41, 221, -65, 211, -86, 200, -105, 186, -122, 173, -138, 159, -151, 143, -163, 129, -174, 115, -182, 100, -190, 87, -197, 75, -202, 64, -206, 54, -210, 47, -212, 47, -212, 27, -182, 35, -177, 43, -171, 51, -162, 59, -152, 66, -140, 74, -125, 80, -107, 86, -87, 91, -64, 94, -38, 96, -9, 97, 24, 97, 24], [80, 664, 80, 664, 83, 686, 91, 704, 104, 719, 122, 730, 142, 737, 166, 739, 166, 739, 190, 737, 211, 730, 228, 719, 242, 704, 249, 685, 252, 664, 252, 664, 249, 642, 241, 625, 228, 610, 210, 599, 190, 592, 166, 590, 166, 590, 142, 592, 121, 599, 104, 610, 90, 625, 83, 643, 80, 664]]], k: [583, [[322, 461, 322, 500, 556, 500, 556, 461, 543, 456, 532, 451, 521, 447, 509, 443, 497, 440, 484, 437, 484, 437, 474, 423, 463, 410, 452, 398, 440, 384, 428, 372, 417, 360, 405, 348, 394, 337, 383, 326, 372, 315, 363, 305, 354, 296, 354, 296, 365, 281, 376, 266, 389, 248, 403, 229, 417, 209, 432, 189, 448, 167, 464, 146, 481, 125, 498, 103, 515, 83, 532, 63, 532, 63, 583, 39, 583, 0, 414, 0, 387, 24, 372, 45, 359, 64, 347, 82, 335, 100, 325, 117, 315, 134, 306, 151, 297, 167, 288, 183, 279, 198, 271, 214, 262, 229, 262, 229, 229, 239, 229, 63, 240, 61, 250, 58, 260, 54, 270, 50, 280, 45, 290, 39, 290, 39, 290, 0, 19, 0, 19, 39, 41, 49, 63, 57, 85, 63, 85, 63, 85, 669, 9, 677, 9, 716, 20, 720, 32, 724, 47, 728, 64, 732, 81, 735, 98, 739, 116, 741, 134, 744, 151, 747, 168, 749, 182, 751, 195, 752, 195, 752, 229, 752, 229, 283, 255, 283, 277, 308, 297, 333, 317, 360, 335, 388, 352, 413, 367, 437, 367, 437, 358, 440, 351, 443, 344, 447, 336, 451, 329, 456, 322, 461, 322, 461]]], l: [332, [[307, 39, 307, 0, 31, 0, 31, 39, 53, 49, 75, 57, 97, 63, 97, 63, 97, 669, 21, 677, 21, 716, 31, 720, 43, 724, 57, 728, 73, 732, 89, 735, 107, 739, 125, 741, 142, 744, 160, 747, 177, 749, 193, 751, 207, 752, 207, 752, 241, 752, 241, 63, 263, 57, 285, 49, 307, 39, 307, 39]]], m: [924, [[594, 39, 594, 0, 344, 0, 344, 39, 351, 43, 359, 47, 367, 52, 375, 56, 384, 60, 394, 63, 394, 63, 394, 262, 394, 292, 393, 317, 392, 340, 389, 360, 386, 378, 381, 393, 375, 405, 368, 415, 359, 423, 349, 428, 337, 431, 323, 432, 323, 432, 302, 429, 284, 421, 268, 408, 253, 389, 242, 368, 233, 343, 233, 343, 233, 63, 251, 57, 267, 49, 283, 39, 283, 39, 283, 0, 23, 0, 23, 39, 33, 44, 43, 48, 54, 52, 66, 56, 77, 60, 89, 63, 89, 63, 89, 429, 23, 437, 23, 476, 35, 481, 48, 485, 63, 489, 79, 493, 95, 496, 111, 500, 128, 502, 144, 505, 160, 507, 175, 509, 188, 511, 199, 512, 199, 512, 233, 512, 233, 399, 234, 399, 248, 429, 266, 456, 291, 479, 320, 498, 352, 508, 388, 512, 388, 512, 404, 511, 420, 510, 435, 507, 450, 503, 464, 496, 478, 489, 490, 478, 501, 466, 511, 451, 520, 433, 526, 413, 531, 389, 531, 389, 546, 424, 566, 453, 591, 478, 622, 497, 655, 508, 693, 512, 693, 512, 717, 511, 739, 508, 759, 503, 777, 494, 793, 483, 807, 469, 819, 451, 828, 429, 836, 404, 842, 374, 845, 339, 846, 300, 846, 300, 846, 63, 869, 58, 891, 50, 912, 39, 912, 39, 912, 0, 652, 0, 652, 39, 668, 49, 685, 56, 702, 63, 702, 63, 702, 280, 700, 328, 695, 366, 688, 395, 674, 416, 653, 428, 625, 432, 625, 432, 602, 429, 584, 420, 569, 405, 556, 385, 546, 361, 538, 333, 538, 333, 538, 63, 549, 59, 559, 56, 569, 52, 578, 48, 586, 44, 594, 39, 594, 39]]], n: [644, [[632, 39, 632, 0, 367, 0, 367, 39, 376, 44, 384, 48, 393, 52, 402, 55, 411, 59, 422, 63, 422, 63, 422, 298, 420, 338, 414, 370, 404, 397, 389, 417, 367, 428, 340, 432, 340, 432, 315, 429, 294, 421, 275, 408, 257, 389, 244, 367, 233, 341, 233, 341, 233, 63, 243, 60, 253, 57, 262, 54, 270, 49, 279, 45, 288, 39, 288, 39, 288, 0, 23, 0, 23, 39, 42, 48, 64, 56, 89, 63, 89, 63, 89, 429, 23, 437, 23, 476, 33, 480, 44, 484, 57, 488, 72, 491, 87, 495, 103, 498, 119, 501, 136, 504, 153, 507, 169, 509, 185, 511, 199, 512, 199, 512, 233, 512, 233, 409, 234, 409, 251, 436, 272, 460, 297, 482, 328, 499, 361, 509, 399, 512, 399, 512, 425, 511, 448, 508, 469, 503, 489, 494, 506, 483, 522, 469, 535, 451, 546, 429, 555, 405, 561, 374, 565, 341, 566, 302, 566, 302, 566, 63, 592, 57, 613, 49, 632, 39, 632, 39]]], o: [594, [[31, 250, 31, 250, 33, 290, 39, 326, 50, 360, 64, 391, 81, 418, 103, 442, 128, 463, 155, 480, 186, 494, 221, 504, 257, 510, 297, 512, 297, 512, 342, 510, 382, 503, 418, 493, 450, 478, 477, 460, 501, 439, 521, 413, 536, 386, 548, 356, 556, 322, 561, 287, 563, 250, 563, 250, 561, 210, 555, 174, 545, 141, 531, 109, 513, 82, 493, 58, 467, 37, 440, 20, 409, 6, 373, -4, 337, -10, 297, -12, 297, -12, 253, -10, 214, -3, 179, 8, 147, 22, 120, 40, 96, 62, 76, 87, 59, 114, 47, 145, 38, 178, 33, 213, 31, 250], [186, 250, 186, 250, 187, 220, 188, 193, 192, 168, 196, 143, 203, 122, 211, 104, 222, 88, 234, 74, 249, 64, 267, 55, 287, 51, 311, 49, 311, 49, 325, 50, 339, 54, 351, 60, 363, 68, 373, 79, 382, 94, 390, 111, 397, 132, 402, 156, 405, 184, 407, 215, 408, 250, 408, 250, 407, 280, 406, 308, 403, 333, 398, 357, 392, 378, 384, 396, 373, 412, 361, 426, 347, 437, 330, 445, 311, 449, 289, 451, 289, 451, 272, 450, 257, 446, 244, 441, 232, 432, 221, 421, 212, 407, 204, 389, 197, 368, 193, 345, 189, 316, 187, 285, 186, 250]]], p: [609, [[297, -161, 297, -200, 21, -200, 21, -161, 44, -151, 66, -143, 87, -137, 87, -137, 87, 429, 21, 437, 21, 476, 33, 481, 46, 485, 61, 489, 77, 493, 93, 496, 109, 500, 126, 502, 142, 505, 158, 507, 173, 509, 186, 511, 197, 512, 197, 512, 231, 512, 231, 400, 232, 400, 246, 431, 264, 457, 286, 480, 314, 498, 347, 509, 387, 512, 387, 512, 416, 510, 442, 505, 467, 498, 489, 486, 509, 471, 527, 453, 542, 430, 554, 404, 565, 375, 572, 340, 577, 303, 578, 261, 578, 261, 576, 220, 570, 182, 561, 147, 547, 114, 530, 86, 511, 61, 487, 39, 461, 21, 432, 7, 398, -4, 364, -10, 326, -12, 326, -12, 305, -11, 287, -10, 273, -7, 259, -4, 245, 1, 231, 8, 231, 8, 231, -137, 242, -139, 252, -141, 263, -144, 274, -149, 285, -154, 297, -161, 297, -161], [329, 432, 329, 432, 307, 429, 287, 421, 269, 408, 252, 389, 240, 364, 231, 334, 231, 334, 231, 68, 242, 61, 253, 55, 265, 51, 279, 47, 294, 46, 312, 45, 312, 45, 347, 51, 375, 70, 396, 100, 411, 143, 420, 197, 423, 261, 423, 261, 421, 312, 414, 354, 403, 388, 385, 413, 360, 427, 329, 432]]], q: [589, [[371, 89, 367, 89, 362, 76, 355, 63, 347, 51, 338, 39, 327, 29, 316, 19, 303, 10, 289, 3, 275, -3, 258, -8, 241, -11, 222, -12, 222, -12, 165, -5, 118, 16, 81, 50, 53, 99, 36, 161, 31, 237, 31, 237, 39, 322, 64, 389, 105, 442, 162, 480, 231, 502, 313, 509, 313, 509, 332, 509, 352, 508, 372, 506, 393, 504, 412, 501, 431, 499, 449, 495, 466, 492, 482, 489, 495, 485, 506, 481, 515, 478, 515, 478, 515, -137, 537, -142, 559, -150, 581, -161, 581, -161, 581, -200, 305, -200, 305, -161, 327, -151, 348, -143, 371, -137, 371, -137, 371, 89], [272, 68, 272, 68, 317, 79, 350, 111, 371, 164, 371, 164, 371, 438, 359, 441, 347, 444, 335, 448, 322, 450, 308, 452, 293, 452, 293, 452, 257, 447, 230, 431, 211, 406, 197, 367, 189, 315, 186, 249, 186, 249, 188, 194, 194, 150, 204, 115, 220, 88, 242, 73, 272, 68]]], r: [431, [[427, 385, 290, 385, 281, 380, 272, 373, 262, 365, 251, 353, 242, 338, 233, 319, 233, 319, 233, 63, 247, 61, 260, 59, 273, 56, 287, 51, 300, 46, 313, 39, 313, 39, 313, 0, 23, 0, 23, 39, 35, 45, 46, 50, 57, 54, 68, 57, 78, 60, 89, 63, 89, 63, 89, 429, 23, 437, 23, 476, 35, 481, 48, 485, 63, 489, 79, 493, 95, 496, 111, 500, 128, 502, 144, 505, 160, 507, 175, 509, 188, 511, 199, 512, 199, 512, 233, 512, 233, 379, 237, 379, 243, 394, 251, 409, 261, 425, 272, 441, 284, 455, 297, 469, 312, 482, 327, 492, 343, 501, 360, 508, 377, 511, 395, 512, 395, 512, 402, 501, 408, 488, 414, 473, 419, 455, 423, 439, 427, 424, 427, 424, 427, 385]]], s: [452, [[288, 109, 288, 109, 286, 126, 280, 141, 270, 154, 256, 167, 241, 178, 224, 189, 204, 200, 184, 210, 164, 221, 142, 233, 122, 245, 104, 259, 86, 274, 71, 291, 58, 309, 47, 330, 41, 354, 39, 380, 39, 380, 41, 400, 45, 418, 53, 435, 64, 450, 76, 464, 91, 476, 108, 487, 127, 495, 149, 503, 172, 508, 196, 511, 221, 512, 221, 512, 257, 511, 290, 508, 322, 504, 352, 497, 379, 489, 403, 480, 403, 480, 399, 458, 394, 435, 387, 412, 379, 387, 371, 366, 364, 345, 364, 345, 330, 345, 288, 447, 280, 450, 271, 452, 263, 454, 254, 454, 244, 455, 234, 455, 234, 455, 215, 453, 200, 447, 189, 438, 180, 425, 175, 412, 173, 398, 173, 398, 175, 382, 181, 367, 192, 355, 205, 342, 220, 331, 238, 320, 257, 309, 277, 299, 298, 288, 319, 277, 339, 265, 358, 252, 375, 237, 390, 221, 404, 203, 414, 183, 420, 161, 422, 136, 422, 136, 416, 92, 397, 57, 366, 28, 324, 5, 274, -8, 216, -12, 216, -12, 183, -11, 150, -8, 117, -2, 84, 6, 55, 15, 29, 26, 29, 26, 32, 51, 38, 75, 46, 99, 56, 123, 67, 145, 78, 165, 78, 165, 112, 165, 161, 56, 169, 51, 177, 48, 186, 47, 195, 46, 203, 45, 211, 45, 211, 45, 230, 47, 248, 53, 264, 62, 278, 75, 285, 91, 288, 109]]], t: [399, [[8, 437, 8, 476, 34, 491, 61, 502, 88, 510, 88, 510, 88, 591, 93, 595, 100, 599, 109, 603, 119, 606, 129, 609, 140, 613, 151, 616, 161, 618, 172, 621, 182, 623, 191, 625, 198, 627, 198, 627, 232, 627, 232, 500, 364, 500, 364, 437, 232, 437, 232, 178, 234, 140, 239, 112, 248, 92, 260, 78, 277, 71, 299, 68, 299, 68, 312, 68, 325, 69, 340, 71, 354, 73, 368, 76, 381, 80, 381, 80, 388, 47, 381, 41, 372, 34, 362, 28, 349, 21, 336, 15, 322, 9, 306, 3, 290, -2, 273, -6, 254, -9, 236, -11, 217, -12, 217, -12, 177, -8, 145, 3, 120, 22, 102, 50, 91, 86, 88, 132, 88, 132, 88, 437, 8, 437]]], u: [622, [[71, 198, 71, 198, 71, 240, 72, 278, 74, 315, 76, 352, 77, 390, 77, 429, 77, 429, 11, 437, 11, 476, 23, 480, 36, 484, 51, 488, 67, 492, 83, 495, 99, 499, 116, 501, 132, 504, 148, 507, 163, 509, 176, 511, 187, 512, 187, 512, 221, 512, 221, 461, 220, 413, 218, 365, 216, 315, 215, 268, 215, 222, 215, 222, 217, 172, 222, 133, 232, 104, 246, 84, 266, 72, 293, 68, 293, 68, 314, 71, 333, 79, 351, 92, 367, 111, 382, 136, 394, 167, 394, 167, 394, 429, 329, 437, 329, 476, 340, 480, 352, 484, 367, 488, 382, 492, 398, 495, 414, 499, 430, 501, 446, 504, 462, 507, 478, 509, 491, 511, 504, 512, 504, 512, 538, 512, 538, 71, 604, 63, 604, 28, 594, 24, 582, 20, 569, 16, 554, 12, 540, 8, 525, 5, 509, 1, 494, -2, 480, -4, 465, -7, 451, -9, 439, -10, 439, -10, 405, -10, 398, 109, 394, 109, 390, 95, 384, 81, 376, 67, 366, 52, 355, 39, 343, 28, 328, 16, 312, 7, 294, -1, 274, -7, 254, -11, 232, -12, 232, -12, 207, -11, 185, -8, 165, -2, 145, 6, 129, 17, 114, 31, 101, 49, 90, 71, 82, 96, 76, 126, 72, 159, 71, 198]]], v: [539, [[317, 0, 243, -12, 43, 437, 24, 444, 6, 452, -10, 461, -10, 461, -10, 500, 253, 500, 253, 462, 244, 457, 235, 453, 227, 449, 217, 444, 207, 440, 196, 437, 196, 437, 289, 181, 308, 114, 310, 114, 326, 182, 411, 437, 400, 440, 391, 443, 382, 447, 372, 451, 364, 456, 356, 461, 356, 461, 356, 500, 549, 500, 549, 461, 542, 456, 534, 452, 525, 448, 514, 444, 503, 440, 492, 437, 492, 437, 317, 0]]], w: [784, [[293, 0, 200, -12, 43, 437, 34, 440, 24, 444, 16, 448, 6, 452, -2, 456, -10, 461, -10, 461, -10, 500, 243, 500, 243, 462, 233, 457, 224, 452, 215, 448, 205, 443, 196, 440, 186, 437, 186, 437, 255, 181, 268, 104, 270, 104, 288, 184, 394, 494, 443, 500, 557, 183, 578, 104, 580, 104, 596, 182, 656, 437, 648, 439, 640, 441, 631, 445, 621, 450, 611, 455, 601, 461, 601, 461, 601, 500, 794, 500, 794, 461, 778, 452, 759, 444, 737, 437, 737, 437, 598, 0, 504, -12, 418, 235, 399, 318, 396, 318, 373, 235, 293, 0]]], x: [560, [[480, 437, 343, 268, 501, 63, 518, 57, 534, 49, 550, 39, 550, 39, 550, 0, 295, 0, 295, 38, 303, 43, 310, 48, 318, 53, 325, 57, 333, 60, 341, 63, 341, 63, 246, 199, 154, 63, 163, 59, 171, 56, 179, 52, 186, 48, 192, 44, 199, 39, 199, 39, 199, 0, 10, 0, 10, 39, 19, 44, 28, 49, 36, 53, 44, 57, 52, 60, 62, 63, 62, 63, 210, 247, 61, 437, 52, 440, 44, 444, 36, 448, 29, 452, 22, 456, 16, 461, 16, 461, 16, 500, 267, 500, 267, 462, 259, 457, 252, 452, 246, 448, 239, 443, 231, 440, 222, 437, 222, 437, 309, 313, 392, 437, 381, 441, 372, 444, 365, 448, 358, 452, 352, 456, 347, 461, 347, 461, 347, 500, 532, 500, 532, 461, 525, 456, 518, 452, 510, 448, 501, 444, 491, 440, 480, 437, 480, 437]]], y: [528, [[250, 0, 38, 437, 28, 440, 19, 443, 11, 447, 2, 451, -6, 456, -15, 461, -15, 461, -15, 500, 248, 500, 248, 462, 232, 453, 213, 445, 191, 437, 191, 437, 292, 186, 309, 122, 311, 122, 327, 187, 405, 437, 385, 442, 367, 450, 350, 461, 350, 461, 350, 500, 543, 500, 543, 461, 527, 452, 508, 444, 486, 437, 486, 437, 323, 0, 307, -41, 291, -75, 275, -104, 259, -130, 243, -151, 227, -169, 211, -184, 195, -195, 179, -202, 163, -208, 147, -212, 131, -215, 131, -215, 124, -208, 118, -201, 113, -192, 108, -183, 103, -174, 99, -163, 95, -153, 92, -143, 89, -132, 87, -121, 85, -111, 84, -102, 84, -102, 97, -78, 219, -78, 225, -68, 230, -58, 235, -48, 239, -35, 244, -19, 250, 0, 250, 0]]], z: [516, [[419, 185, 453, 185, 460, 156, 466, 126, 472, 94, 476, 61, 478, 30, 478, 0, 478, 0, 32, 0, 32, 39, 317, 443, 151, 443, 107, 325, 73, 325, 66, 355, 60, 385, 55, 416, 51, 447, 49, 475, 48, 500, 48, 500, 478, 500, 478, 461, 192, 57, 365, 57, 419, 185]]], "/": [344, [[-46, -107, 318, 716, 378, 691, 13, -133, -46, -107]]], "&": [896, [[529, 116, 529, 116, 507, 135, 486, 156, 464, 178, 442, 202, 421, 225, 402, 249, 382, 273, 364, 296, 348, 319, 333, 341, 320, 360, 310, 377, 310, 377, 292, 353, 278, 330, 268, 309, 261, 285, 256, 260, 255, 232, 255, 232, 256, 208, 260, 185, 267, 164, 276, 144, 287, 126, 301, 111, 316, 96, 333, 85, 351, 76, 371, 68, 392, 64, 414, 63, 414, 63, 435, 64, 455, 69, 476, 76, 496, 86, 513, 99, 529, 116], [324, 582, 324, 582, 325, 571, 327, 561, 330, 549, 334, 537, 340, 525, 346, 513, 352, 501, 359, 489, 367, 478, 374, 467, 382, 457, 389, 448, 389, 448, 410, 467, 426, 488, 439, 511, 448, 537, 452, 563, 453, 590, 453, 590, 450, 608, 444, 624, 436, 638, 423, 649, 407, 655, 388, 657, 388, 657, 368, 654, 352, 647, 340, 634, 331, 618, 326, 600, 324, 582], [850, 0, 676, 0, 662, 9, 646, 18, 629, 29, 611, 41, 593, 55, 576, 71, 576, 71, 552, 50, 523, 31, 489, 14, 449, -1, 407, -9, 361, -12, 361, -12, 318, -10, 280, -4, 246, 7, 215, 20, 188, 36, 166, 55, 147, 75, 132, 97, 120, 121, 112, 146, 107, 171, 105, 196, 105, 196, 107, 226, 113, 254, 123, 281, 135, 306, 149, 328, 165, 349, 182, 368, 200, 385, 219, 401, 237, 414, 253, 425, 268, 434, 268, 434, 252, 454, 238, 475, 225, 499, 215, 525, 209, 549, 207, 574, 207, 574, 208, 591, 212, 608, 218, 624, 226, 640, 237, 655, 250, 669, 265, 681, 283, 691, 303, 700, 325, 707, 349, 711, 376, 712, 376, 712, 422, 708, 460, 698, 493, 680, 518, 655, 533, 625, 538, 588, 538, 588, 537, 569, 534, 550, 528, 533, 520, 516, 512, 500, 502, 484, 490, 469, 477, 454, 464, 441, 449, 427, 434, 415, 418, 403, 418, 403, 471, 337, 533, 270, 607, 201, 607, 201, 613, 210, 619, 222, 625, 238, 631, 256, 637, 276, 642, 297, 646, 320, 649, 343, 651, 367, 651, 392, 649, 415, 645, 437, 645, 437, 635, 439, 625, 442, 617, 446, 609, 450, 600, 455, 592, 461, 592, 461, 592, 500, 820, 500, 820, 461, 800, 451, 778, 443, 754, 437, 754, 437, 750, 408, 745, 380, 739, 352, 732, 324, 724, 298, 716, 273, 706, 249, 697, 227, 687, 207, 677, 189, 667, 174, 657, 162, 657, 162, 681, 142, 704, 124, 728, 107, 752, 91, 776, 77, 799, 63, 799, 63, 850, 39, 850, 0]]], "-": [414, [[66, 237, 66, 327, 348, 327, 348, 237, 66, 237]]], ".": [296, [[63, 71, 63, 71, 66, 94, 73, 113, 86, 129, 103, 141, 124, 149, 147, 151, 147, 151, 171, 148, 192, 141, 209, 129, 223, 112, 230, 93, 233, 71, 233, 71, 230, 48, 222, 29, 209, 14, 191, 1, 171, -6, 147, -8, 147, -8, 123, -6, 103, 2, 86, 14, 73, 30, 66, 49, 63, 71]]], " ": [270, []] };

// src/gltf.mjs
var LOOK = {
  wall: ["plaster"],
  trim: ["plaster", { roughnessFactor: 0.8 }],
  brick: ["brick"],
  concrete: ["concrete"],
  limestone: ["concrete"],
  roof: ["roof"],
  cap: ["metal"],
  glass: [null, { roughnessFactor: 0.07, metallicFactor: 0.25 }],
  metal: [null, { roughnessFactor: 0.45, metallicFactor: 0.5 }],
  wood: ["wood"],
  asphalt: ["asphalt"],
  stone: ["stone"],
  pavement: ["pavement"],
  kerb: ["concrete"],
  paint: [null, { roughnessFactor: 0.75 }],
  grass: ["grass"],
  leaf: [null, { roughnessFactor: 0.75 }, { doubleSided: true }],
  light: [null, { roughnessFactor: 0.4 }, { emissiveFactor: [0.5, 0.42, 0.28] }],
  sign: [null, { roughnessFactor: 0.6 }],
  window: ["/windows", { roughnessFactor: 0.08, metallicFactor: 0.2 }],
  lit: ["/windows", { roughnessFactor: 0.08, metallicFactor: 0.2 }, { emissiveFactor: [0.35, 0.35, 0.35] }],
  shop: ["/shops", { roughnessFactor: 0.8 }, { emissiveFactor: [0.3, 0.3, 0.3] }],
  mark: ["/marks", { roughnessFactor: 0.95 }, { alphaMode: "BLEND" }],
  pane: [null, { roughnessFactor: 0.04, metallicFactor: 0.9, baseColorFactor: [0.75, 0.8, 0.82, 0.16] }, { alphaMode: "BLEND" }],
  carpaint: [null, { roughnessFactor: 0.32, metallicFactor: 0.25 }],
  cloth: [null, { roughnessFactor: 0.9 }, { doubleSided: true }]
};
var UNIT = 512;
var Gltf = class {
  // light: smaller numbers that browsers read well. Without it every engine that knows glTF 2.0 can read the file.
  constructor({ light = true } = {}) {
    this.light = light;
    this.bin = [];
    this.size = 0;
    this.nodes = [];
    this.meshes = [];
    this.views = [];
    this.acc = [];
    this.materials = [];
    this.textures = [];
    this.images = [];
    this.known = /* @__PURE__ */ new Map();
    this.triangles = 0;
  }
  view(typed, target, stride) {
    const b = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength), pad = (4 - b.length % 4) % 4;
    this.views.push({ buffer: 0, byteOffset: this.size, byteLength: b.length, ...target && { target }, ...stride && { byteStride: stride } });
    this.bin.push(b, Buffer.alloc(pad));
    this.size += b.length + pad;
    return this.views.length - 1;
  }
  picture(data, mimeType = "image/jpeg") {
    this.images.push({ bufferView: this.view(data), mimeType });
    this.textures.push({ source: this.images.length - 1, sampler: 0 });
    return this.textures.length - 1;
  }
  material(kind) {
    if (this.known.has(kind)) return this.known.get(kind);
    const [name, pbr = {}, more = {}] = LOOK[kind], s = name && SURFACES[name], drawn = name?.[0] === "/", m = { name: kind, ...more, pbrMetallicRoughness: { metallicFactor: s?.metal ?? 0, roughnessFactor: s?.rough ?? 0.9, ...pbr } };
    if (s) {
      let t = this.known.get(`/${name}`);
      if (!t) {
        const { tone, bumps } = surface(name);
        this.known.set(`/${name}`, t = [this.picture(tone), this.picture(bumps)]);
      }
      const scale = this.light ? { extensions: { KHR_texture_transform: { scale: [1 / UNIT, 1 / UNIT] } } } : {};
      m.pbrMetallicRoughness.baseColorTexture = { index: t[0], ...scale };
      m.normalTexture = { index: t[1], ...scale };
    }
    if (drawn) {
      if (!this.known.has(name)) {
        const p = picture(name.slice(1));
        this.known.set(name, this.picture(p.data, p.type));
      }
      m.pbrMetallicRoughness.baseColorTexture = { index: this.known.get(name) };
      if (more.emissiveFactor) m.emissiveTexture = { index: this.known.get(name) };
    }
    this.materials.push(m);
    this.known.set(kind, this.materials.length - 1);
    return this.materials.length - 1;
  }
  node(n, parent) {
    this.nodes.push(n);
    const i = this.nodes.length - 1;
    if (parent !== void 0) (this.nodes[parent].children ??= []).push(i);
    return i;
  }
  // One mesh of one material. Returns its node, whose place is the middle of the mesh.
  mesh(name, kind, g) {
    const n = g.pos.length / 3, P = new Float32Array(n * 3), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], tex = SURFACES[LOOK[kind][0]]?.size;
    for (let i = 0; i < n; i++) {
      P[i * 3] = g.pos[i * 3];
      P[i * 3 + 1] = g.pos[i * 3 + 2];
      P[i * 3 + 2] = -g.pos[i * 3 + 1];
      for (let k = 0; k < 3; k++) {
        const v = P[i * 3 + k];
        if (v < lo[k]) lo[k] = v;
        if (v > hi[k]) hi[k] = v;
      }
    }
    const mid = lo.map((v, k) => (v + hi[k]) / 2), half2 = Math.max(0.01, ...lo.map((v, k) => (hi[k] - v) / 2)), attributes = {}, node = { name, translation: mid };
    if (this.light) {
      const p = new Int16Array(n * 4), a = [32767, 32767, 32767], b = [-32767, -32767, -32767];
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
        const v = Math.round((P[i * 3 + k] - mid[k]) / half2 * 32767);
        p[i * 4 + k] = v;
        if (v < a[k]) a[k] = v;
        if (v > b[k]) b[k] = v;
      }
      attributes.POSITION = this.acc.push({ bufferView: this.view(p, 34962, 8), componentType: 5122, normalized: true, count: n, type: "VEC3", min: a, max: b }) - 1;
      node.scale = [half2, half2, half2];
      const N2 = new Int8Array(n * 4), c = new Uint8Array(n * 4);
      for (let i = 0; i < n; i++) {
        N2[i * 4] = Math.round(g.nor[i * 3] * 127);
        N2[i * 4 + 1] = Math.round(g.nor[i * 3 + 2] * 127);
        N2[i * 4 + 2] = Math.round(-g.nor[i * 3 + 1] * 127);
        for (let k = 0; k < 3; k++) c[i * 4 + k] = Math.round(g.col[i * 3 + k] * 255);
        c[i * 4 + 3] = 255;
      }
      attributes.NORMAL = this.acc.push({ bufferView: this.view(N2, 34962, 4), componentType: 5120, normalized: true, count: n, type: "VEC3" }) - 1;
      attributes.COLOR_0 = this.acc.push({ bufferView: this.view(c, 34962), componentType: 5121, normalized: true, count: n, type: "VEC4" }) - 1;
    } else {
      const p = P.map((v, i) => v - mid[i % 3]), a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity], N2 = new Float32Array(n * 3), c = new Uint16Array(n * 4);
      p.forEach((v, i) => {
        const k = i % 3;
        if (v < a[k]) a[k] = v;
        if (v > b[k]) b[k] = v;
      });
      for (let i = 0; i < n; i++) {
        N2[i * 3] = g.nor[i * 3];
        N2[i * 3 + 1] = g.nor[i * 3 + 2];
        N2[i * 3 + 2] = -g.nor[i * 3 + 1];
        for (let k = 0; k < 3; k++) c[i * 4 + k] = Math.round(g.col[i * 3 + k] * 65535);
        c[i * 4 + 3] = 65535;
      }
      attributes.POSITION = this.acc.push({ bufferView: this.view(p, 34962), componentType: 5126, count: n, type: "VEC3", min: a, max: b }) - 1;
      attributes.NORMAL = this.acc.push({ bufferView: this.view(N2, 34962), componentType: 5126, count: n, type: "VEC3" }) - 1;
      attributes.COLOR_0 = this.acc.push({ bufferView: this.view(c, 34962), componentType: 5123, normalized: true, count: n, type: "VEC4" }) - 1;
    }
    if (g.uv.length) attributes.TEXCOORD_0 = this.acc.push({ bufferView: this.view(Uint16Array.from(g.uv, (v) => Math.round(v * 65535)), 34962), componentType: 5123, normalized: true, count: n, type: "VEC2" }) - 1;
    else if (tex) {
      const T2 = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        const x = g.pos[i * 3], y = g.pos[i * 3 + 1], z = g.pos[i * 3 + 2], a = g.nor[i * 3], b = g.nor[i * 3 + 1], c = g.nor[i * 3 + 2], l = Math.hypot(a, b);
        let u = x, v = y;
        if (l > (kind === "roof" ? 0.05 : 0.45)) {
          u = (-b * x + a * y) / l;
          v = -c * (a / l * x + b / l * y) + l * z;
        }
        T2[i * 2] = u / tex[0];
        T2[i * 2 + 1] = -v / tex[1];
      }
      for (let i = 0; i < g.idx.length; ) {
        const first = g.idx[i];
        let last = first, u0 = Infinity, v0 = Infinity;
        for (; i < g.idx.length && g.idx[i] === first; i += 3) last = g.idx[i + 2];
        for (let k = first; k <= last; k++) {
          u0 = Math.min(u0, T2[k * 2]);
          v0 = Math.min(v0, T2[k * 2 + 1]);
        }
        for (let k = first; k <= last; k++) {
          T2[k * 2] -= Math.floor(u0);
          T2[k * 2 + 1] -= Math.floor(v0);
        }
      }
      const t = this.light ? Uint16Array.from(T2, (v) => Math.min(65535, Math.round(v * UNIT))) : T2;
      attributes.TEXCOORD_0 = this.acc.push({ bufferView: this.view(t, 34962), componentType: this.light ? 5123 : 5126, count: n, type: "VEC2" }) - 1;
    }
    const wide = n > 65535, indices = this.acc.push({ bufferView: this.view(wide ? Uint32Array.from(g.idx) : Uint16Array.from(g.idx), 34963), componentType: wide ? 5125 : 5123, count: g.idx.length, type: "SCALAR" }) - 1;
    this.meshes.push({ name, primitives: [{ attributes, indices, material: this.material(kind) }] });
    this.triangles += g.idx.length / 3;
    node.mesh = this.meshes.length - 1;
    return node;
  }
  group(name, mesh, extras, parent) {
    const i = this.node({ name, ...extras && { extras } }, parent);
    for (const [k, g] of Object.entries(mesh.groups)) if (g.idx.length) this.node(this.mesh(`${name}_${k}`, k, g), i);
    return i;
  }
  toBuffer(extras) {
    const child = new Set(this.nodes.flatMap((n) => n.children ?? [])), used = this.light && this.meshes.length ? ["KHR_mesh_quantization", ...this.textures.length ? ["KHR_texture_transform"] : []] : [], some = (k, v) => v.length && { [k]: v };
    return pack({ asset: { version: "2.0", generator: "cobblecat", copyright: CREDIT }, ...used.length && { extensionsUsed: used, extensionsRequired: used }, scene: 0, scenes: [{ nodes: this.nodes.map((_, i) => i).filter((i) => !child.has(i)), extras }], ...some("nodes", this.nodes), ...some("meshes", this.meshes), ...some("materials", this.materials), ...some("textures", this.textures), ...some("images", this.images), ...this.textures.length && { samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }] }, ...some("accessors", this.acc), ...some("bufferViews", this.views), ...this.size && { buffers: [{ byteLength: this.size }] } }, this.bin, this.size);
  }
};
function write(m, { text, at, t, w, h, dark }) {
  const L = [...text].map((c) => letters_default[c] ?? letters_default[c.normalize("NFD")[0]] ?? letters_default["-"]), long = L.reduce((s, l) => s + l[0], 0), k = Math.min(h / 1e3, w * 0.92 / long);
  let x = -(long * k) / 2;
  for (const [step, rings] of L) {
    const R = rings.map((r) => Array.from({ length: r.length / 2 }, (_, i) => [r[i * 2], r[i * 2 + 1]])).map((r) => ({ r, a: r.reduce((s, p, i) => {
      const q = r[(i + 1) % r.length];
      return s + p[0] * q[1] - p[1] * q[0];
    }, 0) })), outer = Math.sign(R.reduce((b, q) => Math.abs(q.a) > Math.abs(b.a) ? q : b, { a: 0 }).a);
    const within = (p, r) => {
      let c = false;
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > p[1] !== r[j][1] > p[1] && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
      return c;
    };
    for (const o2 of R.filter((q) => Math.sign(q.a) === outer)) {
      const holes = R.filter((q) => Math.sign(q.a) !== outer && within(q.r[0], o2.r)), pts = [o2, ...holes].flatMap((q) => q.r), starts = [];
      let n = o2.r.length;
      for (const q of holes) {
        starts.push(n);
        n += q.r.length;
      }
      const f = earcut(pts.flat(), starts), P = (i) => {
        const u = x + pts[i][0] * k, z = (pts[i][1] - 340) * k;
        return [at[0] + t[0] * u, at[1] + t[1] * u, at[2] + z];
      };
      for (let i = 0; i < f.length; i += 3) {
        const [a, b, c] = [pts[f[i]], pts[f[i + 1]], pts[f[i + 2]]], left = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
        m.face("sign", (left ? [f[i], f[i + 1], f[i + 2]] : [f[i], f[i + 2], f[i + 1]]).map(P), dark ? "#23201c" : "#ece6d7");
      }
    }
    x += step * k;
  }
}
var WALLS2 = { plaster: "wall", brick: "brick", concrete: "concrete", stone: "limestone" };
var TILE2 = 64;
function city(l, { lang = "pl", name = "City", light = true, cars, draft = false } = {}) {
  const box = extent(l), G = new Gltf({ light }), F = new Gltf({ light }), S = new Gltf({ light }), r3 = (v) => Math.round(v * 1e3) / 1e3, near = /* @__PURE__ */ new Map(), far = /* @__PURE__ */ new Map(), Y = (p2) => [r3(p2[0]), r3(p2[2]), r3(-p2[1])];
  const spin = (deg) => {
    const a = deg * Math.PI / 360;
    return [0, r3(Math.sin(a)), 0, r3(Math.cos(a))];
  };
  for (const b of l.buildings) {
    const at = [0, 1].map((k) => b.ring.reduce((s, p2) => s + p2[k], 0) / b.ring.length), key = at.map((v, k) => Math.floor((v - box[k]) / TILE2)).join("_"), o2 = facade(b, l, lang), rename = (m) => {
      const w = WALLS2[b.style.wallMaterial];
      if (w !== "wall" && m.groups.wall) {
        m.groups[w] = m.groups.wall;
        delete m.groups.wall;
      }
      m.lift(b.base);
      return m;
    };
    const add = (map, h2) => {
      if (!map.has(key)) map.set(key, new Mesh());
      map.get(key).join(h2);
    }, h = house(b, b.style, o2);
    b.doors = h.doors;
    for (const t of h.texts) write(h.mesh, { ...t, at: t.at.map((v, k) => v + (t.n[k] ?? 0) * 0.02) });
    add(near, rename(h.mesh));
    add(far, rename(house(b, b.style, { ...o2, far: true }).mesh));
    const deep = Math.max(0, ...b.ring.map((p2) => b.base - l.ground.walk(p2))) + 0.5, id = b.number ? `${o2.street} ${b.number}` : `Building ${b.id.slice(0, 8)}`;
    collision(b, h.height + deep).forEach((c) => S.node({ name: id, translation: Y([...c.at, b.base + (h.height - deep) / 2]), rotation: spin(c.turn), extras: { tag: "building", surface: { plaster: "Plaster", brick: "Brick", concrete: "Concrete", stone: "Limestone" }[b.style.wallMaterial], box: c.size.map(r3) } }));
  }
  const list2 = (m) => [...m].sort((a, b) => a[0] < b[0] ? -1 : 1);
  for (const [k, m] of list2(near)) G.group(`near_${k}`, m, { solid: false });
  for (const [k, m] of ground(l, box)) G.group(`ground_${k}`, m, { solid: false });
  for (const [k, m] of list2(far)) F.group(`near_${k}`, m, { solid: false });
  const places2 = placements(l, box, l.buildings, { cars }), used = new Set(places2.map((p2) => p2[0]));
  for (const [g, low] of [[G, false], [F, true]]) {
    const parts = {};
    for (const [n, m] of Object.entries(kit({ far: low, names: [...used] }))) if (used.has(n)) parts[n] = Object.entries(m.groups).map(([k, q2]) => g.mesh(`${n}_${k}`, k, q2));
    const once = /* @__PURE__ */ new Set();
    for (const [n, x, y, z, turn2, size] of places2) {
      if (low && once.has(n)) continue;
      once.add(n);
      const b = BODY[n].map(r3), i2 = g.node(low ? { name: n } : { name: n, translation: Y([x, y, z]), rotation: spin(turn2), ...size !== 1 && { scale: [size, size, size].map(r3) }, extras: { tag: "prop", kind: n.replace(/\d|_.*/, ""), surface: n.startsWith("tree") || n === "bench" || n.startsWith("cafe") || n === "cafe" ? "Wood" : "Metal", box: b, boxCenter: [0, r3(b[1] / 2), 0] } });
      for (const p2 of parts[n]) g.node({ ...p2 }, i2);
    }
  }
  const slab = (c, tag, surf, thick) => {
    const a = c.turn * Math.PI / 180, R = [Math.cos(a), c.climb[0], -Math.sin(a)], B = [Math.sin(a), c.climb[1], Math.cos(a)], unit = (v) => {
      const q2 = Math.hypot(...v);
      return v.map((e) => e / q2);
    }, cross3 = (p2, q2) => [p2[1] * q2[2] - p2[2] * q2[1], p2[2] * q2[0] - p2[0] * q2[2], p2[0] * q2[1] - p2[1] * q2[0]], x = unit(R), y = unit(cross3(B, R)), z = cross3(x, y), top2 = [c.at[0], c.at[2], -c.at[1]];
    S.node({ name: tag, translation: top2.map((v, k) => r3(v - y[k] * thick / 2)), rotation: quaternion(x, y, z).map((v) => +v.toFixed(5)), extras: { tag, surface: surf, box: [r3(c.size[0]), thick, r3(c.size[1])] } });
  };
  const feet = footing(l, box);
  for (const c of feet.roads) slab(c, "road", c.stone ? "Cobblestone" : "Asphalt", 1);
  for (const c of feet.tiles) slab(c, "ground", "Pavement", 1);
  const line = [...l.streets].sort((a, b) => Math.hypot(...a.line.at(-1).map((v, k) => v - a.line[0][k])) < Math.hypot(...b.line.at(-1).map((v, k) => v - b.line[0][k])) ? 1 : -1)[0].line, i = Math.max(1, Math.floor(line.length / 2)), p = [0, 1].map((k) => (line[i - 1][k] + line[i][k]) / 2), q = line[i];
  const extras = { name, ...draft && { draft }, credit: CREDIT, latitude: r3(l.latitude), seaLevel: r3(l.ground.zero), start: Y([...p, l.ground.road(p)]), look: Y([...q, l.ground.road(q)]), box: [r3(box[0]), r3(-box[3]), r3(box[2]), r3(-box[1])] };
  return { main: G.toBuffer(extras), far: F.toBuffer(extras), solid: S.toBuffer(extras), stats: { buildings: l.buildings.length, triangles: G.triangles, far: F.triangles, meshes: G.meshes.length, props: places2.length, solids: S.nodes.length } };
}
function quaternion(x, y, z) {
  const t = x[0] + y[1] + z[2];
  if (t > 0) {
    const s2 = Math.sqrt(t + 1) * 2;
    return [(y[2] - z[1]) / s2, (z[0] - x[2]) / s2, (x[1] - y[0]) / s2, s2 / 4];
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    const s2 = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
    return [s2 / 4, (y[0] + x[1]) / s2, (z[0] + x[2]) / s2, (y[2] - z[1]) / s2];
  }
  if (y[1] > z[2]) {
    const s2 = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
    return [(y[0] + x[1]) / s2, s2 / 4, (z[1] + y[2]) / s2, (z[0] - x[2]) / s2];
  }
  const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
  return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
}

// src/places.mjs
var KIND2 = {
  supermarket: ["supermarket", "grocery_store", "food_and_beverage_store"],
  shop: ["convenience_store", "shopping", "specialty_store", "hardware_home_and_garden_store", "arts_crafts_and_hobby_store", "books_music_and_video_store", "flowers_and_gifts_store", "musical_instrument_and_pro_audio_store", "printing_service"],
  clothes: ["fashion_and_apparel_store", "second_hand_store"],
  electronics: ["electronics_store"],
  bakery: ["bakery"],
  bank: ["bank_or_credit_union", "financial_service"],
  atm: ["atm"],
  pharmacy: ["pharmacy_and_drug_store"],
  fuel: ["gas_station", "fuel_station", "ev_charging_station"],
  restaurant: ["restaurant", "casual_eatery", "fast_food_restaurant"],
  cafe: ["cafe", "coffee_shop"],
  bar: ["bar", "pub"],
  club: ["dance_club", "music_venue"],
  hotel: ["hotel", "lodging"],
  salon: ["personal_or_beauty_service", "wellness_service"],
  hospital: ["hospital"],
  clinic: ["physical_medicine_and_rehabilitation", "behavioral_or_mental_health_clinic", "complementary_and_alternative_medicine", "doctor", "dentist"],
  police: ["police_station", "law_enforcement"],
  fire_station: ["fire_station"],
  school: ["education", "specialty_school", "college_university", "school", "kindergarten"],
  church: ["religious_organization", "place_of_worship", "church"],
  office: ["professional_service", "real_estate_service", "travel_service", "attorney_or_law_firm", "corporate_or_business_office", "design_service", "media_service", "government_office", "civic_organization", "social_or_community_service"],
  gallery: ["art_gallery"],
  library: ["library"],
  museum: ["museum", "historic_site"],
  gym: ["sport_or_fitness_facility"],
  parking: ["parking"],
  garage: ["auto_repair", "vehicle_service"],
  jeweller: ["jewelry_store"]
};
var SIMPLE = new Map(Object.entries(KIND2).flatMap(([k, l]) => l.map((c) => [c, k])));
var kindOfPlace = (c) => SIMPLE.get(c) ?? c ?? "unknown";
function places(l, name) {
  const r2 = (v) => Math.round(v * 100) / 100, Y = (p, z) => [r2(p[0]), r2(z), r2(-p[1])], flat = (p) => [r2(p[0]), r2(-p[1])], list2 = [];
  for (const b of l.buildings) {
    const doors = b.doors ?? [], door = (d) => ({ at: Y(d.at, d.at[2] + b.base), facing: flat(d.n) }), shops2 = doors.filter((d) => d.kind === "shop"), main2 = doors.filter((d) => d.kind !== "shop"), mid = [0, 1].map((k) => b.ring.reduce((s, p) => s + p[k], 0) / b.ring.length), size = Math.round(area(b.ring)), rooms = /* @__PURE__ */ new Map();
    let next = 0;
    for (const p of b.places ?? []) {
      let own = shops2.filter((d) => d.room && d.category === p.category);
      if (!own.length && !main2.length) own = shops2.slice(next++ % Math.max(1, shops2.length)).slice(0, 1);
      list2.push({ id: p.id, kind: kindOfPlace(p.category), category: p.category, building: b.id, at: Y(p.at, b.base), entrances: (own.length ? own.slice(0, 1) : main2).map(door), area: Math.round(size / Math.max(1, b.places.length)), ...p.hours && { hours: p.hours }, source: p.source ?? "map" });
      rooms.set(p.category, true);
    }
    for (const [i, d] of shops2.entries()) if (!d.category) list2.push({ id: `${b.id}/front${i}`, kind: d.room === "plain" ? "shop" : { food: "supermarket", tables: "restaurant", beauty: "salon", books: "shop", flowers: "shop" }[d.room] ?? d.room, building: b.id, at: Y(mid, b.base), entrances: [door(d)], source: "guess" });
    if (!b.far && (b.street || main2.length)) list2.push({ id: `${b.id}/home`, kind: ["shed"].includes(b.style.style) ? "garage" : "home", building: b.id, ...b.number && { address: `${b.edges.find((e) => e.main)?.street ?? ""} ${b.number}`.trim() }, at: Y(mid, b.base), entrances: main2.map(door), area: size, floors: b.style.floors, source: "map" });
  }
  const road = (r, foot) => ({ ...r.name && { name: r.name }, line: r.line.map((p) => Y(p, l.ground.road(p))), width: WIDTH[r.class], class: r.class, foot });
  const areas = [...l.parkings.map((p) => ({ kind: "parking", ring: p.map(flat) })), ...l.lawns.filter((g) => ["park", "garden"].includes(g.kind)).map((g) => ({ kind: "park", ring: g.ring.map(flat) })), ...l.squares.map((r) => ({ kind: "square", ring: r.map(flat) })), ...l.buildings.flatMap((b) => b.holes.filter((h) => Math.abs(area(h)) > 25).map((h) => ({ kind: "courtyard", building: b.id, ring: h.map(flat) })))];
  return { format: "cobblecat-places", version: 1, name, places: list2, roads: [...l.roads.map((r) => road(r, ["pedestrian", "living_street"].includes(r.class))), ...l.drives.map((r) => road(r, false)), ...l.paths.map((r) => road(r, true))], areas };
}

// src/research.mjs
var YEAR = 365 * 864e5;
var word = (s) => typeof s === "string" ? s.trim() : "";
var links = (l) => (Array.isArray(l) ? l : []).filter((u) => {
  try {
    return ["http:", "https:"].includes(new URL(u).protocol);
  } catch {
    return false;
  }
});
function important(l, max = 8) {
  const now = /* @__PURE__ */ new Date(`${l.release.slice(0, 10)}T00:00:00Z`), score = (b) => (b.name ? 4 : 0) + Math.min(3, Math.max(...b.edges.filter((e) => e.main).map((e) => e.L)) / 12) + (b.edges.filter((e) => e.street !== null && e.L > 5).length > 1 ? 1.5 : 0) + (b.places.some((p) => /historic|museum|theat|hotel|library|bank|church|religious/.test(p.category ?? "")) ? 1.5 : 0) + (b.seen && now - new Date(b.seen) > 4 * YEAR ? 1 : 0) + (b.floors ? 0 : 0.5);
  return l.buildings.filter((b) => b.street && !b.far).map((b) => ({ b, s: score(b) })).sort((x, y) => y.s - x.s || (x.b.id < y.b.id ? -1 : 1)).slice(0, max).map((q) => q.b);
}
function tasks(l, { street, town = "" }) {
  const place = [street, town].filter(Boolean).join(" "), year = l.release.slice(0, 4);
  return {
    street: [`${place} remont przebudowa ${year}`, `${place} nowe budynki ${Number(year) - 1} ${year}`, `${place} zabytki kamienice opis elewacji`, `${place} street architecture facades`],
    buildings: important(l).map((b) => {
      const no = b.number ? `${place} ${b.number}` : null;
      return { id: b.id, address: b.number ? `${street} ${b.number}` : null, name: b.name, mapDate: b.seen, queries: [b.name && `${b.name} ${town} elewacja kolor historia`, no && `${no} kamienica elewacja`, no && `${no} remont ${year}`].filter(Boolean) };
    })
  };
}
function missing(l, done, { now = Date.now() } = {}) {
  const out = [], fresh = (d) => {
    const t = Date.parse(d);
    return t <= now + 864e5 && now - t < YEAR;
  }, S = done?.street;
  if (!S) return ["The street has not been looked up yet"];
  if ((S.queries ?? []).filter(word).length < 3) out.push("The street needs at least 3 searches");
  if (!links(S.sources).length) out.push("The street needs at least one page that was read");
  if (!word(S.note)) out.push('Write in "note" what changed on the street in the last years');
  if (!fresh(S.date)) out.push("The search for the street has no date or is older than a year");
  for (const b of important(l)) {
    const r = done.buildings?.[b.id], who = `${b.number ? `number ${b.number}` : b.name ?? "a house"} (${b.id})`;
    if (!r || !(r.queries ?? []).filter(word).length) out.push(`${who} has not been looked up`);
    else if (!links(r.sources).length && r.found !== false) out.push(`${who} needs a source, or "found": false`);
  }
  return out;
}

// src/air.mjs
var import_jpeg_js3 = __toESM(require_jpeg_js(), 1);
import { inflateSync } from "node:zlib";
var S2 = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/";
function utm([lon, lat]) {
  const zone = Math.floor((lon + 180) / 6) + 1, r = Math.PI / 180, f = lat * r, l = (lon - (zone * 6 - 183)) * r, a = 6378137, e2 = 0.00669437999014, p2 = e2 / (1 - e2), s = Math.sin(f), c = Math.cos(f), N2 = a / Math.sqrt(1 - e2 * s * s), T2 = Math.tan(f) ** 2, C = p2 * c * c, A = c * l;
  const M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * f - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * f) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * f) - 35 * e2 ** 3 / 3072 * Math.sin(6 * f));
  const x = 5e5 + 0.9996 * N2 * (A + (1 - T2 + C) * A ** 3 / 6 + (5 - 18 * T2 + T2 * T2 + 72 * C - 58 * p2) * A ** 5 / 120), y = 0.9996 * (M + N2 * Math.tan(f) * (A * A / 2 + (5 - T2 + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T2 + T2 * T2 + 600 * C - 330 * p2) * A ** 6 / 720));
  return { zone, x, y: lat < 0 ? y + 1e7 : y };
}
function square([lon, lat]) {
  const { zone, x, y } = utm([lon, lat]);
  return [zone, "CDEFGHJKLMNPQRSTUVWXX"[Math.floor((lat + 80) / 8)], ["ABCDEFGH", "JKLMNPQR", "STUVWXYZ"][(zone - 1) % 3][Math.floor(x / 1e5) - 1] + "ABCDEFGHJKLMNPQRSTUV"[(Math.floor(y / 1e5) + (zone % 2 ? 0 : 5)) % 20]];
}
var range = async (url, a, n) => Buffer.from(await (await get(url, { Range: `bytes=${a}-${a + n - 1}` })).arrayBuffer());
async function crop(url, x0, y0, x1, y1) {
  const h = await range(url, 0, 65536), at = h.readUInt32LE(4), T2 = {}, size = { 1: 1, 2: 1, 3: 2, 4: 4, 12: 8 };
  if (h.toString("latin1", 0, 2) !== "II" || h.readUInt16LE(2) !== 42) throw new Error("Not the kind of picture that was expected");
  for (let i = 0; i < h.readUInt16LE(at); i++) {
    const o2 = at + 2 + i * 12, type = h.readUInt16LE(o2 + 2), n2 = h.readUInt32LE(o2 + 4), long = n2 * (size[type] ?? 1) > 4, from = long ? h.readUInt32LE(o2 + 8) : o2 + 8, need = from + n2 * size[type], b = need <= h.length ? h : null, src = b ?? await range(url, from, n2 * size[type]), z = b ? from : 0;
    if (size[type]) T2[h.readUInt16LE(o2)] = Array.from({ length: n2 }, (_, k) => {
      const q = z + k * size[type];
      return type === 3 ? src.readUInt16LE(q) : type === 4 ? src.readUInt32LE(q) : type === 12 ? src.readDoubleLE(q) : src[q];
    });
  }
  const [W, H, tw, th, m] = [T2[256][0], T2[257][0], T2[322][0], T2[323][0], T2[33550][0]], X = T2[33922][3], Y = T2[33922][4], c0 = Math.max(0, Math.floor((x0 - X) / m)), c1 = Math.min(W, Math.ceil((x1 - X) / m)), r0 = Math.max(0, Math.floor((Y - y1) / m)), r1 = Math.min(H, Math.ceil((Y - y0) / m)), n = T2[277][0], out = { w: c1 - c0, h: r1 - r0, x: X + c0 * m, y: Y - r0 * m, m };
  if (out.w <= 0 || out.h <= 0) return null;
  if (![8, 32946].includes(T2[259][0]) || (T2[284]?.[0] ?? 1) !== 1) throw new Error("Not the kind of picture that was expected");
  out.px = new Uint8Array(out.w * out.h * 3);
  for (let ty = Math.floor(r0 / th); ty * th < r1; ty++) for (let tx = Math.floor(c0 / tw); tx * tw < c1; tx++) {
    const i = ty * Math.ceil(W / tw) + tx, d = inflateSync(await range(url, T2[324][i], T2[325][i]));
    if (T2[317]?.[0] === 2) for (let y = 0; y < th; y++) for (let x = n; x < tw * n; x++) d[y * tw * n + x] = d[y * tw * n + x] + d[y * tw * n + x - n] & 255;
    for (let y = Math.max(r0, ty * th); y < Math.min(r1, (ty + 1) * th); y++) for (let x = Math.max(c0, tx * tw); x < Math.min(c1, (tx + 1) * tw); x++) for (let k = 0; k < 3; k++) out.px[((y - r0) * out.w + x - c0) * 3 + k] = d[((y - ty * th) * tw + x - tx * tw) * n + k];
  }
  return out;
}
async function summer(box, year, months) {
  const mid = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], [zone, band, sq] = square(mid), a = utm([box[0], box[1]]), b = utm([box[2], box[3]]), found = [];
  const lists = await Promise.all(months.map(async (m) => [...(await (await get(`${S2}?list-type=2&delimiter=/&prefix=sentinel-s2-l2a-cogs/${zone}/${band}/${sq}/${year}/${m}/`)).text()).matchAll(/<Prefix>([^<]+_L2A\/)<\/Prefix>/g)].map((q) => q[1])));
  await Promise.all(lists.flat().map(async (p) => {
    try {
      const id = p.split("/").at(-2), info = await (await get(`${S2}${p}${id}.json`)).json();
      found.push({ url: `${S2}${p}TCI.tif`, id, cloud: info.properties["eo:cloud_cover"], date: info.properties.datetime.slice(0, 10) });
    } catch {
    }
  }));
  for (const s of found.filter((s2) => s2.cloud < 40).sort((x, y) => x.cloud - y.cloud).slice(0, 5)) {
    const p = await crop(s.url, a.x, a.y, b.x, b.y);
    if (!p) continue;
    let bad = 0;
    for (let i = 0; i < p.px.length; i += 3) if (Math.min(p.px[i], p.px[i + 1], p.px[i + 2]) > 225 || p.px[i] + p.px[i + 1] + p.px[i + 2] === 0) bad++;
    if (bad * 3 / p.px.length < 0.03) return { ...p, ...s };
  }
  return null;
}
async function satellite(box, then, { log = () => {
}, now = /* @__PURE__ */ new Date() } = {}) {
  const months = box[1] < 0 ? [1, 2, 12] : [6, 7, 8], last = now.getUTCMonth() > 7 ? now.getUTCFullYear() : now.getUTCFullYear() - 1, from = Math.max(2018, Math.min(last - 1, then)), [a, b] = await Promise.all([summer(box, from, months), summer(box, last, months)]);
  if (!b) throw new Error("No clear satellite picture was found");
  log(`satellite: ${b.date}${a ? ` and ${a.date}` : ""}`);
  return { now: b, then: a };
}
function changes({ now, then }, project) {
  if (!then || now.w !== then.w || now.h !== then.h) return [];
  const n = now.w * now.h, mean = (p) => [0, 1, 2].map((k) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += p.px[i * 3 + k];
    return s / n;
  }), A = mean(then), B = mean(now), d = Array.from({ length: n }, (_, i) => Math.hypot(...[0, 1, 2].map((k) => now.px[i * 3 + k] / B[k] - then.px[i * 3 + k] / A[k]))), sorted = [...d].sort((x, y) => x - y), limit = Math.max(0.6, sorted[Math.floor(n / 2)] * 3.5), out = [], seen = /* @__PURE__ */ new Set();
  for (let i = 0; i < n; i++) if (d[i] > limit && !seen.has(i)) {
    const heap = [i], cells = [];
    seen.add(i);
    while (heap.length) {
      const q = heap.pop();
      cells.push(q);
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const c = q % now.w + x, r = Math.floor(q / now.w) + y, j = r * now.w + c;
        if (c >= 0 && r >= 0 && c < now.w && r < now.h && d[j] > limit && !seen.has(j)) {
          seen.add(j);
          heap.push(j);
        }
      }
    }
    if (cells.length > 1) {
      const x = cells.reduce((s, q) => s + q % now.w + 0.5, 0) / cells.length, y = cells.reduce((s, q) => s + Math.floor(q / now.w) + 0.5, 0) / cells.length;
      out.push({ at: project(x / now.w, y / now.h).map(Math.round), squares: cells.length });
    }
  }
  return out.sort((x, y) => y.squares - x.squares);
}
var PHOTOS = [{ name: "G\u0142\xF3wny Urz\u0105d Geodezji i Kartografii", box: [14.1, 49, 24.2, 54.9], url: "https://mapy.geoportal.gov.pl/wss/service/PZGIK/ORTO/WMS/HighResolution", spare: "https://mapy.geoportal.gov.pl/wss/service/PZGIK/ORTO/WMS/StandardResolution", layer: "Raster" }];
async function photo(box, { url, layer, name } = {}) {
  const own = url ? { url, layer, name: name ?? new URL(url).host } : PHOTOS.find((p) => box[0] > p.box[0] && box[1] > p.box[1] && box[2] < p.box[2] && box[3] < p.box[3]);
  if (!own) return null;
  if (new URL(own.url).protocol !== "https:") throw new Error("The photo service must use https");
  const merc = ([lon, lat]) => [lon * 20037508342789244e-9 / 180, Math.log(Math.tan((90 + lat) * Math.PI / 360)) * 6378137], a = merc([box[0], box[1]]), b = merc([box[2], box[3]]), metres = (b[0] - a[0]) * Math.cos(box[1] * Math.PI / 180), w = Math.min(4e3, Math.round(metres / 0.12)), h = Math.round(w * (b[1] - a[1]) / (b[0] - a[0]));
  const ask = async (from) => {
    const u = new URL(from);
    for (const [k, v] of Object.entries({ SERVICE: "WMS", REQUEST: "GetMap", VERSION: "1.3.0", LAYERS: own.layer, STYLES: "", CRS: "EPSG:3857", BBOX: [...a, ...b].join(","), WIDTH: w, HEIGHT: h, FORMAT: "image/jpeg" })) u.searchParams.set(k, v);
    const r = await get(u, {});
    if (!/jpe?g/.test(r.headers.get("content-type") ?? "")) throw new Error(`The photo service sent no picture: ${(await r.text()).replace(/<[^>]+>/g, " ").trim().slice(0, 160)}`);
    const d2 = import_jpeg_js3.default.decode(Buffer.from(await r.arrayBuffer()), { maxMemoryUsageInMB: 1024 });
    return d2;
  };
  const blank = (d2) => {
    let s = 0;
    for (let i = 0; i < d2.data.length; i += 4e3) if (d2.data[i] > 250 && d2.data[i + 1] > 250 && d2.data[i + 2] > 250) s++;
    return s / (d2.data.length / 4e3) > 0.5;
  };
  let d = await ask(own.url).catch((e) => {
    if (own.spare && e.status) return null;
    throw e;
  });
  if (own.spare && (!d || blank(d))) d = await ask(own.spare);
  if (blank(d)) return null;
  const px = new Uint8Array(d.width * d.height * 3);
  for (let i = 0; i < d.width * d.height; i++) for (let k = 0; k < 3; k++) px[i * 3 + k] = d.data[i * 4 + k];
  return { px, w: d.width, h: d.height, m: metres / d.width, credit: own.name };
}
function roofs(p, buildings, pixel) {
  const out = {};
  for (const b of buildings) {
    const at = [0, 1].map((k) => b.ring.reduce((s, q) => s + q[k], 0) / b.ring.length), ring = b.ring.map((q) => pixel(q.map((v, k) => at[k] + (v - at[k]) * 0.8))), xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]), C = [];
    if (area(b.ring) < 25) continue;
    const step = Math.max(1, Math.floor((Math.max(...xs) - Math.min(...xs)) / 40));
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(p.h, Math.max(...ys)); y += step) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x < Math.min(p.w, Math.max(...xs)); x += step) if (inside([x, y], ring)) {
      const o2 = (y * p.w + x) * 3, c = [p.px[o2], p.px[o2 + 1], p.px[o2 + 2]];
      C.push(c);
    }
    if (C.length < 20) continue;
    const L = C.map((c) => c[0] + c[1] + c[2]).sort((x, y) => x - y), lo = L[Math.floor(L.length * 0.35)], hi = L[Math.floor(L.length * 0.9)], Q = C.filter((c) => {
      const s = c[0] + c[1] + c[2];
      return s >= lo && s <= hi;
    }), mid = [0, 1, 2].map((k) => Q.map((c) => c[k]).sort((x, y) => x - y)[Q.length >> 1]);
    out[b.id] = "#" + mid.map((v) => Math.round(v * 0.86).toString(16).padStart(2, "0")).join("");
  }
  return out;
}
var DIGIT = { 0: "0e11131519110e", 1: "040c040404040e", 2: "0e11010204081f", 3: "1f02040201110e", 4: "02060a121f0202", 5: "1f101e0101110e", 6: "0608101e11110e", 7: "1f010204080808", 8: "0e11110e11110e", 9: "0e11110f01020c", "-": "0000001f000000", ",": "00000000060204", m: "00001a15151515" };
function drawing(p, l, { up = 1, grid = 20, pixel, list: list2 }) {
  const W = p.w * up, H = p.h * up, px = new Uint8Array(W * H * 4), at = (q) => pixel(q).map((v) => v * up), dot = (x, y, c, a = 1) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const o2 = (y * W + x) * 4;
    for (let k = 0; k < 3; k++) px[o2 + k] = px[o2 + k] * (1 - a) + c[k] * a;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s2 = (Math.floor(y / up) * p.w + Math.floor(x / up)) * 3, o2 = (y * W + x) * 4;
    px[o2] = p.px[s2];
    px[o2 + 1] = p.px[s2 + 1];
    px[o2 + 2] = p.px[s2 + 2];
    px[o2 + 3] = 255;
  }
  const line = (a, b, c, w2 = 1, k = 1) => {
    const n2 = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1;
    for (let i = 0; i <= n2; i++) for (let u = 0; u < w2; u++) for (let v = 0; v < w2; v++) dot(a[0] + (b[0] - a[0]) * i / n2 + u, a[1] + (b[1] - a[1]) * i / n2 + v, c, k);
  };
  const text = (s2, x, y, z, c) => {
    const w2 = s2.length * 6 * z;
    for (let j = -z; j < 8 * z; j++) for (let i = -z; i < w2; i++) dot(x + i, y + j, [0, 0, 0], 0.65);
    [...s2].forEach((ch, n2) => {
      for (let r = 0; r < 7; r++) {
        const bits2 = parseInt(DIGIT[ch].slice(r * 2, r * 2 + 2), 16);
        for (let q = 0; q < 5; q++) if (bits2 & 16 >> q) for (let i = 0; i < z; i++) for (let j = 0; j < z; j++) dot(x + (n2 * 6 + q) * z + i, y + r * z + j, c);
      }
    });
  };
  const [w, s, e, n] = l.extent;
  for (let x = Math.ceil(w / grid) * grid; x < e; x += grid) {
    line(at([x, s]), at([x, n]), [255, 255, 255], 1, 0.3);
    text(`${x}`, at([x, n])[0] + 3, 4, 1, [255, 255, 255]);
  }
  for (let y = Math.ceil(s / grid) * grid; y < n; y += grid) {
    line(at([w, y]), at([e, y]), [255, 255, 255], 1, 0.3);
    text(`${y}`, 3, at([w, y])[1] + 3, 1, [255, 255, 255]);
  }
  for (const b of l.buildings) {
    const c = b.street ? [255, 210, 40] : [90, 220, 255], r = b.ring.map(at);
    r.forEach((q, i) => line(q, r[(i + 1) % r.length], c, 2, 0.9));
  }
  list2.forEach((b, i) => {
    const q = at([0, 1].map((k) => b.ring.reduce((t, v) => t + v[k], 0) / b.ring.length));
    text(String(i + 1), q[0] - 6, q[1] - 7, 2, [255, 210, 40]);
  });
  return png({ px, W, H });
}
function outlines(l) {
  const safe = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]), high = (b) => Math.round((b.height ?? (b.style?.floors ?? 1) * 3.4) * 10) / 10;
  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>cobblecat</name><description>${safe(l.credit ?? "\xA9 OpenStreetMap contributors, Overture Maps Foundation")}</description><Style id="h"><LineStyle><color>ff28d2ff</color><width>2</width></LineStyle><PolyStyle><color>4028d2ff</color></PolyStyle></Style>${l.buildings.map((b) => `<Placemark><name>${safe(b.number ?? b.name ?? "")}</name><description>${safe(b.id)}, map ${safe(b.seen ?? "without a date")}</description><styleUrl>#h</styleUrl><Polygon><extrude>1</extrude><altitudeMode>relativeToGround</altitudeMode><outerBoundaryIs><LinearRing><coordinates>${[...b.ring, b.ring[0]].map((p) => [...l.project.back(p).map((v) => v.toFixed(7)), high(b)].join(",")).join(" ")}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>`).join("")}</Document></kml>
`;
}

// src/photos.mjs
var import_jpeg_js4 = __toESM(require_jpeg_js(), 1);
var API = "https://api.panoramax.xyz/api/search";
var REACH = 45;
var open2 = /^(CC-BY-SA|CC-BY|CC0|etalab|LO-|ODbL)/i;
var turn = (a) => ((a + 180) % 360 + 360) % 360 - 180;
var middle = (e) => [e.a[0] + e.t[0] * e.L / 2, e.a[1] + e.t[1] * e.L / 2];
async function search(box, project) {
  const { features = [] } = await (await get(`${API}?bbox=${box.map((v) => v.toFixed(6)).join(",")}&limit=500`)).json(), out = [];
  for (const f of features) {
    const p = f.properties ?? {}, lens = p["pers:interior_orientation"] ?? {}, link = f.assets?.[lens.field_of_view === 360 ? "hd" : "sd"]?.href;
    if (!link || new URL(link).protocol !== "https:" || !open2.test(p.license ?? "") || f.geometry?.type !== "Point") continue;
    out.push({ id: f.id, at: project(f.geometry.coordinates), url: link, facing: Number.isFinite(p["view:azimuth"]) ? p["view:azimuth"] : null, round: lens.field_of_view === 360, fov: lens.field_of_view ?? 65, date: String(p.datetime ?? "").slice(0, 10), author: f.providers?.at(-1)?.name ?? "unknown", licence: p.license, page: `https://api.panoramax.xyz/#focus=pic&pic=${encodeURIComponent(f.id)}` });
  }
  return out;
}
var plain2 = (t) => String(t ?? "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 120);
function smaller(url, width = Infinity) {
  const u = url.split("?")[0];
  return width > 960 && u.includes("/wikipedia/commons/") ? `${u.replace("/wikipedia/commons/", "/wikipedia/commons/thumb/")}/960px-${u.split("/").at(-1)}` : u;
}
async function commons(box, project, radius) {
  const u = new URL("https://commons.wikimedia.org/w/api.php");
  for (const [k, v] of Object.entries({ action: "query", format: "json", generator: "geosearch", ggscoord: `${(box[1] + box[3]) / 2}|${(box[0] + box[2]) / 2}`, ggsradius: Math.max(10, Math.round(radius)), ggsnamespace: 6, ggslimit: 50, prop: "imageinfo|coordinates", colimit: 50, iiprop: "url|extmetadata|mime|size" })) u.searchParams.set(k, v);
  const { query } = await (await get(u.href, { "User-Agent": "open-map-client/1.0" })).json(), out = [];
  for (const p of Object.values(query?.pages ?? {})) {
    const i = p.imageinfo?.[0], m = i?.extmetadata ?? {}, c = p.coordinates?.[0], licence = plain2(m.LicenseShortName?.value);
    if (!c || i.mime !== "image/jpeg" || !/^(CC|Public domain)/i.test(licence)) continue;
    out.push({ title: plain2(p.title.replace(/^File:|\.jpe?g$/gi, "")), at: project([c.lon, c.lat]).map(Math.round), url: smaller(i.url, i.width), full: i.size < 15e6 ? i.url : null, date: (plain2(m.DateTimeOriginal?.value).match(/\d{4}(-\d\d-\d\d)?/) ?? [""])[0], author: plain2(m.Artist?.value) || "unknown", licence, page: i.descriptionurl });
  }
  return out.sort((a, b) => a.date < b.date ? 1 : -1);
}
var cross2 = (a, b, c, d) => {
  const s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return s(a, b, c) !== s(a, b, d) && s(c, d, a) !== s(c, d, b);
};
function match(l, pictures, each = 2) {
  const out = [], hidden = (p, m, own) => l.buildings.some((b) => b.id !== own && b.ring.some((q, i) => cross2(p, m, q, b.ring[(i + 1) % b.ring.length])));
  for (const b of l.buildings.filter((b2) => b2.street && !b2.far)) {
    const found = [];
    for (const p of pictures) for (const e of b.edges.filter((e2) => e2.street !== null)) {
      const m = middle(e), v = [m[0] - p.at[0], m[1] - p.at[1]], d = Math.hypot(...v), front2 = -(v[0] * e.out[0] + v[1] * e.out[1]) / (d || 1), to = Math.atan2(v[0], v[1]) * 180 / Math.PI;
      if (d < 4 || d > REACH || front2 < 0.35 || p.facing === null || hidden(p.at, m, b.id)) continue;
      const off = Math.abs(turn(to - p.facing));
      if (!p.round && off > p.fov / 2 - 5) continue;
      found.push({ building: b.id, number: b.number ?? null, picture: p, to: (to % 360 + 360) % 360, d, wide: 2 * Math.atan2(e.L / 2 * front2, d) * 180 / Math.PI, score: d / front2 + (p.round ? 0 : off / 4) - Number(p.date.slice(0, 4) || 2e3) * 2 });
    }
    const best = /* @__PURE__ */ new Map();
    for (const f of found.sort((x, y) => x.score - y.score)) if (!best.has(f.picture.id)) best.set(f.picture.id, f);
    out.push(...[...best.values()].slice(0, each));
  }
  return out;
}
function view(p, to, facing, wide, W = 900, H = 900) {
  const out = new Uint8Array(W * H * 4), f = W / 2 / Math.tan(wide * Math.PI / 360), up = 14 * Math.PI / 180, cu = Math.cos(up), su = Math.sin(up);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x - W / 2, Y = H / 2 - y, fwd = f * cu - Y * su, high = f * su + Y * cu, lon = turn(to - facing) + Math.atan2(X, fwd) * 180 / Math.PI, lat = Math.atan2(high, Math.hypot(X, fwd));
    const u = Math.floor(((lon / 360 + 0.5) % 1 + 1) % 1 * p.width), v = Math.min(p.height - 1, Math.floor((0.5 - lat / Math.PI) * p.height)), s = (v * p.width + u) * 4, o2 = (y * W + x) * 4;
    out[o2] = p.data[s];
    out[o2 + 1] = p.data[s + 1];
    out[o2 + 2] = p.data[s + 2];
    out[o2 + 3] = 255;
  }
  return Buffer.from(import_jpeg_js4.default.encode({ data: out, width: W, height: H }, 88).data);
}
async function photos(l, box, { log = () => {
}, most = 40, titled = 12 } = {}) {
  const radius = Math.min(500, l.project([box[2], box[3]])[1]), [A, B] = await Promise.allSettled([search(box, l.project), commons(box, l.project, radius)]), found = A.value ?? [], other = (B.value ?? []).slice(0, titled), pairs = match(l, found).slice(0, most), files = [], index = [], cache4 = /* @__PURE__ */ new Map();
  if (A.reason && B.reason) throw new Error(`No street pictures could be loaded: ${A.reason.message}`);
  for (const [name, r] of [["Panoramax", A], ["Wikimedia Commons", B]]) if (r.reason) log(`${name} did not answer: ${r.reason.message}`);
  log(`${found.length} pictures on Panoramax, showing ${new Set(pairs.map((p) => p.building)).size} of these houses. ${B.value?.length ?? 0} pictures on Wikimedia Commons.`);
  const load = async (url, headers) => {
    if (new URL(url).protocol !== "https:") throw new Error("not an https address");
    return Buffer.from(await (await get(url, headers)).arrayBuffer());
  };
  for (const m of pairs) {
    const p = m.picture;
    try {
      if (!cache4.has(p.id)) {
        const raw = await load(p.url);
        cache4.set(p.id, p.round ? import_jpeg_js4.default.decode(raw, { useTArray: true, maxMemoryUsageInMB: 2048, maxResolutionInMP: 200 }) : raw);
      }
      const name = `${m.number ? String(m.number).replace(/[^\p{L}\p{N}]+/gu, "-") : m.building.slice(0, 8)}-${p.id.slice(0, 8)}.jpg`, d = cache4.get(p.id);
      files.push([name, p.round ? view(d, m.to, p.facing, Math.max(60, Math.min(100, m.wide * 1.4))) : d]);
      index.push({ file: name, building: m.building, number: m.number, metres: Math.round(m.d), date: p.date, author: p.author, licence: p.licence, page: p.page });
    } catch (e) {
      log(`${p.page}: ${e.message}`);
    }
  }
  const agent = { "User-Agent": "open-map-client/1.0" };
  let small = true, lost = 0;
  for (const [i, p] of other.entries()) {
    if (lost > 1) break;
    try {
      let raw = small ? await load(p.url, agent).catch(() => {
        small = false;
      }) : null;
      if (!raw && p.full) raw = await load(p.full, agent);
      if (!raw) continue;
      const name = `commons-${i + 1}.jpg`;
      files.push([name, raw]);
      index.push({ file: name, building: null, title: p.title, at: p.at, date: p.date, author: p.author, licence: p.licence, page: p.page });
    } catch (e) {
      lost++;
      log(`${p.title}: ${e.message}`);
    }
  }
  return { files, index };
}

// src/serve.mjs
import { createServer } from "node:http";
import { readFile as readFile2, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
var TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".glb": "model/gltf-binary" };
async function serve(dir, port) {
  if (!await stat(join(dir, "index.html")).catch(() => null)) throw new Error("No web version yet. Run build --for web first.");
  const server = createServer(async (req, res) => {
    try {
      const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)), file = join(dir, path.endsWith(sep) ? "index.html" : path), type = TYPES[extname(file)];
      if (!file.startsWith(dir + sep) || !type) throw new Error("no");
      const body = await readFile2(file);
      res.writeHead(200, { "content-type": type, "cache-control": "no-store" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });
  await new Promise((ok, no) => server.once("error", no).listen(port, "127.0.0.1", ok));
  if (!port) server.unref();
  return `http://localhost:${server.address().port}/`;
}

// web/index.html
var web_default = '<!doctype html>\n<html lang="{{lang}}">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>{{name}}</title>\n<style>\n  html, body { margin: 0; height: 100%; overflow: hidden; background: #9fb4c8; color: #fff; font: 15px/1.4 Georgia, serif; touch-action: none; user-select: none; -webkit-user-select: none }\n  canvas { display: block }\n  h1, #say, #credit { position: fixed; margin: 0; pointer-events: none; text-shadow: 0 1px 3px #000a }\n  h1 { left: 20px; top: 16px; padding: 7px 14px 8px; border-radius: 3px; background: #1c3c74; box-shadow: inset 0 0 0 1px #fff, 0 1px 4px #0006; font-size: 19px; text-shadow: none }\n  #say { inset: auto 0 14%; padding: 0 20px; text-align: center; font-size: 19px; transition: opacity .3s }\n  #say.off { opacity: 0 }\n  #credit { right: 10px; bottom: 6px; left: 10px; text-align: right; font-size: 11px }\n</style>\n<body data-city="{{file}}">\n<h1>{{name}}</h1>\n<p id="say">0%</p>\n<p id="credit"></p>\n<script type="module" src="walk.js"></script>\n</body>\n</html>\n';

// src/cli.mjs
var HELP = `cobblecat: a real street for browser games and other engines

  fetch --at <lat,lon> [--radius 120]      download the open map and the ground heights of one area
  look  [--street <name>]                  pictures from above with the map drawn on them, and what changed
        --wms <https url> --layer <name>   use another open photo service
  photos --street <name>                   open pictures taken in the street, one or two for each house
  research --street <name> [--town <name>] what has to be looked up on the internet before building
  list  [--street <name>]                  buildings, what the map knows, what is guessed
  build [--street <name>] [--name <name>]  write the model
        --for web      light .glb files, a three.js module and a page to walk around (default)
        --for engine   plain .glb files for Godot, Unity, Unreal, Blender
        --draft        build before the research is done, marked as a draft
  view [--port 5173]                       open the web version on this computer

Options: --dir <folder> (default .cobblecat), --lang pl|en for signs, --cars 0..1 for how many are parked`;
var json = async (p, none) => {
  try {
    return JSON.parse(await readFile3(p, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return none;
    throw new Error(`${p}: ${e.message}`);
  }
};
async function look(map, l, o2, dir, say) {
  const box = map.box, sw = l.project([box[0], box[1]]), ne = l.project([box[2], box[3]]), extent2 = [...sw, ...ne], pixel = (p) => (q) => [(q[0] - sw[0]) / (ne[0] - sw[0]) * p.w, (ne[1] - q[1]) / (ne[1] - sw[1]) * p.h], list2 = l.buildings.filter((b) => !b.far), seen = l.buildings.map((b) => b.seen).filter(Boolean).sort(), save = async (f, p, up, grid) => {
    const at = join2(dir, f);
    await writeFile(at, drawing(p, { extent: extent2, buildings: l.buildings }, { up, grid, pixel: pixel(p), list: list2 }));
    say(at);
  };
  if (o2.wms && !o2.layer) throw new Error("--wms also needs --layer");
  const [near, far] = await Promise.allSettled([photo(box, o2.wms ? { url: o2.wms, layer: o2.layer } : {}), satellite(box, Number(seen[Math.floor(seen.length / 4)]?.slice(0, 4) ?? 2020), { log: say })]);
  if (near.value) {
    const p = near.value;
    await save("air.png", p, 1, 20);
    const c = roofs(p, l.buildings, pixel(p));
    await writeFile(join2(dir, "roofs.json"), JSON.stringify(c));
    say(`aerial photo: ${p.m.toFixed(2)} m per point, ${p.credit}. Roof colours read for ${Object.keys(c).length} buildings.`);
  } else say(`No aerial photo: ${near.reason?.message ?? "no open service is known here, name one with --wms"}`);
  if (far.value) {
    const { now, then } = far.value, up = Math.max(1, Math.round(1e3 / now.w));
    await save("satellite.png", now, up, 50);
    if (then) await save("satellite-before.png", then, up, 50);
    const c = !then ? null : changes(far.value, (u, v) => [sw[0] + u * (ne[0] - sw[0]), ne[1] - v * (ne[1] - sw[1])]);
    say(!c ? "There is no clear older satellite picture here, so nothing to compare with. Look at satellite.png yourself." : c.length ? `Looks different than in ${then.date.slice(0, 4)}, [east, north] in metres: ${c.slice(0, 12).map((q) => `[${q.at}] ${q.squares * 100} m\xB2`).join(", ")}` : "The satellite pictures show no big change.");
  } else say(`No satellite picture: ${far.reason?.message}`);
  await writeFile(join2(dir, "outlines.kml"), outlines(l));
  say(`${join2(dir, "outlines.kml")}  opens in Google Earth, for looking only`);
  if (!near.value && !far.value) throw new Error("No picture from above could be loaded");
  say(list2.map((b, i) => `${i + 1} ${b.id} ${b.number ?? "-"} map ${b.seen ?? "without a date"}`).join("\n"));
  return 0;
}
async function main(argv, say = console.log) {
  const { values: o2, positionals: [cmd] } = parseArgs({ args: argv, allowPositionals: true, options: { at: { type: "string" }, radius: { type: "string", default: "120" }, street: { type: "string" }, dir: { type: "string", default: ".cobblecat" }, name: { type: "string" }, lang: { type: "string", default: "pl" }, cars: { type: "string", default: "0.45" }, for: { type: "string", default: "web" }, port: { type: "string", default: "5173" }, help: { type: "boolean" }, draft: { type: "boolean" }, town: { type: "string" }, wms: { type: "string" }, layer: { type: "string" } } });
  const dir = resolve2(o2.dir), mapFile = join2(dir, "map.json"), cardsFile = join2(dir, "cards.json");
  if (o2.help || !["fetch", "look", "photos", "research", "list", "build", "view"].includes(cmd)) {
    say(HELP);
    return o2.help || !cmd ? 0 : 1;
  }
  if (cmd === "fetch") {
    const [lat, lon] = (o2.at ?? "").split(",").map(Number), r = Number(o2.radius);
    if (!(Math.abs(lat) <= 85 && Math.abs(lon) <= 180)) throw new Error("Give the middle of the area as --at <latitude>,<longitude>");
    if (!(r >= 20 && r <= 600)) throw new Error("--radius must be 20 to 600 metres");
    const dy = r / 111250, dx = r / (111320 * Math.cos(lat * Math.PI / 180));
    const box = [lon - dx, lat - dy, lon + dx, lat + dy], [map2, height] = await Promise.all([fetchArea(box, { log: say }), fetchHeight(box, { log: say })]);
    map2.height = height;
    await mkdir(dir, { recursive: true });
    await writeFile(join2(dir, ".gitignore"), "*\n");
    await writeFile(mapFile, JSON.stringify(map2));
    say(`Saved ${mapFile} (Overture Maps ${map2.release})`);
    return 0;
  }
  if (cmd === "view") {
    const url = await serve(join2(dir, "web"), Number(o2.port));
    say(`${url}  (Ctrl+C stops it)`);
    return 0;
  }
  const map = await json(mapFile);
  if (!map) throw new Error("No map yet. Run fetch first.");
  const cards = await json(cardsFile, {}), edits = await json(join2(dir, "edits.json")), done = await json(join2(dir, "research.json")), l = plan(map, { street: o2.street, cards, edits, roofs: await json(join2(dir, "roofs.json"), {}), research: done }), stray = Object.keys(cards).filter((id) => !id.startsWith("street:") && !l.buildings.some((b) => b.id === id));
  if (stray.length) say(`Cards for buildings outside this street: ${stray.join(", ")}`);
  if (cmd === "look") return look(map, l, o2, dir, say);
  if (cmd === "photos") {
    const to = join2(dir, "photos"), r = await photos(l, map.box, { log: say });
    if (!r.files.length) {
      say("No open street picture shows these houses. Use the pages found by the research instead.");
      return 0;
    }
    await mkdir(to, { recursive: true });
    for (const [f, body] of r.files) await writeFile(join2(to, f), body);
    await writeFile(join2(to, "index.json"), JSON.stringify(r.index, null, 1));
    say(r.index.map((p) => `${join2(to, p.file)}  ${p.building ? `${p.building}, ${p.metres} m away` : `"${p.title}" taken at ${p.at}`}, ${p.date}, ${p.author}, ${p.licence}`).join("\n"));
    return 0;
  }
  if (cmd === "research") {
    if (!o2.street) throw new Error("Name the street with --street");
    const t = tasks(l, { street: o2.street, town: o2.town }), left2 = missing(l, done);
    say(JSON.stringify(t, null, 1));
    say(left2.length ? `Still missing in ${join2(dir, "research.json")}:
- ${left2.join("\n- ")}` : "The research is complete.");
    return 0;
  }
  if (cmd === "list") {
    for (const b of l.buildings.filter((b2) => b2.street)) say(JSON.stringify({ id: b.id, at: b.ring[0].map(Math.round), street: b.edges.find((e) => e.street)?.street ?? null, mapDate: b.seen, number: b.number, name: b.name, floors: b.style.floors, width: +Math.max(...b.edges.filter((e) => e.street !== null).map((e) => e.L)).toFixed(1), guessed: Object.keys(b.style.origin).filter((k) => b.style.origin[k] === "guess"), kinds: [...new Set(b.kinds.filter(Boolean))].slice(0, 6) }));
    return 0;
  }
  const facing = l.buildings.filter((b) => b.street), count = (k) => facing.filter((b) => b.style.origin[k] !== "guess").length, truth = `Facing the street: ${facing.length}. Real floor count: ${count("floors")}. Real wall colour: ${count("wall")}. The rest is a guess.`;
  if (!["web", "engine"].includes(o2.for)) throw new Error("--for must be web or engine");
  const cars = Number(o2.cars), left = o2.street ? missing(l, done) : [];
  if (left.length && !o2.draft) throw new Error(`Look the street up on the internet first (see: cobblecat research). Missing:
- ${left.join("\n- ")}
With --draft the street is built anyway and marked as a draft.`);
  if (!(cars >= 0 && cars <= 1)) throw new Error("--cars must be between 0 and 1");
  {
    const title = o2.name ?? o2.street ?? "City", file = title.replace(/[^\p{L}\p{N}_-]+/gu, "-"), to = join2(dir, o2.for), out = city(l, { lang: o2.lang, name: title, light: o2.for === "web", cars, draft: left.length > 0 }), where = places(l, title), n = out.stats, text = title.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), here = (f) => readFile3(new URL(f, import.meta.url));
    const files = [[`${file}.glb`, out.main], [`${file}-far.glb`, out.far], [`${file}-solid.glb`, out.solid], [`${file}-places.json`, JSON.stringify(where)], ...o2.for === "web" ? [["city.js", await here("./city.js")], ["walk.js", await here("./walk.js")], ["index.html", web_default.replaceAll("{{lang}}", o2.lang === "pl" ? "pl" : "en").replaceAll("{{name}}", () => text).replaceAll("{{file}}", () => encodeURIComponent(`${file}.glb`))]] : []];
    await mkdir(to, { recursive: true });
    for (const [f, body] of files) await writeFile(join2(to, f), body);
    say(`${files.map((f) => join2(to, f[0])).join("\n")}
${n.buildings} buildings: ${n.triangles} triangles in ${n.meshes} meshes, ${n.far} for the distant version, ${n.props} lamps, trees and benches, ${n.solids} collision boxes, ${where.places.filter((p) => p.source !== "guess").length} known places. ${((out.main.length + out.far.length + out.solid.length) / 1e6).toFixed(1)} MB.
${truth}`);
    return 0;
  }
}
main(process.argv.slice(2)).then((c) => {
  process.exitCode = c;
}, (e) => {
  console.error(e.message);
  process.exitCode = 1;
});
export {
  main
};
/*! Bundled license information:

splaytree/dist/splaytree.umd.cjs:
  (**
   * splaytree v3.2.4
   * Fast Splay tree for Node and browser
   *
   * @author Alexander Milevski <alex@milevski.co>
   * @license MIT
   * @preserve
   *)
*/
