/* Profecias 2027 em PNG 1080x1920, desenhadas em Canvas 2D (nada sai do aparelho). */
(function () {
  "use strict";
  var W = 1080, H = 1920;
  var TIT = '"Instrument Serif", "Didot", Georgia, serif';
  var MONO = '"Space Mono", ui-monospace, Consolas, monospace';
  var SIMB = '"Segoe UI Symbol", "Noto Sans Symbols 2", "Apple Symbols", "Nirmala UI", "Kalinga", sans-serif';

  function carregarFontes() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var lista = ["80px 'Instrument Serif'", "italic 80px 'Instrument Serif'", "700 30px 'Space Mono'", "400 30px 'Space Mono'"];
    var p = Promise.all(lista.map(function (f) { return document.fonts.load(f).catch(function () {}); }));
    return Promise.race([p, new Promise(function (r) { setTimeout(r, 2500); })]);
  }
  function texto(ctx, t, x, y, fonte, cor, alin, esp) {
    ctx.font = fonte; ctx.fillStyle = cor; ctx.textAlign = alin || "center";
    if ("letterSpacing" in ctx) ctx.letterSpacing = (esp || 0) + "px";
    ctx.fillText(t, x, y);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  }
  function encaixar(ctx, t, fonte, max) { // reduz a fonte até caber
    var m = /(\d+)px/.exec(fonte), tam = +m[1];
    ctx.font = fonte;
    while (ctx.measureText(t).width > max && tam > 18) { tam -= 1; ctx.font = fonte.replace(/\d+px/, tam + "px"); }
    return ctx.font;
  }
  function laco(ctx, cx, cy, s) {
    ctx.save(); ctx.translate(cx - 60 * s, cy - 40 * s); ctx.scale(s, s);
    var g = ctx.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, "#ffc6e3"); g.addColorStop(1, "#ff7fbf");
    ctx.fillStyle = g; ctx.strokeStyle = "#c94d8c"; ctx.lineWidth = 2.5; ctx.lineJoin = "round";
    var formas = [
      "M60 36 C44 10 12 6 8 22 C4 38 30 50 60 40Z", "M60 36 C76 10 108 6 112 22 C116 38 90 50 60 40Z",
      "M55 42 L38 76 L48 72 L52 78 L60 46Z", "M65 42 L82 76 L72 72 L68 78 L60 46Z"];
    formas.forEach(function (d) { var p = new Path2D(d); ctx.fill(p); ctx.stroke(p); });
    ctx.beginPath(); ctx.ellipse(60, 38, 9, 8, 0, 0, Math.PI * 2); ctx.fillStyle = "#ff9ccf"; ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function desenhar(D) {
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var ctx = cv.getContext("2d");

    // céu
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#060a1c"); g.addColorStop(.6, "#121a45"); g.addColorStop(1, "#1d1650");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var r = ctx.createRadialGradient(W / 2, H + 150, 0, W / 2, H + 150, 1100);
    r.addColorStop(0, "rgba(255,156,207,.25)"); r.addColorStop(1, "rgba(255,156,207,0)");
    ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
    // estrelas fixas (sem aleatório, para a imagem sair sempre igual)
    var semente = 7;
    function rnd() { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }
    for (var i = 0; i < 260; i++) {
      ctx.fillStyle = ["#ffffff", "#e4e8f7", "#c6b8ff", "#8ff0d2"][i % 4];
      ctx.globalAlpha = .25 + rnd() * .65;
      ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, .6 + rnd() * 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // roda
    ctx.save(); ctx.globalAlpha = .12; ctx.strokeStyle = "#c6b8ff"; ctx.lineWidth = 2;
    [700, 600, 470].forEach(function (rr) { ctx.beginPath(); ctx.arc(W / 2, 1060, rr, 0, Math.PI * 2); ctx.stroke(); });
    for (var k = 0; k < 12; k++) { var a = k * Math.PI / 6; ctx.beginPath(); ctx.moveTo(W / 2 + 470 * Math.cos(a), 1060 + 470 * Math.sin(a)); ctx.lineTo(W / 2 + 700 * Math.cos(a), 1060 + 700 * Math.sin(a)); ctx.stroke(); }
    ctx.restore();

    // moldura
    ctx.strokeStyle = "rgba(228,232,247,.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(46, 46, W - 92, H - 92, 34) : ctx.rect(46, 46, W - 92, H - 92); ctx.stroke();

    // topo
    laco(ctx, W / 2, 118, 1.15);
    texto(ctx, D.enfeite_esq + " " + D.titulo + " " + D.enfeite_dir, W / 2, 232, "italic 52px " + TIT + ", " + SIMB, "#ffffff");
    texto(ctx, "PROFECIAS DO ORÁCULO", W / 2, 300, "700 30px " + MONO, "#8ff0d2", "center", 9);
    var gr = ctx.createLinearGradient(0, 320, 0, 470);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#ffc6e3");
    texto(ctx, "2027", W / 2, 462, "190px " + TIT, gr);

    // cartas
    var y0 = 560, alt = 152, cartas = D.cartas;
    cartas.forEach(function (c, i) {
      var y = y0 + i * alt;
      ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.strokeStyle = "rgba(228,232,247,.22)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(96, y, W - 192, alt - 22, 22) : ctx.rect(96, y, W - 192, alt - 22); ctx.fill(); ctx.stroke();
      // símbolo em arco
      ctx.fillStyle = "#e3dcfb"; ctx.beginPath(); ctx.arc(170, y + 65, 44, 0, Math.PI * 2); ctx.fill();
      texto(ctx, c.simbolo, 170, y + 82, "46px " + SIMB, "#191c48");
      texto(ctx, c.nome, 238, y + 58, encaixar(ctx, c.nome, "italic 46px " + TIT, 400), "#ffffff", "left");
      texto(ctx, (c.numeral + " · " + c.carta).toUpperCase(), W - 130, y + 52, "700 21px " + MONO, "#ff9ccf", "right", 3);
      texto(ctx, c.curta, 238, y + 104, encaixar(ctx, c.curta, "28px " + MONO, W - 238 - 130), "#e4e8f7", "left");
    });

    // rodapé
    var yr = y0 + cartas.length * alt + 34;
    var ap = D.aproximar[0];
    texto(ctx, "DUPLA DE 2027", W / 2, yr, "700 24px " + MONO, "#8ff0d2", "center", 7);
    texto(ctx, ap.a + " ୨୧ " + ap.b, W / 2, yr + 62, "italic 56px " + TIT + ", " + SIMB, "#ffffff");
    texto(ctx, "previsão de zoeira · números reais de " + D.periodo.de + " a " + D.periodo.ate, W / 2, H - 92, "22px " + MONO, "rgba(228,232,247,.7)");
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
  window.OraculoCard = { gerar: gerar, desenhar: desenhar };
})();
