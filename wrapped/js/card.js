/* Ata de encerramento em PNG 1080x1920, desenhada em Canvas 2D (nada sai da máquina). */
(function () {
  "use strict";
  var W = 1080, H = 1920;
  var TIT = '"Cinzel", "Palatino Linotype", "Book Antiqua", Georgia, serif';
  var TXT = '"Cormorant Garamond", "Palatino Linotype", "Book Antiqua", Georgia, serif';
  var SIMB = '"Segoe UI Symbol", "Noto Sans Symbols 2", "Nirmala UI", "Kalinga", sans-serif';

  function fmt(n) { return Math.round(n).toLocaleString("pt-BR"); }

  function carregarFontes() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var lista = ["900 80px Cinzel", "700 40px Cinzel", "500 40px Cinzel", "italic 500 40px 'Cormorant Garamond'", "700 40px 'Cormorant Garamond'"];
    var p = Promise.all(lista.map(function (f) { return document.fonts.load(f).catch(function () {}); }));
    var limite = new Promise(function (r) { setTimeout(r, 2500); });
    return Promise.race([p, limite]);
  }

  function centro(ctx, txt, y, fonte, cor, esp) {
    ctx.font = fonte; ctx.fillStyle = cor; ctx.textAlign = "center";
    if (esp && "letterSpacing" in ctx) { ctx.letterSpacing = esp + "px"; }
    ctx.fillText(txt, W / 2, y);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  }
  function ouro(ctx, y0, y1) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, "#fff6d8"); g.addColorStop(.45, "#e9c77e"); g.addColorStop(1, "#b98a3e");
    return g;
  }
  function linhaOrn(ctx, y, cor) {
    ctx.strokeStyle = cor; ctx.lineWidth = 2;
    var g = ctx.createLinearGradient(160, 0, 920, 0);
    g.addColorStop(0, "transparent"); g.addColorStop(.5, cor); g.addColorStop(1, "transparent");
    ctx.strokeStyle = g;
    ctx.beginPath(); ctx.moveTo(160, y); ctx.lineTo(470, y); ctx.moveTo(610, y); ctx.lineTo(920, y); ctx.stroke();
    centro(ctx, "⊹ ♡ ⊹", y + 12, "34px " + SIMB, "#f7b8d2");
  }

  function desenhar(D) {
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
    // damasco discreto
    ctx.fillStyle = "rgba(255,255,255,.035)";
    for (var y = 40; y < H; y += 80) for (var x = (y / 80 % 2) * 40; x < W; x += 80) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -9, 18, 18); ctx.restore();
    }
    // brilhos
    var gl = ["˚", "₊", "⊹", "♡", "✧", "⋆"], cores = ["#f7b8d2", "#e9c77e", "#d6c3ff"];
    var seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 46; i++) {
      ctx.globalAlpha = .25 + rnd() * .5;
      ctx.font = (18 + rnd() * 34).toFixed(0) + "px " + SIMB;
      ctx.fillStyle = cores[i % 3]; ctx.textAlign = "center";
      ctx.fillText(gl[i % gl.length], 60 + rnd() * (W - 120), 60 + rnd() * (H - 120));
    }
    ctx.globalAlpha = 1;

    // moldura dupla
    ctx.strokeStyle = "rgba(233,199,126,.75)"; ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = "rgba(233,199,126,.35)"; ctx.lineWidth = 2;
    ctx.strokeRect(64, 64, W - 128, H - 128);
    ["✦"].forEach(function (c) {
      ctx.font = "40px " + SIMB; ctx.fillStyle = "#e9c77e"; ctx.textAlign = "center";
      ctx.fillText(c, 56, 70); ctx.fillText(c, W - 56, 70); ctx.fillText(c, 56, H - 42); ctx.fillText(c, W - 56, H - 42);
    });

    // cabeçalho
    centro(ctx, D.enfeite_esq, 190, "52px " + SIMB, "#f7b8d2", 4);
    ctx.save();
    ctx.shadowColor = "rgba(255,143,189,.5)"; ctx.shadowBlur = 40;
    centro(ctx, D.titulo, 330, "900 150px " + TIT, ouro(ctx, 200, 340), 10);
    ctx.restore();
    centro(ctx, D.enfeite_dir, 420, "52px " + SIMB, "#f7b8d2", 4);
    centro(ctx, "ATA DE ENCERRAMENTO · WRAPPED 2026", 500, "700 30px " + TIT, "#e9c77e", 5);
    centro(ctx, "sessões de " + D.periodo.de + " a " + D.periodo.ate, 556, "italic 500 40px " + TXT, "rgba(248,239,220,.85)");

    // números (2x2)
    var nums = [
      [fmt(D.total), "MENSAGENS"],
      [D.dias_ativos + "/" + D.periodo.dias, "DIAS COM SESSÃO"],
      [fmt(D.recorde.msgs), "RECORDE · " + D.recorde.dia.slice(0, 5)],
      [fmt(D.tipos.audio), "ÁUDIOS"]
    ];
    nums.forEach(function (n, i) {
      var cx = i % 2 === 0 ? 300 : 780, cy = 680 + Math.floor(i / 2) * 200;
      ctx.fillStyle = "rgba(0,0,0,.22)";
      ctx.strokeStyle = "rgba(233,199,126,.4)"; ctx.lineWidth = 2;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(cx - 215, cy - 70, 430, 175, 22); ctx.fill(); ctx.stroke(); }
      ctx.textAlign = "center";
      ctx.font = "900 84px " + TIT; ctx.fillStyle = ouro(ctx, cy - 30, cy + 40);
      ctx.fillText(n[0], cx, cy + 30);
      ctx.font = "700 24px " + TIT; ctx.fillStyle = "#f7b8d2";
      if ("letterSpacing" in ctx) ctx.letterSpacing = "4px";
      ctx.fillText(n[1], cx, cy + 78);
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    });

    linhaOrn(ctx, 1120, "#e9c77e");

    // cadeiras
    centro(ctx, "AS CADEIRAS DO CONSELHO", 1200, "700 32px " + TIT, "#e9c77e", 6);
    var lista = D.pessoas.slice().sort(function (a, b) { return b.msgs - a.msgs; });
    var max = lista[0].msgs, rom = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
    var tituloDe = {};
    D.decretos.forEach(function (d) { tituloDe[d.nome] = d.premios[0]; });
    lista.forEach(function (p, i) {
      var y = 1262 + i * 70;
      ctx.textAlign = "left";
      ctx.font = "900 30px " + TIT; ctx.fillStyle = "#e9c77e"; ctx.fillText(rom[i], 150, y);
      ctx.font = "700 40px " + TXT; ctx.fillStyle = "#fff1c9"; ctx.fillText(p.nome + (i === 0 ? "  ♛" : ""), 230, y);
      var tp = tituloDe[p.nome];
      ctx.font = "italic 500 28px " + TXT; ctx.fillStyle = "rgba(247,184,210,.9)";
      ctx.fillText(tp ? tp.titulo : "", 230, y + 33);
      ctx.textAlign = "right"; ctx.font = "700 32px " + TIT; ctx.fillStyle = "#f8efdc";
      ctx.fillText(fmt(p.msgs), 930, y);
      ctx.fillStyle = "rgba(255,255,255,.10)"; ctx.fillRect(700, y + 14, 230, 6);
      ctx.fillStyle = "#e9c77e"; ctx.fillRect(700, y + 14, 230 * p.msgs / max, 6);
    });

    // rodapé com destaques
    var hp = D.horas.indexOf(Math.max.apply(null, D.horas));
    var sm = D.semana_media_seg0, dp = sm.indexOf(Math.max.apply(null, sm));
    var dias = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
    centro(ctx, "Maior KKKK: " + D.maior_kkk.n + " letras K, por " + D.maior_kkk.a, 1760, "italic 700 38px " + TXT, "#fff1c9");
    centro(ctx, "pico às " + hp + "h · " + dias[dp] + " é o dia mais agitado", 1810, "italic 500 34px " + TXT, "rgba(248,239,220,.8)");

    // lacre
    var lx = W / 2, ly = 1052;
    var lg = ctx.createRadialGradient(lx - 14, ly - 16, 4, lx, ly, 48);
    lg.addColorStop(0, "#e05a84"); lg.addColorStop(.6, "#b02a55"); lg.addColorStop(1, "#6d1031");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 46, 0, Math.PI * 2); ctx.fill();
    ctx.setLineDash([6, 6]); ctx.strokeStyle = "rgba(255,217,230,.45)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lx, ly, 36, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    centro(ctx, "♡", ly + 17, "48px " + SIMB, "#ffd9e6");
    return cv;
  }

  function gerar(D) {
    return carregarFontes().then(function () {
      var cv = desenhar(D);
      var dataURL = cv.toDataURL("image/png");
      return new Promise(function (ok, erro) {
        cv.toBlob(function (b) {
          if (!b) return erro(new Error("toBlob vazio"));
          ok({ blob: b, url: URL.createObjectURL(b), dataURL: dataURL });
        }, "image/png");
      });
    });
  }
  window.ConselhoCard = { gerar: gerar, desenhar: desenhar };
})();
