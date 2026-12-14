/* ⋅˚₊‧ ୨୧ ‧₊˚ ⋅ conselho ⊹₊˚⊹♡ · quiz */
(function () {
  "use strict";
  var B = window.BANCO;
  var MEMBROS = B.membros;
  var POR_PARTIDA = { quem: 5, completa: 2, duelo: 2, quando: 1 };
  var TEMPO = { quem: 12, completa: 12, duelo: 8, quando: 10 };
  var TOTAL = 10, MAX_PONTOS = 1000;
  var LS_PARTIDAS = "conselhoQuiz.partidas", LS_VISTAS = "conselhoQuiz.vistas", LS_NOME = "conselhoQuiz.nome";
  var FB_VERSAO = "10.12.2";

  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function embaralha(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(n) { return n.toLocaleString("pt-BR"); }
  function lerLS(k, padrao) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? padrao : v; } catch (e) { return padrao; } }
  function gravarLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado: segue sem guardar */ } }
  function limpaNome(s) { return String(s || "").replace(/[<>\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, 20); }

  /* ---------------- telas ---------------- */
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

  // promessa com prazo: se a rede travar, segue com o valor reserva
  function comPrazo(prom, ms, reserva) {
    return new Promise(function (ok) {
      var feito = false, t = setTimeout(function () { if (!feito) { feito = true; ok(reserva()); } }, ms);
      prom.then(function (v) { if (!feito) { feito = true; clearTimeout(t); ok(v); } },
                function () { if (!feito) { feito = true; clearTimeout(t); ok(reserva()); } });
    });
  }

  /* ---------------- ranking: Firestore se houver config, senão só neste aparelho ---------------- */
  var Ranking = {
    modo: "local", fs: null, db: null, pronto: null,
    iniciar: function () {
      var cfg = window.FIREBASE_CONFIG, self = this;
      if (!cfg || !cfg.projectId || !cfg.apiKey) { this.pronto = Promise.resolve("local"); return this.pronto; }
      var base = "https://www.gstatic.com/firebasejs/" + FB_VERSAO + "/";
      this.pronto = comPrazo(Promise.all([import(base + "firebase-app.js"), import(base + "firebase-firestore.js")])
        .then(function (m) {
          var app = m[0].initializeApp(cfg);
          self.fs = m[1]; self.db = m[1].getFirestore(app); self.modo = "online";
          return "online";
        }), 10000, function () { self.modo = "local"; return "local"; });
      return this.pronto;
    },
    locais: function () { return lerLS(LS_PARTIDAS, []); },
    salvar: function (reg) {
      var lista = this.locais(); lista.push(Object.assign({}, reg, { criado: Date.now() }));
      gravarLS(LS_PARTIDAS, lista.slice(-300));
      var self = this;
      return this.pronto.then(function () {
        if (self.modo !== "online") return false;
        var f = self.fs;
        return comPrazo(f.addDoc(f.collection(self.db, "pontuacoes"), Object.assign({}, reg, { criado: f.serverTimestamp(), v: 1 }))
          .then(function () { self.falhou = false; return true; }), 8000, function () { self.falhou = true; return false; });
      });
    },
    listar: function () {
      var self = this;
      return this.pronto.then(function () {
        if (self.modo !== "online") return self.locais();
        var f = self.fs;
        return comPrazo(f.getDocs(f.query(f.collection(self.db, "pontuacoes"), f.orderBy("pontos", "desc"), f.limit(1000)))
          .then(function (snap) { var out = []; snap.forEach(function (d) { out.push(d.data()); }); self.falhou = false; return out; }),
          8000, function () { self.falhou = true; return self.locais(); });
      });
    },
    textoModo: function () {
      if (this.modo === "online" && !this.falhou) return "Ranking compartilhado do conselho.";
      if (this.modo === "online") return "Sem conexão com o ranking compartilhado agora: mostrando as partidas deste aparelho.";
      return "Ranking só deste aparelho por enquanto (o compartilhado ainda não foi ligado). Mande o texto no zap!";
    }
  };
  Ranking.iniciar();

  function melhores(partidas) {
    var por = {};
    partidas.forEach(function (p) {
      if (!p || typeof p.pontos !== "number" || !p.nome) return;
      var k = p.nome.toLowerCase();
      if (!por[k] || p.pontos > por[k].pontos) por[k] = p;
    });
    return Object.keys(por).map(function (k) { return por[k]; }).sort(function (a, b) { return b.pontos - a.pontos || b.acertos - a.acertos; });
  }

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
    $("btVerRanking").addEventListener("click", function () { abrirRanking(); });
  })();

  /* ---------------- sorteio das perguntas ---------------- */
  function sortear() {
    var vistas = lerLS(LS_VISTAS, []);
    var usadas = {}; // não repetir a mesma citação em dois tipos na mesma partida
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
        if (tipo === "duelo" && usadas["duelo:" + p.chave]) continue; // dois duelos da mesma estatística, não
        if (p.chave) usadas["duelo:" + p.chave] = 1;
        if (p.texto) usadas[p.texto] = 1;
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
    P = { perguntas: sortear(), i: 0, pontos: 0, acertos: 0, grade: [], conhece: {} };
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
    // cronômetro (por diferença de relógio, para não depender da taxa de quadros)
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
    var resta = Math.max(0, P.total - (Date.now() - P.inicio));
    var certo = !!(botao && botao._o.certa);
    var ganho = certo ? Math.round(MAX_PONTOS / 2 + (MAX_PONTOS / 2) * (resta / P.total)) : 0;
    P.pontos += ganho; if (certo) P.acertos++;
    P.grade.push(!botao ? "⬛" : !certo ? "🟥" : resta / P.total >= 0.5 ? "🟩" : "🟨");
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

  /* ---------------- fim ---------------- */
  var textoZap = "";
  function terminar() {
    clearInterval(timer);
    var reg = { nome: jogador.nome, membro: jogador.membro, pontos: P.pontos, acertos: P.acertos, total: TOTAL, conhece: P.conhece };
    $("fimNome").textContent = jogador.nome;
    $("fimPontos").textContent = fmt(P.pontos);
    $("fimAcertos").textContent = P.acertos + " de " + TOTAL + " acertos";
    $("fimGrade").textContent = P.grade.join("");
    $("fimPosicao").textContent = "Consultando o ranking…";
    $("fimModo").textContent = "";
    montarZap(null);
    mostra("tFim");
    Ranking.salvar(reg).then(function () { return Ranking.listar(); }).then(function (lista) {
      var tops = melhores(lista);
      var eu = jogador.nome.toLowerCase();
      var acima = tops.filter(function (t) { return t.nome.toLowerCase() !== eu && t.pontos > P.pontos; }).length;
      var meu = tops.filter(function (t) { return t.nome.toLowerCase() === eu; })[0];
      var pos = acima + 1;
      var txt = "#" + pos + " de " + tops.length + " no ranking";
      if (meu && meu.pontos > P.pontos) txt += " · seu recorde é " + fmt(meu.pontos);
      $("fimPosicao").textContent = txt;
      $("fimModo").textContent = Ranking.textoModo();
      montarZap(pos);
    });
  }

  function linkDoQuiz() { return location.origin + location.pathname.replace(/index\.html$/, ""); }
  function montarZap(pos) {
    textoZap = "⚖️ quiz do conselho ୨୧\n" +
      jogador.nome + ": " + fmt(P.pontos) + " pts (" + P.acertos + "/" + TOTAL + ")" + (pos ? " · #" + pos + " no ranking" : "") + "\n" +
      P.grade.join("") + "\n" + linkDoQuiz();
    $("btZap").href = "https://wa.me/?text=" + encodeURIComponent(textoZap);
  }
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
  $("btRankingFim").addEventListener("click", function () { abrirRanking(); });

  /* ---------------- ranking ---------------- */
  var abaAtual = "geral";
  function abrirRanking() { mostra("tRanking"); desenharRanking(); }
  function trocarAba(a) {
    abaAtual = a;
    $("abaGeral").classList.toggle("ativa", a === "geral"); $("abaGeral").setAttribute("aria-selected", a === "geral");
    $("abaConhece").classList.toggle("ativa", a === "conhece"); $("abaConhece").setAttribute("aria-selected", a === "conhece");
    desenharRanking();
  }
  $("abaGeral").addEventListener("click", function () { trocarAba("geral"); });
  $("abaConhece").addEventListener("click", function () { trocarAba("conhece"); });
  $("btJogarRanking").addEventListener("click", function () { if (jogador) comecar(jogador); else mostra("tAbertura"); });
  $("btInicio").addEventListener("click", function () { mostra("tAbertura"); });

  function desenharRanking() {
    var box = $("listaRanking"); box.textContent = "";
    box.appendChild(el("p", "vazio", "Abrindo os autos…"));
    Ranking.listar().then(function (lista) {
      box.textContent = "";
      $("rankingModo").textContent = Ranking.textoModo();
      if (abaAtual === "geral") desenharGeral(box, lista); else desenharConhece(box, lista);
    });
  }
  function desenharGeral(box, lista) {
    var tops = melhores(lista).slice(0, 30);
    if (!tops.length) { box.appendChild(el("p", "vazio", "Ninguém depôs ainda. Seja o primeiro.")); return; }
    var ol = el("ol"), eu = jogador ? jogador.nome.toLowerCase() : "";
    var medalha = ["🥇", "🥈", "🥉"];
    tops.forEach(function (t, i) {
      var li = el("li"); if (t.nome.toLowerCase() === eu) li.className = "eu";
      li.appendChild(el("span", "pos", medalha[i] || (i + 1) + "º"));
      li.appendChild(el("span", "nome", t.nome));
      li.appendChild(el("span", "pts", fmt(t.pontos)));
      ol.appendChild(li);
    });
    box.appendChild(ol);
  }
  function desenharConhece(box, lista) {
    var algum = false;
    MEMBROS.forEach(function (alvo) {
      var soma = {};
      lista.forEach(function (p) {
        var c = p && p.conhece && p.conhece[alvo];
        if (!c || !p.nome || p.nome.toLowerCase() === alvo.toLowerCase()) return;
        var k = p.nome.toLowerCase();
        var s = soma[k] || (soma[k] = { nome: p.nome, a: 0, t: 0 });
        s.a += +c.a || 0; s.t += +c.t || 0;
      });
      var rk = Object.keys(soma).map(function (k) { return soma[k]; }).filter(function (s) { return s.t > 0; })
        .sort(function (x, y) { return (y.a / y.t) - (x.a / x.t) || y.a - x.a; });
      var d = el("div", "alvo");
      var h = el("h3", null, "Quem mais conhece "); h.appendChild(el("span", "n", alvo)); d.appendChild(h);
      var p = el("p");
      if (!rk.length) p.appendChild(el("span", "mini", "ninguém respondeu sobre essa pessoa ainda"));
      else {
        algum = true;
        rk.slice(0, 3).forEach(function (s, i) {
          if (i) p.appendChild(document.createTextNode(" · "));
          p.appendChild(el("span", i === 0 ? "lider" : null, (i === 0 ? "♡ " : "") + s.nome + " " + Math.round(100 * s.a / s.t) + "% (" + s.a + "/" + s.t + ")"));
        });
      }
      d.appendChild(p); box.appendChild(d);
    });
    if (!algum) box.insertBefore(el("p", "vazio", "Conta quem acerta o “quem mandou essa?” de cada um."), box.firstChild);
  }
})();
