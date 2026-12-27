/* ==========================================================================
   mcanoz.com.tr — Sıfır Bağımlılıklı İstemci Motoru (app.js)
   Modüller: Tema, Canlı Saat, X-Ray Mühendis Modu, Canlı Osiloskop,
             Saf Reed-Solomon SVG QR Üretici, Bilgi & Mini Terminal
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 1. JS aktif sınıfını tek seferde tanımla (inline display ezmesi olmadan)
  root.classList.add('js-enabled');

  // Hafif mekanik anahtar mikro-klik sesi (yalnızca donanım şalterlerinde, 3ms)
  var audioCtx = null;
  function playTactileClick(freq) {
    if (reducedMotionQuery.matches) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq || 1200, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.025, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.018);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.02);
    } catch (e) {}
  }

  // 2. Canlı Türkiye Saati (Saniye hassasiyetli tabular-nums)
  var clockEl = document.getElementById('live-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      var now = new Intl.DateTimeFormat('tr-TR', {
        timeZone: 'Europe/Istanbul',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).format(new Date());
      clockEl.textContent = 'TR ' + now;
    } catch (e) {
      clockEl.textContent = 'TR';
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  // 3. Koyu / Açık Tema Yönetimi
  var themeBtn = document.getElementById('theme-toggle');
  var themeLabel = document.getElementById('theme-label');
  var colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function isDarkActive() {
    var current = root.getAttribute('data-theme');
    return current === 'dark' || (!current && colorSchemeQuery.matches);
  }

  function syncThemeButton() {
    if (!themeBtn || !themeLabel) return;
    var dark = isDarkActive();
    themeLabel.textContent = dark ? 'KARANLIK' : 'AYDINLIK';
    themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    themeBtn.setAttribute('aria-label', dark ? 'Aydınlık temaya geç' : 'Karanlık temaya geç');
  }

  try {
    var savedTheme = localStorage.getItem('mcanoz-theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      root.setAttribute('data-theme', savedTheme);
    }
  } catch (e) {}
  syncThemeButton();

  if (colorSchemeQuery.addEventListener) {
    colorSchemeQuery.addEventListener('change', syncThemeButton);
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      playTactileClick(1350);
      var next = isDarkActive() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('mcanoz-theme', next); } catch (e) {}
      syncThemeButton();
    });
  }

  // 4. X-Ray Mühendis Modu (Canlı Blueprint & DOM Telemetrisi)
  var xrayBtn = document.getElementById('xray-toggle');
  var xrayStatsEl = document.getElementById('xray-stats');

  function refreshXraySpecs() {
    if (root.getAttribute('data-xray') !== 'true') return;
    var targets = document.querySelectorAll('[data-xray-tag]');
    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      var tag = el.getAttribute('data-xray-tag');
      el.setAttribute('data-xray-spec', tag + ' • ' + Math.round(rect.width) + '×' + Math.round(rect.height) + 'px');
    });
    if (xrayStatsEl) {
      var domCount = document.getElementsByTagName('*').length;
      var navEntry = (window.performance && performance.getEntriesByType)
        ? performance.getEntriesByType('navigation')[0]
        : null;
      var domTime = navEntry ? Math.max(1, Math.round(navEntry.domContentLoadedEventEnd)) + 'ms' : '<20ms';
      xrayStatsEl.textContent =
        'X-RAY AKTİF // DOM DÜĞÜMÜ: ' + domCount +
        ' // HARİCİ KÜTÜPHANE: 0 // DOM HAZIR: ' + domTime +
        ' // VIEWPORT: ' + window.innerWidth + '×' + window.innerHeight + 'px';
    }
  }

  function toggleXray(forceState) {
    var active = root.getAttribute('data-xray') === 'true';
    var next = typeof forceState === 'boolean' ? forceState : !active;
    playTactileClick(next ? 1600 : 950);
    if (next) {
      root.setAttribute('data-xray', 'true');
      refreshXraySpecs();
    } else {
      root.removeAttribute('data-xray');
    }
    if (xrayBtn) {
      xrayBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
    }
    return next;
  }

  if (xrayBtn) {
    xrayBtn.addEventListener('click', function () {
      toggleXray();
    });
  }

  window.addEventListener('resize', function () {
    if (root.getAttribute('data-xray') === 'true') {
      refreshXraySpecs();
    }
  });

  // Klavye kısayolu: input dışındayken 'x' X-Ray açar/kapatır
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) ? e.target.tagName : '';
    var inInput = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);
    if (e.key === 'Escape') {
      closeQrModal();
      closeBloatModal();
      return;
    }
    if (inInput || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'x' || e.key === 'X') {
      e.preventDefault();
      toggleXray();
    } else if (e.key === '/') {
      var termInput = document.getElementById('term-input');
      if (termInput) {
        e.preventDefault();
        termInput.focus();
      }
    }
  });

  // 5. Canlı Sinyal Osiloskopu (Elektrik-Elektronik İmza Modülü)
  (function initOscilloscope() {
    var canvas = document.getElementById('scope-canvas');
    var waveBtn = document.getElementById('scope-wave-btn');
    var freqReadout = document.getElementById('scope-freq');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var modes = [
      { name: 'SİNÜS', baseHz: 2.4 },
      { name: 'FOURIER Σ', baseHz: 1.8 },
      { name: 'PWM %65', baseHz: 2.0 },
      { name: 'AM TAŞIYICI', baseHz: 3.2 }
    ];
    var modeIdx = 0;
    var phase = 0;
    var normX = 0.38;
    var normY = 0.68;
    var running = true;
    var width = 0;
    var height = 0;

    function resizeCanvas() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(200, Math.floor(rect.width));
      height = Math.max(50, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotionQuery.matches) drawFrame();
    }

    function sampleWave(t, mode) {
      if (mode === 0) {
        return Math.sin(t);
      } else if (mode === 1) {
        // 3 tek harmonikli kare dalga Fourier yaklaşımı
        return (Math.sin(t) + Math.sin(3 * t) / 3 + Math.sin(5 * t) / 5) * 0.82;
      } else if (mode === 2) {
        // %65 görev döngülü (duty cycle) PWM sinyali
        var cycle = ((t / (Math.PI * 2)) % 1 + 1) % 1;
        return cycle < 0.65 ? 0.78 : -0.78;
      } else {
        // Genlik modülasyonlu (AM) taşıyıcı sinyal
        return (0.55 + 0.45 * Math.sin(t * 0.35)) * Math.sin(t * 3.1);
      }
    }

    function updateReadout() {
      if (!freqReadout) return;
      var hz = (modes[modeIdx].baseHz * (0.6 + normX * 1.6)).toFixed(2);
      var vpp = (1.6 + normY * 2.4).toFixed(2);
      freqReadout.textContent = 'f=' + hz + ' kHz • ' + vpp + ' Vpp';
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      var midY = height / 2;

      // Merkez referans ekseni (0V hattı)
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      // Fosfor sinyal izi
      var cycles = 2.2 + normX * 4.2;
      var amp = (height * 0.34) * (0.45 + normY * 0.55);

      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1.85;
      ctx.shadowColor = 'rgba(45, 212, 191, 0.55)';
      ctx.shadowBlur = 6;
      ctx.beginPath();

      for (var x = 0; x <= width; x += 2) {
        var t = (x / width) * Math.PI * 2 * cycles + phase;
        var y = midY - sampleWave(t, modeIdx) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    function tick() {
      if (!running || document.hidden || reducedMotionQuery.matches) return;
      phase -= 0.045 + normX * 0.05;
      drawFrame();
      requestAnimationFrame(tick);
    }

    var viewport = canvas.parentElement;
    function onPointer(clientX, clientY) {
      var r = viewport.getBoundingClientRect();
      normX = Math.max(0.05, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
      normY = Math.max(0.15, Math.min(1, 1 - (clientY - r.top) / Math.max(1, r.height)));
      updateReadout();
      if (reducedMotionQuery.matches) drawFrame();
    }

    viewport.addEventListener('mousemove', function (e) {
      onPointer(e.clientX, e.clientY);
    });
    viewport.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) {
        onPointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    if (waveBtn) {
      waveBtn.addEventListener('click', function () {
        playTactileClick(1450);
        modeIdx = (modeIdx + 1) % modes.length;
        waveBtn.textContent = 'DALGA: ' + modes[modeIdx].name;
        updateReadout();
        if (reducedMotionQuery.matches) drawFrame();
      });
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        var wasRunning = running;
        running = entries[0] ? entries[0].isIntersecting : true;
        if (running && !wasRunning && !reducedMotionQuery.matches) {
          requestAnimationFrame(tick);
        }
      });
      io.observe(viewport);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && running && !reducedMotionQuery.matches) {
        requestAnimationFrame(tick);
      }
    });

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    updateReadout();
    drawFrame();
    if (!reducedMotionQuery.matches) {
      requestAnimationFrame(tick);
    }
  })();

  // 6. E-posta ve CLI curl Kopyalama + Canlı Cloudflare Edge Telemetrisi
  var copyBtn = document.getElementById('copy-email');
  var copyLabel = document.getElementById('copy-email-label');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      playTactileClick(1250);
      var email = copyBtn.getAttribute('data-email');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          if (copyLabel) copyLabel.textContent = 'Kopyalandı!';
          setTimeout(function () {
            if (copyLabel) copyLabel.textContent = 'Maili Kopyala';
          }, 2000);
        });
      }
    });
  }

  var copyCurlBtn = document.getElementById('copy-curl');
  if (copyCurlBtn) {
    copyCurlBtn.addEventListener('click', function () {
      playTactileClick(1320);
      var cmdText = copyCurlBtn.getAttribute('data-cmd');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cmdText).then(function () {
          copyCurlBtn.textContent = 'KOPYALANDI';
          setTimeout(function () {
            copyCurlBtn.textContent = 'KOPYALA';
          }, 1800);
        });
      }
    });
  }

  // Canlı Cloudflare Edge bağlantısı (Faz 3 ve Faz 4 modülleri için window.__mcanozEdge içinde paylaşılır)
  window.__mcanozEdge = null;
  var edgeBadgeEl = document.getElementById('edge-telemetry');
  (function hydrateEdgeTelemetry() {
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    fetch('/api/edge', { headers: { 'Accept': 'application/json' }, cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        var measuredRtt = Math.max(1, Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0));
        data.measuredRtt = measuredRtt;
        window.__mcanozEdge = data;
        if (edgeBadgeEl && data.colo) {
          var rtt = data.clientTcpRtt ? data.clientTcpRtt + 'ms' : measuredRtt + 'ms';
          edgeBadgeEl.textContent = data.colo + ' EDGE • ' + (data.httpProtocol || 'HTTP/3') + ' • ' + (data.tlsVersion || 'TLSv1.3') + ' • ' + rtt;
        }
        document.dispatchEvent(new CustomEvent('mcanoz:edge', { detail: data }));
      })
      .catch(function () {
        // Statik önizleme ortamında zarif varsayılan metin korunur
      });
  })();

  // 7. Saf Matematiksel ISO/IEC 18004 QR Kod Üretici (Reed-Solomon GF(256), 0 Kütüphane)
  var QRGenerator = (function () {
    // Versiyon 1..5, ECC Seviye L (Tek bloklu, hızlı ve yüksek okunabilirlik)
    var VERSIONS = [
      null,
      { size: 21, dataBytes: 19, ecBytes: 7, align: [] },
      { size: 25, dataBytes: 34, ecBytes: 10, align: [6, 18] },
      { size: 29, dataBytes: 55, ecBytes: 15, align: [6, 22] },
      { size: 33, dataBytes: 80, ecBytes: 20, align: [6, 26] },
      { size: 37, dataBytes: 108, ecBytes: 26, align: [6, 30] }
    ];

    var EXP = new Array(512);
    var LOG = new Array(256);
    (function initGF() {
      var x = 1;
      for (var i = 0; i < 255; i++) {
        EXP[i] = x;
        LOG[x] = i;
        x <<= 1;
        if (x & 256) x ^= 0x11d;
      }
      for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
    })();

    function gfMul(a, b) {
      return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
    }

    function rsGeneratorPoly(degree) {
      var poly = [1];
      for (var i = 0; i < degree; i++) {
        var next = new Array(poly.length + 1).fill(0);
        var root = EXP[i];
        for (var j = 0; j < poly.length; j++) {
          next[j] ^= poly[j];
          next[j + 1] ^= gfMul(poly[j], root);
        }
        poly = next;
      }
      return poly;
    }

    function rsEncode(data, ecLen) {
      var gen = rsGeneratorPoly(ecLen);
      var rem = new Array(ecLen).fill(0);
      for (var i = 0; i < data.length; i++) {
        var factor = data[i] ^ rem[0];
        rem.shift();
        rem.push(0);
        for (var j = 0; j < ecLen; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
      return rem;
    }

    function utf8Bytes(str) {
      var encoded = new TextEncoder().encode(str);
      return Array.from(encoded);
    }

    function buildCodewords(bytes, ver) {
      var bits = [];
      function pushBits(val, len) {
        for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
      }
      pushBits(4, 4); // Byte modu (0100)
      pushBits(bytes.length, 8);
      for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

      var maxBits = ver.dataBytes * 8;
      var term = Math.min(4, maxBits - bits.length);
      pushBits(0, term);
      while (bits.length % 8 !== 0) bits.push(0);

      var data = [];
      for (var b = 0; b < bits.length; b += 8) {
        var byte = 0;
        for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[b + k];
        data.push(byte);
      }
      var pads = [0xec, 0x11];
      var pIdx = 0;
      while (data.length < ver.dataBytes) {
        data.push(pads[pIdx % 2]);
        pIdx++;
      }
      var ec = rsEncode(data, ver.ecBytes);
      return data.concat(ec);
    }

    function formatBits(eccBits, mask) {
      var data = (eccBits << 3) | mask;
      var rem = data << 10;
      for (var i = 14; i >= 10; i--) {
        if ((rem >>> i) & 1) rem ^= (0x537 << (i - 10));
      }
      return ((data << 10) | rem) ^ 0x5412;
    }

    function generateSVG(text) {
      var bytes = utf8Bytes(text);
      var ver = null;
      for (var v = 1; v < VERSIONS.length; v++) {
        if (bytes.length + 2 <= VERSIONS[v].dataBytes) {
          ver = VERSIONS[v];
          break;
        }
      }
      if (!ver) return '';

      var size = ver.size;
      var grid = [];
      var isFunc = [];
      for (var r = 0; r < size; r++) {
        grid.push(new Array(size).fill(0));
        isFunc.push(new Array(size).fill(false));
      }

      function setFunc(x, y, dark) {
        if (x < 0 || y < 0 || x >= size || y >= size) return;
        grid[y][x] = dark ? 1 : 0;
        isFunc[y][x] = true;
      }

      function drawFinder(cx, cy) {
        for (var dy = -4; dy <= 4; dy++) {
          for (var dx = -4; dx <= 4; dx++) {
            var dist = Math.max(Math.abs(dx), Math.abs(dy));
            setFunc(cx + dx, cy + dy, dist !== 2 && dist !== 4);
          }
        }
      }

      drawFinder(3, 3);
      drawFinder(size - 4, 3);
      drawFinder(3, size - 4);

      // Zamanlama çizgileri (Timing patterns)
      for (var i = 8; i < size - 8; i++) {
        setFunc(i, 6, i % 2 === 0);
        setFunc(6, i, i % 2 === 0);
      }

      // Hizalama desenleri (Alignment patterns)
      var al = ver.align;
      for (var ai = 0; ai < al.length; ai++) {
        for (var aj = 0; aj < al.length; aj++) {
          if ((ai === 0 && aj === 0) || (ai === 0 && aj === al.length - 1) || (ai === al.length - 1 && aj === 0)) {
            continue;
          }
          var ax = al[ai];
          var ay = al[aj];
          for (var dy2 = -2; dy2 <= 2; dy2++) {
            for (var dx2 = -2; dx2 <= 2; dx2++) {
              setFunc(ax + dx2, ay + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1);
            }
          }
        }
      }

      // Format bilgisi rezerv alanları + Sabit Koyu Modül
      for (var f = 0; f < 9; f++) {
        if (f !== 6) {
          setFunc(8, f, false);
          setFunc(f, 8, false);
        }
      }
      for (var f2 = 0; f2 < 8; f2++) {
        setFunc(size - 1 - f2, 8, false);
        setFunc(8, size - 1 - f2, false);
      }
      setFunc(8, size - 8, true);

      // Veri bitlerini zikzak yerleştir
      var codewords = buildCodewords(bytes, ver);
      var bitIdx = 0;
      var totalBits = codewords.length * 8;
      var upward = true;

      for (var right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (var vert = 0; vert < size; vert++) {
          var y = upward ? (size - 1 - vert) : vert;
          for (var j = 0; j < 2; j++) {
            var x = right - j;
            if (!isFunc[y][x]) {
              var dark = false;
              if (bitIdx < totalBits) {
                dark = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
                bitIdx++;
              }
              // Maske 0: (x + y) % 2 === 0
              if ((x + y) % 2 === 0) dark = !dark;
              grid[y][x] = dark ? 1 : 0;
            }
          }
        }
        upward = !upward;
      }

      // Format bitlerini yaz (ECC Level L = 01, Mask = 000)
      var fmt = formatBits(1, 0);
      for (var k = 0; k <= 5; k++) setFunc(8, k, ((fmt >>> k) & 1) === 1);
      setFunc(8, 7, ((fmt >>> 6) & 1) === 1);
      setFunc(8, 8, ((fmt >>> 7) & 1) === 1);
      setFunc(7, 8, ((fmt >>> 8) & 1) === 1);
      for (var k2 = 9; k2 < 15; k2++) setFunc(14 - k2, 8, ((fmt >>> k2) & 1) === 1);

      for (var k3 = 0; k3 < 8; k3++) setFunc(size - 1 - k3, 8, ((fmt >>> k3) & 1) === 1);
      for (var k4 = 8; k4 < 15; k4++) setFunc(8, size - 15 + k4, ((fmt >>> k4) & 1) === 1);
      setFunc(8, size - 8, true);

      // Kompakt tek <path> SVG çıktısı
      var pad = 2;
      var dim = size + pad * 2;
      var path = '';
      for (var py = 0; py < size; py++) {
        for (var px = 0; px < size; px++) {
          if (grid[py][px]) {
            path += 'M' + (px + pad) + ',' + (py + pad) + 'h1v1h-1z';
          }
        }
      }
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + dim + ' ' + dim + '" shape-rendering="crispEdges" role="img" aria-label="QR Kod">' +
        '<rect width="' + dim + '" height="' + dim + '" fill="#ffffff"/>' +
        '<path d="' + path + '" fill="#111315"/>' +
        '</svg>';
    }

    return { generateSVG: generateSVG };
  })();

  // QR Modal Kontrolü
  var qrModal = document.getElementById('qr-modal');
  var qrOpenBtn = document.getElementById('open-qr');
  var qrCloseBtn = document.getElementById('close-qr');
  var qrMount = document.getElementById('qr-svg-mount');
  var qrCaption = document.getElementById('qr-caption');
  var qrModeBtns = document.querySelectorAll('[data-qr-mode]');

  var QR_PAYLOADS = {
    url: {
      data: 'https://www.mcanoz.com.tr',
      caption: 'Telefon kamerasıyla okutarak www.mcanoz.com.tr adresini doğrudan açabilirsiniz.'
    },
    mecard: {
      data: 'MECARD:N:Oz,Mehmet Can;EMAIL:mcanoz@mcanoz.com.tr;URL:https://www.mcanoz.com.tr;;',
      caption: 'Telefon kamerasıyla okutarak Mehmet Can Öz kartvizitini tek dokunuşla rehbere ekleyebilirsiniz.'
    }
  };

  function renderQrMode(mode) {
    var item = QR_PAYLOADS[mode] || QR_PAYLOADS.url;
    if (qrMount) qrMount.innerHTML = QRGenerator.generateSVG(item.data);
    if (qrCaption) qrCaption.textContent = item.caption;
    qrModeBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-qr-mode') === mode ? 'true' : 'false');
    });
  }

  function openQrModal() {
    if (!qrModal) return;
    playTactileClick(1500);
    renderQrMode('url');
    qrModal.classList.add('is-open');
    qrModal.setAttribute('aria-hidden', 'false');
  }

  function closeQrModal() {
    if (!qrModal || !qrModal.classList.contains('is-open')) return;
    qrModal.classList.remove('is-open');
    qrModal.setAttribute('aria-hidden', 'true');
  }

  if (qrOpenBtn) qrOpenBtn.addEventListener('click', openQrModal);
  if (qrCloseBtn) qrCloseBtn.addEventListener('click', closeQrModal);
  if (qrModal) {
    qrModal.addEventListener('click', function (e) {
      if (e.target === qrModal) closeQrModal();
    });
  }
  qrModeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      playTactileClick(1300);
      renderQrMode(btn.getAttribute('data-qr-mode'));
    });
  });

  // 8. Rastgele Teknoloji Bilgileri & Türkçe Wikipedia
  var facts = [
    'İlk web sitesi 1991 yılında CERN\'de Tim Berners-Lee tarafından yayınlandı ve hâlâ info.cern.ch adresinde yayında.',
    'DNS (Domain Name System), 1983 yılında Paul Mockapetris tarafından tasarlandı; ondan önce tüm sistem adresleri tek bir HOSTS.TXT dosyasında tutuluyordu.',
    'Cloudflare küresel ağı 330\'dan fazla şehirde Anycast ile çalışır; ziyaretçi her zaman topolojik olarak en yakın uç sunucudan yanıt alır.',
    'Claude Shannon\'ın 1937 yüksek lisans tezi, Boole cebirini elektrik anahtarlama devrelerine uygulayarak modern dijital bilgisayarların temelini attı.',
    'TLS 1.3 el sıkışması (1-RTT ve 0-RTT), eski TLS sürümlerine göre şifreli bağlantı kurulum gecikmesini yarıya indirirken zayıf şifre takımlarını tamamen kaldırdı.',
    'Voyager 1 uzay aracı Dünya\'dan 24 milyar km uzakta olmasına rağmen ~22 Watt güçle sinyal göndermeye devam ediyor.',
    'Saf ve bağımlılıksız bir HTML/CSS sayfası ortalama modern bir web sitesinden 60-100 kat daha az veri transfer eder ve mikrosaniyeler düzeyinde boyanır.',
    '"HTTP 418 I\'m a teapot", 1998\'de RFC 2324 (HTCPCP) kapsamında tanımlanmış gerçek bir protokol durum kodudur.'
  ];
  var factIdx = 0;
  var factTitle = document.getElementById('fact-title');
  var factBox = document.getElementById('fact-text');
  var factLink = document.getElementById('fact-link');
  var wikiBtn = document.getElementById('wiki-random');
  var nextFactBtn = document.getElementById('next-fact');

  if (nextFactBtn) {
    nextFactBtn.addEventListener('click', function () {
      factIdx = (factIdx + 1) % facts.length;
      if (factTitle) factTitle.textContent = 'SİNYAL NOTU //' + String(factIdx + 1).padStart(2, '0');
      if (factBox) factBox.textContent = facts[factIdx];
      if (factLink) {
        factLink.href = 'https://tr.wikipedia.org/wiki/%C3%96zel:Rastgele';
        factLink.textContent = 'Wikipedia\'da Rastgele Madde Aç →';
      }
    });
  }

  function fetchWikiRandom(onSuccess, onError) {
    fetch('https://tr.wikipedia.org/api/rest_v1/page/random/summary', {
      headers: { 'Accept': 'application/json' }
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        onSuccess({
          title: data.title || 'Wikipedia Maddesi',
          extract: data.extract || 'Bu madde için kısa özet bulunamadı.',
          url: (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page)
            ? data.content_urls.desktop.page
            : 'https://tr.wikipedia.org/wiki/%C3%96zel:Rastgele'
        });
      })
      .catch(function () {
        onError();
      });
  }

  if (wikiBtn) {
    wikiBtn.addEventListener('click', function () {
      wikiBtn.disabled = true;
      wikiBtn.textContent = 'Yükleniyor...';
      fetchWikiRandom(
        function (item) {
          if (factTitle) factTitle.textContent = 'WIKIPEDIA // ' + item.title;
          if (factBox) factBox.textContent = item.extract;
          if (factLink) {
            factLink.href = item.url;
            factLink.textContent = 'Devamını Wikipedia\'da Oku →';
          }
          wikiBtn.disabled = false;
          wikiBtn.textContent = 'Wikipedia\'dan Rastgele Getir';
        },
        function () {
          if (factTitle) factTitle.textContent = 'Wikipedia\'ya şu an ulaşılamadı';
          if (factBox) factBox.textContent = 'Bağlantı kısıtlanmış olabilir; aşağıdaki bağlantıdan doğrudan Wikipedia rastgele sayfasını açabilirsin.';
          if (factLink) {
            factLink.href = 'https://tr.wikipedia.org/wiki/%C3%96zel:Rastgele';
            factLink.textContent = 'Wikipedia\'da Rastgele Madde Aç →';
          }
          wikiBtn.disabled = false;
          wikiBtn.textContent = 'Wikipedia\'dan Rastgele Getir';
        }
      );
    });
  }

  // 9. Süper-Terminal (mcanoz@web) & Mini-CTF Siber Güvenlik Görevi
  var output = document.getElementById('term-output');
  var form = document.getElementById('term-form');
  var input = document.getElementById('term-input');
  var secretNumber = null;
  var attempts = 0;
  var cmdHistory = [];
  var historyIdx = -1;
  var ALL_COMMANDS = [
    'yardim', 'kimdir', 'iletisim', 'neofetch', 'ping', 'curl',
    'ctf', 'xor', 'xray', 'qr', 'bloat', 'wiki', 'bilgi', 'oyun', 'temizle'
  ];
  var DEFAULT_CTF_HEX = '79:63:6c:63:78:07:68:6b:6d:63:67:66:63:66:63:61:07:18:1a:18:1c';

  function playVictoryChime() {
    if (reducedMotionQuery.matches) return;
    [523.25, 659.25, 783.99].forEach(function (f, i) {
      setTimeout(function () { playTactileClick(f); }, i * 95);
    });
  }

  function appendLine(text, isCmd) {
    if (!output) return;
    var div = document.createElement('div');
    if (isCmd) {
      div.className = 'cmd-line';
      div.textContent = 'mcanoz@web:~$ ' + text;
    } else {
      div.textContent = text;
    }
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  }

  function appendRichReward() {
    if (!output) return;
    var box = document.createElement('div');
    box.style.marginTop = '6px';
    box.style.padding = '8px 10px';
    box.style.border = '1px solid #34d399';
    box.style.borderRadius = '3px';
    box.style.color = '#34d399';
    box.textContent = '✓ SİNYAL DOĞRULANDI // BAYRAK: SIFIR-BAGIMLILIK-2026\nTebrikler! Edge paketini başarıyla çözdün. ';

    var link = document.createElement('a');
    link.href = 'mailto:mcanoz@mcanoz.com.tr?subject=%5BCTF%20%C3%87%C3%B6z%C3%BCld%C3%BC%5D%20Sinyal%20Analizi%20Tamam!';
    link.textContent = '[Özel CTF Tebrik E-postası Gönder →]';
    link.style.color = '#f59e0b';
    link.style.fontWeight = '700';
    box.appendChild(link);

    output.appendChild(box);
    output.scrollTop = output.scrollHeight;

    if (edgeBadgeEl && edgeBadgeEl.textContent.indexOf('CTF ✓') === -1) {
      edgeBadgeEl.textContent = 'CTF ✓ • ' + edgeBadgeEl.textContent;
    }
  }

  function decodeXorHex(hexStr, keyHex) {
    var cleanHex = hexStr.replace(/[^0-9a-fA-F]/g, '');
    if (cleanHex.length < 2 || cleanHex.length % 2 !== 0) return null;
    var key = parseInt(String(keyHex || '2a').replace(/^0x/i, ''), 16);
    if (isNaN(key)) return null;
    var chars = [];
    for (var i = 0; i < cleanHex.length; i += 2) {
      var b = parseInt(cleanHex.slice(i, i + 2), 16);
      chars.push(String.fromCharCode(b ^ (key & 0xff)));
    }
    return { key: '0x' + (key & 0xff).toString(16).toUpperCase(), text: chars.join('') };
  }

  function runPingProbe() {
    appendLine('PING www.mcanoz.com.tr (/api/edge) — 4 paket gönderiliyor...');
    var rtts = [];
    var total = 4;

    function step(seq) {
      var t0 = performance.now();
      fetch('/api/edge?seq=' + seq, { cache: 'no-store' })
        .then(function () {
          return Math.max(1, Math.round(performance.now() - t0));
        })
        .catch(function () {
          return Math.max(1, Math.round(performance.now() - t0));
        })
        .then(function (ms) {
          rtts.push(ms);
          var colo = (window.__mcanozEdge && window.__mcanozEdge.colo) ? window.__mcanozEdge.colo : 'EDGE';
          appendLine('64 bytes from ' + colo + ': seq=' + seq + ' time=' + ms + ' ms');
          if (seq < total) {
            setTimeout(function () { step(seq + 1); }, 160);
          } else {
            var min = Math.min.apply(null, rtts);
            var max = Math.max.apply(null, rtts);
            var avg = (rtts.reduce(function (a, b) { return a + b; }, 0) / rtts.length).toFixed(1);
            var blocks = ['▁', '▂', '▃', '▅', '▆', '▇'];
            var spark = rtts.map(function (v) {
              if (max === min) return blocks[1];
              var idx = Math.min(5, Math.floor(((v - min) / (max - min)) * 5));
              return blocks[idx];
            }).join('');
            appendLine('--- RTT özeti: min/ort/maks = ' + min + '/' + avg + '/' + max + ' ms [' + spark + '] ---');
          }
        });
    }
    step(1);
  }

  function runCommand(raw) {
    var trimmed = raw.trim();
    if (!trimmed) return;
    appendLine(trimmed, true);

    if (cmdHistory[cmdHistory.length - 1] !== trimmed) {
      cmdHistory.push(trimmed);
    }
    historyIdx = cmdHistory.length;

    var parts = trimmed.split(/\s+/);
    var cmd = parts[0].toLowerCase();
    var args = parts.slice(1);

    if (secretNumber !== null && /^\d+$/.test(cmd)) {
      var guess = parseInt(cmd, 10);
      attempts++;
      if (guess === secretNumber) {
        appendLine('Doğru sinyal! ' + attempts + ' denemede buldun (' + secretNumber + ').');
        secretNumber = null;
      } else if (guess < secretNumber) {
        appendLine('↑ Daha yüksek bir değer dene.');
      } else {
        appendLine('↓ Daha düşük bir değer dene.');
      }
      return;
    }

    switch (cmd) {
      case 'help':
      case 'yardim':
        appendLine(
          'Kullanılabilir komutlar:\n' +
          '  neofetch            Sistem & mühendislik şematiği\n' +
          '  ping                Canlı Cloudflare Edge RTT gecikme testi\n' +
          '  curl                CLI terminal kartvizit çıktısını önizle\n' +
          '  ctf [paket|bayrak]  Mini siber güvenlik sinyal çözme görevi\n' +
          '  xor <hex> <anahtar> Hex XOR sinyal çözücü (örn: xor 79:63 2a)\n' +
          '  kimdir / iletisim   Kimlik ve iletişim bilgileri\n' +
          '  xray / qr / bloat   X-Ray modu, QR kartvizit veya şişkin web şakası\n' +
          '  wiki / bilgi / oyun Rastgele Wikipedia, teknik not veya sayı oyunu\n' +
          '  temizle             Terminal ekranını sıfırla'
        );
        break;
      case 'kimdir':
        appendLine('Mehmet Can Öz — Elektrik-Elektronik Mühendisi & Yazılım Geliştirici (Vibe coding, algoritmik optimizasyon, mobil/sunucu mimarisi ve siber güvenlik).');
        break;
      case 'iletisim':
        appendLine('E-posta : mcanoz@mcanoz.com.tr\nGitHub  : https://github.com/mcanoz\nWeb     : https://www.mcanoz.com.tr\nvCard   : https://www.mcanoz.com.tr/vcard.vcf');
        break;
      case 'neofetch':
        var eInfo = window.__mcanozEdge || {};
        var domNodes = document.getElementsByTagName('*').length;
        appendLine(
          '   ╭──────────────╮   mcanoz@mcanoz.com.tr\n' +
          '   │  ╱╲    ╱╲    │   ──────────────────────────────\n' +
          '   │ ╱  ╲  ╱  ╲   │   Disiplin : Elektrik-Elektronik & Yazılım\n' +
          '   │╱    ╲╱    ╲──│   Altyapı  : Cloudflare Workers (' + (eInfo.colo || 'EDGE') + ')\n' +
          '   ╰──────────────╯   Protokol : ' + (eInfo.httpProtocol || 'HTTP/3') + ' / ' + (eInfo.tlsVersion || 'TLSv1.3') + '\n' +
          '    CH1 // 3.30Vpp    Paket    : 0 npm bağımlılığı (' + domNodes + ' DOM düğümü)\n' +
          '                      Odak     : Vibe Coding, Optimizasyon, Güvenlik'
        );
        break;
      case 'ping':
        runPingProbe();
        break;
      case 'curl':
        appendLine('$ curl -sL https://www.mcanoz.com.tr');
        fetch('/card.txt?format=plain', { cache: 'no-store' })
          .then(function (r) {
            if (!r.ok) throw new Error('offline');
            return r.text();
          })
          .then(function (txt) {
            appendLine(txt.replace(/^\n+|\n+$/g, ''));
          })
          .catch(function () {
            appendLine(
              '┌──────────────────────────────────────────────────────────┐\n' +
              '│ MCANOZ // MEHMET CAN ÖZ                                  │\n' +
              '│ Elektrik-Elektronik Mühendisi & Yazılım Geliştirici      │\n' +
              '│ E-posta: mcanoz@mcanoz.com.tr | Web: www.mcanoz.com.tr   │\n' +
              '└──────────────────────────────────────────────────────────┘'
            );
          });
        break;
      case 'ctf':
        if (args.length === 0) {
          appendLine(
            '[GÖREV // EDGE SİNYAL ANALİZİ]\n' +
            'Sunucu uç noktasından XOR ile maskelenmiş bir telemetri paketi yayınlanıyor.\n' +
            '  Adım 1: "ctf paket" yazarak şifreli hex dizisini ve protokol ipucunu yakala.\n' +
            '  Adım 2: "xor <hex> <anahtar>" komutuyla paketi çöz.\n' +
            '  Adım 3: Bulduğun bayrağı "ctf <BAYRAK>" şeklinde gönder!'
          );
        } else if (args[0].toLowerCase() === 'paket') {
          var pkt = (window.__mcanozEdge && window.__mcanozEdge.signalHex) ? window.__mcanozEdge.signalHex : DEFAULT_CTF_HEX;
          appendLine(
            'Yakalanan Paket (/api/edge):\n' +
            '  signalHex         : ' + pkt + '\n' +
            '  X-Signal-Protocol : XOR-0x2A\n' +
            'Çözmek için örnek   : xor ' + pkt + ' 2a'
          );
        } else if (args.join('-').toUpperCase() === 'SIFIR-BAGIMLILIK-2026') {
          playVictoryChime();
          appendRichReward();
        } else {
          appendLine('✗ Yanlış bayrak: "' + args.join(' ') + '". İpucu için "ctf paket" komutunu çalıştır.');
        }
        break;
      case 'xor':
        if (args.length < 1) {
          appendLine('Kullanım: xor <hex_dizisi> [hex_anahtar]  (Örn: xor 79:63:6c 2a)');
        } else {
          var res = decodeXorHex(args[0], args[1] || '2a');
          if (!res) {
            appendLine('Geçersiz hex paketi. Örnek: xor 79:63:6c 2a');
          } else {
            appendLine('[XOR ' + res.key + '] Çözülen Metin: ' + res.text + '\nBayrağı doğrulamak için: ctf ' + res.text);
          }
        }
        break;
      case 'xray':
        var state = toggleXray();
        appendLine('X-Ray Mühendis Modu: ' + (state ? 'AKTİF' : 'KAPALI'));
        break;
      case 'qr':
        openQrModal();
        appendLine('Saf SVG QR Kartvizit penceresi açıldı.');
        break;
      case 'bloat':
        openBloatModal();
        appendLine('İronik Şişkin Modern Web simülasyonu başlatıldı.');
        break;
      case 'wiki':
        appendLine('Türkçe Wikipedia\'dan rastgele madde çekiliyor...');
        fetchWikiRandom(
          function (item) {
            var shortText = item.extract.length > 220 ? item.extract.slice(0, 220) + '...' : item.extract;
            appendLine('[WIKI] ' + item.title + '\n' + shortText + '\n→ ' + item.url);
          },
          function () {
            appendLine('Wikipedia API erişimi başarısız. Doğrudan bağlantı: https://tr.wikipedia.org/wiki/Özel:Rastgele');
          }
        );
        break;
      case 'bilgi':
        factIdx = (factIdx + 1) % facts.length;
        appendLine(facts[factIdx]);
        break;
      case 'oyun':
        secretNumber = Math.floor(Math.random() * 50) + 1;
        attempts = 0;
        appendLine('1 ile 50 arasında bir hedef değer tuttum (ikili arama ile en fazla 6 adımda bulabilirsin). Tahminini yaz:');
        break;
      case 'temizle':
      case 'clear':
        if (output) output.textContent = 'Terminal sıfırlandı. Komutlar: neofetch, ping, curl, ctf, kimdir, iletisim, xray, qr, wiki';
        secretNumber = null;
        break;
      default:
        appendLine('Komut bulunamadı: "' + cmd + '". Tüm komutlar için "yardim" yaz.');
    }
  }

  if (form && input) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      runCommand(input.value);
      input.value = '';
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') {
        if (cmdHistory.length > 0 && historyIdx > 0) {
          e.preventDefault();
          historyIdx--;
          input.value = cmdHistory[historyIdx];
        }
      } else if (e.key === 'ArrowDown') {
        if (historyIdx < cmdHistory.length - 1) {
          e.preventDefault();
          historyIdx++;
          input.value = cmdHistory[historyIdx];
        } else {
          historyIdx = cmdHistory.length;
          input.value = '';
        }
      } else if (e.key === 'Tab') {
        var cur = input.value.trim().toLowerCase();
        if (!cur || cur.indexOf(' ') !== -1) return;
        e.preventDefault();
        var matches = ALL_COMMANDS.filter(function (c) { return c.indexOf(cur) === 0; });
        if (matches.length === 1) {
          input.value = matches[0] + ' ';
        } else if (matches.length > 1) {
          appendLine('Eşleşen komutlar: ' + matches.join(', '));
        }
      }
    });
  }

  document.querySelectorAll('.chip').forEach(function (btn) {
    btn.addEventListener('click', function () {
      runCommand(btn.getAttribute('data-cmd'));
      if (input) input.focus();
    });
  });

  // 10. Canlı Optimizasyon Kanıtı & İronik "Şişkin Modern Web" Simülatörü
  (function initOptimizationProof() {
    var sizeEl = document.getElementById('perf-size');
    var domEl = document.getElementById('perf-dom');
    var co2El = document.getElementById('perf-co2');

    function measurePerf() {
      try {
        if (!window.performance || !performance.getEntriesByType) return;
        var nav = performance.getEntriesByType('navigation')[0];
        var res = performance.getEntriesByType('resource') || [];
        var totalBytes = 0;
        if (nav) {
          totalBytes += nav.transferSize || nav.encodedBodySize || 0;
        }
        for (var i = 0; i < res.length; i++) {
          totalBytes += res[i].transferSize || res[i].encodedBodySize || 0;
        }
        if (totalBytes > 0 && sizeEl) {
          var kb = Math.max(8, Math.round(totalBytes / 1024));
          sizeEl.textContent = kb + ' KB (%98 hafif)';
          if (co2El) {
            var grams = Math.max(0.002, (totalBytes / (1024 * 1024)) * 0.36).toFixed(3);
            co2El.textContent = '~' + grams + 'g CO₂';
          }
        }
        if (nav && nav.domContentLoadedEventEnd > 0 && domEl) {
          var ms = Math.max(1, Math.round(nav.domContentLoadedEventEnd - nav.startTime));
          domEl.textContent = ms + ' ms';
        }
      } catch (e) {}
    }

    if (document.readyState === 'complete') {
      setTimeout(measurePerf, 60);
    } else {
      window.addEventListener('load', function () {
        setTimeout(measurePerf, 60);
      });
    }
  })();

  var bloatOverlay = document.getElementById('bloat-overlay');
  var openBloatBtn = document.getElementById('open-bloat');
  var closeBloatBtn = document.getElementById('close-bloat');
  var bloatProgress = document.getElementById('bloat-progress');
  var bloatTimer = null;

  function closeBloatModal() {
    if (!bloatOverlay || !bloatOverlay.classList.contains('is-open')) return;
    bloatOverlay.classList.remove('is-open');
    bloatOverlay.setAttribute('aria-hidden', 'true');
    if (bloatTimer) {
      clearInterval(bloatTimer);
      bloatTimer = null;
    }
  }

  function openBloatModal() {
    if (!bloatOverlay) return;
    playTactileClick(760);
    bloatOverlay.classList.add('is-open');
    bloatOverlay.setAttribute('aria-hidden', 'false');
    var mb = 4.82;
    var pkgs = 1428;
    var trackers = 34;
    if (bloatTimer) clearInterval(bloatTimer);
    bloatTimer = setInterval(function () {
      mb += 1.37;
      pkgs += 183;
      trackers += 7;
      if (bloatProgress) {
        bloatProgress.textContent =
          '📦 node_modules indiriliyor: ' + mb.toFixed(2) + ' MB (' + pkgs + ' paket) • ' + trackers + ' reklam izleyicisi aktif...';
      }
    }, 650);
  }

  if (openBloatBtn) openBloatBtn.addEventListener('click', openBloatModal);
  if (closeBloatBtn) closeBloatBtn.addEventListener('click', closeBloatModal);
  document.querySelectorAll('[data-close-bloat]').forEach(function (b) {
    b.addEventListener('click', closeBloatModal);
  });
  if (bloatOverlay) {
    bloatOverlay.addEventListener('click', function (e) {
      if (e.target === bloatOverlay) closeBloatModal();
    });
  }

  // 11. Çok Kanallı Mühendislik Laboratuvarı (Sekmeler, Benchmark, Güvenlik Aynası)
  (function initEngineeringLab() {
    var tabBtns = document.querySelectorAll('[data-lab-tab]');
    var panes = {
      bench: document.getElementById('pane-bench'),
      mirror: document.getElementById('pane-mirror'),
      facts: document.getElementById('pane-facts')
    };

    function activateTab(key) {
      tabBtns.forEach(function (btn) {
        var match = btn.getAttribute('data-lab-tab') === key;
        btn.setAttribute('aria-selected', match ? 'true' : 'false');
      });
      Object.keys(panes).forEach(function (k) {
        if (panes[k]) panes[k].hidden = (k !== key);
      });
      refreshXraySpecs();
    }

    // JS aktifken CH-A (Benchmark) varsayılan kanal olarak açılır
    if (panes.bench && panes.facts) {
      activateTab('bench');
    }

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        playTactileClick(1380);
        activateTab(btn.getAttribute('data-lab-tab'));
      });
    });

    // KANAL A: Optimal Kodlama Mikro-Laboratuvarı
    var SIN_LUT = new Float32Array(360);
    for (var deg = 0; deg < 360; deg++) {
      SIN_LUT[deg] = Math.sin((deg * Math.PI) / 180);
    }

    var SCENARIOS = [
      {
        naiveNote: 'String bölme + dizi tarama',
        optNote: 'Tek CPU yazmacında Bitwise AND',
        naiveCode:
          "function hasAccessNaive(csv, req) {\n" +
          "  const list = csv.split(',');\n" +
          "  return req.every(r => list.includes(r));\n" +
          "}",
        optCode:
          "// Yetkiler 32-bit tam sayı bitlerinde tutulur\n" +
          "function hasAccessOpt(userMask, reqMask) {\n" +
          "  return (userMask & reqMask) === reqMask;\n" +
          "}",
        iters: 160000,
        runNaive: function (n) {
          var csv = 'read,write,deploy,metrics,audit';
          var req = ['write', 'deploy'];
          var acc = 0;
          for (var i = 0; i < n; i++) {
            var list = (i & 1 ? csv : 'read,metrics').split(',');
            if (list.indexOf(req[0]) !== -1 && list.indexOf(req[1]) !== -1) acc++;
          }
          return acc;
        },
        runOpt: function (n) {
          var m1 = 1 | 2 | 4 | 8 | 16;
          var m2 = 1 | 8;
          var req = 2 | 4;
          var acc = 0;
          for (var i = 0; i < n; i++) {
            var mask = (i & 1) ? m1 : m2;
            if ((mask & req) === req) acc++;
          }
          return acc;
        }
      },
      {
        naiveNote: 'Array.shift() ile O(N) bellek kaydırma',
        optNote: 'Sabit Int32Array + Bitwise Modülo O(1)',
        naiveCode:
          "const buf = [];\n" +
          "function pushSampleNaive(val) {\n" +
          "  buf.push(val);\n" +
          "  if (buf.length > 64) buf.shift();\n" +
          "}",
        optCode:
          "const ring = new Int32Array(64);\n" +
          "let head = 0;\n" +
          "function pushSampleOpt(val) {\n" +
          "  ring[head] = val;\n" +
          "  head = (head + 1) & 63;\n" +
          "}",
        iters: 220000,
        runNaive: function (n) {
          var buf = [];
          var sum = 0;
          for (var i = 0; i < n; i++) {
            buf.push(i & 255);
            if (buf.length > 64) sum += buf.shift();
          }
          return sum;
        },
        runOpt: function (n) {
          var ring = new Int32Array(64);
          var head = 0;
          var sum = 0;
          for (var i = 0; i < n; i++) {
            if (i >= 64) sum += ring[head];
            ring[head] = i & 255;
            head = (head + 1) & 63;
          }
          return sum;
        }
      },
      {
        naiveNote: 'Her örnekte radyan dönüşümü + Math.sin',
        optNote: 'Float32Array önbellekli Sinyal Tablosu',
        naiveCode:
          "function waveEnergyNaive(samples) {\n" +
          "  let e = 0;\n" +
          "  for (let i = 0; i < samples; i++)\n" +
          "    e += Math.sin((i % 360) * Math.PI / 180);\n" +
          "  return e;\n" +
          "}",
        optCode:
          "// Başlangıçta 1 kez 360 elemanlı Float32Array üretilir\n" +
          "function waveEnergyOpt(samples) {\n" +
          "  let e = 0;\n" +
          "  for (let i = 0; i < samples; i++) e += SIN_LUT[i % 360];\n" +
          "  return e;\n" +
          "}",
        iters: 300000,
        runNaive: function (n) {
          var e = 0;
          for (var i = 0; i < n; i++) {
            e += Math.sin(((i % 360) * Math.PI) / 180);
          }
          return Math.round(e);
        },
        runOpt: function (n) {
          var e = 0;
          for (var i = 0; i < n; i++) {
            e += SIN_LUT[i % 360];
          }
          return Math.round(e);
        }
      }
    ];

    var currentScenario = 0;
    var codeNaiveEl = document.getElementById('bench-code-naive');
    var codeOptEl = document.getElementById('bench-code-opt');
    var noteNaiveEl = document.getElementById('bench-naive-note');
    var noteOptEl = document.getElementById('bench-opt-note');
    var barNaiveEl = document.getElementById('bar-naive');
    var barOptEl = document.getElementById('bar-opt');
    var timeNaiveEl = document.getElementById('time-naive');
    var timeOptEl = document.getElementById('time-opt');
    var verdictEl = document.getElementById('bench-verdict');
    var runBenchBtn = document.getElementById('run-bench');
    var scenarioBtns = document.querySelectorAll('[data-bench-idx]');

    function loadScenario(idx) {
      currentScenario = idx;
      var sc = SCENARIOS[idx];
      if (codeNaiveEl) codeNaiveEl.textContent = sc.naiveCode;
      if (codeOptEl) codeOptEl.textContent = sc.optCode;
      if (noteNaiveEl) noteNaiveEl.textContent = sc.naiveNote;
      if (noteOptEl) noteOptEl.textContent = sc.optNote;
      if (barNaiveEl) barNaiveEl.style.width = '0%';
      if (barOptEl) barOptEl.style.width = '0%';
      if (timeNaiveEl) timeNaiveEl.textContent = '— ms';
      if (timeOptEl) timeOptEl.textContent = '— ms';
      if (verdictEl) {
        verdictEl.textContent = sc.iters.toLocaleString('tr-TR') + ' iterasyonluk gerçek tarayıcı testi için "Tarayıcımda Test Et" butonuna basın.';
      }
      scenarioBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', parseInt(b.getAttribute('data-bench-idx'), 10) === idx ? 'true' : 'false');
      });
    }

    scenarioBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        playTactileClick(1300);
        loadScenario(parseInt(btn.getAttribute('data-bench-idx'), 10) || 0);
      });
    });

    if (runBenchBtn) {
      runBenchBtn.addEventListener('click', function () {
        playTactileClick(1550);
        var sc = SCENARIOS[currentScenario];
        // Kısa JIT ısınma turu
        sc.runNaive(2000);
        sc.runOpt(2000);

        var t0 = performance.now();
        var r1 = sc.runNaive(sc.iters);
        var dtNaive = Math.max(0.05, performance.now() - t0);

        var t1 = performance.now();
        var r2 = sc.runOpt(sc.iters);
        var dtOpt = Math.max(0.02, performance.now() - t1);

        var maxT = Math.max(dtNaive, dtOpt);
        if (barNaiveEl) barNaiveEl.style.width = Math.max(4, Math.round((dtNaive / maxT) * 100)) + '%';
        if (barOptEl) barOptEl.style.width = Math.max(3, Math.round((dtOpt / maxT) * 100)) + '%';
        if (timeNaiveEl) timeNaiveEl.textContent = dtNaive.toFixed(2) + ' ms';
        if (timeOptEl) timeOptEl.textContent = dtOpt.toFixed(2) + ' ms';

        var ratio = (dtNaive / dtOpt).toFixed(1);
        var verified = (r1 === r2) ? 'Doğrulama: Çıktılar Birebir Eşleşti ✓' : 'Tamamlandı ✓';
        if (verdictEl) {
          verdictEl.textContent =
            'SONUÇ: Optimal yaklaşım bu cihazda ' + ratio + '× DAHA HIZLI çalıştı (' + verified + ').';
        }
      });
    }

    loadScenario(0);

    // KANAL B: Tarayıcı Güvenlik & Gizlilik Aynası
    var mirTls = document.getElementById('mir-tls');
    var mirNet = document.getElementById('mir-net');
    var mirHw = document.getElementById('mir-hw');
    var mirPriv = document.getElementById('mir-priv');
    var mirAdvice = document.getElementById('mir-advice');

    function populateClientMirror(edgeData) {
      var cores = navigator.hardwareConcurrency ? navigator.hardwareConcurrency + ' Çekirdek' : 'Gizli CPU';
      var dpr = window.devicePixelRatio ? '@' + Number(window.devicePixelRatio.toFixed(2)) + 'x' : '@1x';
      var scr = window.screen ? (window.screen.width + '×' + window.screen.height + ' ' + dpr) : 'Standart Ekran';
      var tz = 'UTC';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) {}
      if (mirHw) mirHw.textContent = cores + ' • ' + scr + ' • ' + tz;

      var gpc = navigator.globalPrivacyControl === true;
      var dnt = navigator.doNotTrack === '1' || window.doNotTrack === '1';
      var signalText = gpc ? 'GPC Aktif ✓' : (dnt ? 'DNT Aktif' : 'GPC/DNT Kapalı');
      if (mirPriv) mirPriv.textContent = signalText + ' • 0 Çerez • 0 İzleyici';

      if (edgeData) {
        if (mirTls) {
          mirTls.textContent = (edgeData.tlsVersion || 'TLSv1.3') + ' • ' + (edgeData.httpProtocol || 'HTTP/3') + ' • ' + (edgeData.tlsCipher || 'AEAD');
        }
        if (mirNet) {
          var asnPart = edgeData.asOrganization ? edgeData.asOrganization : (edgeData.asn ? 'AS' + edgeData.asn : 'Anycast Ağ');
          mirNet.textContent = (edgeData.colo || 'EDGE') + ' Uç Sunucu • ' + (edgeData.ipVersion || 'IP') + ' • ' + asnPart;
        }
      } else {
        var isHttps = location.protocol === 'https:';
        if (mirTls) mirTls.textContent = isHttps ? 'HTTPS Şifreli Kanal Aktif' : 'Yerel / Şifresiz Bağlantı';
        if (mirNet) mirNet.textContent = 'Doğrudan Bağlantı • IP Kaydı Tutulmaz';
      }

      if (mirAdvice) {
        var tip = gpc
          ? 'Tarayıcınızda Global Privacy Control (GPC) sinyali açık — gizlilik bilinciniz yüksek. Ek olarak DNS-over-HTTPS (DoH) ve donanım destekli Passkey ile saldırı yüzeyinizi minimumda tutabilirsiniz.'
          : 'Tarayıcınızda Global Privacy Control (GPC) kapalı görünüyor. Tarayıcı ayarlarından GPC ve "Yalnızca HTTPS" (HTTPS-Only) modunu açarak izleme ve ağ düşürme (downgrade) saldırılarına karşı ek koruma sağlayabilirsiniz.';
        mirAdvice.innerHTML = '<strong>Siber Güvenlik Notu:</strong> ' + tip;
      }
    }

    populateClientMirror(window.__mcanozEdge);
    document.addEventListener('mcanoz:edge', function (e) {
      populateClientMirror(e.detail);
    });
  })();
})();
