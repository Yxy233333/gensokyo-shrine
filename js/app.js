/* ============================================================
   幻想郷 電子小神社 — 交互逻辑 / 状态 / 音效 / 动画
   纯 Vanilla JavaScript，数据只存 localStorage，无任何 API。
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 工具 ---------- */
  function $(id) { return document.getElementById(id); }
  var LS = {
    get: function (k, f) {
      try { var v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); }
      catch (e) { return f; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
  };

  /* ---------- 音效（WebAudio，全部本地合成） ---------- */
  var Sound = {
    on: LS.get('gs_sound', true),
    ctx: null,
    ensure: function () {
      if (!this.ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) { try { this.ctx = new AC(); } catch (e) {} }
      }
      if (this.ctx && this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch (e) {} }
    },
    tone: function (freq, dur, type, vol, when, slide) {
      if (!this.on) return;
      this.ensure();
      if (!this.ctx) return;
      var t = this.ctx.currentTime + (when || 0);
      var o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slide) { try { o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur); } catch (e) {} }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.03);
    },
    bell: function () {
      this.tone(523, 0.9, 'sine', 0.13);
      this.tone(784, 1.1, 'sine', 0.07, 0.03);
      this.tone(659, 0.8, 'sine', 0.05, 0.015);
    },
    clap: function () { this.tone(240, 0.1, 'triangle', 0.09); this.tone(200, 0.1, 'triangle', 0.07, 0.07); },
    shake: function () {
      for (var i = 0; i < 6; i++) this.tone(150 + Math.random() * 90, 0.05, 'square', 0.025, i * 0.065, -70);
    },
    chime: function () {
      this.tone(660, 0.5, 'sine', 0.11);
      this.tone(880, 0.55, 'sine', 0.09, 0.08);
      this.tone(1320, 0.8, 'sine', 0.06, 0.16);
    },
    stamp: function () { this.tone(130, 0.16, 'square', 0.14, 0, -45); },
    gavel: function () { this.tone(210, 0.14, 'square', 0.13); this.tone(150, 0.22, 'square', 0.1, 0.09, -35); },
    tick: function () { this.tone(320, 0.05, 'square', 0.04); },
    flow: function () {
      this.tone(320, 0.12, 'triangle', 0.06, 0, -60);
      this.tone(240, 0.12, 'triangle', 0.06, 0.16, -60);
      this.tone(180, 0.2, 'triangle', 0.06, 0.32, -50);
      this.tone(120, 0.45, 'sine', 0.05, 0.52, -40);
    },
    dark: function () { this.tone(120, 0.9, 'sawtooth', 0.06, 0, -70); this.tone(84, 1.2, 'sine', 0.09, 0.18, -35); }
  };

  /* ---------- 背景场景 ---------- */
  var bg = $('bg');
  var STATIC = SPR.mk(320, 200);
  var sceneMode = 'dusk';

  function setScene(mode) {
    if (mode === sceneMode) return;
    sceneMode = mode;
    paintStatic();
    initFx();
  }
  function paintStatic() {
    var g = STATIC.getContext('2d');
    g.clearRect(0, 0, 320, 200);
    if (sceneMode === 'dusk') SPR.paintDusk(g); else SPR.paintInterior(g);
  }

  /* ---------- 飘落樱花 / 光点（低帧率 110ms） ---------- */
  var FX = { petals: [], flies: [] };
  var fxT = 0;
  function initFx() {
    FX.petals = []; FX.flies = [];
    var pn = sceneMode === 'dusk' ? 10 : 4;
    for (var i = 0; i < pn; i++) {
      FX.petals.push({ x: Math.random() * 320, y: Math.random() * 200, s: 0.4 + Math.random() * 0.9, ph: Math.random() * 6.28, bx: Math.random() * 320 });
    }
    var fn = sceneMode === 'dusk' ? 6 : 2;
    for (var j = 0; j < fn; j++) {
      FX.flies.push({ x: 20 + Math.random() * 280, y: 50 + Math.random() * 120, ph: Math.random() * 6.28 });
    }
  }
  function drawFx(g) {
    fxT++;
    for (var i = 0; i < FX.petals.length; i++) {
      var p = FX.petals[i];
      p.y += p.s;
      var x = Math.round(p.bx + Math.sin(fxT * 0.08 + p.ph) * 12);
      if (p.y > 204) { p.y = -4; p.bx = Math.random() * 320; }
      var col = (Math.floor(p.y + p.ph * 3) % 3 === 0) ? '#fad4dd' : '#f0b6c6';
      SPR.px(g, x, Math.round(p.y), 2, 2, col);
      if (Math.floor(fxT * 2 + p.ph * 10) % 5 === 0) SPR.px(g, x + 2, Math.round(p.y) - 1, 1, 1, '#fad4dd');
    }
    for (var k = 0; k < FX.flies.length; k++) {
      var f = FX.flies[k];
      if (Math.sin(fxT * 0.13 + f.ph) > -0.1) SPR.px(g, Math.round(f.x), Math.round(f.y), 2, 2, '#ffe9a8');
      f.x += Math.sin(fxT * 0.05 + f.ph) * 0.6;
      f.y += Math.cos(fxT * 0.04 + f.ph) * 0.5;
    }
    var a = (0.10 + 0.06 * Math.sin(fxT * 0.21)).toFixed(3);
    g.fillStyle = 'rgba(255,217,138,' + a + ')';
    if (sceneMode === 'dusk') {
      g.fillRect(16, 152, 16, 14);
    } else {
      g.fillRect(24, 18, 16, 14);
      g.fillRect(284, 18, 16, 14);
    }
  }
  setInterval(function () {
    var g = bg.getContext('2d');
    g.clearRect(0, 0, 320, 200);
    g.drawImage(STATIC, 0, 0);
    drawFx(g);
  }, 110);

  /* ---------- 页面切换 ---------- */
  function show(id) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.add('hidden');
    $(id).classList.remove('hidden');
    var exit = $('btn-exit-sub');
    if (id === 'screen-entrance' || id === 'screen-home') exit.classList.add('hidden');
    else exit.classList.remove('hidden');
    window.scrollTo(0, 0);
  }
  function go(id, scene) {
    setScene(scene);
    show(id);
  }
  function goHome() {
    go('screen-home', 'dusk');
  }
  $('btn-exit-sub').addEventListener('click', function () {
    Sound.tick();
    goHome();
  });

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add('hidden'); }, 2600);
  }

  /* ---------- 确认弹窗 ---------- */
  var confirmCb = null;
  function confirmModal(msg, onYes) {
    $('modal-msg').textContent = msg;
    confirmCb = onYes;
    $('modal-confirm').classList.remove('hidden');
  }
  $('modal-yes').addEventListener('click', function () {
    $('modal-confirm').classList.add('hidden');
    var cb = confirmCb; confirmCb = null;
    if (cb) cb();
  });
  $('modal-no').addEventListener('click', function () {
    $('modal-confirm').classList.add('hidden');
    confirmCb = null;
  });

  /* ---------- 图标 ---------- */
  function initIcons() {
    $('ico-bell').appendChild(SPR.up(SPR.makeIconBell(), 3));
    $('ico-senbako').appendChild(SPR.up(SPR.makeIconSenbako(), 3));
    $('ico-ema').appendChild(SPR.up(SPR.makeIconEma(), 3));
    $('ico-scroll').appendChild(SPR.up(SPR.makeIconScroll(), 3));
    $('ico-ema-big').appendChild(SPR.up(SPR.makeIconEma(), 4));
    $('ico-senbako-big').appendChild(SPR.up(SPR.makeSenbakoBig(), 3));
    $('ico-bell-big').appendChild(SPR.up(SPR.makeIconBell(), 4));
    $('ico-shikieiki-big').appendChild(SPR.up(SPR.makeShikieiki(), 4));
    $('ico-scale').appendChild(SPR.up(SPR.makeScale(), 3));
    $('secret-orb').appendChild(SPR.up(SPR.makeYinYang(), 2));
    $('bow-figure').appendChild(SPR.up(SPR.makeFigure(), 3));
    $('stick-pop').appendChild(SPR.up(SPR.makeStick(), 3));
    $('ico-harae').appendChild(SPR.up(SPR.makeIconHarae(), 3));
    $('ico-hina').appendChild(SPR.up(SPR.makeHinaDoll(), 3));
    $('purify-doll').appendChild(SPR.up(SPR.makeHinaDoll(), 3));
    var it = $('item-shikieiki');
    if (it) it.appendChild(SPR.up(SPR.makeItem('rod'), 4));
    var d1 = $('deco-ofuda');
    if (d1) d1.appendChild(SPR.up(SPR.makeOfuda(), 2));
    var d2 = $('deco-omamori');
    if (d2) d2.appendChild(SPR.up(SPR.makeOmamori(), 3));
    var d3 = $('deco-flower');
    if (d3) d3.appendChild(SPR.up(SPR.makeFlower(), 3));
    var fl = $('ico-flower');
    if (fl) fl.appendChild(SPR.up(SPR.makeFlower(), 2));
    var lf = $('ico-leaf');
    if (lf) lf.appendChild(SPR.up(SPR.makeLeaf(), 2));
  }

  /* ---------- 入口 ---------- */
  var visits = LS.get('gs_visits', 0) + 1;
  LS.set('gs_visits', visits);
  $('btn-enter').addEventListener('click', function () {
    Sound.chime();
    goHome();
    if (visits === 1) $('greet').textContent = 'ようこそ、幻想郷へ。';
    else $('greet').textContent = 'おかえりなさい。（' + visits + '回目の参拝）';
  });

  /* ---------- 主页 ---------- */
  $('btn-sound').addEventListener('click', function () {
    Sound.on = !Sound.on;
    LS.set('gs_sound', Sound.on);
    renderSoundBtn();
    if (Sound.on) Sound.chime(); else Sound.tick();
  });
  function renderSoundBtn() {
    $('btn-sound').textContent = '音：' + (Sound.on ? 'ON' : 'OFF');
  }
  $('secret-orb').addEventListener('click', function () {
    Sound.tick();
    if (!LS.get('gs_secret_seen', false)) {
      LS.set('gs_secret_seen', true);
      toast('……何かが、動いた気がした。');
    } else {
      toast('また来たの？');
    }
    setTimeout(function () { go('screen-verdict', 'interior'); }, 420);
  });
  var menuMap = {
    omairi: 'screen-omairi',
    omikuji: 'screen-omikuji',
    negai: 'screen-negai',
    records: 'screen-records',
    harae: 'screen-harae'
  };
  var items = document.querySelectorAll('.menu-item');
  for (var mi = 0; mi < items.length; mi++) {
    items[mi].addEventListener('click', function () {
      Sound.tick();
      var t = this.getAttribute('data-go');
      if (t === 'omikuji') resetOmikuji();
      if (t === 'negai') resetNegai();
      if (t === 'records') renderRecords();
      if (t === 'harae') resetHarae();
      go(menuMap[t], 'interior');
    });
  }

  /* ---------- お参り ---------- */
  $('btn-bell').addEventListener('click', function () {
    Sound.bell();
    var bs = $('bell-swing');
    bs.classList.remove('ringing'); void bs.offsetWidth;
    bs.classList.add('ringing');
    setTimeout(function () {
      $('step-bell').classList.add('hidden');
      $('step-bow').classList.remove('hidden');
    }, 1050);
  });
  $('btn-bow').addEventListener('click', function () {
    Sound.clap();
    var bf = $('bow-figure');
    bf.classList.remove('bowing'); void bf.offsetWidth;
    bf.classList.add('bowing');
    setTimeout(function () {
      $('step-bow').classList.add('hidden');
      $('step-done').classList.remove('hidden');
    }, 1500);
  });
  $('btn-omairi-back').addEventListener('click', goHome);

  /* ---------- おみくじ ---------- */
  var lastFortune = null, lastPerson = -1;
  function pickFortune() {
    var r = Math.random() * 100, acc = 0, rank = null;
    var w = DATA.FORTUNE_WEIGHTS;
    for (var i = 0; i < w.length; i++) {
      acc += w[i][1];
      if (r < acc) { rank = w[i][0]; break; }
    }
    if (!rank) rank = '凶';
    var pool = DATA.FORTUNES.filter(function (f) { return f.rank === rank; });
    var f = pool[Math.floor(Math.random() * pool.length)];
    if (lastFortune && f.no === lastFortune.no && pool.length > 1) {
      f = pool[(pool.indexOf(f) + 1) % pool.length];
    }
    lastFortune = f;
    return f;
  }
  function pickPerson() {
    var i = Math.floor(Math.random() * DATA.CHARACTERS.length);
    if (i === lastPerson && DATA.CHARACTERS.length > 1) i = (i + 1) % DATA.CHARACTERS.length;
    lastPerson = i;
    return DATA.CHARACTERS[i];
  }
  function renderFortune(f, p) {
    $('f-no').textContent = '第' + String(f.no).padStart(2, '0') + '番';
    $('f-rank').textContent = f.rank;
    $('f-wish').textContent = f.wish;
    $('f-study').textContent = f.study;
    $('f-health').textContent = f.health;
    $('f-rel').textContent = f.rel;
    var chip = $('f-color-chip'); chip.style.background = f.color.hex;
    $('f-color').textContent = f.color.name;
    $('f-person-name').textContent = p.name + '（' + p.title + '）';
    $('f-person-line').textContent = p.line;
    var it = $('f-item');
    it.innerHTML = '';
    it.appendChild(SPR.up(SPR.makeItem(p.item), 3));
    $('f-msg').textContent = f.msg;
    /* 凶签 → 厄運祓除 */
    if (f.rank === '凶') {
      resetPurify();
      if (purifiedFortune === f.no) showPurifyDone();
      $('purify-box').classList.remove('hidden');
    } else {
      $('purify-box').classList.add('hidden');
      $('f-rank').classList.remove('whisk');
    }
  }
  var purifiedFortune = null;
  function resetPurify() {
    $('f-rank').classList.remove('whisk');
    $('purify-txt').classList.remove('hidden');
    $('btn-purify').classList.remove('hidden');
    $('btn-purify').disabled = false;
    $('purify-done').classList.add('hidden');
    $('purify-stamp').classList.add('hidden');
    var pd = $('purify-doll');
    pd.classList.remove('sailing');
    pd.classList.add('hidden');
  }
  function showPurifyDone() {
    $('purify-txt').classList.add('hidden');
    $('btn-purify').classList.add('hidden');
    $('purify-done').classList.remove('hidden');
    $('purify-stamp').classList.remove('hidden');
  }
  $('btn-purify').addEventListener('click', function () {
    Sound.flow();
    var pd = $('purify-doll');
    pd.classList.remove('hidden'); void pd.offsetWidth;
    pd.classList.add('sailing');
    $('f-rank').classList.add('whisk');
    $('btn-purify').disabled = true;
    setTimeout(function () {
      purifiedFortune = lastFortune ? lastFortune.no : null;
      showPurifyDone();
      Sound.chime();
    }, 1750);
  });
  function resetOmikuji() {
    $('draw-stage').classList.remove('hidden');
    $('fortune-paper').classList.add('hidden');
    $('senbako-shake').classList.remove('shaking');
    $('stick-pop').classList.remove('pop');
    $('btn-draw').disabled = false;
    resetPurify();
  }
  $('btn-draw').addEventListener('click', function () {
    Sound.tick();
    var d = LS.get('gs_draws', { n: 0, t: 0 });
    var now = Date.now();
    if (now - d.t > 90000) d.n = 0;
    d.n++;
    if (d.n >= 10) {
      d.n = 0; d.t = now;
      LS.set('gs_draws', d);
      triggerShikieikiEvent();
      return;
    }
    d.t = now;
    LS.set('gs_draws', d);
    startDraw();
  });
  function startDraw() {
    var btn = $('btn-draw');
    btn.disabled = true;
    var sb = $('senbako-shake');
    sb.classList.remove('shaking'); void sb.offsetWidth;
    sb.classList.add('shaking');
    Sound.shake();
    setTimeout(function () {
      var st = $('stick-pop');
      st.classList.remove('pop'); void st.offsetWidth;
      st.classList.add('pop');
      Sound.chime();
      setTimeout(function () {
        var f = pickFortune();
        var p = pickPerson();
        renderFortune(f, p);
        $('draw-stage').classList.add('hidden');
        $('fortune-paper').classList.remove('hidden');
        btn.disabled = false;
      }, 480);
    }, 1050);
  }
  $('btn-draw-again').addEventListener('click', function () {
    Sound.tick();
    resetOmikuji();
  });
  $('btn-omikuji-back').addEventListener('click', function () {
    resetOmikuji();
    goHome();
  });

  /* ---------- 连抽 10 次：四季映姫出现 ---------- */
  function triggerShikieikiEvent() {
    Sound.dark();
    var ov = $('overlay-shikieiki');
    ov.classList.remove('hidden');
    $('sk-line-1').classList.remove('hidden');
    $('sk-line-2').classList.add('hidden');
    $('sk-seal').classList.add('hidden');
    $('btn-reflect').classList.add('hidden');
    setTimeout(function () { $('sk-line-2').classList.remove('hidden'); Sound.gavel(); }, 1100);
    setTimeout(function () { $('sk-seal').classList.remove('hidden'); Sound.gavel(); }, 1900);
    setTimeout(function () { $('btn-reflect').classList.remove('hidden'); }, 2700);
  }
  $('btn-reflect').addEventListener('click', function () {
    Sound.chime();
    $('overlay-shikieiki').classList.add('hidden');
    resetOmikuji();
    goHome();
  });

  /* ---------- 願い事 ---------- */
  function fmtDate(d) {
    var y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
    return y + '.' + m + '.' + dd;
  }
  function saveWish(text) {
    var arr = LS.get('gs_wishes', []);
    arr.unshift({ id: Date.now() + '-' + Math.floor(Math.random() * 9999), text: text, date: fmtDate(new Date()), done: false });
    LS.set('gs_wishes', arr);
  }
  function resetNegai() {
    $('ema-stage').classList.remove('binding', 'hidden');
    $('bind-done').classList.add('hidden');
    $('wish-input').value = '';
    $('wish-count').textContent = '0';
  }
  $('wish-input').addEventListener('input', function () {
    $('wish-count').textContent = this.value.length;
  });
  $('wish-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('btn-bind').click();
  });
  $('btn-bind').addEventListener('click', function () {
    var v = $('wish-input').value.trim();
    if (!v) {
      $('wish-input').focus();
      Sound.tick();
      toast('願い事を書いてください。');
      return;
    }
    if (LS.get('gs_wishes', []).length >= 30) {
      toast('願い事がいっぱいです。記録から整理してください。');
      return;
    }
    Sound.tick();
    var stage = $('ema-stage');
    stage.classList.add('binding');
    /* 音画同步：等绘马开始飞动再响铃 */
    setTimeout(function () { Sound.chime(); }, 160);
    setTimeout(function () {
      saveWish(v);
      $('wish-input').value = '';
      $('wish-count').textContent = '0';
      stage.classList.remove('binding');
      stage.classList.add('hidden');
      $('bind-done').classList.remove('hidden');
      renderRackMini(v);
      /* 绘马挂上后再响铃 */
      setTimeout(function () { Sound.chime(); }, 200);
    }, 950);
  });
  function renderRackMini(text) {
    var r = $('rack-mini');
    r.innerHTML = '';
    var card = document.createElement('div');
    card.className = 'ema-mini drop';
    var rope = document.createElement('span');
    rope.className = 'ema-mini-rope';
    var p = document.createElement('p');
    p.textContent = '「' + (text.length > 12 ? text.slice(0, 12) + '…' : text) + '」';
    card.appendChild(rope);
    card.appendChild(p);
    r.appendChild(card);
  }
  $('btn-negai-more').addEventListener('click', function () {
    Sound.tick();
    resetNegai();
  });
  $('btn-negai-back').addEventListener('click', function () {
    resetNegai();
    goHome();
  });

  /* ---------- 願い事記録 ---------- */
  function renderRecords() {
    var list = LS.get('gs_wishes', []);
    var empty = $('records-empty'), ul = $('records-list');
    if (!list.length) {
      empty.classList.remove('hidden');
      ul.classList.add('hidden');
      return;
    }
    empty.classList.add('hidden');
    ul.classList.remove('hidden');
    ul.innerHTML = '';
    for (var i = 0; i < list.length; i++) ul.appendChild(emaCard(list[i]));
  }
  function emaCard(w) {
    var art = document.createElement('article');
    art.className = 'ema-card' + (w.done ? ' done' : '');
    var top = document.createElement('div');
    top.className = 'ema-card-top';
    var d = document.createElement('span');
    d.className = 'ema-date'; d.textContent = w.date;
    var st = document.createElement('span');
    st.className = 'ema-status'; st.textContent = w.done ? '叶った' : '祈願中';
    top.appendChild(d); top.appendChild(st);
    var txt = document.createElement('p');
    txt.className = 'ema-text'; txt.textContent = '「' + w.text + '」';
    var act = document.createElement('div');
    act.className = 'ema-actions';
    if (!w.done) {
      var b = document.createElement('button');
      b.className = 'pbtn pbtn-small';
      b.textContent = '叶いました';
      b.addEventListener('click', function () {
        w.done = true;
        LS.set('gs_wishes', LS.get('gs_wishes', []));
        Sound.stamp();
        var s = document.createElement('div');
        s.className = 'stamp'; s.textContent = '叶';
        art.appendChild(s);
        art.classList.add('done');
        st.textContent = '叶った';
        this.remove();
      });
      act.appendChild(b);
    }
    var del = document.createElement('button');
    del.className = 'btn-del'; del.textContent = '削除';
    del.addEventListener('click', function () {
      confirmModal('本当にこの願い事を削除しますか？', function () {
        var arr = LS.get('gs_wishes', []).filter(function (x) { return x.id !== w.id; });
        LS.set('gs_wishes', arr);
        renderRecords();
        Sound.tick();
        toast('削除しました。');
      });
    });
    act.appendChild(del);
    art.appendChild(top); art.appendChild(txt); art.appendChild(act);
    return art;
  }
  $('btn-records-write').addEventListener('click', function () {
    Sound.tick();
    resetNegai();
    go('screen-negai', 'interior');
  });
  $('btn-records-back').addEventListener('click', goHome);

  /* ---------- 厄払い（消灾，不保存任何数据） ---------- */
  function resetHarae() {
    $('harae-form').classList.remove('fading', 'hidden');
    $('harae-done').classList.add('hidden');
    $('harae-input').value = '';
    var h = $('hina');
    h.classList.remove('sailing');
    void h.offsetWidth;
  }
  $('btn-flow').addEventListener('click', function () {
    var v = $('harae-input').value.trim();
    if (!v) {
      $('harae-input').focus();
      Sound.tick();
      toast('手放したいことを書いてください。');
      return;
    }
    Sound.flow();
    var h = $('hina');
    h.classList.remove('sailing'); void h.offsetWidth;
    h.classList.add('sailing');
    $('harae-form').classList.add('fading');
    setTimeout(function () {
      $('harae-form').classList.add('hidden');
      $('harae-done').classList.remove('hidden');
      Sound.chime();
    }, 2700);
  });
  $('btn-harae-again').addEventListener('click', function () {
    Sound.tick();
    resetHarae();
  });
  $('btn-harae-back').addEventListener('click', function () {
    resetHarae();
    goHome();
  });

  /* ---------- 今日の判決（隐藏） ---------- */
  var lastVerdict = -1;
  $('btn-judge').addEventListener('click', function () {
    Sound.gavel();
    var i = Math.floor(Math.random() * DATA.VERDICTS.length);
    if (i === lastVerdict) i = (i + 1) % DATA.VERDICTS.length;
    lastVerdict = i;
    var v = DATA.VERDICTS[i];
    $('v-crime').textContent = '「' + v.crime + '」';
    $('v-note').textContent = v.note;
    var seal = $('v-seal');
    seal.textContent = v.verdict;
    seal.className = 'v-seal pop-in ' + (v.verdict === '有罪' ? 'v-guilty' : (v.verdict === '无罪' ? 'v-innocent' : 'v-maybe'));
    $('verdict-idle').classList.add('hidden');
    $('verdict-result').classList.remove('hidden');
  });
  $('btn-verdict-back').addEventListener('click', goHome);

  /* ---------- 启动 ---------- */
  window.addEventListener('load', function () {
    try { initIcons(); } catch (e) {}
    paintStatic();
    initFx();
    renderSoundBtn();
    go('screen-entrance', 'dusk');
  });
})();
