/* ⋅˚₊‧ ୨୧ ‧₊˚ ⋅ conselho ⊹₊˚⊹♡ · Previsão 2027 · motor das telas (stories) */
(function () {
  "use strict";
  var D = window.PREVISAO;
  var Q = new URLSearchParams(location.search);
  var FOTO = Q.get("foto") === "1";
  var palco = document.getElementById("palco");
  if (!D) { document.getElementById("erroDados").hidden = false; return; }
  if (FOTO) palco.classList.add("foto");
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- utilidades ----------
  function fmt(n) { return Math.round(n).toLocaleString("pt-BR"); }
  function pc(x) { var s = (Math.round(x * 1000) / 10).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); return s + "%"; }
  function v2(x) { return x.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pts(x) { var d = Math.round(x * 1000) / 10; return (d > 0 ? "+" : d < 0 ? "−" : "") + Math.abs(d).toLocaleString("pt-BR", { minimumFractionDigits: 1 }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nome(n) { return '<span class="nome">' + esc(n) + "</span>"; }
  function ddmm(d) { return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2); }
  var ROMANO = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
  function laco(cls) { return '<span class="' + cls + '"><svg viewBox="0 0 120 80"><use href="#laco"/></svg></span>'; }
  function cantos() { return '<span class="estrela-canto c1">✦</span><span class="estrela-canto c2">✦</span><span class="estrela-canto c3">✧</span><span class="estrela-canto c4">✧</span>'; }
  function selo(txt) { return '<div class="selo"><span class="orn">୨୧</span> ' + txt + ' <span class="orn">୨୧</span></div>'; }
  function contador(n) { return '<span class="cont" data-n="' + n + '">' + (FOTO ? fmt(n) : "0") + "</span>"; }

  // datas das janelas (primeiras e últimas duas semanas)
  function data(br) { var p = br.split("/"); return new Date(+p[2], +p[1] - 1, +p[0]); }
  var d0 = data(D.periodo.de), d1 = data(D.periodo.ate);
  var j0 = new Date(d0.getTime() + 13 * 864e5), j1 = new Date(d1.getTime() - 13 * 864e5);
  var meio = new Date(D.meio + "T00:00:00"), vespera = new Date(meio.getTime() - 864e5);
  var trono = D.trono; // já ordenado pelas últimas duas semanas
  var subiu = trono.slice().sort(function (a, b) { return (b.fim - b.ini) - (a.fim - a.ini); });
  var rei = trono[0], caido = subiu[subiu.length - 1];
  var posCaido = trono.indexOf(caido) + 1;

  // ---------- telas ----------
  var T = [];
  function tela(tipo, dur, html, extra) { T.push({ tipo: tipo, dur: dur, html: html, revela: extra && extra.revela }); }

  // 0 capa
  tela("noite", 7000, function () {
    return '<div class="capa">' +
      '<div class="orn-top">' + esc(D.enfeite_esq) + '</div>' +
      '<h1 class="nome-grupo">' + esc(D.titulo) + '</h1>' +
      '<div class="orn-bot">' + esc(D.enfeite_dir) + '</div>' +
      '<div class="bola"><div class="esfera"></div><div class="base"></div>' + laco("laco-bola") + '</div>' +
      '<div class="ano">PREVISÃO</div><div class="ano2">2027</div>' +
      '<p class="sub">O oráculo leu <span class="num">' + fmt(D.total) + '</span> mensagens e viu o que vem por aí.</p>' +
      '<div class="dica-toque">TOQUE PARA CONSULTAR</div></div>';
  });

  // 1 como o oráculo leu
  tela("carta", 10000, function () {
    return laco("laco-topo") + cantos() + selo("O método") +
      '<h2 class="titulo">Como o oráculo <em>leu</em> vocês</h2>' +
      '<div class="trio">' +
      '<div><span class="num">' + fmt(D.total) + '</span><span>mensagens, de ' + D.periodo.de.slice(0, 5) + ' a ' + D.periodo.ate.slice(0, 5) + '</span></div>' +
      '<div><span class="num">' + fmt(D.respostas) + '</span><span>respostas: alguém falou e outro respondeu em até 3 minutos</span></div>' +
      '<div><span class="num">' + fmt(D.mencoes) + '</span><span>menções com @</span></div>' +
      '</div>' +
      '<p class="txt">Comparou o começo (até ' + ddmm(vespera) + ') com o fim. <b>Afinidade</b> é o quanto uma dupla se responde além do que o volume de cada um explica.</p>' +
      '<div class="regua"><div class="faixa"><i style="left:40%"></i></div><div class="rot"><span>0,6 · se ignoram</span><span>1,0 · normal</span><span>1,6 · grudados</span></div></div>' +
      '<p class="mini">As profecias são zoeira. Os porquês são números de verdade.</p>';
  });

  // 2 a balança do poder
  tela("noite", 10000, function () {
    var max = 0.26;
    var linhas = trono.map(function (p, i) {
      var a = p.ini / max * 100, b = p.fim / max * 100, up = p.fim >= p.ini;
      var l = Math.min(a, b), w = Math.abs(b - a);
      return '<div class="linha" style="transition-delay:' + (i * 90) + 'ms" title="' + esc(p.nome) + ': ' + pc(p.ini) + ' no começo, ' + pc(p.fim) + ' no fim">' +
        '<span class="nm">' + esc(p.nome) + '</span>' +
        '<span class="trilho"><span class="seg ' + (up ? "sobe" : "cai") + '" style="left:' + l.toFixed(1) + '%;width:' + w.toFixed(1) + '%"></span>' +
        '<span class="ponto ini" style="left:' + a.toFixed(1) + '%"></span><span class="ponto fim" style="left:' + b.toFixed(1) + '%"></span></span>' +
        '<span class="vl">' + pc(p.fim) + '<small class="' + (up ? "up" : "dn") + '">' + pts(p.fim - p.ini) + ' pts</small></span></div>';
    }).join("");
    return cantos() + selo("Sinal I") +
      '<h2 class="titulo">A balança do poder <em>virou</em></h2>' +
      '<p class="sub">fatia de cada um nas mensagens do grupo</p>' +
      '<div class="balanca">' + linhas + '</div>' +
      '<div class="legenda"><span><i class="lg-ini"></i>' + ddmm(d0) + ' a ' + ddmm(j0) + '</span><span><i class="lg-fim"></i>' + ddmm(j1) + ' a ' + ddmm(d1) + '</span><span><i class="lg-sobe"></i>subiu</span><span><i class="lg-cai"></i>caiu</span></div>';
  });

  // 3 profecia do trono
  tela("carta", 9000, function () {
    return laco("laco-topo") + cantos() + selo("Profecia I") +
      '<h2 class="titulo">Em 2027 o trono <em>troca de dono</em></h2>' +
      '<div class="duelo">' +
      '<div class="sobe"><div class="ic">☀\uFE0E</div><div class="quem">' + esc(rei.nome) + '</div><div class="verbo">sobe ao trono</div><div class="de">de ' + pc(rei.ini) + '<br>para ' + pc(rei.fim) + '</div></div>' +
      '<div class="cai"><div class="ic">♛\uFE0E</div><div class="quem">' + esc(caido.nome) + '</div><div class="verbo">cai do trono</div><div class="de">de ' + pc(caido.ini) + '<br>para ' + pc(caido.fim) + '</div></div>' +
      '</div>' +
      '<p class="txt">Nas últimas duas semanas, ' + nome(rei.nome) + ' já foi quem mais falou. ' + nome(caido.nome) + ', dono de quase um quarto do grupo em outubro, caiu para o ' + posCaido + 'º lugar.</p>' +
      '<p class="mini">fatia das mensagens: primeiras duas semanas e últimas duas semanas</p>';
  }, { revela: true });

  // 4 mapa de quem gruda em quem
  tela("noite", 10000, function () {
    var nomes = trono.map(function (p) { return p.nome; });
    var ordem = ["gAbriel", "ViadoGuss", "sexowrld", "oi sou nico dema", "nicaogalo", "gustv", "bielzepam"].filter(function (n) { return nomes.indexOf(n) >= 0; });
    nomes.forEach(function (n) { if (ordem.indexOf(n) < 0) ordem.push(n); });
    var cx = 160, cy = 142, R = 94, pos = {};
    ordem.forEach(function (n, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / ordem.length; pos[n] = [cx + R * Math.cos(a), cy + R * Math.sin(a), a]; });
    var lim = 1.15;
    var ar = D.conexoes.filter(function (c) { return c.ind >= lim; }).sort(function (a, b) { return a.ind - b.ind; }).map(function (c) {
      var p = pos[c.a], q = pos[c.b], w = 1.2 + (c.ind - lim) / (1.65 - lim) * 6;
      var cor = c.tend >= 0.1 ? "var(--menta)" : c.tend <= -0.1 ? "var(--rosa)" : "var(--prata2)";
      var dash = c.tend <= -0.1 ? ' stroke-dasharray="6 5"' : "";
      return '<line class="aresta" x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="' + cor + '" stroke-width="' + w.toFixed(1) + '"' + dash + '><title>' + esc(c.a + " e " + c.b + ": afinidade " + v2(c.ind)) + '</title></line>';
    }).join("");
    var top = D.conexoes[0];
    var mid = [(pos[top.a][0] + pos[top.b][0]) / 2, (pos[top.a][1] + pos[top.b][1]) / 2];
    var nos = ordem.map(function (n) {
      var p = pos[n], ca = Math.cos(p[2]), sa = Math.sin(p[2]);
      var tx, ty, anc;
      if (sa > 0.3) { tx = p[0]; ty = p[1] + 21; anc = "middle"; }
      else if (sa < -0.3) { tx = p[0]; ty = p[1] - 12; anc = "middle"; }
      else { tx = p[0] + ca * 12; ty = p[1] + 4; anc = ca > 0 ? "start" : "end"; }
      return '<g class="no"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="6"/><text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="' + anc + '">' + esc(n) + '</text></g>';
    }).join("");
    return cantos() + selo("Sinal II") +
      '<h2 class="titulo">Quem <em>gruda</em> em quem</h2>' +
      '<div class="mapa"><svg viewBox="0 0 320 290" role="img" aria-label="Mapa das duplas com mais afinidade">' + ar +
      '<text class="rotulo-aresta" x="' + mid[0].toFixed(1) + '" y="' + (mid[1] - 6).toFixed(1) + '" text-anchor="middle">' + v2(top.ind) + '</text>' + nos + '</svg></div>' +
      '<div class="legenda"><span><i class="lg-sobe"></i>afinidade subindo</span><span><i class="lg-cai"></i>caindo</span><span><i class="lg-estavel"></i>estável</span></div>' +
      '<p class="mini">Só aparecem as duplas com afinidade acima de ' + v2(lim) + '. Quanto mais grossa a linha, mais um responde o outro.</p>';
  });

  function itemPar(p, corte) {
    return '<div class="par-item"><span class="ind">' + v2(p.h2) + '</span><div class="dupla-nomes">' + esc(p.a) + (corte ? '<span class="corte">✂</span>' : '<span class="orn">୨୧</span>') + esc(p.b) + '</div>' +
      '<div class="fr">' + esc(p.frase) + '</div><div class="pv">' + esc(p.prev) + '</div></div>';
  }
  function atraso(html) { var i = 0; return html.replace(/class="par-item"/g, function (m) { return m + ' style="transition-delay:' + (i++ * 160) + 'ms"'; }); }

  // 5 vão se aproximar
  tela("carta", 13000, function () {
    return laco("laco-topo") + cantos() + selo("Profecia II") +
      '<h2 class="titulo">Vão se <em>aproximar</em></h2>' +
      atraso('<div class="pares">' + D.aproximar.map(function (p) { return itemPar(p, false); }).join("") + '</div>') +
      '<p class="mini">o número no canto é a afinidade de agora</p>';
  }, { revela: true });

  // 6 vão se afastar
  tela("noite", 12000, function () {
    return cantos() + selo("Profecia III") +
      '<h2 class="titulo">Vão se <em>afastar</em></h2>' +
      atraso('<div class="pares">' + D.afastar.map(function (p) { return itemPar(p, true); }).join("") + '</div>') +
      '<p class="mini">o número no canto é a afinidade de agora</p>';
  });

  // 7 duplas: a inseparável e a química
  tela("carta", 11000, function () {
    var d = D.dupla, q = D.quimica;
    return laco("laco-topo") + cantos() + selo("Profecia IV") +
      '<h2 class="titulo">As duplas que <em>ficam</em></h2>' +
      '<div class="medalhoes">' +
      '<div class="medalhao"><div class="disco"><span>∞</span></div><div><h3>A inseparável</h3><div class="quem">' + esc(d.a) + ' ୨୧ ' + esc(d.b) + '</div>' +
      '<p><span class="num">' + fmt(d.resp) + '</span> respostas, mais que qualquer outra dupla. Marcaram um ao outro ' + d.a_marca_b + ' e ' + d.b_marca_a + ' vezes.</p>' +
      '<p class="pv">2027: seguem dividindo o grupo como quem divide apartamento. Um fala, o outro responde.</p></div></div>' +
      '<div class="medalhao"><div class="disco"><span>✧</span></div><div><h3>A melhor química</h3><div class="quem">' + esc(q.a) + ' ୨୧ ' + esc(q.b) + '</div>' +
      '<p>Afinidade de <span class="num">' + v2(q.ind) + '</span>, a maior do grupo. Um responde o outro em ' + q.seg + ' segundos.</p>' +
      '<p class="pv">2027: gustv pode sumir, mas quando aparecer vai ser para falar com nicaogalo.</p></div></div>' +
      '</div>';
  });

  // 8 os desconhecidos
  tela("noite", 10000, function () {
    var e = D.estranhos;
    return cantos() + selo("Profecia V") +
      '<h2 class="titulo">Os <em>desconhecidos</em> de 2027</h2>' +
      '<p class="sub">dividem um grupo, mas não uma conversa</p>' +
      atraso('<div class="pares">' +
        '<div class="par-item"><span class="ind">' + v2(e[0].ind) + '</span><div class="dupla-nomes">' + esc(e[0].a) + '<span class="corte">·</span>' + esc(e[0].b) + '</div>' +
        '<div class="fr">A menor afinidade do grupo. Em 65 dias, ' + e[0].ma + ' e ' + e[0].mb + ' menções um ao outro.</div><div class="pv">Em 2027 vão se apresentar formalmente. “Prazer, ' + esc(e[0].b) + '.”</div></div>' +
        '<div class="par-item"><span class="ind">' + v2(e[1].ind) + '</span><div class="dupla-nomes">' + esc(e[1].a) + '<span class="corte">·</span>' + esc(e[1].b) + '</div>' +
        '<div class="fr">Respondem um ao outro ' + Math.round((1 - e[1].ind) * 100) + '% menos do que o esperado. ' + e[1].ma + ' e ' + e[1].mb + ' menções.</div><div class="pv">Em 2027 alguém vai precisar apresentar os dois.</div></div>' +
        '</div>');
  });

  // 9 amor não correspondido
  tela("carta", 10000, function () {
    var a = D.assimetria, max = Math.max.apply(null, a.map(function (x) { return x.foi; }));
    return laco("laco-topo") + cantos() + selo("Profecia VI") +
      '<h2 class="titulo">Amor <em>não correspondido</em></h2>' +
      '<div class="assim">' + a.map(function (x) {
        return '<div><div class="fr">' + nome(x.de) + ' marcou ' + nome(x.para) + '</div>' +
          '<div class="b"><span>foi</span><i data-w="' + (x.foi / max * 100).toFixed(1) + '"></i><span>' + x.foi + '</span></div>' +
          '<div class="b volta"><span>voltou</span><i data-w="' + (x.voltou / max * 100).toFixed(1) + '"></i><span>' + x.voltou + '</span></div></div>';
      }).join("") + '</div>' +
      '<p class="txt"><b>2027:</b> ' + nome(a[0].de) + ' continua marcando. Ninguém continua respondendo.</p>';
  });

  // 10 quem fala sozinho
  tela("noite", 9000, function () {
    var v = D.vacuo, max = v[0].pct;
    return cantos() + selo("Sinal III") +
      '<h2 class="titulo">Quem fala <em>sozinho</em></h2>' +
      '<p class="sub">falas que ninguém respondeu em 3 minutos</p>' +
      '<ol class="ranking">' + v.map(function (p, i) {
        return '<li style="transition-delay:' + (i * 90) + 'ms"><span class="pos">' + (i + 1) + '</span><span class="nm">' + esc(p.nome) + '</span><span class="vl">' + pc(p.pct) + '</span><span class="br"><i data-w="' + (p.pct / max * 100).toFixed(1) + '"></i></span></li>';
      }).join("") + '</ol>' +
      '<p class="txt"><b>Profecia:</b> ' + nome(v[0].nome) + ' sobe ao trono e leva o vácuo junto. ' + nome(v[v.length - 1].nome) + ' fala pouco, mas quando fala, alguém responde.</p>';
  });

  // 11..17 cartas de cada um
  D.cartas.forEach(function (c, i) {
    tela("carta", 16000, function () {
      return laco("laco-topo") + cantos() +
        '<div class="taro"><div class="face">' +
        '<div class="numeral">' + esc(c.numeral) + ' · ARCANO DE 2027</div>' +
        '<div class="arco"><span>' + c.simbolo + '\uFE0E</span></div>' +
        '<div class="nome-carta">' + esc(c.carta) + '</div>' +
        '<div class="pessoa">' + esc(c.nome) + '</div>' +
        '<p class="profecia">' + esc(c.profecia) + '</p>' +
        '<div class="porques"><h4>OS PORQUÊS</h4><ul>' + c.porques.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + '</ul></div>' +
        '<div class="rumo"><div class="ap"><h5>APROXIMA ୨୧</h5>' + nome(c.aproxima) + '<small>' + esc(c.aproxima_porque) + '</small></div>' +
        '<div class="af"><h5>AFASTA ✂</h5>' + nome(c.afasta) + '<small>' + esc(c.afasta_porque) + '</small></div></div>' +
        '</div></div>';
    }, { revela: true });
  });

  // 18 relâmpago
  tela("noite", 10000, function () {
    return cantos() + selo("Sinal IV") +
      '<h2 class="titulo">2027 <em>em números</em></h2>' +
      '<p class="sub">se o ritmo destes 65 dias continuar</p>' +
      '<div class="relampago">' + D.relampago.map(function (r) {
        return '<div>' + (r.n !== null ? '<span class="num">' + contador(r.n) + '</span>' : '<span class="num">' + esc(r.u) + '</span>') +
          (r.n !== null ? '<span class="u">' + esc(r.u) + '</span>' : '') + '<p>' + esc(r.t) + '</p></div>';
      }).join("") + '</div>';
  });

  // 19 final
  tela("noite", 0, function () {
    return cantos() + selo("Fim da consulta") +
      '<h2 class="titulo">O oráculo <em>falou</em></h2>' +
      '<div class="card-preview" id="cardPreview" role="img" aria-label="Prévia das profecias em imagem"></div>' +
      '<div class="botoes-final"><button class="botao" id="btSalvar" type="button">Salvar profecias (PNG)</button><button class="botao fantasma" id="btRever" type="button">Rever</button></div>' +
      '<a class="link-wrapped" href="wrapped/">ver o Wrapped 2026 ୨୧</a>';
  });

  // ---------- montar DOM ----------
  var cont = document.getElementById("slides");
  var barras = document.getElementById("barras");
  T.forEach(function (t, i) {
    var s = document.createElement("section");
    s.className = "slide " + t.tipo;
    s.setAttribute("aria-label", "Tela " + (i + 1) + " de " + T.length);
    s.innerHTML = t.html();
    cont.appendChild(s);
    t.el = s;
    var b = document.createElement("div");
    b.className = "barra"; b.innerHTML = "<i></i>";
    barras.appendChild(b);
    t.barra = b;
  });

  // raios da roda do zodíaco
  (function () {
    var g = document.getElementById("rodaRaios"), h = "";
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      h += '<line x1="' + (100 + 62 * Math.cos(a)).toFixed(1) + '" y1="' + (100 + 62 * Math.sin(a)).toFixed(1) + '" x2="' + (100 + 96 * Math.cos(a)).toFixed(1) + '" y2="' + (100 + 96 * Math.sin(a)).toFixed(1) + '" stroke="currentColor" stroke-width=".35"/>';
      var b = a + Math.PI / 12;
      h += '<text x="' + (100 + 88 * Math.cos(b)).toFixed(1) + '" y="' + (100 + 88 * Math.sin(b) + 2).toFixed(1) + '" font-size="6" text-anchor="middle" fill="currentColor" font-family="Space Mono, monospace">' + ROMANO[i] + '</text>';
    }
    g.innerHTML = h;
  })();

  // brilhos que sobem
  (function () {
    if (FOTO || calmo) return;
    var gl = ["✦", "✧", "˚", "₊", "⋆", "♡", "⊹", "✦"];
    var cx = document.getElementById("brilhos");
    for (var i = 0; i < 20; i++) {
      var e = document.createElement("span");
      e.className = "brilho " + (["", "m", "r", "l"][i % 4]);
      e.textContent = gl[i % gl.length];
      e.style.left = (Math.random() * 100).toFixed(1) + "%";
      e.style.fontSize = (0.5 + Math.random() * 1).toFixed(2) + "em";
      e.style.animationDuration = (10 + Math.random() * 12).toFixed(1) + "s";
      e.style.animationDelay = (-Math.random() * 20).toFixed(1) + "s";
      cx.appendChild(e);
    }
  })();

  // ---------- navegação ----------
  var atual = -1, pausado = Q.get("pausa") === "1", t0 = 0, decorrido = 0, relogio = 0;
  var btPausa = document.getElementById("btPausa");
  var marcaSessao = document.getElementById("marcaSessao");

  function animar(el) {
    el.querySelectorAll(".cont").forEach(function (c) {
      var n = +c.dataset.n;
      if (FOTO || calmo) { c.textContent = fmt(n); return; }
      var ini = performance.now(), dur = 1400;
      (function passo(t) {
        var k = Math.min(1, (t - ini) / dur), e = 1 - Math.pow(1 - k, 3);
        c.textContent = fmt(n * e);
        if (k < 1) requestAnimationFrame(passo);
      })(ini);
    });
    el.querySelectorAll("[data-w]").forEach(function (b) {
      b.style.width = "0";
      if (FOTO || calmo) { b.style.width = b.dataset.w + "%"; return; }
      requestAnimationFrame(function () { requestAnimationFrame(function () { b.style.width = b.dataset.w + "%"; }); });
    });
  }
  var ultima = 0;
  function revelar() {
    if (FOTO || calmo) return;
    var agora = performance.now();
    if (agora - ultima < 600) return;
    ultima = agora;
    var r = document.getElementById("revelacao");
    r.classList.remove("on"); void r.offsetWidth; r.classList.add("on");
    var cores = ["var(--rosa)", "var(--menta)", "var(--lilas)", "#fff"];
    for (var i = 0; i < 12; i++) {
      var h = document.createElement("span");
      h.className = "faisca"; h.textContent = ["✦", "✧", "♡", "˚"][i % 4];
      h.style.color = cores[i % 4];
      var ang = Math.random() * Math.PI * 2, rr = 3 + Math.random() * 5;
      h.style.setProperty("--dx", (Math.cos(ang) * rr).toFixed(2) + "em");
      h.style.setProperty("--dy", (Math.sin(ang) * rr).toFixed(2) + "em");
      h.style.setProperty("--r", (Math.random() * 180 - 90).toFixed(0) + "deg");
      palco.appendChild(h);
      setTimeout(function (x) { x.remove(); }.bind(null, h), 1200);
    }
  }

  function ir(i) {
    if (i < 0) i = 0;
    if (i >= T.length) i = T.length - 1;
    if (i === atual) return;
    if (atual >= 0) T[atual].el.classList.remove("ativo");
    atual = i;
    var t = T[i];
    t.el.classList.add("ativo");
    palco.classList.toggle("claro", t.tipo === "carta");
    T.forEach(function (x, j) {
      x.barra.classList.toggle("feita", j < i);
      x.barra.firstChild.style.width = j < i ? "100%" : "0";
    });
    marcaSessao.textContent = (i + 1) + "/" + T.length;
    animar(t.el);
    if (t.revela) setTimeout(revelar, 250);
    if (i === T.length - 1) prepararFinal();
    decorrido = 0; t0 = performance.now();
    if (!relogio) relogio = setInterval(tique, 50);
  }
  function tique() {
    var agora = performance.now();
    var t = T[atual];
    if (!t || !t.dur) { if (t) t.barra.firstChild.style.width = "100%"; return; }
    if (pausado || FOTO) { t0 = agora - decorrido; return; }
    decorrido = agora - t0;
    var k = Math.min(1, decorrido / t.dur);
    t.barra.firstChild.style.width = (k * 100).toFixed(2) + "%";
    if (k >= 1) ir(atual + 1);
  }
  function pausar(v) {
    pausado = v === undefined ? !pausado : v;
    btPausa.setAttribute("aria-pressed", String(pausado));
    btPausa.setAttribute("aria-label", pausado ? "Continuar" : "Pausar");
  }
  btPausa.addEventListener("click", function (e) { e.stopPropagation(); pausar(); });

  // toque: esquerda volta, direita avança, segurar pausa, deslizar navega
  var downT = 0, downX = 0, downY = 0, segurando = false, timerSeg = 0;
  function ehControle(el) { return el.closest && el.closest("button, a, .modal, .hud"); }
  palco.addEventListener("pointerdown", function (e) {
    if (ehControle(e.target)) return;
    downT = performance.now(); downX = e.clientX; downY = e.clientY; segurando = false;
    timerSeg = setTimeout(function () { segurando = true; pausar(true); }, 260);
  });
  palco.addEventListener("pointerup", function (e) {
    if (ehControle(e.target) || !downT) return;
    clearTimeout(timerSeg);
    var dx = e.clientX - downX, dy = e.clientY - downY;
    downT = 0;
    if (segurando) { pausar(false); return; }
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { ir(atual + (dx < 0 ? 1 : -1)); return; }
    var r = palco.getBoundingClientRect();
    ir(atual + ((e.clientX - r.left) < r.width / 3 ? -1 : 1));
  });
  palco.addEventListener("pointercancel", function () { clearTimeout(timerSeg); if (segurando) pausar(false); downT = 0; });
  palco.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  document.addEventListener("keydown", function (e) {
    if (!document.getElementById("modal").hidden) { if (e.key === "Escape") fecharModal(); return; }
    if (e.key === "ArrowRight") ir(atual + 1);
    else if (e.key === "ArrowLeft") ir(atual - 1);
    else if (e.key === " ") { e.preventDefault(); pausar(); }
    else if (e.key === "Home") ir(0);
    else if (e.key === "End") ir(T.length - 1);
  });

  // ---------- final + PNG ----------
  var cardURL = null, cardBlob = null, preparando = null;
  function prepararFinal() {
    if (!preparando) preparando = window.OraculoCard.gerar(D).then(function (r) {
      cardBlob = r.blob; cardURL = r.url;
      var pv = document.getElementById("cardPreview");
      if (pv) pv.style.backgroundImage = "url(" + cardURL + ")";
      if (Q.get("png") === "1") {
        var ta = document.getElementById("pngSaida");
        ta.textContent = r.dataURL; ta.setAttribute("data-pronto", "1");
        document.title = "PNG_PRONTO";
      }
      return r;
    }).catch(function (err) { console.error("Falha ao gerar o PNG:", err); preparando = null; throw err; });
    return preparando;
  }
  var modal = document.getElementById("modal");
  function fecharModal() { modal.hidden = true; }
  document.getElementById("modalFechar").addEventListener("click", function (e) { e.stopPropagation(); fecharModal(); });
  document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "btRever") { e.stopPropagation(); ir(0); }
    if (e.target && e.target.id === "btSalvar") {
      e.stopPropagation();
      prepararFinal().then(function () {
        var emFrame = true;
        try { emFrame = window.self !== window.top; } catch (x) { emFrame = true; }
        function mostrar() {
          document.getElementById("modalImg").src = cardURL;
          var bx = document.getElementById("modalBaixar");
          bx.href = cardURL; bx.hidden = emFrame;
          document.getElementById("modalDica").textContent = emFrame
            ? "Toque e segure a imagem para salvar (no computador, botão direito e \"Salvar imagem\")."
            : "As profecias estão prontas.";
          modal.hidden = false;
        }
        var arq = new File([cardBlob], "conselho-previsao-2027.png", { type: "image/png" });
        if (!emFrame && navigator.canShare && navigator.canShare({ files: [arq] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
          navigator.share({ files: [arq], title: "conselho · previsão 2027" }).catch(function (err) { if (!err || err.name !== "AbortError") mostrar(); });
          return;
        }
        mostrar();
      });
    }
  });

  var inicio = parseInt(Q.get("s") || "0", 10) || 0;
  pausar(pausado);
  ir(inicio);
  if (Q.get("png") === "1") prepararFinal();
  if (Q.get("estado") === "1") setInterval(function () { document.title = "ESTADO " + atual; }, 200); // teste automático
  window.__oraculo = { telas: T.length, ir: ir, atual: function () { return atual; } };
})();
