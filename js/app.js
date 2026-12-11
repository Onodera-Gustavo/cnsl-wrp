/* ⋅˚₊‧ ୨୧ ‧₊˚ ⋅ conselho ⊹₊˚⊹♡ · motor das telas (stories) */
(function () {
  "use strict";
  var D = window.CONSELHO;
  var Q = new URLSearchParams(location.search);
  var FOTO = Q.get("foto") === "1";
  var palco = document.getElementById("palco");
  if (!D) { document.getElementById("erroDados").hidden = false; return; }
  if (FOTO) palco.classList.add("foto");
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- utilidades ----------
  function fmt(n) { return Math.round(n).toLocaleString("pt-BR"); }
  function fmt1(n) { return (Math.round(n * 10) / 10).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function pct(x) { return fmt1(x * 100) + "%"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ddmm(iso) { var p = iso.split("-"); return p[2] + "/" + p[1]; }
  var SEM = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
  var SEM_LONGO = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
  var ROMANO = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV"];
  var P = D.pessoas;
  function porCampo(c) { return P.slice().sort(function (a, b) { return b[c] - a[c]; }); }
  function cit(k) {
    var c = D.citacoes[k];
    return '<blockquote class="citacao">“' + esc(c.texto) + '”<cite>' + esc(c.autor) + " · " + esc(c.quando.replace(", ", " às ").slice(0, 19)) + "</cite></blockquote>";
  }
  function cantos() { return '<span class="canto c1">✦</span><span class="canto c2">✦</span><span class="canto c3">✦</span><span class="canto c4">✦</span>'; }
  function sessao(i, extra) { return '<div class="sessao"><span class="orn">୨୧</span> Sessão ' + ROMANO[i] + (extra ? " · " + extra : "") + ' <span class="orn">୨୧</span></div>'; }
  function cadeiras(lista, campo, fmtv) {
    var max = lista[0][campo] || 1;
    return '<ol class="cadeiras">' + lista.map(function (p, i) {
      return '<li style="transition-delay:' + (i * 90) + 'ms"><span class="pos">' + ROMANO[i] + '</span><span class="nm">' + esc(p.nome) + '</span><span class="vl">' + (fmtv ? fmtv(p[campo]) : fmt(p[campo])) + '</span><span class="br"><i data-w="' + (p[campo] / max * 100).toFixed(1) + '"></i></span></li>';
    }).join("") + "</ol>";
  }
  function colunas(vals, rotulos, picoIdx, titulos) {
    var max = Math.max.apply(null, vals) || 1;
    return '<div class="grafico"><div class="colunas">' + vals.map(function (v, i) {
      return '<i class="' + (i === picoIdx ? "pico" : "") + '" style="height:' + Math.max(1, v / max * 100).toFixed(1) + '%;transition-delay:' + (i * 25) + 'ms" title="' + esc(titulos[i]) + '"></i>';
    }).join("") + '</div><div class="eixo">' + rotulos.map(function (r) { return "<span>" + r + "</span>"; }).join("") + "</div></div>";
  }
  function contador(n, fmtf) { return '<span class="cont" data-n="' + n + '" data-f="' + (fmtf || "") + '">' + (FOTO ? (fmtf === "1" ? fmt1(n) : fmt(n)) : "0") + "</span>"; }

  // ---------- números derivados ----------
  var rec = D.recorde;
  var horaPico = D.horas.indexOf(Math.max.apply(null, D.horas));
  var semMed = D.semana_media_seg0;
  var diaPico = semMed.indexOf(Math.max.apply(null, semMed));
  var diaMenor = semMed.indexOf(Math.min.apply(null, semMed));
  var madrugadona = D.horas[3] + D.horas[4] + D.horas[5];
  var coruja = porCampo("madrugada_pct")[0];
  var cedo = porCampo("cedo_pct")[0];
  var kk = D.maior_kkk;
  var kkTotal = 0, hahaha = 0;
  D.risos.forEach(function (r) { if (r[0] === "kkkk") kkTotal = r[1]; else hahaha += r[1]; });
  var porMsgs = porCampo("msgs"), porPal = porCampo("palavras"), porAud = porCampo("audios"), porFig = porCampo("figurinhas");
  var maxDia = Math.max.apply(null, D.por_dia.map(function (d) { return d[1]; }));

  // ---------- telas ----------
  var T = [];
  function tela(tema, dur, html, extra) { T.push({ tema: tema, dur: dur, html: html, martelo: extra && extra.martelo }); }

  // 0 capa
  tela("veludo", 7000, function () {
    return '<div class="capa">' +
      '<div class="orn-top">' + esc(D.enfeite_esq) + '</div>' +
      '<h1 class="nome-grupo">' + esc(D.titulo) + '</h1>' +
      '<div class="orn-bot">' + esc(D.enfeite_dir) + '</div>' +
      '<div class="lacre grande"><span>♡</span></div>' +
      '<div class="ata">ATA OFICIAL DO WRAPPED</div>' +
      '<p class="sub">Sessões de ' + D.periodo.de + ' a ' + D.periodo.ate + '</p>' +
      cit("abertura") +
      '<div class="dica-toque">TOQUE PARA ABRIR A SESSÃO</div></div>';
  });

  // 1 presença
  tela("perg", 7000, function () {
    var cal = "";
    D.por_dia.forEach(function (d) {
      var a = 0.18 + 0.82 * d[1] / maxDia;
      cal += '<i style="opacity:' + a.toFixed(2) + '" title="' + ddmm(d[0]) + ": " + fmt(d[1]) + ' mensagens"></i>';
    });
    return cantos() + sessao(0, "Livro de presença") +
      '<h2 class="titulo">Nenhum dia de recesso</h2>' +
      '<div class="numerao">' + D.dias_ativos + '<span style="font-size:.45em">/' + D.periodo.dias + '</span></div>' +
      '<div class="unidade">dias com sessão</div>' +
      '<div class="calendario" aria-label="Um quadrado por dia; mais escuro, mais mensagens">' + cal + '</div>' +
      '<div class="cal-legenda">menos <i style="background:var(--lacre);opacity:.2"></i><i style="background:var(--lacre);opacity:.55"></i><i style="background:var(--lacre)"></i> mais</div>' +
      '<p class="txt">Até o dia mais calmo, <b>' + D.menor_dia.dia.slice(0, 5) + '</b>, teve <b>' + fmt(D.menor_dia.msgs) + '</b> mensagens.</p>';
  });

  // 2 total
  tela("veludo", 6500, function () {
    return cantos() + sessao(1, "Plenário") +
      '<h2 class="titulo">O conselho registrou</h2>' +
      '<div class="numerao">' + contador(D.total) + '</div>' +
      '<div class="unidade">mensagens</div>' +
      '<div class="linha-orn">⊹ ♡ ⊹</div>' +
      '<p class="sub">Média de <b>' + fmt(D.media_dia) + '</b> por dia e <b>' + fmt(D.palavras_total) + '</b> palavras escritas.</p>' +
      '<p class="mini">Isso sem contar o que ninguém transcreveu: ' + fmt(D.tipos.audio) + ' áudios.</p>';
  }, { martelo: true });

  // 3 tipos
  tela("perg", 7000, function () {
    var t = D.tipos;
    var itens = [["✍", "textos", t.texto], ["🎙", "áudios", t.audio], ["🃏", "figurinhas", t.figurinha], ["🖼", "imagens", t.imagem], ["🎞", "vídeos", t.video], ["✨", "GIFs", t.gif], ["🗑", "apagadas", t.apagada], ["🗳", "enquetes", t.enquete]];
    var max = t.texto;
    return cantos() + sessao(2, "Protocolo") +
      '<h2 class="titulo">O que entrou na pauta</h2>' +
      '<ul class="tipos">' + itens.map(function (x) {
        return '<li><span class="ic">' + x[0] + '</span><span>' + x[1] + '</span><b>' + fmt(x[2]) + '</b><span class="bar"><i data-w="' + Math.max(.6, x[2] / max * 100).toFixed(1) + '"></i></span></li>';
      }).join("") + '</ul>';
  });

  // 4 dia recorde
  tela("veludo", 9000, function () {
    var hs = rec.horas, pk = hs.indexOf(Math.max.apply(null, hs));
    var tit = hs.map(function (v, h) { return h + "h: " + v + " mensagens"; });
    return cantos() + sessao(3, "Sessão histórica") +
      '<h2 class="titulo">' + rec.dia.slice(0, 5) + ', uma ' + rec.semana + '</h2>' +
      '<div class="numerao medio">' + contador(rec.msgs) + '</div>' +
      '<div class="unidade">mensagens num dia só</div>' +
      colunas(hs, ["0h", "6h", "12h", "18h", "23h"], pk, tit) +
      '<div class="rotulo-pico">pico às ' + pk + 'h, com ' + hs[pk] + ' mensagens</div>' +
      '<p class="txt">O dia em que o grupo descobriu que dava pra postar <b>status de grupo</b> e <b>bielzepam</b> narrou uma guerra épica dos “sovietes”.</p>' +
      cit("recorde_status");
  }, { martelo: true });

  // 5 autos do dia recorde
  tela("perg", 9000, function () {
    var pp = rec.por_pessoa[0];
    return cantos() + sessao(4, "Autos do dia " + rec.dia.slice(0, 5)) +
      '<h2 class="titulo">Trechos da ata</h2>' +
      cit("recorde_sovietes") + cit("recorde_risada") + cit("recorde_teste") +
      '<p class="txt">Quem mais falou nesse dia: <b>' + esc(pp[0]) + '</b>, com ' + fmt(pp[1]) + ' mensagens.</p>';
  });

  // 6 ranking mensagens
  tela("veludo", 8000, function () {
    return cantos() + sessao(5, "Cadeiras") +
      '<h2 class="titulo">Quem mais tomou a palavra</h2>' +
      '<p class="sub">mensagens enviadas no período</p>' + cadeiras(porMsgs, "msgs") +
      '<p class="mini">' + 'Só a cadeira de ' + esc(porMsgs[0].nome) + ' respondeu por ' + pct(porMsgs[0].msgs / D.total) + ' de tudo.</p>';
  });

  // 7 ranking palavras
  tela("perg", 8000, function () {
    var tp = porPal[0];
    return cantos() + sessao(6, "Escrivaninha") +
      '<h2 class="titulo">Quem mais escreveu</h2>' +
      '<p class="sub">em palavras, contando só mensagens de texto</p>' + cadeiras(porPal, "palavras") +
      '<p class="mini">' + esc(tp.nome) + ' lidera em palavras mesmo sendo ' + (porMsgs.indexOf(tp) + 1) + 'º em mensagens.</p>';
  });

  // 8 áudios e figurinhas
  tela("veludo", 8500, function () {
    return cantos() + sessao(7, "Provas anexadas") +
      '<h2 class="titulo">Áudios e figurinhas</h2>' +
      '<div class="dupla"><div><h3>🎙 ÁUDIOS</h3>' + cadeiras(porAud, "audios") + '</div><div><h3>🃏 FIGURINHAS</h3>' + cadeiras(porFig, "figurinhas") + '</div></div>' +
      '<p class="mini">' + esc(porAud[0].nome) + ' mandou ' + pct(porAud[0].audios / D.tipos.audio) + ' de todos os áudios. ' + esc(porFig[porFig.length - 1].nome) + ' mandou só ' + porFig[porFig.length - 1].figurinhas + ' figurinhas.</p>';
  });

  // 9 horário
  tela("perg", 9000, function () {
    var tit = D.horas.map(function (v, h) { return h + "h: " + fmt(v) + " mensagens"; });
    var titS = semMed.map(function (v, i) { return SEM_LONGO[i] + ": média de " + fmt(v) + " por dia"; });
    return cantos() + sessao(8, "Expediente") +
      '<h2 class="titulo">O conselho bate ponto às ' + horaPico + 'h</h2>' +
      colunas(D.horas, ["0h", "6h", "12h", "18h", "23h"], horaPico, tit) +
      '<div class="rotulo-pico">' + fmt(D.horas[horaPico]) + ' mensagens na hora das ' + horaPico + 'h. Entre 3h e 6h, só ' + madrugadona + '.</div>' +
      '<div class="linha-orn">♡</div>' +
      colunas(semMed, SEM, diaPico, titS) +
      '<div class="rotulo-pico">Dia mais agitado: <b>' + SEM_LONGO[diaPico] + '</b> (' + fmt(semMed[diaPico]) + ' por dia, em média). ' + SEM_LONGO[diaMenor][0].toUpperCase() + SEM_LONGO[diaMenor].slice(1) + ' é quase recesso: ' + fmt(semMed[diaMenor]) + '.</div>';
  });

  // 10 coruja e madrugador
  tela("veludo", 8000, function () {
    return cantos() + sessao(9, "Turnos") +
      '<h2 class="titulo">Quem vigia o plenário</h2>' +
      '<div class="medalhoes">' +
      '<div class="medalhao"><div class="disco"><span>🦉</span></div><div><h3>CORUJA DA MADRUGADA</h3><div class="quem">' + esc(coruja.nome) + '</div><p>' + fmt(coruja.madrugada) + ' mensagens entre 0h e 5h, ' + pct(coruja.madrugada_pct) + ' de tudo que mandou.</p></div></div>' +
      '<div class="medalhao"><div class="disco"><span>🌅</span></div><div><h3>PRIMEIRA LUZ</h3><div class="quem">' + esc(cedo.nome) + '</div><p>' + fmt(cedo.cedo) + ' mensagens entre 5h e 9h, quando o resto ainda dorme.</p></div></div>' +
      '</div><p class="mini">Hora preferida de cada um: ' + P.map(function (p) { return esc(p.nome) + " " + p.hora_pico + "h"; }).join(" · ") + '</p>';
  });

  // 11 dicionário
  tela("perg", 8500, function () {
    var w = D.top_palavras, max = w[0][1], min = w[w.length - 1][1];
    return cantos() + sessao(10, "Dicionário") +
      '<h2 class="titulo">As palavras do conselho</h2>' +
      '<div class="tabua">' + w.map(function (x, i) {
        var s = 0.85 + 1.5 * (x[1] - min) / (max - min);
        return '<span style="font-size:' + s.toFixed(2) + 'em;transition-delay:' + (i * 60) + 'ms">' + esc(x[0]) + "<small>" + fmt(x[1]) + "</small></span>";
      }).join("") + '</div>' +
      '<p class="mini">Sem artigos, pronomes e afins. Palavrões ficaram fora da tábua (senão “porra” seria a 2ª).</p>';
  });

  // 12 risadas
  tela("veludo", 8000, function () {
    var fita = new Array(60).join("KKKKKKKK ");
    return cantos() + sessao(11, "Jurisprudência do riso") +
      '<h2 class="titulo">Aqui só se ri de um jeito</h2>' +
      '<div class="kk-fita"><div>' + fita + fita + '</div></div>' +
      '<div class="par"><div><b>' + contador(kkTotal) + '</b><span>risadas “kkkk”</span></div><div><b>' + contador(D.letras_k) + '</b><span>letras K digitadas</span></div></div>' +
      '<p class="txt">“hahaha” apareceu <b>' + hahaha + '</b> vez. ksks, rsrs e afins: <b>zero</b>.</p>' +
      '<div class="kk-fita b"><div>' + fita + fita + '</div></div>';
  });

  // 13 maior kkkk
  tela("perg", 9000, function () {
    var k = new Array(kk.n + 1).join("K");
    return cantos() + sessao(12, "Recorde") +
      '<h2 class="titulo">O maior KKKK da história</h2>' +
      '<div class="numerao">' + contador(kk.n) + '</div>' +
      '<div class="unidade">letras K seguidas</div>' +
      '<div class="kk-fita"><div>' + k + " " + k + '</div></div>' +
      '<p class="sub">por <b>' + esc(kk.a) + '</b>, em ' + kk.quando.replace(" ", " às ") + ', cinco segundos depois disto:</p>' +
      cit("kkk_gatilho");
  }, { martelo: true });

  // 14 emojis e assinaturas
  tela("veludo", 8000, function () {
    var pontos = porCampo("ponto");
    var kl = porCampo("kl")[0];
    return cantos() + sessao(13, "Assinaturas") +
      '<h2 class="titulo">Selos e manias</h2>' +
      '<div class="emojis">' + D.top_emojis.slice(0, 6).map(function (e) { return "<div><span>" + e[0] + "</span>" + fmt(e[1]) + "</div>"; }).join("") + '</div>' +
      '<p class="mini" style="margin-top:.2em">emojis mais usados no texto</p>' +
      '<div class="par"><div><b>' + fmt(kl.kl) + '</b><span>vezes que <b>' + esc(kl.nome) + '</b> riu com um L no meio: “kkkk<b>l</b>kkk”</span></div>' +
      '<div><b>' + fmt(pontos[0].ponto) + '</b><span>mensagens de <b>' + esc(pontos[0].nome) + '</b> que eram só um “.”</span></div></div>';
  });

  // 15..21 decretos
  D.decretos.forEach(function (d, i) {
    tela("perg", 7500, function () {
      var p0 = d.premios[0], resto = d.premios.slice(1), pp = P.filter(function (x) { return x.nome === d.nome; })[0];
      return cantos() +
        '<div class="decreto">' +
        '<div class="numero-decreto">DECRETO Nº ' + ROMANO[i] + '</div>' +
        '<div class="lacre"><span>' + p0.simbolo + '</span></div>' +
        '<div class="formula">Pelo poder investido neste conselho, a cadeira de</div>' +
        '<div class="nome-p">' + esc(d.nome) + '</div>' +
        '<div class="formula">recebe o título de</div>' +
        '<div class="titulo-p">' + esc(p0.titulo) + '</div>' +
        '<div class="stat-p">' + esc(p0.linha) + '</div>' +
        '<p class="det-p">' + esc(p0.detalhe) + '</p>' +
        (resto.length ? '<div class="mencoes"><h4>MENÇÕES HONROSAS</h4>' + resto.map(function (r) { return "<div><b>" + r.simbolo + " " + esc(r.titulo) + "</b><span>" + esc(r.linha) + "</span></div>"; }).join("") + "</div>" : "") +
        '<div class="ficha">Na ficha: ' + fmt(pp.msgs) + ' mensagens · ' + fmt(pp.palavras) + ' palavras · hora favorita ' + pp.hora_pico + 'h</div>' +
        '<div class="enfeite" style="margin-top:.5em">⋅˚₊‧ ୨୧ ‧₊˚ ⋅</div>' +
        '</div>';
    }, { martelo: true });
  });

  // final
  tela("veludo", 0, function () {
    return cantos() + sessao(T.length - 1, "Encerramento") +
      '<h2 class="titulo">A sessão está encerrada</h2>' +
      '<div class="card-preview" id="cardPreview" role="img" aria-label="Prévia da ata de encerramento"></div>' +
      '<div class="botoes-final"><button class="botao" id="btSalvar" type="button">Salvar a ata (PNG)</button><button class="botao fantasma" id="btRever" type="button">Rever</button></div>' +
      '<div class="enfeite" style="margin-top:.8em">' + esc(D.enfeite_esq) + ' ' + esc(D.enfeite_dir) + '</div>';
  });

  // ---------- montar DOM ----------
  var cont = document.getElementById("slides");
  var barras = document.getElementById("barras");
  T.forEach(function (t, i) {
    var s = document.createElement("section");
    s.className = "slide " + (t.tema === "perg" ? "perg" : "veludo-s");
    s.setAttribute("aria-label", "Tela " + (i + 1) + " de " + T.length);
    s.innerHTML = t.html();
    cont.appendChild(s);
    t.el = s;
    var b = document.createElement("div");
    b.className = "barra"; b.innerHTML = "<i></i>";
    barras.appendChild(b);
    t.barra = b;
  });

  // brilhos que sobem
  (function () {
    if (FOTO || calmo) return;
    var g = ["˚", "₊", "⊹", "♡", "✧", "‧", "⋆", "♡"];
    var cx = document.getElementById("brilhos");
    for (var i = 0; i < 22; i++) {
      var e = document.createElement("span");
      e.className = "brilho " + (["", "o", "l"][i % 3]);
      e.textContent = g[i % g.length];
      e.style.left = (Math.random() * 100).toFixed(1) + "%";
      e.style.fontSize = (0.6 + Math.random() * 1.1).toFixed(2) + "em";
      e.style.animationDuration = (9 + Math.random() * 12).toFixed(1) + "s";
      e.style.animationDelay = (-Math.random() * 20).toFixed(1) + "s";
      cx.appendChild(e);
    }
  })();

  // ---------- navegação ----------
  var atual = -1, pausado = Q.get("pausa") === "1", t0 = 0, decorrido = 0, raf = 0;
  var btPausa = document.getElementById("btPausa");
  var marcaSessao = document.getElementById("marcaSessao");

  function animarContadores(el) {
    el.querySelectorAll(".cont").forEach(function (c) {
      var n = +c.dataset.n, f = c.dataset.f;
      if (FOTO || calmo) { c.textContent = f === "1" ? fmt1(n) : fmt(n); return; }
      var ini = performance.now(), dur = 1400;
      (function passo(t) {
        var k = Math.min(1, (t - ini) / dur), e = 1 - Math.pow(1 - k, 3);
        c.textContent = f === "1" ? fmt1(n * e) : fmt(n * e);
        if (k < 1) requestAnimationFrame(passo);
      })(ini);
    });
    el.querySelectorAll("[data-w]").forEach(function (b) {
      b.style.width = "0";
      if (FOTO || calmo) { b.style.width = b.dataset.w + "%"; return; }
      requestAnimationFrame(function () { requestAnimationFrame(function () { b.style.width = b.dataset.w + "%"; }); });
    });
  }
  var ultimaMartelada = 0;
  function martelar() {
    if (FOTO || calmo) return;
    var agora = performance.now();
    if (agora - ultimaMartelada < 600) return;
    ultimaMartelada = agora;
    var m = document.getElementById("martelada");
    m.classList.remove("bate"); void m.offsetWidth; m.classList.add("bate");
    setTimeout(function () {
      palco.classList.add("tremer");
      setTimeout(function () { palco.classList.remove("tremer"); }, 260);
      for (var i = 0; i < 10; i++) {
        var h = document.createElement("span");
        h.className = "coracao"; h.textContent = ["♡", "✧", "⊹", "˚"][i % 4];
        var ang = Math.random() * Math.PI * 2, r = 3 + Math.random() * 4;
        h.style.left = "50%"; h.style.top = "50%";
        h.style.setProperty("--dx", (Math.cos(ang) * r).toFixed(2) + "em");
        h.style.setProperty("--dy", (Math.sin(ang) * r).toFixed(2) + "em");
        h.style.setProperty("--r", (Math.random() * 180 - 90).toFixed(0) + "deg");
        palco.appendChild(h);
        setTimeout(function (x) { x.remove(); }.bind(null, h), 1100);
      }
    }, 330);
  }

  function ir(i) {
    if (i < 0) i = 0;
    if (i >= T.length) i = T.length - 1;
    if (i === atual) return;
    if (atual >= 0) T[atual].el.classList.remove("ativo");
    atual = i;
    var t = T[i];
    t.el.classList.add("ativo");
    palco.classList.toggle("claro", t.tema === "perg");
    T.forEach(function (x, j) {
      x.barra.classList.toggle("feita", j < i);
      x.barra.firstChild.style.width = j < i ? "100%" : "0";
    });
    marcaSessao.textContent = (i + 1) + "/" + T.length;
    animarContadores(t.el);
    if (t.martelo) martelar();
    if (i === T.length - 1) prepararFinal();
    decorrido = 0; t0 = performance.now();
    if (!raf) raf = setInterval(tique, 50);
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
    if (!preparando) preparando = window.ConselhoCard.gerar(D).then(function (r) {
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
  // Artefato do Claude: o download passa pela capacidade "downloads" (null = indisponivel).
  var baixador = null;
  try {
    if (window.claude && typeof window.claude.use === "function") {
      window.claude.use("downloads").then(function (ns) { baixador = ns; }, function () {});
    }
  } catch (x) { /* fora do artefato */ }
  document.getElementById("modalBaixar").addEventListener("click", function (e) {
    e.stopPropagation();
    if (!baixador || !cardBlob) return; // arquivo local: o link download funciona sozinho
    e.preventDefault();
    var dica = document.getElementById("modalDica");
    baixador.save({ filename: "conselho-wrapped.png", data: cardBlob }).then(function () {
      dica.textContent = "Imagem salva.";
    }, function (err) {
      var c = err && err.code;
      if (c === "declined") return;
      dica.textContent = c === "rate_limited" ? "Já tem uma confirmação aberta; tente de novo em instantes."
        : "Não deu para baixar aqui. Toque e segure a imagem para salvar.";
    });
  });
  function fecharModal() { modal.hidden = true; }
  document.getElementById("modalFechar").addEventListener("click", function (e) { e.stopPropagation(); fecharModal(); });
  document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "btRever") { e.stopPropagation(); ir(0); }
    if (e.target && e.target.id === "btSalvar") {
      e.stopPropagation();
      prepararFinal().then(function () {
        // Dentro de um frame (ex.: artefato do Claude) download e compartilhar sao bloqueados:
        // mostra a imagem para salvar com toque longo.
        var emFrame = true;
        try { emFrame = window.self !== window.top; } catch (x) { emFrame = true; }
        function mostrar() {
          document.getElementById("modalImg").src = cardURL;
          var bx = document.getElementById("modalBaixar");
          bx.href = cardURL;
          bx.hidden = emFrame && !baixador;
          document.getElementById("modalDica").textContent = emFrame
            ? "Toque e segure a imagem para salvar" + (baixador ? ", ou use o botão abaixo." : " (no computador, botão direito e \"Salvar imagem\").")
            : "A ata está pronta.";
          modal.hidden = false;
        }
        var arq = new File([cardBlob], "conselho-wrapped.png", { type: "image/png" });
        if (!emFrame && navigator.canShare && navigator.canShare({ files: [arq] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
          navigator.share({ files: [arq], title: "conselho · wrapped" }).catch(function (err) { if (!err || err.name !== "AbortError") mostrar(); });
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
  if (Q.get("estado") === "1") setInterval(function () { document.title = "ESTADO " + atual; }, 200); // teste automatico
  window.__conselho = { telas: T.length, ir: ir, atual: function () { return atual; } };
})();
