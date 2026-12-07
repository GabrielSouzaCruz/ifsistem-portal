'use strict';

/* Portal publico. Textos da apresentacao: conteudo.json (elementos com data-texto e listas montadas aqui).
 * Cards: modulos.json (fonte unica). Modulo inativo vira card sem link.
 * Para testar localmente, sirva a pasta por HTTP (ex.: py -m http.server), pois file:// bloqueia o fetch. */

/* Desenhos disponiveis para o campo "icone" (traco 24x24). Qualquer outro texto, como um emoji, e mostrado como esta. */
const ICONES = {
    formatura: ['M2 9.5 12 5l10 4.5L12 14 2 9.5Z', 'M6 11.5V16c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.5', 'M22 9.5V15'],
    chave: ['M12 15.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z', 'M10.8 12.2 20 3', 'M16.5 6.5l3 3', 'M13.5 9.5l2 2'],
    conversa: ['M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z', 'M7.5 9.5h9', 'M7.5 13h5.5'],
    livro: ['M12 6.5C10 5 7 4.5 3 4.5v13c4 0 7 .5 9 2 2-1.5 5-2 9-2v-13c-4 0-7 .5-9 2Z', 'M12 6.5v13'],
    documento: ['M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z', 'M14 3v5h5', 'M8.5 13h7', 'M8.5 16.5h7'],
    brilho: ['M11 4l1.9 5.1L18 11l-5.1 1.9L11 18l-1.9-5.1L4 11l5.1-1.9L11 4Z', 'M19 16v5', 'M16.5 18.5h5'],
    prancheta: ['M9 4.5H7a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V5.5a1 1 0 0 0-1-1h-2', 'M9 3h6v3H9V3Z', 'M9 13.5l2 2 4-4.5'],
    globo: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M3 12h18', 'M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3Z']
};

function el(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
}

function svg(tracos) {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    tracos.forEach(d => {
        const p = document.createElementNS(ns, 'path');
        p.setAttribute('d', d);
        s.appendChild(p);
    });
    return s;
}

function icone(nome, classe = 'modulo-icone') {
    const desenho = Object.hasOwn(ICONES, nome) ? ICONES[nome] : null;
    const i = el('span', classe, desenho ? null : nome || '');
    i.setAttribute('aria-hidden', 'true');
    if (desenho) i.appendChild(svg(desenho));
    return i;
}

/* ---------- Menu fixo: aparece depois da abertura; hamburguer no celular ---------- */

const menu = document.getElementById('menu');
const menuBotao = menu.querySelector('.menu-botao');
const menuLinks = document.getElementById('menu-links');

function abrirMenu(abrir) {
    menuBotao.setAttribute('aria-expanded', String(abrir));
    menuLinks.classList.toggle('aberto', abrir);
}
menuBotao.addEventListener('click', () => abrirMenu(menuBotao.getAttribute('aria-expanded') !== 'true'));
menuLinks.addEventListener('click', e => { if (e.target.closest('a')) abrirMenu(false); });
document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuLinks.classList.contains('aberto')) {
        abrirMenu(false);
        menuBotao.focus();
    }
});

if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
        menu.classList.toggle('visivel', !e.isIntersecting);
        if (e.isIntersecting) abrirMenu(false);
    }, { rootMargin: '-64px 0px 0px 0px' }).observe(document.getElementById('topo'));
} else {
    menu.classList.add('visivel');
}

/* ---------- Rolagem ate as ancoras ---------- */

const raiz = document.documentElement;
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');

/* --altura-menu acompanha a altura real do menu; o scroll-margin-top das secoes usa essa variavel */
function medirMenu() { raiz.style.setProperty('--altura-menu', menu.offsetHeight + 'px'); }
medirMenu();
if ('ResizeObserver' in window) new ResizeObserver(medirMenu).observe(menu);
else addEventListener('resize', medirMenu);

/* scrollIntoView (que respeita o scroll-margin) calcula o destino uma vez, na partida. Se a pagina mudar de altura
 * no caminho (fonte terminando de carregar, textos do conteudo.json chegando), o destino fica velho. Por isso,
 * enquanto ha um alvo, cada mudanca de layout refaz o scrollIntoView, e ao fim da rolagem confere onde parou.
 * Qualquer acao do usuario (roda, toque, tecla) cancela a correcao. */
let alvo = null;
let limiteAlvo = 0;
let fimRolagem = 0;

function rolarAte(secao) {
    alvo = secao;
    limiteAlvo = Date.now() + 10000;
    secao.scrollIntoView({ behavior: menosMovimento.matches ? 'auto' : 'smooth', block: 'start' });
    aguardarFim();
}

function aguardarFim() {
    clearTimeout(fimRolagem);
    fimRolagem = setTimeout(conferirParada, 180);
}

function conferirParada() {
    if (!alvo) return;
    const margem = parseFloat(getComputedStyle(alvo).scrollMarginTop) || 0;
    const fora = Math.abs(alvo.getBoundingClientRect().top - margem) > 2;
    const noFim = scrollY >= raiz.scrollHeight - innerHeight - 1; // pagina acabou: nao da para descer mais
    if (fora && !noFim && Date.now() < limiteAlvo) rolarAte(alvo);
    else alvo = null;
}

function realinhar() {
    if (alvo && Date.now() < limiteAlvo) alvo.scrollIntoView({ behavior: menosMovimento.matches ? 'auto' : 'smooth', block: 'start' });
}

addEventListener('scroll', () => { if (alvo) aguardarFim(); }, { passive: true });
['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, () => { alvo = null; }, { passive: true }));
if ('ResizeObserver' in window) new ResizeObserver(realinhar).observe(document.body);
if (document.fonts) document.fonts.ready.then(realinhar);

document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const secao = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!secao) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    if (secao.matches('section')) {
        secao.setAttribute('tabindex', '-1');
        secao.focus({ preventScroll: true });
    }
    rolarAte(secao);
});

/* Entrou com #ancora no endereco: alinha de novo quando os textos e as fontes chegarem */
if (location.hash) {
    const inicial = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (inicial) { alvo = inicial; limiteAlvo = Date.now() + 10000; }
}

/* Entrada das secoes ao rolar: so quando o <head> ligou .js-anima (suporte + sem prefers-reduced-motion) */
if (document.documentElement.classList.contains('js-anima')) {
    const revelar = new IntersectionObserver(entradas => entradas.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('visivel');
        revelar.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.revelar').forEach(s => revelar.observe(s));
}

/* ---------- Textos da apresentacao (conteudo.json) ---------- */

let conteudo = null;

/* Le "a.b.c" dentro do objeto; undefined se o caminho nao existir */
const ler = (obj, caminho) => caminho.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);

function montarLista(id, itens, fazer) {
    const alvo = document.getElementById(id);
    if (alvo && Array.isArray(itens)) alvo.replaceChildren(...itens.map(fazer));
}

function aplicarConteudo(c) {
    conteudo = c;
    document.querySelectorAll('[data-texto]').forEach(e => {
        const v = ler(c, e.dataset.texto);
        if (typeof v === 'string') e.textContent = v;
    });
    montarLista('destaques-lista', ler(c, 'destaques.itens'), d => {
        const li = el('li', 'destaque');
        li.append(icone(d.icone, 'destaque-icone'), el('h3', null, d.titulo), el('p', null, d.texto));
        return li;
    });
    montarLista('passos-lista', ler(c, 'comoFunciona.passos'), (p, i) => {
        const li = el('li', 'passo');
        li.append(el('span', 'passo-numero', String(i + 1)), el('h3', null, p.titulo), el('p', null, p.texto));
        return li;
    });
    /* Uma linha por texto; linhas vazias sao ignoradas para nao sobrar espaco no rodape */
    const creditos = ler(c, 'rodape.creditos');
    montarLista('creditos-lista', Array.isArray(creditos) ? creditos.filter(t => typeof t === 'string' && t.trim()) : null,
        t => el('p', null, t));
}

/* ---------- Pre-aquecimento dos servicos ---------- */

const LIMITE_MS = 4 * 60 * 1000;
const INTERVALO_MS = 15000;
const iniciados = new Set();

/* Pre-aquecimento: acorda os servicos (Render dorme) sem bloquear a tela. no-cors: qualquer resposta, mesmo opaca, basta.
 * Silencioso (sem selo): se a chamada falhar, tenta de novo a cada 15 s por ate 4 min; para na primeira resposta. */
function aquecer(url) {
    if (!url || iniciados.has(url)) return;
    iniciados.add(url);
    const inicio = Date.now();
    const tentar = () => {
        fetch(url, { mode: 'no-cors', cache: 'no-store' }).catch(() => {
            if (Date.now() - inicio < LIMITE_MS) setTimeout(tentar, INTERVALO_MS);
        });
    };
    tentar();
}

/* ---------- Cards dos modulos (modulos.json) ---------- */

const disponivel = m => Boolean(m.ativo && m.url);

function card(m) {
    const c = el('article', 'modulo' + (disponivel(m) ? '' : ' inativo'));
    c.appendChild(icone(m.icone));
    c.appendChild(el('h3', null, m.nome));
    c.appendChild(el('p', null, m.descricao));
    if (disponivel(m)) {
        const a = el('a', 'btn', 'Acessar');
        a.href = m.url; // sem target: abre sempre na mesma aba
        a.setAttribute('aria-label', 'Acessar ' + m.nome);
        a.appendChild(svg(['M5 12h14', 'M13 6l6 6-6 6']));
        c.appendChild(a);
    } else {
        c.appendChild(el('span', 'selo-breve', 'Em breve'));
    }
    return c;
}

/* Sem titulo: so a grade (o titulo "Modulos disponiveis" e o da propria secao). Com titulo: grupo com h2 proprio. */
function grupo(chaveTitulo, padrao, classe, lista) {
    if (!lista.length) return [];
    const g = el('div', 'portal-grade ' + classe);
    g.append(...lista.map(card));
    if (!chaveTitulo) return [g];
    const s = el('section', 'grupo');
    const h = el('h2', 'grupo-titulo', (conteudo && ler(conteudo, chaveTitulo)) || padrao);
    h.dataset.texto = chaveTitulo;
    s.append(h, g);
    return [s];
}

function carregar(arquivo) {
    return fetch(arquivo, { cache: 'no-cache' }).then(r => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
    });
}

carregar('conteudo.json').then(aplicarConteudo).catch(() => { /* sem textos: os modulos continuam funcionando */ });

carregar('modulos.json')
    .then(dados => {
        const lista = Array.isArray(dados) ? dados : dados.modulos || [];
        const base = Array.isArray(dados) ? [] : dados.servicosBase || [];
        base.forEach(aquecer);
        lista.filter(disponivel).forEach(m => aquecer(m.healthUrl));
        return lista;
    })
    .then(lista => document.getElementById('modulos-lista').replaceChildren(
        ...grupo(null, '', 'ativos', lista.filter(disponivel)),
        ...grupo('modulos.tituloProximos', 'Próximos módulos', 'proximos', lista.filter(m => !disponivel(m)))))
    .catch(() => {
        document.getElementById('modulos-lista').textContent = 'Não foi possível carregar os módulos. Recarregue a página.';
    });
