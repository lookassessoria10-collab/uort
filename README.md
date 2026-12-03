# UORT · Estratégia de Marca, Comunicação e Crescimento

Apresentação interativa da **LOOK Assessoria de Comunicação** para a **UORT — Ortopedia & Traumatologia**.

Site estático (HTML, CSS e JavaScript puros, sem build e sem dependências), otimizado para desktop e celular.

## Recursos

- **Início** com atalhos: trilha personalizada, apresentação completa, sumário, mural e quiz
- **“O que você quer saber?”** — 2 perguntas montam uma trilha só com as lâminas de interesse
- **Apresentação** com as 64 lâminas, transições, barra de progresso por capítulo, zoom com pinça, navegação por teclado e gestos
- **Cards clicáveis** nas lâminas 12 e 18, que levam direto a cada tema
- **Sumário com busca** (sem diferenciar acentos)
- **Mural antes × depois** (lâmina 16): comparação deslizante ou lado a lado das 7 páginas
- **Ferramenta de análise funcional** (lâminas 32–38): botão que abre a Análise de Movimento UORT
- **Página de especialidade** (lâmina 49): a landing page inteira, rolável dentro de uma janela de navegador
- **Áudios de exemplo da BTN** (lâmina 52): testemunhais da BandNews FM e da Jovem Pan FM
- **Televisão** (lâminas 59–63): quatro cenários com mapa de inserções (TV Bahia e TV Record, incluindo merchandising na Record) e o comparativo entre eles
- **Exemplo de merchandising** (lâmina 62): botão que abre um vídeo de referência do formato
- **Teste de conhecimentos** com link para a lâmina de cada resposta

## Como abrir no computador

Dê dois cliques em `ABRIR-APRESENTACAO.bat` (Windows). Ele inicia um servidor local em
`http://localhost:5173` e abre o navegador. Não é preciso instalar nada.

Alternativa manual:

```powershell
powershell -ExecutionPolicy Bypass -File servidor.ps1 -Porta 5173
```

## Publicar na web (Vercel)

1. Em [vercel.com/new](https://vercel.com/new), importe este repositório.
2. **Framework Preset:** `Other` · **Build Command:** vazio · **Output Directory:** `.` (raiz).
3. Clique em *Deploy*. A cada `push` no GitHub, o site é atualizado automaticamente.

## Estrutura

```
index.html           página única (todas as telas são geradas pelo JS)
css/app.css          identidade visual, telas e responsividade
css/tv.css           visual das lâminas de Televisão (desenhadas em 1920×1080)
js/data.js           conteúdo: capítulos, títulos/resumos das lâminas, trilhas, quiz, mural e dados de TV
js/tv.js             gera as lâminas de Televisão a partir dos dados da planilha
js/app.js            navegação, trilha, sumário, zoom, mural, áudio e quiz
assets/slides/       lâminas em 1920 px (desktop)
assets/slides-m/     lâminas em 1000 px (celular)
assets/slides-t/     miniaturas
assets/mural/        páginas do mural antigo e novo
assets/audio/        exemplos de testemunhal BTN
assets/video/        vídeo de exemplo de merchandising
assets/brand/        logos UORT e LOOK
assets/pages/        páginas inteiras exibidas com rolagem (landing page)
servidor.ps1         servidor local em PowerShell
```

## Editar conteúdo

Textos, capítulos, perguntas do quiz, trilhas e os valores de TV ficam em `js/data.js`.

## Atalhos na apresentação

`←` `→` navegar · `S` sumário · `F` tela cheia · `Z` ampliar lâmina · `Esc` fechar

---

# Apresentação institucional UORT (`/institucional`)

Apresentação institucional digital, independente da apresentação de comunicação acima
(arquivos próprios em `institucional/`; nada da raiz foi alterado além do suporte a pastas no `servidor.ps1`).

| Rota | Conteúdo |
| --- | --- |
| `/institucional` | versão digital interativa (rolagem com animações, 20 lâminas: 12 do Pronto Atendimento + 8 da estrutura geral) |
| `/institucional/pdf/` | versão estática 1920×1080, uma lâmina por página, usada para gerar o PDF |
| `/institucional/uort-apresentacao-institucional.pdf` | PDF pronto para download (botão **PDF** sempre visível) |

No computador local: abra `ABRIR-APRESENTACAO.bat` e acesse `http://localhost:5173/institucional`.

## Navegação

Capítulo 01 · Pronto Atendimento Ortopédico (lâminas 01–12) e Capítulo 02 · A estrutura por trás do cuidado (13–20).
Menu: Início · Localização · PA em números · Estrutura do PA · Funcionamento · Conheça a UORT. Barra de
progresso dividida nos dois capítulos (proporcional à extensão de cada um), número da lâmina atual, menu com todas as lâminas e botão de download do PDF.

`→` `PgDn` próxima etapa/lâmina · `←` `PgUp` anterior (no modo apresentação também `↓` `espaço` / `↑`) ·
`Home` `End` início/fim · `P` modo apresentação · `F` tela cheia · `M` menu · `Esc` sair. Com “reduzir movimento” ativado no
sistema, as animações são desligadas e cada lâmina aparece no estado final. No celular, as lâminas viram coluna.

## Atualizar os dados

Todo o conteúdo (textos, números, andares, especialidades, equipamentos, PA, horários, fotos) fica em
**`institucional/js/conteudo.js`**. A versão digital e o PDF leem o mesmo arquivo.

- **Indicadores futuros** (itens de `indicadores` com `futuro: true`: atendimentos mensais/anuais, profissionais, sessões de
  fisioterapia, procedimentos) estão com `valor: null` e **não aparecem** enquanto forem `null`.
  Preencha apenas com dados oficiais e informe também `dataReferencia` (ex.: `'novembro de 2026'`).
- Os números do PA (88 atendimentos e 67 exames de raio X) são **médias semanais**; não convertê-los em
  médias mensais/anuais nem calcular taxas entre eles.
- O horário do PA (seg–sex 7h–19h, sáb 7h–13h = 66 h/semana) é calculado a partir de `pa.horarios`.
- **Fotos com pessoas identificáveis** estão marcadas com `pessoas: true` (fachada à noite e recepção).
  Confirme a autorização de uso institucional; para retirá-las, use `ocultarFotosComPessoas: true`.
- **Contatos**: apenas a central de atendimento oficial ((71) 3011-1719). A sala 616 não é exibida porque a
  localização interna do PA não foi confirmada.
- **Vídeo** (`video`): exibido a partir do Google Drive (link público). O arquivo **não** fica no repositório; o
  iframe (/preview) só é criado quando a pessoa clica em reproduzir, e o botão “Assistir ao vídeo” abre o link /view.
- **Mapa** (`localizacao`): minimapa próprio desenhado com dados do OpenStreetMap (sem API paga). Os dados ficam em
  `institucional/js/mapa-dados.js` (carregado só perto da lâmina 03) e são gerados por `npm run mapa`.
  Mantenha a atribuição “© colaboradores do OpenStreetMap”. O Shopping da Bahia aparece como referência da
  “Região do Iguatemi” (o OpenStreetMap não tem um bairro com esse nome).
- **QR Codes** do PDF (`img/qr-localizacao.svg`, `img/qr-video.svg`): refeitos com `npm run qr` se os links mudarem.

Depois de editar, **regenere o PDF** (abaixo) para que o download fique igual à versão digital.

## Regenerar o PDF e verificar

O PDF é gerado localmente com um Chromium (Chrome/Edge instalados ou o do Playwright) e publicado como
arquivo estático — nada roda no servidor da Vercel. As ferramentas ficam em `tools/pdf/`
(fora do deploy, ver `.vercelignore`). Requer Node 18+.

```powershell
cd tools/pdf
npm install
npm run pdf
```

- `npm run pdf -- --png` também salva uma imagem de cada página em `tools/pdf/saida/` para conferência.
- `npm run verificar` testa a apresentação anterior (`/`), a nova rota em vários tamanhos de tela,
  teclado, modo apresentação, menu, link do PDF, contadores, mapa, vídeo sob demanda, QR Codes, links antigos,
  celular e movimento reduzido.
- `npm run mapa` refaz `mapa-dados.js` (OpenStreetMap/OpenFreeMap; cache em `tools/pdf/cache-mapa/`, fora do Git).
- `npm run qr` refaz os QR Codes e confere a leitura de cada um.
- `npm run fotos -- <pasta-com-originais>` refaz as fotos otimizadas (sem EXIF) a partir dos originais do Drive.
- `node servidor.mjs` serve o site em `http://127.0.0.1:5180` (com `/institucional` funcionando como na Vercel).

## Estrutura

```
institucional/index.html              versão digital
institucional/pdf/index.html          versão estática para o PDF
institucional/js/conteudo.js          dados (editar aqui)
institucional/js/laminas.js           componentes das 20 lâminas (usados pelas duas versões)
institucional/js/mapa.js              desenho e câmera do minimapa (lâmina 03)
institucional/js/mapa-dados.js        dados do mapa gerados por npm run mapa (não editar à mão)
institucional/js/apresentacao.js      animações, rolagem e navegação da versão digital
institucional/js/pdf.js               preparo da versão estática
institucional/css/institucional.css   estilos (escopo próprio, não afeta a apresentação anterior)
institucional/img/                    fotos reais otimizadas
tools/pdf/                            geração do PDF, verificação e otimização de fotos
```
