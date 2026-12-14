/* ⋅˚₊‧ ୨୧ ‧₊˚ ⋅ conselho ⊹₊˚⊹♡ · quiz */
(function () {
  "use strict";
  var B = window.BANCO;
  var MEMBROS = B.membros;
  var POR_PARTIDA = { quem: 5, completa: 2, duelo: 2, quando: 1 };
  var TEMPO = { quem: 12, completa: 12, duelo: 8, quando: 10 };
  var TOTAL = 10, MAX_PONTOS = 1000;
  var LS_VISTAS = "conselhoQuiz.vistas", LS_NOME = "conselhoQuiz.nome";
  var Q = new URLSearchParams(location.search);

  // títulos por faixa de pontos (máximo 10.000)
  var TITULOS = [
    [8500, "Presidente Vitalício do Conselho", "leu tudo, inclusive os áudios"],
    [7000, "Desembargador do Grupo", "conhece cada vírgula (e cada \".\")"],
    [5500, "Conselheiro Titular", "tem cadeira cativa na sessão"],
    [4000, "Membro Ouvinte", "lê o grupo, mas no silencioso"],
    [2500, "Estagiário do Conselho", "ainda no período de experiência"],
    [1000, "Leu Só o Resumo", "mandou um \".\" e saiu"],
    [0, "Retirado Por Golpe", "nunca foi feita uma votação."]
  ];

  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function embaralha(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(n) { return n.toLocaleString("pt-BR"); }
  function lerLS(k, padrao) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? padrao : v; } catch (e) { return padrao; } }
  function gravarLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado: segue sem guardar */ } }
  function limpaNome(s) { return String(s || "").replace(/[<>\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, 20); }
  function curto(t, n) { return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : t; }

  function mostra(id) {
    var ts = document.querySelectorAll(".tela");
    for (var i = 0; i < ts.length; i++) ts[i].classList.toggle("ativa", ts[i].id === id);
    var t = $(id); if (t) t.scrollTop = 0;
  }

  /* brilhos de fundo */
  (function () {
    var box = $("brilhos"), simb = ["♡", "✦", "⊹", "˚", "୨୧", "♡"];
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (var i = 0; i < 14; i++) {
      var b = el("span", "brilho" + (i % 3 === 1 ? " o" : i % 3 === 2 ? " l" : ""), simb[i % simb.length]);
      b.style.left = (Math.random() * 96) + "%";
      b.style.fontSize = (0.6 + Math.random() * 0.9) + "em";
      b.style.animationDuration = (9 + Math.random() * 10) + "s";
      b.style.animationDelay = (-Math.random() * 18) + "s";
      box.appendChild(b);
    }
  })();

  /* ---------------- abertura ---------------- */
  var jogador = null; // { nome, membro }
  (function montarAbertura() {
    var box = $("membros"), ultimo = lerLS(LS_NOME, null);
    MEMBROS.forEach(function (m) {
      var b = el("button", "membro"); b.type = "button";
      b.appendChild(el("span", "selo", "♡")); b.appendChild(el("span", null, m));
      if (ultimo && ultimo.membro && ultimo.nome === m) b.classList.add("ultimo");
      b.addEventListener("click", function () { comecar({ nome: m, membro: true }); });
      box.appendChild(b);
    });
    if (ultimo && !ultimo.membro) $("campoApelido").value = ultimo.nome;
    $("formApelido").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = limpaNome($("campoApelido").value);
      if (!n) { $("campoApelido").focus(); return; }
      var igual = MEMBROS.filter(function (m) { return m.toLowerCase() === n.toLowerCase(); })[0];
      comecar(igual ? { nome: igual, membro: true } : { nome: n, membro: false });
    });
  })();

  /* ---------------- sorteio das perguntas ---------------- */
  function sortear() {
    var vistas = lerLS(LS_VISTAS, []);
    var usadas = {}; // não repetir citação nem estatística na mesma partida
    var escolhidas = [];
    Object.keys(POR_PARTIDA).forEach(function (tipo) {
      var pool = B.perguntas.filter(function (p) { return p.tipo === tipo; });
      var novas = embaralha(pool.filter(function (p) { return vistas.indexOf(p.id) < 0; }));
      var velhas = embaralha(pool.filter(function (p) { return vistas.indexOf(p.id) >= 0; }));
      var fila = novas.concat(velhas), n = 0, autores = {};
      for (var i = 0; i < fila.length && n < POR_PARTIDA[tipo]; i++) {
        var p = fila[i];
        if (p.texto && usadas[p.texto]) continue;
        if (tipo === "quem" && (autores[p.autor] || 0) >= 2) continue; // variar os autores
        if (tipo === "duelo" && usadas["duelo:" + p.chave]) continue;
        if (p.texto) usadas[p.texto] = 1;
        if (p.chave) usadas["duelo:" + p.chave] = 1;
        if (p.autor) autores[p.autor] = (autores[p.autor] || 0) + 1;
        escolhidas.push(p); n++;
      }
    });
    var primeira = escolhidas.shift(); // começa por um "quem mandou essa?"
    escolhidas = [primeira].concat(embaralha(escolhidas));
    gravarLS(LS_VISTAS, vistas.concat(escolhidas.map(function (p) { return p.id; })).slice(-110));
    return escolhidas;
  }

  /* ---------------- partida ---------------- */
  var P = null; // estado da partida
  var timer = null;

  function comecar(j) {
    jogador = j; gravarLS(LS_NOME, j);
    P = { perguntas: sortear(), i: 0, pontos: 0, acertos: 0, grade: [], hist: [], conhece: {} };
    $("quemJoga").textContent = j.nome;
    mostra("tJogo");
    pergunta();
  }

  var ROTULO = { quem: "Quem mandou essa?", completa: "Complete a frase", duelo: "Quem tem mais?", quando: "Que dia ou hora foi?" };

  function pergunta() {
    var p = P.perguntas[P.i];
    $("contador").textContent = (P.i + 1) + "/" + TOTAL;
    $("pontosHud").textContent = fmt(P.pontos) + " pts";
    $("tipoPergunta").textContent = ROTULO[p.tipo];
    $("veredito").hidden = true; $("btProxima").style.visibility = "hidden";
    $("ganho").classList.remove("mostra"); $("cartao").classList.remove("martelo");
    var en = $("enunciado"); en.textContent = "";
    var ops = $("opcoes"); ops.textContent = ""; ops.classList.toggle("duas", p.tipo === "duelo");
    var opcoes = [];
    if (p.tipo === "quem") {
      en.appendChild(el("span", "citacao", p.texto));
      en.appendChild(el("span", "apoio", "mandada em " + p.data));
      var outros = embaralha(MEMBROS.filter(function (m) { return m !== p.autor; })).slice(0, 3);
      opcoes = embaralha([p.autor].concat(outros)).map(function (m) { return { txt: m, certa: m === p.autor }; });
    } else if (p.tipo === "completa") {
      var c = el("span", "citacao");
      c.appendChild(document.createTextNode(p.antes));
      c.appendChild(el("span", "lacuna", " ? "));
      c.appendChild(document.createTextNode(p.depois));
      en.appendChild(c);
      en.appendChild(el("span", "apoio", "disse " + p.autor + " em " + p.data));
      opcoes = embaralha([p.certa].concat(p.erradas)).map(function (t) { return { txt: t, certa: t === p.certa }; });
    } else if (p.tipo === "duelo") {
      en.appendChild(el("span", null, p.titulo));
      en.appendChild(el("span", "apoio", "de " + B.de.slice(0, 5) + " a " + B.ate.slice(0, 5) + ", contando a conversa toda"));
      var lados = embaralha([p.a, p.b]), max = Math.max(p.a.valor, p.b.valor);
      opcoes = lados.map(function (l) { return { txt: l.nome, certa: l.valor === max, valor: fmt(l.valor) + " " + p.unidade }; });
    } else {
      en.appendChild(el("span", null, p.pergunta));
      opcoes = embaralha([p.certa].concat(p.erradas)).map(function (t) { return { txt: t, certa: t === p.certa }; });
    }
    opcoes.forEach(function (o) {
      var b = el("button", "opcao", o.txt); b.type = "button";
      b._o = o;
      b.addEventListener("click", function () { responder(b); });
      ops.appendChild(b);
    });
    // cronômetro por diferença de relógio, para não depender da taxa de quadros
    var total = TEMPO[p.tipo] * 1000, ini = Date.now(), barra = $("barraTempo");
    barra.classList.remove("urgente"); barra.style.transform = "scaleX(1)";
    P.inicio = ini; P.total = total; P.respondida = false;
    clearInterval(timer);
    timer = setInterval(function () {
      var resta = Math.max(0, total - (Date.now() - ini));
      barra.style.transform = "scaleX(" + (resta / total) + ")";
      barra.classList.toggle("urgente", resta < total * 0.3);
      if (resta <= 0) responder(null);
    }, 50);
  }

  function responder(botao) {
    if (P.respondida) return;
    P.respondida = true; clearInterval(timer);
    var p = P.perguntas[P.i];
    var gasto = Math.min(P.total, Date.now() - P.inicio), resta = P.total - gasto;
    var certo = !!(botao && botao._o.certa);
    var ganho = certo ? Math.round(MAX_PONTOS / 2 + (MAX_PONTOS / 2) * (resta / P.total)) : 0;
    P.pontos += ganho; if (certo) P.acertos++;
    P.grade.push(!botao ? "⬛" : !certo ? "🟥" : resta / P.total >= 0.5 ? "🟩" : "🟨");
    P.hist.push({ p: p, certo: certo, tempo: gasto, escolha: botao ? botao._o.txt : null, ganho: ganho });
    if (p.tipo === "quem") {
      var c = P.conhece[p.autor] || (P.conhece[p.autor] = { a: 0, t: 0 });
      c.t++; if (certo) c.a++;
    }
    var bs = $("opcoes").querySelectorAll(".opcao");
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i]; b.disabled = true;
      if (b._o.certa) b.classList.add("certa");
      else if (b === botao) b.classList.add("errada");
      else b.classList.add("apagada");
      if (b._o.valor) b.appendChild(el("span", "valor", b._o.valor));
    }
    var v = $("veredito"); v.textContent = "";
    var cab = !botao ? "O tempo acabou." : certo ? "Procedente! +" + ganho : "Improcedente.";
    v.appendChild(el("b", null, cab + " "));
    var extra = "";
    if (p.tipo === "quem") extra = "Foi " + p.autor + ".";
    else if (p.tipo === "completa") extra = "“" + p.texto + "”";
    else if (p.tipo === "quando") extra = p.nota;
    v.appendChild(document.createTextNode(extra));
    v.hidden = false;
    $("pontosHud").textContent = fmt(P.pontos) + " pts";
    if (certo) {
      var g = $("ganho"); g.textContent = "+" + ganho; g.classList.remove("mostra"); void g.offsetWidth; g.classList.add("mostra");
      var ct = $("cartao"); ct.classList.remove("martelo"); void ct.offsetWidth; ct.classList.add("martelo");
    }
    var bp = $("btProxima"); bp.textContent = P.i + 1 < TOTAL ? "Próxima ›" : "Ver a sentença ›"; bp.style.visibility = "visible"; bp.focus({ preventScroll: true });
  }

  $("btProxima").addEventListener("click", function () {
    P.i++;
    if (P.i < TOTAL) pergunta(); else terminar();
  });

  /* ---------------- sentença ---------------- */
  // a pergunta com a resposta certa, curta para caber no card
  function comResposta(p) {
    if (p.tipo === "quem") return "\u201C" + curto(p.texto, 56) + "\u201D \u00E9 de " + p.autor;
    if (p.tipo === "completa") return "\u201C" + curto(p.texto, 60) + "\u201D";
    if (p.tipo === "duelo") return p.titulo + " " + (p.a.valor > p.b.valor ? p.a.nome : p.b.nome) + ".";
    return curto(p.pergunta, 60) + " " + p.certa + ".";
  }
  function seg(ms) { return (ms / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " s"; }

  function montarResultado() {
    var t = TITULOS.filter(function (x) { return P.pontos >= x[0]; })[0];
    var certos = P.hist.filter(function (h) { return h.certo; }).sort(function (a, b) { return a.tempo - b.tempo; });
    var errados = P.hist.filter(function (h) { return !h.certo; });
    var R = { nome: jogador.nome, pontos: P.pontos, acertos: P.acertos, total: TOTAL, grade: P.grade.slice(),
              titulo: t[1], legenda: t[2], destaques: [] };
    if (certos.length) {
      var m = certos[0];
      R.destaques.push({ tipo: "melhor", rotulo: "Acerto mais rápido · " + seg(m.tempo), texto: comResposta(m.p) });
    }
    if (errados.length) {
      var w = errados.filter(function (h) { return h.escolha && h.p.tipo === "quem"; })[0] ||
              errados.filter(function (h) { return h.escolha; })[0] || errados[0];
      var txt = comResposta(w.p) + (w.p.tipo === "quem" && w.escolha ? ", não de " + w.escolha : "");
      R.destaques.push({ tipo: "pior", rotulo: w.escolha ? "Pior erro" : "Deixou o tempo acabar", texto: txt });
    } else {
      R.destaques.push({ tipo: "pior", rotulo: "Erros", texto: "nenhum. Gabaritou o conselho." });
    }
    var cs = Object.keys(P.conhece).map(function (k) { return { nome: k, a: P.conhece[k].a, t: P.conhece[k].t }; })
      .sort(function (x, y) { return y.a - x.a || (y.a / y.t) - (x.a / x.t); });
    if (cs.length && cs[0].a > 0) {
      R.destaques.push({ tipo: "conhece", rotulo: "Quem mais conhece", texto: cs[0].nome + " (" + cs[0].a + " de " + cs[0].t + ")" });
    }
    return R;
  }

  var R = null, cardPronto = null, textoZap = "";
  function terminar() {
    clearInterval(timer);
    R = montarResultado();
    $("fimNome").textContent = R.nome;
    $("fimTitulo").textContent = R.titulo;
    $("fimLegenda").textContent = R.legenda;
    $("fimPontos").textContent = fmt(R.pontos);
    $("fimAcertos").textContent = R.acertos + " de " + TOTAL + " acertos";
    $("fimGrade").textContent = R.grade.join("");
    var box = $("fimDestaques"); box.textContent = "";
    R.destaques.forEach(function (d) {
      var p = el("p", "destaque " + d.tipo);
      p.appendChild(el("b", null, d.rotulo));
      p.appendChild(el("span", null, d.texto));
      box.appendChild(p);
    });
    textoZap = "⚖️ quiz do conselho ୨୧\n" + R.nome + ": " + fmt(R.pontos) + " pts (" + R.acertos + "/" + TOTAL + ")\n" +
      R.titulo + "\n" + R.grade.join("") + "\n" + linkDoQuiz();
    $("btZap").href = "https://wa.me/?text=" + encodeURIComponent(textoZap);
    $("btSalvar").textContent = "Salvar imagem";
    mostra("tFim");
    // gera o PNG já, para o compartilhar do celular sair direto do toque
    cardPronto = window.QuizCard.gerar(R, linkDoQuiz()).catch(function () { return null; });
  }

  function linkDoQuiz() { return location.origin + location.pathname.replace(/index\.html$/, ""); }

  /* salvar imagem */
  var modal = $("modal");
  function emFrame() { try { return window.self !== window.top; } catch (x) { return true; } }
  function mostrarModal(card) {
    $("modalImg").src = card.url;
    $("modalBaixar").href = card.url;
    $("modalDica").textContent = emFrame()
      ? "Toque e segure a imagem para salvar (no computador, botão direito e “Salvar imagem”)."
      : "Pronto! Baixe o PNG ou toque e segure a imagem para salvar.";
    modal.hidden = false;
  }
  $("modalFechar").addEventListener("click", function () { modal.hidden = true; });
  $("btSalvar").addEventListener("click", function () {
    var bt = this;
    bt.textContent = "Gerando…";
    cardPronto.then(function (card) {
      bt.textContent = "Salvar imagem";
      if (!card) {
        bt.textContent = "Não deu, toque de novo";
        cardPronto = window.QuizCard.gerar(R, linkDoQuiz()).catch(function () { return null; });
        return;
      }
      var arq = null;
      try { arq = new File([card.blob], "quiz-conselho.png", { type: "image/png" }); } catch (e) { arq = null; }
      if (arq && !emFrame() && navigator.canShare && navigator.canShare({ files: [arq] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
        navigator.share({ files: [arq], title: "quiz do conselho" })
          .catch(function (err) { if (!err || err.name !== "AbortError") mostrarModal(card); });
        return;
      }
      mostrarModal(card);
    });
  });

  $("btCopiar").addEventListener("click", function () {
    var bt = this;
    var ok = function () { bt.textContent = "Copiado ♡"; setTimeout(function () { bt.textContent = "Copiar texto"; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(textoZap).then(ok, function () { copiaVelha(); ok(); });
    else { copiaVelha(); ok(); }
  });
  function copiaVelha() {
    var t = el("textarea"); t.value = textoZap; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) { /* sem cópia */ } document.body.removeChild(t);
  }
  $("btDeNovo").addEventListener("click", function () { comecar(jogador); });
  $("btTrocar").addEventListener("click", function () { mostra("tAbertura"); });

  // teste: ?demo=PONTOS abre a sentença de uma partida simulada (só com o parâmetro na URL)
  if (Q.has("demo")) {
    jogador = { nome: limpaNome(Q.get("nome")) || "gustv", membro: true };
    P = { perguntas: sortear(), i: 0, pontos: 0, acertos: 0, grade: [], hist: [], conhece: {} };
    var alvo = Math.max(0, Math.min(10000, parseInt(Q.get("demo"), 10) || 0));
    P.perguntas.forEach(function (p, k) {
      var certo = alvo > 0 && (k < Math.ceil(alvo / 1000) || alvo === 10000), tempo = 1800 + k * 500;
      var ganho = certo ? Math.min(1000, Math.round(alvo / Math.max(1, Math.ceil(alvo / 1000)))) : 0;
      P.pontos += ganho; if (certo) P.acertos++;
      P.grade.push(certo ? (k % 3 ? "🟩" : "🟨") : (k % 2 ? "🟥" : "⬛"));
      var errada = p.tipo === "quem" ? MEMBROS.filter(function (m) { return m !== p.autor; })[0] : "x";
      P.hist.push({ p: p, certo: certo, tempo: tempo, escolha: certo || k % 2 === 0 ? (certo ? "" : null) : errada, ganho: ganho });
      if (p.tipo === "quem") { var c = P.conhece[p.autor] || (P.conhece[p.autor] = { a: 0, t: 0 }); c.t++; if (certo) c.a++; }
    });
    terminar();
  }
})();
