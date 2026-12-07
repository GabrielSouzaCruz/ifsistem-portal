# IF Conect — Portal

Página de apresentação e entrada do IF Conect: abertura, "O que é", destaques, "Como funciona", os cards dos módulos
(que levam a cada sistema) e o rodapé com os créditos.
Site estático (HTML, CSS e JavaScript), sem build e sem dependências.

Dois arquivos guardam o que aparece na tela, e nenhum dos dois exige mexer em código:

- `conteudo.json`: todos os textos da apresentação (títulos, parágrafos, destaques, passos, menu e créditos).
- `modulos.json`: os cards dos módulos.

## Editar os textos (`conteudo.json`)

Troque o texto entre aspas e mantenha os nomes dos campos, à esquerda dos dois-pontos. O que cada bloco controla:

| Bloco | O que aparece |
|---|---|
| `menu` | os rótulos dos links do menu fixo (`sobre`, `comoFunciona`, `modulos`) |
| `abertura` | `titulo` (título grande), `subtitulo`, `botaoPrincipal` (rola até os módulos) e `botaoSecundario` (rola até "Como funciona") |
| `sobre` | `titulo` e `texto` da seção "O que é o IF Conect" (2 a 3 linhas) |
| `destaques` | `titulo` e a lista `itens`; cada item tem `icone`, `titulo` e `texto` |
| `comoFunciona` | `titulo` e a lista `passos`; cada passo tem `titulo` e `texto` (a numeração é automática) |
| `modulos` | `titulo` da seção dos cards e `tituloProximos` (grupo dos módulos com `ativo: false`) |
| `rodape` | a lista `creditos` (uma linha de texto por item) e a `assinatura` (linha final do rodapé) |

**Créditos:** cada texto da lista `creditos` vira uma linha do rodapé, na mesma ordem (a primeira aparece em destaque).
Para acrescentar uma linha, inclua outro texto entre aspas na lista; para tirar, apague o item. Textos vazios são ignorados.

**Destaques e passos:** dá para acrescentar ou remover itens. A grade dos destaques se ajusta sozinha
(4 colunas no computador, 2 no tablet e 1 no celular).

Cuidados: use aspas duplas, separe os itens por vírgula e não deixe vírgula depois do último item.
Se o arquivo ficar inválido, os textos não aparecem (os módulos continuam funcionando). Para conferir antes do commit,
rode no PowerShell `Get-Content conteudo.json -Raw | ConvertFrom-Json` (sem erro = JSON válido) ou cole o conteúdo em um validador de JSON.

## Incluir um módulo novo

Edite o `modulos.json` e acrescente um item à lista `modulos` (`servicosBase` lista serviços compartilhados, como o auth, que também são pré-aquecidos):

> **Pré-aquecimento:** ao carregar, o portal acorda em segundo plano os serviços de `servicosBase` e os `healthUrl` dos módulos (`fetch` `no-cors`; se falhar, repete a cada 15 s por até 4 min e para na primeira resposta). O portal **não mostra status** nos cards; o botão Acessar nunca depende dessas chamadas.


```json
{"id": "meu-modulo", "nome": "Nome do módulo", "descricao": "O que ele faz.", "icone": "livro", "url": "https://exemplo.onrender.com/login.html", "ativo": true}
```

| Campo | Uso |
|---|---|
| `id` | identificador único, sem espaços nem acentos |
| `nome` | título do card |
| `descricao` | texto curto abaixo do título |
| `icone` | um desenho pronto (`formatura`, `chave`, `conversa`, `livro`, `documento`, `brilho`, `prancheta`, `globo`) ou um emoji; os mesmos nomes valem para os destaques do `conteudo.json` |
| `url` | endereço completo do módulo (abre na mesma aba) |
| `healthUrl` | opcional: endereço `/health` do serviço. Ao abrir a página, o portal o chama em segundo plano para acordá-lo (vazio = não chama) |
| `ativo` | `true` mostra o botão **Acessar**; `false` mostra o card menor, em "Próximos módulos", com o selo "Em breve" |

Para liberar um módulo que já está na lista, preencha a `url` e troque `ativo` para `true`.
Para ter outro desenho, acrescente-o em `ICONES`, no `portal.js`.
Os itens são separados por vírgula, sem vírgula depois do último. Faça o commit e o push na `main`.

## Rodar localmente

Sirva a pasta por HTTP: `py -m http.server 8000` (Windows) ou `python3 -m http.server 8000` e abra <http://localhost:8000>.
Com duplo clique no `index.html` (endereço `file://`), o navegador bloqueia a leitura do `conteudo.json` e do
`modulos.json`, e a página fica sem textos e sem cards.

## Comportamento

- **Menu fixo:** aparece depois que a abertura sai da tela; em telas de até 640px vira um botão de menu (hambúrguer).
- **Animação:** as seções entram com um fade curto ao rolar. Ela fica desligada para quem ativou "reduzir movimento"
  no sistema e não atrasa o carregamento.
- **Capturas de tela:** a pasta `docs/screenshots/` tem o portal em 360, 768 e 1366px de largura.

## Deploy no Render

1. **New → Static Site** e escolha o repositório `ifsistem-portal`.
2. **Branch**: `main`.
3. **Build Command**: deixe em branco.
4. **Publish Directory**: `.`
5. **Create Static Site**. Com o Auto-Deploy ligado (padrão), cada push na `main` publica de novo.

## Licenças

As fontes Inter e Montserrat (`fonts/`) usam a licença SIL Open Font License 1.1, incluída na mesma pasta.
