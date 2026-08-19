/* ============================================================
   幻想郷 電子小神社 — 像素绘制引擎 / 场景 / 素材
   全部由代码逐像素绘制（Vanilla Canvas 2D），无任何外部图片。
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 调色板 ---------- */
  var PAL = {
    sky1: '#f6e7d3', sky2: '#efd9c4', sky3: '#e6cbb0', sky4: '#d9bda6',
    sun: '#fdf3d8', sunGlow: '#f9e7c4',
    mtFar: '#7a8790', mtNear: '#5b6872',
    grass: '#5c7a4c', grassDark: '#46613a',
    grassHi: '#6d8a58', grassLo: '#4c6540', grassMid: '#54704a',
    path: '#8f9a68', pathEdge: '#7d8855',
    torii: '#c8402f', toriiDark: '#8e2a1f', toriiLight: '#e0705c',
    shimaki: '#2b2420', gold: '#d9a441', goldDark: '#a87a28',
    shrineW: '#f2e6cf', shrineDark: '#cfbea0',
    roof: '#3a2a24', roofHi: '#4a3730', door: '#4a3026', doorDark: '#2b1a12',
    stone: '#8e949a', stoneL: '#a8aeb4', stoneD: '#6a7076', stoneHi: '#c2c2c8',
    trunk: '#5d3a22', trunkDark: '#452a19',
    sakura: '#f0b6c6', sakuraL: '#fad4dd', sakuraD: '#d68ba0',
    cream: '#f7efdd', white: '#fff9ec', ink: '#2b2420',
    glow: '#ffe9a8', lanternL: '#ffd98a',
    bell: '#8f8f96', bellD: '#5f5f66', bellL: '#c2c2c8',
    wood: '#8a5a33', woodD: '#57341d', woodL: '#a06a40',
    woodDarkW: '#3a2a24', woodDarkW2: '#35271f', woodJoint: '#241a15',
    floor: '#2a1e18', counter: '#6b4423', counterD: '#452d14',
    paperW: '#f7f3ea', paperEdge: '#d8d2c4', paperCream: '#efe4cc'
  };

  /* ---------- 基础工具 ---------- */
  function mk(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function gx(c) { return c.getContext('2d'); }
  function px(g, x, y, w, h, col) {
    if (!col) return;
    g.fillStyle = col;
    g.fillRect(Math.floor(x), Math.floor(y), Math.max(1, Math.floor(w)), Math.max(1, Math.floor(h)));
  }
  function circle(g, cx, cy, r, col) {
    var cxx = Math.round(cx), cyy = Math.round(cy), rr = Math.round(r);
    for (var y = -rr; y <= rr; y++) {
      for (var x = -rr; x <= rr; x++) {
        if (x * x + y * y <= rr * rr + 0.001) px(g, cxx + x, cyy + y, 1, 1, col);
      }
    }
  }
  /* 最近邻整数放大，保证像素感 */
  function up(c, s) {
    var o = mk(c.width * s, c.height * s);
    var og = gx(o);
    og.imageSmoothingEnabled = false;
    og.drawImage(c, 0, 0, o.width, o.height);
    return o;
  }
  function lerpColor(a, b, k) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var ar = pa >> 16 & 255, ag = pa >> 8 & 255, ab = pa & 255;
    var br = pb >> 16 & 255, bg = pb >> 8 & 255, bb = pb & 255;
    var r = Math.round(ar + (br - ar) * k), g = Math.round(ag + (bg - ag) * k), bl = Math.round(ab + (bb - ab) * k);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }

  /* ---------- 场景：黄昏神社（入口 / 主页） ---------- */
  function ditherLine(g, y, a, b) {
    for (var x = 0; x < 320; x += 2) px(g, x, y, 1, 1, b);
  }
  function ridge(g, seg, col, bottom) {
    for (var i = 0; i < seg.length - 1; i++) {
      var x0 = seg[i][0], y0 = seg[i][1], x1 = seg[i + 1][0], y1 = seg[i + 1][1];
      var n = Math.max(1, Math.abs(x1 - x0));
      for (var s = 0; s <= n; s++) {
        var x = Math.round(x0 + (x1 - x0) * s / n);
        var y = Math.round(y0 + (y1 - y0) * s / n);
        px(g, x, y, 1, (bottom - y) + 1, col);
      }
    }
  }
  function cluster(g, cx, cy, r) {
    circle(g, cx, cy, r, PAL.sakura);
    circle(g, cx + 2, cy + 2, Math.max(1, r - 2), PAL.sakuraD);
    circle(g, cx - 2, cy - 2, Math.max(1, r - 3), PAL.sakuraL);
  }

  function paintDusk(g) {
    var W = 320, H = 200, x, y;

    /* 天空 */
    var bands = [[0, 16, PAL.sky1], [17, 40, PAL.sky2], [41, 70, PAL.sky3], [71, 116, PAL.sky4]];
    for (var b = 0; b < bands.length; b++) px(g, 0, bands[b][0], W, bands[b][1] - bands[b][0] + 1, bands[b][2]);
    ditherLine(g, 17, PAL.sky2, PAL.sky1);
    ditherLine(g, 41, PAL.sky3, PAL.sky2);
    ditherLine(g, 71, PAL.sky4, PAL.sky3);

    /* 夕阳 */
    circle(g, 74, 62, 13, PAL.sunGlow);
    circle(g, 74, 62, 10, PAL.sun);

    /* 远山 */
    ridge(g, [[0, 102], [40, 94], [90, 104], [130, 92], [180, 102], [230, 93], [280, 104], [319, 98]], PAL.mtFar, 116);
    ridge(g, [[0, 112], [60, 104], [130, 113], [200, 102], [260, 112], [319, 106]], PAL.mtNear, 120);

    /* 地面 */
    for (y = 118; y < H; y++) {
      px(g, 0, y, W, 1, lerpColor(PAL.grass, PAL.grassDark, (y - 118) / 82));
    }
    /* 参道 */
    for (y = 150; y < H; y++) {
      var k = (y - 150) / 50;
      var half = 44 + (92 - 44) * k;
      var x0 = Math.round(190 - half), x1 = Math.round(190 + half);
      px(g, x0, y, x1 - x0, 1, PAL.path);
      px(g, x0, y, 2, 1, PAL.pathEdge);
      px(g, x1 - 2, y, 2, 1, PAL.pathEdge);
    }
    /* 草丛噪点（确定性伪随机） */
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 260; i++) {
      x = Math.floor(rnd() * 320); y = 118 + Math.floor(rnd() * 82);
      var c = rnd();
      px(g, x, y, 1, 1, c < 0.5 ? PAL.grassHi : (c < 0.85 ? PAL.grassLo : PAL.grassMid));
    }
    for (var j = 0; j < 10; j++) {
      x = Math.floor(rnd() * 320); y = 150 + Math.floor(rnd() * 50);
      px(g, x, y, 2, 2, rnd() < 0.5 ? PAL.sakura : PAL.white);
    }

    /* 鸟居 */
    px(g, 44, 120, 8, 62, PAL.torii); px(g, 44, 120, 2, 62, PAL.toriiLight); px(g, 50, 120, 2, 62, PAL.toriiDark);
    px(g, 88, 120, 8, 62, PAL.torii); px(g, 88, 120, 2, 62, PAL.toriiLight); px(g, 94, 120, 2, 62, PAL.toriiDark);
    px(g, 40, 134, 60, 7, PAL.torii); px(g, 40, 134, 3, 7, PAL.toriiLight); px(g, 97, 134, 3, 7, PAL.toriiDark);
    px(g, 32, 118, 76, 9, PAL.torii); px(g, 32, 118, 3, 9, PAL.toriiLight); px(g, 105, 118, 3, 9, PAL.toriiDark);
    px(g, 32, 127, 5, 5, PAL.torii); px(g, 103, 127, 5, 5, PAL.torii);
    px(g, 62, 126, 16, 8, PAL.shimaki); px(g, 64, 128, 12, 4, PAL.gold);

    /* 社殿 */
    px(g, 146, 166, 88, 8, PAL.stoneL); px(g, 150, 174, 80, 8, PAL.stone);
    px(g, 146, 166, 88, 2, PAL.stoneHi); px(g, 150, 180, 80, 2, PAL.stoneD);
    px(g, 158, 138, 64, 30, PAL.shrineW);
    px(g, 158, 138, 8, 30, PAL.torii); px(g, 214, 138, 8, 30, PAL.torii); px(g, 186, 138, 8, 30, PAL.torii);
    px(g, 158, 138, 2, 30, PAL.toriiLight);
    px(g, 178, 154, 24, 14, PAL.door); px(g, 178, 154, 24, 2, PAL.doorDark);
    px(g, 154, 135, 72, 3, PAL.shrineDark);
    px(g, 148, 116, 84, 19, PAL.roof); px(g, 148, 117, 84, 2, PAL.roofHi);
    px(g, 142, 128, 10, 6, PAL.roof); px(g, 228, 128, 10, 6, PAL.roof);
    px(g, 142, 128, 2, 6, PAL.roofHi);
    px(g, 187, 108, 6, 8, PAL.gold); px(g, 189, 105, 2, 3, PAL.gold);
    px(g, 186, 132, 8, 8, PAL.bell); px(g, 189, 140, 2, 3, PAL.bellD);

    /* 樱花树 */
    px(g, 262, 150, 16, 46, PAL.trunk); px(g, 260, 160, 2, 30, PAL.trunkDark);
    px(g, 270, 132, 8, 20, PAL.trunk);
    px(g, 278, 118, 6, 16, PAL.trunk);
    px(g, 266, 118, 6, 14, PAL.trunk);
    px(g, 252, 132, 10, 4, PAL.trunk); px(g, 286, 126, 10, 4, PAL.trunk);
    cluster(g, 258, 118, 15);
    cluster(g, 278, 108, 16);
    cluster(g, 292, 124, 13);
    cluster(g, 266, 100, 12);
    cluster(g, 286, 124, 11);

    /* 石灯笼 */
    px(g, 14, 186, 20, 10, PAL.stone); px(g, 14, 186, 20, 2, PAL.stoneL);
    px(g, 21, 168, 6, 18, PAL.stoneL); px(g, 25, 168, 2, 18, PAL.stoneD);
    px(g, 14, 150, 20, 18, PAL.stoneHi); px(g, 18, 154, 12, 10, PAL.lanternL); px(g, 14, 150, 20, 2, '#e8ecee');
    px(g, 10, 142, 28, 8, PAL.stoneD); px(g, 20, 134, 8, 8, PAL.stoneD); px(g, 22, 130, 4, 4, PAL.stoneL);
  }

  /* ---------- 场景：社殿内部（子页面） ---------- */
  function lantern(g, cx, cy) {
    px(g, cx - 1, cy - 12, 2, 6, PAL.ink);
    circle(g, cx, cy, 9, PAL.ink);
    circle(g, cx, cy, 8, '#f7e3c2');
    px(g, cx - 5, cy - 3, 3, 3, '#fff6dc');
    px(g, cx - 6, cy - 9, 12, 2, PAL.ink);
    px(g, cx - 6, cy + 7, 12, 2, PAL.ink);
  }
  function paintInterior(g) {
    /* 木墙板 */
    for (var x = 0; x < 320; x += 32) {
      var col = ((x / 32) % 2) ? PAL.woodDarkW2 : PAL.woodDarkW;
      px(g, x, 0, 32, 176, col);
      px(g, x, 0, 1, 176, PAL.woodJoint);
      px(g, x + 30, 0, 2, 176, PAL.woodJoint);
      px(g, x, 0, 32, 2, '#1d1410');
    }
    px(g, 0, 0, 320, 14, 'rgba(0,0,0,0.25)');
    /* 地板 */
    px(g, 0, 176, 320, 24, PAL.floor);
    for (var fx = 0; fx < 320; fx += 24) px(g, fx, 176, 1, 24, '#1d1410');
    /* 木台（放签筒 / 绘马） */
    px(g, 0, 156, 320, 20, PAL.counter);
    px(g, 0, 156, 320, 3, PAL.woodL);
    px(g, 0, 158, 320, 1, '#b98354');
    px(g, 0, 176, 320, 2, PAL.counterD);
    for (var vx = 0; vx < 320; vx += 22) {
      px(g, vx, 159, 1, 17, '#4a3017');
      px(g, vx + 1, 159, 1, 17, '#7c4f2a');
    }
    lantern(g, 30, 26);
    lantern(g, 290, 26);
  }

  /* ---------- 图标素材 ---------- */
  function makeIconBell() {
    var c = mk(16, 16), g = gx(c);
    px(g, 6, 0, 4, 2, PAL.bell);
    px(g, 4, 2, 8, 2, PAL.bell);
    px(g, 4, 4, 8, 8, PAL.bell);
    px(g, 4, 4, 2, 8, PAL.bellL);
    px(g, 10, 4, 2, 8, PAL.bellD);
    px(g, 3, 12, 10, 2, PAL.bell);
    px(g, 3, 14, 10, 1, PAL.bellD);
    px(g, 6, 13, 3, 2, PAL.bellL);
    return c;
  }
  function makeIconSenbako() {
    var c = mk(20, 14), g = gx(c);
    px(g, 7, 1, 2, 4, '#c99b63'); px(g, 11, 1, 2, 5, '#c99b63');
    px(g, 9, 1, 2, 6, '#b98a50'); px(g, 13, 2, 2, 4, '#b98a50');
    px(g, 2, 5, 16, 4, PAL.counter); px(g, 2, 9, 16, 5, PAL.woodD);
    px(g, 2, 5, 16, 1, PAL.woodL);
    px(g, 6, 7, 8, 2, PAL.ink);
    px(g, 2, 5, 2, 9, '#4a3017'); px(g, 16, 5, 2, 9, PAL.counterD);
    return c;
  }
  function makeIconEma() {
    var c = mk(18, 16), g = gx(c);
    px(g, 4, 0, 2, 2, PAL.woodL); px(g, 12, 0, 2, 2, PAL.woodL);
    px(g, 2, 2, 14, 2, PAL.woodL);
    px(g, 3, 4, 12, 11, '#c99b63'); px(g, 3, 4, 12, 2, '#e0b27c');
    px(g, 5, 7, 8, 3, PAL.woodD);
    return c;
  }
  function makeIconScroll() {
    var c = mk(16, 16), g = gx(c);
    px(g, 4, 2, 8, 12, PAL.paperCream);
    px(g, 3, 2, 1, 12, '#cfbea0'); px(g, 12, 2, 1, 12, '#cfbea0');
    px(g, 4, 2, 8, 1, PAL.white); px(g, 4, 13, 8, 1, '#cfbea0');
    px(g, 6, 5, 4, 2, PAL.woodD);
    px(g, 10, 9, 3, 3, PAL.torii);
    return c;
  }
  function makeSenbakoBig() {
    var c = mk(48, 32), g = gx(c);
    for (var i = 0; i < 7; i++) {
      var sx = 8 + i * 5;
      px(g, sx, 2, 3, 8, i % 2 ? '#c99b63' : '#b98a50');
    }
    px(g, 8, 2, 3, 2, '#e0b27c'); px(g, 28, 3, 3, 8, '#c99b63'); px(g, 33, 2, 3, 7, '#b98a50');
    px(g, 2, 10, 44, 6, PAL.counter); px(g, 2, 10, 44, 2, PAL.woodL);
    px(g, 12, 12, 24, 3, PAL.ink);
    px(g, 2, 16, 44, 14, PAL.woodD); px(g, 2, 16, 44, 2, '#7c4f2a');
    px(g, 2, 16, 4, 14, PAL.counterD); px(g, 42, 16, 4, 14, PAL.counterD);
    px(g, 6, 20, 36, 2, PAL.gold);
    px(g, 10, 22, 4, 4, PAL.gold); px(g, 24, 22, 4, 4, PAL.gold); px(g, 34, 22, 4, 4, PAL.gold);
    px(g, 2, 28, 44, 2, '#3a2410');
    return c;
  }
  function makeStick() {
    var c = mk(6, 34), g = gx(c);
    px(g, 2, 0, 2, 30, '#c99b63');
    px(g, 1, 0, 1, 30, '#e0b27c'); px(g, 4, 0, 1, 30, '#a07a45');
    px(g, 1, 28, 4, 4, PAL.paperW);
    return c;
  }
  function makeFlower() {
    var c = mk(7, 7), g = gx(c);
    px(g, 3, 0, 1, 1, PAL.sakuraL); px(g, 0, 3, 1, 1, PAL.sakuraL);
    px(g, 6, 3, 1, 1, PAL.sakuraL); px(g, 1, 1, 1, 1, PAL.sakuraL); px(g, 5, 1, 1, 1, PAL.sakuraL);
    px(g, 1, 5, 1, 1, PAL.sakuraL); px(g, 5, 5, 1, 1, PAL.sakuraL);
    px(g, 2, 1, 3, 1, PAL.sakura); px(g, 1, 2, 5, 3, PAL.sakura); px(g, 2, 5, 3, 1, PAL.sakura);
    px(g, 3, 3, 1, 1, PAL.white);
    return c;
  }
  function makeLeaf() {
    var c = mk(6, 6), g = gx(c);
    px(g, 3, 0, 1, 1, '#839b5c');
    px(g, 1, 1, 4, 4, '#839b5c');
    px(g, 1, 1, 1, 1, '#a8c070');
    px(g, 2, 2, 2, 2, '#5f7a4d');
    return c;
  }
  function makeYinYang() {
    var c = mk(16, 16), g = gx(c);
    var cx = 7.5, cy = 7.5, r = 6.5;
    for (var y = 0; y < 16; y++) {
      for (var x = 0; x < 16; x++) {
        var dx = x - cx, dy = y - cy;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d <= r) {
          px(g, x, y, 1, 1, dx > dy ? PAL.paperW : PAL.ink);
        } else if (d <= r + 1) {
          px(g, x, y, 1, 1, '#1a1a1a');
        }
      }
    }
    px(g, 4, 4, 2, 2, PAL.paperW);
    px(g, 10, 9, 2, 2, PAL.ink);
    return c;
  }
  function makeMedallion(col) {
    var c = mk(24, 24), g = gx(c);
    circle(g, 11.5, 11.5, 11, PAL.ink);
    circle(g, 11.5, 11.5, 9, col);
    px(g, 6, 5, 3, 2, 'rgba(255,255,255,0.4)');
    px(g, 10, 10, 5, 5, PAL.white);
    px(g, 11, 11, 3, 3, col);
    return c;
  }
  function makeOfuda() {
    var c = mk(12, 26), g = gx(c);
    px(g, 3, 0, 6, 2, '#e8ddc2'); px(g, 4, 2, 4, 2, PAL.paperW);
    px(g, 3, 4, 6, 18, PAL.paperW); px(g, 2, 4, 2, 18, PAL.paperEdge); px(g, 9, 4, 2, 18, PAL.paperEdge);
    px(g, 3, 6, 6, 2, PAL.torii);
    px(g, 3, 12, 6, 2, PAL.torii);
    px(g, 4, 16, 4, 4, PAL.ink);
    px(g, 4, 22, 4, 2, PAL.torii);
    return c;
  }
  function makeScale() {
    var c = mk(22, 16), g = gx(c);
    px(g, 8, 1, 6, 2, PAL.gold);
    px(g, 10, 3, 2, 4, PAL.gold);
    px(g, 4, 5, 14, 2, PAL.gold);
    px(g, 5, 7, 1, 3, PAL.goldDark); px(g, 16, 7, 1, 3, PAL.goldDark);
    px(g, 2, 10, 7, 2, PAL.gold); px(g, 13, 10, 7, 2, PAL.gold);
    px(g, 2, 12, 7, 1, PAL.goldDark); px(g, 13, 12, 7, 1, PAL.goldDark);
    px(g, 10, 7, 2, 3, PAL.gold);
    px(g, 7, 14, 8, 2, PAL.goldDark);
    return c;
  }
  function makeFigure() {
    var c = mk(14, 18), g = gx(c);
    px(g, 5, 0, 4, 4, PAL.ink);
    px(g, 4, 4, 6, 8, '#4a3a30');
    px(g, 2, 6, 3, 5, '#4a3a30'); px(g, 9, 6, 3, 5, '#4a3a30');
    px(g, 5, 12, 4, 6, PAL.ink);
    return c;
  }
  function makeShikieiki() {
    var c = mk(44, 58), g = gx(c);
    var H = '#a8c8e8', HD = '#8aa8cc', W = '#efe9da', B = '#4a6bb0',
        S = '#9fc0e0', SD = '#7a9fc8', F = '#f2d3b0';
    /* 帽子 */
    px(g, 14, 0, 16, 3, W); px(g, 10, 3, 24, 3, W);
    px(g, 9, 6, 26, 5, W); px(g, 9, 11, 26, 2, '#d8d2c4');
    px(g, 15, 4, 3, 4, PAL.ink);
    /* 发 */
    px(g, 10, 8, 4, 26, H); px(g, 30, 8, 4, 26, H);
    px(g, 13, 10, 2, 20, H); px(g, 29, 10, 2, 20, H);
    /* 脸 */
    px(g, 14, 10, 16, 16, F);
    px(g, 16, 12, 4, 2, '#2b3a4a'); px(g, 24, 12, 4, 2, '#2b3a4a');
    px(g, 16, 19, 3, 2, '#e89bb0'); px(g, 25, 19, 3, 2, '#e89bb0');
    px(g, 20, 21, 3, 2, '#a85a4a');
    /* 辫子 */
    px(g, 8, 26, 4, 24, H); px(g, 8, 44, 4, 6, HD);
    px(g, 12, 30, 2, 14, H); px(g, 9, 48, 4, 4, '#d8d2c4');
    /* 衣 */
    px(g, 9, 26, 26, 14, W); px(g, 8, 26, 2, 8, W); px(g, 34, 26, 2, 8, W);
    px(g, 9, 26, 26, 2, '#fbf7ec');
    px(g, 16, 26, 2, 12, B); px(g, 26, 26, 2, 12, B);
    px(g, 18, 26, 2, 12, SD); px(g, 24, 26, 2, 12, SD);
    px(g, 9, 40, 26, 4, B); px(g, 9, 44, 26, 2, '#34508a');
    px(g, 15, 44, 6, 6, B); px(g, 13, 46, 10, 4, '#34508a');
    /* 裙 */
    px(g, 8, 46, 28, 10, S); px(g, 6, 50, 32, 6, S);
    px(g, 8, 56, 28, 2, SD); px(g, 6, 54, 32, 2, S);
    px(g, 14, 56, 6, 2, PAL.ink); px(g, 24, 56, 6, 2, PAL.ink);
    return c;
  }

  /* ---------- 代表物（今日幸运人物 / 判決页用） ---------- */
  function yinyangAt(g, cx, cy, r) {
    for (var y = -r; y <= r; y++) {
      for (var x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r + 0.001) {
          px(g, cx + x, cy + y, 1, 1, x > y ? '#f7f3ea' : '#2b2420');
        }
      }
    }
    px(g, cx - 3, cy - 3, 2, 2, '#f7f3ea');
    px(g, cx + 2, cy + 1, 2, 2, '#2b2420');
  }

  function makeItem(type) {
    /* 悔悟棒为细长令牌形，使用自己的画布尺寸 */
    var W = (type === 'rod') ? 12 : 22;
    var H = (type === 'rod') ? 30 : 22;
    var c = mk(W, H), g = gx(c);
    switch (type) {
      case 'rod': /* 悔悟棒（四季映姫）— 尖端棕三角 + | |/——/. ./扁四/非/✖️（居中） */
        /* 浅米木色板身（无深色描边，居中 x2..9） */
        px(g, 5, 1, 1, 1, '#d8bc92');      /* 尖端木色像素 */
        px(g, 4, 2, 3, 1, '#d8bc92');
        px(g, 3, 3, 5, 1, '#d8bc92');
        px(g, 2, 4, 7, 1, '#d8bc92');
        px(g, 2, 5, 8, 24, '#d8bc92');     /* 板身 y5..28 笔直等宽 */
        /* 尖端棕色三角（比尖头小一圈，四周留木色空隙） */
        px(g, 5, 2, 1, 1, '#5a3a28');
        px(g, 4, 3, 3, 1, '#5a3a28');
        px(g, 3, 4, 5, 1, '#5a3a28');
        /* | | */
        px(g, 4, 6, 1, 3, '#6e1f14'); px(g, 7, 6, 1, 3, '#6e1f14');
        /* —— */
        px(g, 3, 9, 6, 1, '#6e1f14');
        /* .   . */
        px(g, 4, 10, 1, 1, '#6e1f14'); px(g, 7, 10, 1, 1, '#6e1f14');
        /* 扁四 */
        px(g, 3, 11, 6, 1, '#6e1f14');
        px(g, 3, 12, 1, 1, '#6e1f14'); px(g, 8, 12, 1, 1, '#6e1f14');
        px(g, 5, 12, 1, 1, '#6e1f14'); px(g, 6, 12, 1, 1, '#6e1f14');
        px(g, 3, 13, 6, 1, '#6e1f14');
        /* 非 */
        px(g, 4, 15, 1, 5, '#6e1f14'); px(g, 7, 15, 1, 5, '#6e1f14');
        px(g, 2, 15, 1, 1, '#6e1f14'); px(g, 9, 15, 1, 1, '#6e1f14');
        px(g, 3, 16, 1, 1, '#6e1f14'); px(g, 8, 16, 1, 1, '#6e1f14');
        px(g, 2, 17, 1, 1, '#6e1f14'); px(g, 9, 17, 1, 1, '#6e1f14');
        px(g, 3, 18, 1, 1, '#6e1f14'); px(g, 8, 18, 1, 1, '#6e1f14');
        px(g, 2, 19, 1, 1, '#6e1f14'); px(g, 9, 19, 1, 1, '#6e1f14');
        /* ✖️ */
        px(g, 3, 21, 1, 1, '#6e1f14'); px(g, 7, 21, 1, 1, '#6e1f14');
        px(g, 4, 22, 1, 1, '#6e1f14'); px(g, 6, 22, 1, 1, '#6e1f14');
        px(g, 5, 23, 1, 1, '#6e1f14');
        px(g, 4, 24, 1, 1, '#6e1f14'); px(g, 6, 24, 1, 1, '#6e1f14');
        break;
      case 'yinyang': /* 阴阳玉 + 御札（霊夢） */
        px(g, 3, 5, 5, 12, '#f7f3ea'); px(g, 4, 9, 3, 2, '#c8402f');
        px(g, 3, 5, 1, 12, '#d8d2c4'); px(g, 7, 5, 1, 12, '#d8d2c4');
        yinyangAt(g, 14, 10, 7);
        break;
      case 'broom': /* 魔法扫帚 + 星星（魔理沙） */
        px(g, 4, 2, 2, 16, '#8a5a33'); px(g, 4, 2, 1, 16, '#a06a40');
        px(g, 3, 18, 4, 3, '#c8a868'); px(g, 2, 20, 6, 2, '#b89258');
        px(g, 15, 2, 2, 2, '#f8c830'); px(g, 13, 4, 6, 2, '#f8c830'); px(g, 15, 6, 2, 2, '#f8c830');
        px(g, 17, 1, 1, 1, '#f8e0a0'); px(g, 12, 3, 1, 1, '#f8e0a0');
        break;
      case 'knives': /* 飞刀 + 怀表（咲夜） */
        px(g, 4, 4, 1, 9, '#d8dce4'); px(g, 8, 6, 1, 9, '#d8dce4');
        px(g, 3, 13, 3, 1, '#8a6a3a'); px(g, 7, 15, 3, 1, '#8a6a3a');
        px(g, 4, 14, 1, 4, '#4a3a30'); px(g, 8, 16, 1, 4, '#4a3a30');
        px(g, 13, 2, 1, 3, '#d9a441');
        circle(g, 15, 8, 4, '#8a8f98'); circle(g, 15, 8, 3, '#fff9ec');
        px(g, 14, 7, 2, 1, '#2b2420'); px(g, 15, 8, 1, 2, '#2b2420');
        break;
      case 'wings': /* 蝙蝠翅膀 + 红月（蕾米莉亚） */
        px(g, 2, 10, 6, 3, '#3a3a52'); px(g, 3, 8, 5, 2, '#3a3a52'); px(g, 4, 6, 3, 2, '#3a3a52'); px(g, 5, 5, 1, 1, '#5a5a72');
        px(g, 14, 10, 6, 3, '#3a3a52'); px(g, 14, 8, 5, 2, '#3a3a52'); px(g, 15, 6, 3, 2, '#3a3a52'); px(g, 16, 5, 1, 1, '#5a5a72');
        px(g, 17, 2, 3, 1, '#c8402f'); px(g, 15, 3, 6, 1, '#c8402f'); px(g, 14, 4, 7, 1, '#c8402f'); px(g, 15, 5, 4, 1, '#c8402f'); px(g, 17, 6, 1, 1, '#c8402f');
        break;
      case 'crystalwing': /* 黑翼骨架 + 悬挂七彩棱晶（芙兰） */
        px(g, 10, 2, 2, 1, '#2b2420');
        px(g, 9, 3, 4, 1, '#2b2420'); px(g, 9, 3, 2, 1, '#4a4a5a');
        px(g, 8, 4, 6, 1, '#2b2420');
        px(g, 7, 5, 8, 1, '#2b2420');
        px(g, 6, 6, 10, 1, '#2b2420');
        px(g, 5, 7, 12, 1, '#2b2420');
        px(g, 4, 8, 14, 1, '#2b2420');
        px(g, 4, 9, 14, 1, '#2b2420');
        px(g, 5, 10, 12, 1, '#2b2420');
        px(g, 6, 11, 10, 1, '#2b2420');
        px(g, 7, 12, 8, 1, '#2b2420');
        px(g, 8, 13, 6, 1, '#2b2420');
        px(g, 6, 14, 1, 1, '#2b2420'); px(g, 9, 14, 1, 1, '#2b2420');
        px(g, 12, 14, 1, 1, '#2b2420'); px(g, 15, 14, 1, 1, '#2b2420'); px(g, 18, 14, 1, 1, '#2b2420');
        px(g, 6, 15, 1, 1, '#c8402f'); px(g, 5, 16, 3, 1, '#c8402f'); px(g, 6, 17, 1, 1, '#c8402f'); px(g, 5, 16, 1, 1, '#e0705c');
        px(g, 9, 15, 1, 1, '#3a6ab8'); px(g, 8, 16, 3, 1, '#3a6ab8'); px(g, 9, 17, 1, 1, '#3a6ab8'); px(g, 8, 16, 1, 1, '#6a9ae0');
        px(g, 12, 15, 1, 1, '#4a9a3a'); px(g, 11, 16, 3, 1, '#4a9a3a'); px(g, 12, 17, 1, 1, '#4a9a3a'); px(g, 11, 16, 1, 1, '#7ac07a');
        px(g, 15, 15, 1, 1, '#e8b830'); px(g, 14, 16, 3, 1, '#e8b830'); px(g, 15, 17, 1, 1, '#e8b830'); px(g, 14, 16, 1, 1, '#f8e080');
        px(g, 18, 15, 1, 1, '#8a4ac8'); px(g, 17, 16, 3, 1, '#8a4ac8'); px(g, 18, 17, 1, 1, '#8a4ac8'); px(g, 17, 16, 1, 1, '#b08ae8');
        break;
      case 'ice': /* 冰晶（琪露诺） */
        px(g, 11, 1, 1, 2, '#e8f8ff'); px(g, 9, 3, 5, 2, '#bfe8f8');
        px(g, 7, 5, 9, 2, '#a8dcf0'); px(g, 6, 7, 11, 2, '#8ac8e8');
        px(g, 7, 9, 9, 2, '#6ab0d8'); px(g, 9, 11, 5, 2, '#5a9cc8');
        px(g, 11, 13, 1, 2, '#4a8ab8'); px(g, 8, 4, 2, 1, '#f8fcff'); px(g, 13, 8, 2, 1, '#f8fcff');
        break;
      case 'doll': /* 人偶 + 线轴（爱丽丝） */
        px(g, 3, 8, 4, 2, '#8a5a33'); px(g, 2, 10, 6, 2, '#8a5a33'); px(g, 4, 12, 1, 4, '#e8a0b8');
        px(g, 12, 2, 3, 3, '#f2d3b0'); px(g, 11, 1, 5, 2, '#e8c868');
        px(g, 11, 5, 5, 6, '#c8402f'); px(g, 12, 6, 3, 3, '#fff9ec');
        px(g, 10, 11, 7, 3, '#c8402f'); px(g, 11, 14, 5, 2, '#a03020');
        break;
      case 'book': /* 魔法书 + 月亮（帕秋莉） */
        px(g, 4, 8, 14, 8, '#6a4a8a'); px(g, 6, 9, 10, 6, '#fff9ec'); px(g, 10, 9, 2, 6, '#4a3070');
        px(g, 5, 8, 12, 1, '#8a6ab8');
        px(g, 16, 2, 3, 1, '#f0d488'); px(g, 14, 3, 5, 1, '#f0d488'); px(g, 14, 4, 5, 1, '#f0d488'); px(g, 16, 5, 3, 1, '#f0d488');
        break;
      case 'sword': /* 楼观剑 + 半灵（妖梦） */
        px(g, 10, 1, 2, 13, '#d8e4ec'); px(g, 10, 1, 1, 13, '#f8fcff'); px(g, 9, 2, 1, 2, '#f8fcff');
        px(g, 7, 14, 8, 1, '#c8402f'); px(g, 10, 15, 2, 5, '#4a3a30');
        px(g, 10, 16, 2, 1, '#fff9ec'); px(g, 10, 18, 2, 1, '#fff9ec');
        px(g, 15, 3, 4, 3, '#e8eef4'); px(g, 16, 2, 2, 1, '#f8fcff'); px(g, 15, 6, 4, 2, '#c8d8e0');
        break;
      case 'butterfly': /* 樱花 + 蝴蝶（幽幽子） */
        px(g, 5, 5, 4, 4, '#e89bb0'); px(g, 4, 6, 2, 2, '#f0c0d0');
        px(g, 13, 5, 4, 4, '#c878a8'); px(g, 16, 6, 2, 2, '#e0a0c0');
        px(g, 10, 5, 2, 8, '#4a3a52'); px(g, 9, 3, 1, 2, '#4a3a52'); px(g, 12, 3, 1, 2, '#4a3a52');
        px(g, 3, 14, 3, 3, '#f0b6c6'); px(g, 4, 13, 1, 1, '#fad4dd');
        break;
      case 'feather': /* 羽毛 + 天狗叶（文） */
        px(g, 5, 3, 2, 14, '#4a4a58'); px(g, 6, 2, 1, 16, '#e8e8f0');
        px(g, 4, 5, 1, 4, '#5a5a6a'); px(g, 7, 5, 1, 4, '#5a5a6a');
        px(g, 3, 8, 1, 4, '#5a5a6a'); px(g, 8, 8, 1, 4, '#5a5a6a');
        px(g, 14, 4, 3, 3, '#5f9a5a'); px(g, 16, 3, 1, 1, '#5f9a5a'); px(g, 15, 5, 1, 1, '#3a6a3a');
        break;
      case 'frog': /* 青蛙 + 御币（早苗） */
        px(g, 3, 2, 1, 17, '#8a5a33'); px(g, 2, 3, 1, 6, '#fff8ec'); px(g, 4, 3, 1, 6, '#fff8ec');
        px(g, 14, 10, 6, 4, '#4a9a3a'); px(g, 13, 9, 8, 3, '#4a9a3a');
        px(g, 14, 8, 2, 1, '#fff9ec'); px(g, 17, 8, 2, 1, '#fff9ec');
        px(g, 14, 9, 1, 1, '#2b2420'); px(g, 17, 9, 1, 1, '#2b2420');
        px(g, 12, 14, 2, 2, '#4a9a3a'); px(g, 20, 14, 2, 2, '#4a9a3a');
        px(g, 15, 13, 4, 1, '#3a7a2a');
        break;
      case 'shimenawa': /* 注连绳 + 御柱（神奈子） */
        px(g, 1, 2, 3, 18, '#7a5a3a'); px(g, 1, 2, 1, 18, '#96603a');
        px(g, 18, 2, 3, 18, '#7a5a3a'); px(g, 18, 2, 1, 18, '#96603a');
        px(g, 8, 3, 1, 6, '#fff8ec'); px(g, 10, 2, 2, 7, '#fff8ec'); px(g, 13, 3, 1, 6, '#fff8ec');
        px(g, 3, 9, 16, 2, '#c8a868'); px(g, 4, 11, 14, 2, '#b89258'); px(g, 3, 13, 16, 2, '#c8a868');
        px(g, 2, 14, 2, 5, '#d9b45a'); px(g, 18, 14, 2, 5, '#d9b45a');
        break;
      case 'froghat': /* 青蛙帽 + 青蛙（诹访子） */
        px(g, 5, 4, 12, 6, '#4a9a3a'); px(g, 3, 10, 16, 2, '#3a7a2a');
        px(g, 8, 2, 3, 2, '#4a9a3a'); px(g, 9, 1, 1, 1, '#fff9ec');
        px(g, 13, 2, 3, 2, '#4a9a3a'); px(g, 14, 1, 1, 1, '#fff9ec');
        px(g, 15, 15, 5, 3, '#4a9a3a'); px(g, 16, 14, 3, 1, '#4a9a3a');
        px(g, 16, 17, 1, 1, '#fff9ec'); px(g, 19, 17, 1, 1, '#fff9ec');
        break;
      case 'gap': /* 隙间 + 扇子（八云紫） */
        px(g, 3, 4, 14, 2, '#1a1220'); px(g, 2, 6, 16, 2, '#241830'); px(g, 3, 8, 14, 2, '#1a1220');
        px(g, 6, 6, 2, 2, '#e8c8a0'); px(g, 13, 6, 2, 2, '#e8c8a0');
        px(g, 15, 13, 1, 5, '#c89a68'); px(g, 17, 12, 1, 6, '#e0b27c'); px(g, 19, 13, 1, 5, '#c89a68');
        px(g, 17, 14, 2, 2, '#c8402f');
        break;
      case 'tail': /* 九尾狐尾（八云蓝） */
        px(g, 6, 2, 4, 2, '#e0a03a'); px(g, 5, 4, 6, 2, '#e0a03a'); px(g, 4, 6, 8, 10, '#e0a03a');
        px(g, 9, 12, 4, 4, '#f8f0dc'); px(g, 10, 14, 2, 2, '#fff9ec');
        px(g, 3, 8, 1, 6, '#d8a03a'); px(g, 2, 10, 1, 6, '#c8902a'); px(g, 12, 8, 1, 6, '#d8a03a'); px(g, 13, 10, 1, 6, '#c8902a'); px(g, 14, 6, 1, 5, '#d8a03a');
        break;
      case 'paw': /* 猫爪 + 猫耳（橙） */
        px(g, 8, 0, 3, 4, '#e8903a'); px(g, 12, 0, 3, 4, '#e8903a'); px(g, 9, 1, 1, 2, '#c87828'); px(g, 13, 1, 1, 2, '#c87828');
        px(g, 6, 8, 10, 8, '#e8903a');
        px(g, 5, 6, 2, 3, '#e8903a'); px(g, 9, 5, 2, 4, '#e8903a'); px(g, 12, 6, 2, 3, '#e8903a');
        px(g, 8, 12, 3, 3, '#c87828'); px(g, 11, 12, 3, 3, '#c87828'); px(g, 9, 14, 4, 2, '#c87828');
        break;
      case 'scroll': /* 书卷（慧音） */
        px(g, 4, 6, 14, 8, '#efe4cc'); px(g, 3, 5, 2, 10, '#cfbea0'); px(g, 17, 5, 2, 10, '#cfbea0');
        px(g, 8, 3, 1, 3, '#8a5a33'); px(g, 13, 3, 1, 3, '#8a5a33'); px(g, 8, 14, 1, 3, '#8a5a33'); px(g, 13, 14, 1, 3, '#8a5a33');
        px(g, 8, 8, 4, 4, '#c8402f');
        px(g, 6, 8, 1, 4, '#a03020'); px(g, 12, 8, 1, 4, '#a03020');
        break;
      case 'flame': /* 火焰（妹红） */
        px(g, 11, 1, 2, 3, '#f8e0a0'); px(g, 10, 3, 4, 4, '#f0a030');
        px(g, 9, 6, 6, 6, '#e06828'); px(g, 8, 11, 8, 5, '#c8402f');
        px(g, 10, 15, 4, 3, '#a03020'); px(g, 11, 18, 2, 1, '#8a2a20');
        px(g, 12, 4, 1, 1, '#f8e0a0'); px(g, 13, 7, 1, 1, '#f8e0a0');
        break;
      case 'potion': /* 药瓶 + 弓箭（永琳） */
        px(g, 8, 0, 4, 2, '#8a5a33'); px(g, 8, 2, 4, 3, '#d8dce4');
        px(g, 6, 5, 8, 8, '#a0d8f0'); px(g, 5, 10, 10, 5, '#a0d8f0'); px(g, 8, 8, 4, 3, '#fff9ec');
        px(g, 16, 2, 1, 8, '#8a5a33'); px(g, 18, 4, 2, 2, '#d8dce4'); px(g, 16, 6, 1, 2, '#d8dce4');
        px(g, 13, 9, 2, 1, '#f8f0dc'); px(g, 14, 10, 2, 1, '#f8f0dc');
        break;
      case 'bamboo': /* 竹子 + 满月（辉夜） */
        px(g, 4, 2, 3, 18, '#5a9a4a'); px(g, 4, 3, 1, 16, '#8ac87a');
        px(g, 3, 7, 5, 1, '#3a6a3a'); px(g, 3, 13, 5, 1, '#3a6a3a');
        px(g, 8, 4, 3, 1, '#4a8a3a'); px(g, 8, 9, 3, 1, '#4a8a3a');
        circle(g, 16, 6, 5, '#f8e8b8');
        px(g, 15, 5, 2, 1, '#e0c888'); px(g, 17, 8, 2, 1, '#e0c888');
        break;
      case 'rabbit': /* 兔耳 + 红月（铃仙） */
        px(g, 6, 1, 3, 8, '#f0e8f0'); px(g, 13, 1, 3, 8, '#f0e8f0');
        px(g, 7, 2, 1, 6, '#e8a0b8'); px(g, 14, 2, 1, 6, '#e8a0b8');
        px(g, 7, 9, 8, 6, '#f0e8f0'); px(g, 9, 11, 1, 1, '#c8402f'); px(g, 12, 11, 1, 1, '#c8402f');
        px(g, 17, 1, 3, 1, '#c8402f'); px(g, 16, 2, 5, 1, '#c8402f'); px(g, 16, 3, 5, 1, '#c8402f'); px(g, 17, 4, 3, 1, '#c8402f');
        break;
      case 'gourd': /* 酒葫芦 + 鬼角（萃香） */
        px(g, 5, 2, 2, 3, '#e8d8c0'); px(g, 14, 2, 2, 3, '#e8d8c0');
        px(g, 7, 4, 2, 2, '#c8b498'); px(g, 13, 4, 2, 2, '#c8b498');
        px(g, 9, 4, 5, 5, '#b88050'); px(g, 7, 9, 9, 8, '#a87040');
        px(g, 8, 5, 2, 3, '#d8a878'); px(g, 6, 8, 11, 2, '#8a5a33');
        break;
      case 'knot': /* 中国结 + 太极 + 星星（红美铃） */
        px(g, 8, 3, 6, 3, '#c8402f'); px(g, 7, 6, 8, 7, '#c8402f'); px(g, 6, 7, 10, 5, '#c8402f');
        px(g, 9, 13, 2, 5, '#c8402f'); px(g, 11, 13, 2, 5, '#c8402f'); px(g, 13, 13, 2, 4, '#c8402f');
        circle(g, 16, 5, 3, '#2b2420'); px(g, 16, 4, 1, 1, '#fff9ec');
        px(g, 3, 14, 2, 2, '#f8c830'); px(g, 4, 15, 1, 1, '#f8e0a0');
        break;
    }
    return c;
  }

  /* ---------- 御神签箱（おみくじ箱，抽签页中央） ---------- */
  function stamp(g, x, y, rows, col) {
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      for (var i = 0; i < row.length; i++) {
        if (row.charAt(i) === '#') px(g, x + i, y + r, 1, 1, col);
      }
    }
  }
  var K1 = ['..##..', '.##.#.', '.#..##', '.#..#.', '...#..', '...#..']; /* 御 */
  var K2 = ['...#..', '..##..', '..#.#.', '..#.#.', '..#.#.', '..###.']; /* 神 */
  var K3 = ['.#..#.', '.####.', '..##..', '..##..', '..#...', '..#...']; /* 籤 */

  function makeOmikujiBox() {
    var c = mk(32, 48), g = gx(c);
    /* —— 盖（比箱体略宽的深棕横盖，2px 深棕描边） —— */
    px(g, 2, 4, 28, 2, '#2b1a10');   /* 盖上描边 */
    px(g, 2, 8, 28, 2, '#2b1a10');   /* 盖下描边 */
    px(g, 2, 4, 2, 6, '#2b1a10');    /* 盖左描边 */
    px(g, 28, 4, 2, 6, '#2b1a10');   /* 盖右描边 */
    px(g, 4, 6, 24, 2, '#5a3a28');   /* 盖面 */
    px(g, 4, 6, 24, 1, '#7a4f2c');   /* 盖顶亮边 */
    /* —— 盖中央出签孔（黑色） —— */
    px(g, 14, 5, 4, 3, '#140b04');
    /* —— 一根短签棒从孔中露出一点点 —— */
    px(g, 15, 1, 2, 6, '#efe4cc');
    px(g, 15, 1, 1, 6, '#c8a878');
    px(g, 16, 1, 1, 6, '#b89868');
    /* —— 箱体（竖直长方形，2px 深棕描边） —— */
    px(g, 3, 9, 26, 2, '#2b1a10');   /* 体上描边 */
    px(g, 3, 41, 26, 2, '#2b1a10');  /* 体下描边 */
    px(g, 3, 9, 2, 34, '#2b1a10');   /* 体左描边 */
    px(g, 27, 9, 2, 34, '#2b1a10');  /* 体右描边 */
    px(g, 5, 11, 22, 30, '#8a5a33'); /* 主体暖棕 */
    px(g, 5, 11, 2, 30, '#a07040');  /* 左亮面 */
    px(g, 25, 11, 2, 30, '#6b4423'); /* 右暗面 */
    px(g, 5, 39, 22, 2, '#4a2f1f');  /* 底部小块像素阴影 */
    /* —— 正面窄竖牌（米白） —— */
    px(g, 12, 13, 8, 21, '#f2e6cf');
    px(g, 12, 13, 1, 21, '#c8b088');
    px(g, 19, 13, 1, 21, '#c8b088');
    px(g, 12, 13, 8, 1, '#e2d3b4');
    px(g, 12, 33, 8, 1, '#c8b088');
    /* 御神籤（竖排，深红像素字） */
    stamp(g, 13, 15, K1, '#6e1f14');
    stamp(g, 13, 21, K2, '#6e1f14');
    stamp(g, 13, 27, K3, '#6e1f14');
    return c;
  }

  /* ---------- 流し雛（厄払い用） ---------- */
  function makeHinaDoll() {
    var c = mk(30, 20), g = gx(c);
    px(g, 0, 17, 30, 2, '#3a7ab0');
    px(g, 2, 15, 26, 2, '#4a8ac0');
    px(g, 4, 13, 22, 2, '#8a5a33'); px(g, 3, 14, 24, 2, '#6b4423'); px(g, 7, 12, 16, 1, '#a06a40');
    px(g, 12, 4, 2, 2, '#f2d3b0');
    px(g, 11, 6, 4, 6, '#fff8ec');
    px(g, 12, 6, 2, 2, '#c8402f');
    px(g, 10, 12, 6, 1, '#fff8ec');
    px(g, 14, 7, 8, 1, '#fff8ec');
    px(g, 20, 6, 3, 2, '#fff8ec');
    return c;
  }

  /* ---------- 御守（抽签页顶部挂饰） ---------- */
  function makeOmamori() {
    var c = mk(12, 16), g = gx(c);
    px(g, 5, 0, 2, 2, '#d9a441');
    px(g, 3, 2, 6, 1, '#d9a441');
    px(g, 3, 3, 6, 10, '#c8402f');
    px(g, 3, 3, 6, 1, '#e0705c');
    px(g, 3, 3, 1, 10, '#8e2a1f');
    px(g, 8, 3, 1, 10, '#8e2a1f');
    px(g, 4, 6, 4, 4, '#fff9ec');
    px(g, 5, 7, 2, 2, '#c8402f');
    px(g, 5, 13, 2, 1, '#d9a441');
    px(g, 5, 14, 2, 2, '#d9a441');
    return c;
  }

  /* ---------- 厄払い 菜单小图标 ---------- */
  function makeIconHarae() {
    var c = mk(16, 16), g = gx(c);
    px(g, 0, 13, 16, 2, '#4a8ac0'); px(g, 0, 15, 16, 1, '#3a7ab0');
    px(g, 6, 12, 8, 1, '#8a5a33');
    px(g, 7, 5, 2, 2, '#f2d3b0');
    px(g, 6, 7, 4, 5, '#fff8ec');
    px(g, 7, 7, 2, 2, '#c8402f');
    px(g, 9, 8, 5, 1, '#fff8ec');
    return c;
  }

  window.SPR = {
    PAL: PAL,
    mk: mk,
    px: px,
    up: up,
    paintDusk: paintDusk,
    paintInterior: paintInterior,
    makeIconBell: makeIconBell,
    makeIconSenbako: makeIconSenbako,
    makeIconEma: makeIconEma,
    makeIconScroll: makeIconScroll,
    makeSenbakoBig: makeSenbakoBig,
    makeStick: makeStick,
    makeFlower: makeFlower,
    makeLeaf: makeLeaf,
    makeYinYang: makeYinYang,
    makeMedallion: makeMedallion,
    makeOfuda: makeOfuda,
    makeScale: makeScale,
    makeFigure: makeFigure,
    makeShikieiki: makeShikieiki,
    makeItem: makeItem,
    makeOmikujiBox: makeOmikujiBox,
    makeHinaDoll: makeHinaDoll,
    makeIconHarae: makeIconHarae,
    makeOmamori: makeOmamori
  };
})();
