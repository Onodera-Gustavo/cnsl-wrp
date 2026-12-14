/* Card de resultado do quiz em PNG 1080x1920, desenhado em Canvas 2D (nada sai do aparelho). */
(function () {
  "use strict";
  var W = 1080, H = 1920;
  var TIT = '"Cinzel", "Palatino Linotype", "Book Antiqua", Georgia, serif';
  var TXT = '"Cormorant Garamond", "Palatino Linotype", "Book Antiqua", Georgia, serif';
  var SIMB = '"Segoe UI Symbol", "Noto Sans Symbols 2", "Nirmala UI", "Kalinga", sans-serif';
  var COR_GRADE = { "🟩": "#3f9c63", "🟨": "#e3b341", "🟥": "#c0394b", "⬛": "#3b2a35" };

  function fmt(n) { return Math.round(n).toLocaleString("pt-BR"); }
  function esp(ctx, px) { if ("letterSpacing" in ctx) ctx.letterSpacing = px + "px"; }

  function carregarFontes() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var lista = ["900 80px Cinzel", "700 40px Cinzel", "italic 500 40px 'Cormorant Garamond'", "700 40px 'Cormorant Garamond'", "italic 700 40px 'Cormorant Garamond'"];
    var p = Promise.all(lista.map(function (f) { return document.fonts.load(f).catch(function () {}); }));
    return Promise.race([p, new Promise(function (r) { setTimeout(r, 2500); })]);
  }

  function centro(ctx, txt, y, fonte, cor, e) {
    ctx.font = fonte; ctx.fillStyle = cor; ctx.textAlign = "center"; esp(ctx, e || 0);
    ctx.fillText(txt, W / 2, y); esp(ctx, 0);
  }
  // fonte que cabe na largura
  function caber(ctx, txt, peso, max, familia, larg) {
    var t = max;
    ctx.font = peso + " " + t + "px " + familia;
    while (t > 24 && ctx.measureText(txt).width > larg) { t -= 2; ctx.font = peso + " " + t + "px " + familia; }
    return ctx.font;
  }
  // quebra em linhas; corta com reticências depois de maxLinhas
  function quebrar(ctx, txt, larg, maxLinhas) {
    var pal = txt.split(/\s+/), linhas = [], at = "";
    for (var i = 0; i < pal.length; i++) {
      var tenta = at ? at + " " + pal[i] : pal[i];
      if (ctx.measureText(tenta).width <= larg || !at) at = tenta;
      else { linhas.push(at); at = pal[i]; }
    }
    if (at) linhas.push(at);
    if (linhas.length > maxLinhas) {
      linhas = linhas.slice(0, maxLinhas);
      var u = linhas[maxLinhas - 1];
      while (u.length > 1 && ctx.measureText(u + "…").width > larg) u = u.slice(0, -1);
      linhas[maxLinhas - 1] = u.replace(/\s+$/, "") + "…";
    }
    return linhas;
  }
  function ouro(ctx, y0, y1) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, "#fff6d8"); g.addColorStop(.45, "#e9c77e"); g.addColorStop(1, "#b98a3e");
    return g;
  }
  function retRedondo(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function desenhar(R, link) {
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var ctx = cv.getContext("2d");

    // veludo
    var g = ctx.createLinearGradient(0, 0, W * .3, H);
    g.addColorStop(0, "#4a1240"); g.addColorStop(.45, "#2a0b2c"); g.addColorStop(1, "#16051a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var r = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 900);
    r.addColorStop(0, "rgba(255,255,255,.10)"); r.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
    var r2 = ctx.createRadialGradient(W / 2, H + 200, 0, W / 2, H + 200, 1100);
    r2.addColorStop(0, "rgba(255,143,189,.22)"); r2.addColorStop(1, "rgba(255,143,189,0)");
    ctx.fillStyle = r2; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.035)";
    for (var y = 40; y < H; y += 80) for (var x = (y / 80 % 2) * 40; x < W; x += 80) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -9, 18, 18); ctx.restore();
    }
    var gl = ["˚", "₊", "⊹", "♡", "✧", "⋆"], cores = ["#f7b8d2", "#e9c77e", "#d6c3ff"], seed = 11;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 40; i++) {
      ctx.globalAlpha = .25 + rnd() * .5;
      ctx.font = (18 + rnd() * 34).toFixed(0) + "px " + SIMB; ctx.fillStyle = cores[i % 3]; ctx.textAlign = "center";
      ctx.fillText(gl[i % gl.length], 60 + rnd() * (W - 120), 60 + rnd() * (H - 120));
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(233,199,126,.75)"; ctx.lineWidth = 3; ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = "rgba(233,199,126,.35)"; ctx.lineWidth = 2; ctx.strokeRect(64, 64, W - 128, H - 128);
    ctx.font = "40px " + SIMB; ctx.fillStyle = "#e9c77e"; ctx.textAlign = "center";
    ctx.fillText("✦", 56, 70); ctx.fillText("✦", W - 56, 70); ctx.fillText("✦", 56, H - 42); ctx.fillText("✦", W - 56, H - 42);

    // cabeçalho
    centro(ctx, "⋅˚₊‧ ୨୧ ‧₊˚ ⋅", 170, "48px " + SIMB, "#f7b8d2", 4);
    ctx.save(); ctx.shadowColor = "rgba(255,143,189,.5)"; ctx.shadowBlur = 36;
    centro(ctx, "QUIZ DO", 285, "900 104px " + TIT, ouro(ctx, 200, 290), 8);
    centro(ctx, "CONSELHO", 400, "900 116px " + TIT, ouro(ctx, 310, 405), 8);
    ctx.restore();
    centro(ctx, "SENTENÇA DO CONSELHEIRO", 470, "700 30px " + TIT, "#e9c77e", 6);

    // pergaminho
    var px = 110, py = 560, pw = W - 220, ph = 1170;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
    var pg = ctx.createLinearGradient(0, py, 0, py + ph);
    pg.addColorStop(0, "#fbf4e4"); pg.addColorStop(1, "#ead7b4");
    ctx.fillStyle = pg; retRedondo(ctx, px, py, pw, ph, 20); ctx.fill(); ctx.restore();
    var rg = ctx.createRadialGradient(px + pw * .15, py + 80, 10, px + pw * .15, py + 80, 520);
    rg.addColorStop(0, "rgba(255,250,240,.8)"); rg.addColorStop(1, "rgba(255,250,240,0)");
    ctx.fillStyle = rg; retRedondo(ctx, px, py, pw, ph, 20); ctx.fill();
    ctx.strokeStyle = "#b98a3e"; ctx.lineWidth = 3; retRedondo(ctx, px + 20, py + 20, pw - 40, ph - 40, 10); ctx.stroke();
    ctx.strokeStyle = "rgba(185,138,62,.5)"; ctx.lineWidth = 2; retRedondo(ctx, px + 30, py + 30, pw - 60, ph - 60, 8); ctx.stroke();

    // lacre
    var lx = W / 2, ly = py;
    var lg = ctx.createRadialGradient(lx - 14, ly - 16, 4, lx, ly, 56);
    lg.addColorStop(0, "#e05a84"); lg.addColorStop(.6, "#b02a55"); lg.addColorStop(1, "#6d1031");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 54, 0, Math.PI * 2); ctx.fill();
    ctx.setLineDash([6, 6]); ctx.strokeStyle = "rgba(255,217,230,.45)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lx, ly, 42, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    centro(ctx, "♡", ly + 20, "56px " + SIMB, "#ffd9e6");

    var larg = pw - 140, tinta = "#3b1233", tinta2 = "#6e3a5f", lacre = "#b02a55";
    // nome
    ctx.fillStyle = tinta; ctx.textAlign = "center";
    ctx.font = caber(ctx, R.nome, "700", 70, TXT, larg); ctx.fillText(R.nome, W / 2, py + 150);
    // título
    // título: diminui a fonte até caber em 2 linhas
    var tam = 58, usado = 58, tl;
    do { ctx.font = "900 " + tam + "px " + TIT; esp(ctx, 2); tl = quebrar(ctx, R.titulo.toUpperCase(), larg, 99); usado = tam; tam -= 4; } while (tl.length > 2 && tam >= 38);
    tl = tl.slice(0, 2);
    var ty = py + 235;
    tl.forEach(function (l) { ctx.fillStyle = lacre; ctx.fillText(l, W / 2, ty); ty += usado + 14; });
    esp(ctx, 0);
    centro(ctx, R.legenda, ty + 4, "italic 500 40px " + TXT, tinta2);
    // pontos
    var yPts = ty + 170;
    centro(ctx, fmt(R.pontos), yPts, "900 170px " + TIT, lacre, 4);
    centro(ctx, "PONTOS · " + R.acertos + " DE " + R.total + " ACERTOS", yPts + 56, "700 32px " + TIT, tinta2, 4);
    // grade
    var q = 58, gap = 14, gx = (W - (R.grade.length * q + (R.grade.length - 1) * gap)) / 2, gy = yPts + 92;
    R.grade.forEach(function (s, k) {
      ctx.fillStyle = COR_GRADE[s] || "#3b2a35"; retRedondo(ctx, gx + k * (q + gap), gy, q, q, 10); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 2; ctx.stroke();
    });
    // destaques
    var dy = gy + q + 70, limite = py + ph - 50;
    ctx.strokeStyle = "rgba(185,138,62,.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px + 90, dy - 44); ctx.lineTo(px + pw - 90, dy - 44); ctx.stroke();
    R.destaques.forEach(function (d) {
      if (dy + 40 > limite) return;
      centro(ctx, d.rotulo.toUpperCase(), dy, "700 26px " + TIT, d.tipo === "pior" ? lacre : "#8a5a1e", 4);
      ctx.font = "italic 700 38px " + TXT; ctx.fillStyle = tinta; ctx.textAlign = "center";
      var ls = quebrar(ctx, d.texto, larg, 2), ly2 = dy + 48;
      ls.forEach(function (l) { if (ly2 < limite + 10) ctx.fillText(l, W / 2, ly2); ly2 += 42; });
      dy = ly2 + 22;
    });

    // rodapé
    centro(ctx, "quem conhece o conselho? jogue também", 1792, "italic 500 40px " + TXT, "rgba(248,239,220,.9)");
    ctx.font = caber(ctx, link.replace(/^https?:\/\//, ""), "700", 32, TIT, W - 220);
    ctx.fillStyle = "#e9c77e"; ctx.textAlign = "center"; ctx.fillText(link.replace(/^https?:\/\//, ""), W / 2, 1846);
    return cv;
  }

  function gerar(R, link) {
    return carregarFontes().then(function () {
      var cv = desenhar(R, link);
      return new Promise(function (ok, erro) {
        cv.toBlob(function (b) {
          if (!b) return erro(new Error("toBlob vazio"));
          ok({ blob: b, url: URL.createObjectURL(b) });
        }, "image/png");
      });
    });
  }
  window.QuizCard = { gerar: gerar, desenhar: desenhar };
})();
