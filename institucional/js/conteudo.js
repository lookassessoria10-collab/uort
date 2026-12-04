/* ==========================================================================
   UORT · Apresentação institucional — CONTEÚDO
   Fonte única de dados para a versão digital (/institucional) e para o PDF
   (/institucional/pdf). Para atualizar a apresentação, edite apenas este
   arquivo e depois regenere o PDF (ver README.md).

   Regra de integridade: use somente informações oficiais da UORT.
   Indicadores sem dado oficial ficam com valor null e NÃO aparecem.
   Os dados do Pronto Atendimento (PA) ficam separados dos dados da
   estrutura geral da UORT.
   ========================================================================== */
window.UORT_INST = {
  identidade: {
    nome: 'UORT',
    descritor: 'Ortopedia e Traumatologia',
    cidade: 'Salvador, Bahia',
    assinatura: 'Movimento em todas as fases da vida.',
    logo: '/assets/brand/uort.png',
    logoBranco: '/assets/brand/uort-white.png',
    pdf: '/institucional/uort-apresentacao-institucional.pdf',
    pdfNome: 'uort-apresentacao-institucional.pdf',
  },

  // Documentos de origem (pasta oficial no Google Drive da UORT)
  fontes: [
    { id: 'estrutura', titulo: 'Estrutura UORT 6.docx', conteudo: 'Estrutura geral: 6º e 11º andar, tecnologia e horário da fisioterapia' },
    { id: 'pa', titulo: 'apresentacao_estrutura_pronto_atendimento_uort.pptx', conteudo: 'Pronto Atendimento: horários, recursos assistenciais e médias semanais' },
    { id: 'briefing', titulo: 'Briefing institucional da UORT', conteudo: 'Especialidades, tratamentos, endereço, telefone e posicionamento' },
  ],
  // Data de referência dos indicadores: preencher quando a UORT informar (ex.: 'novembro de 2026')
  dataReferencia: null,

  capitulos: [
    { id: 'pa', numero: '01', titulo: 'Pronto Atendimento Ortopédico' },
    { id: 'institucional', numero: '02', titulo: 'A estrutura por trás do cuidado' },
  ],

  // Menu principal: rótulo → lâmina de destino (grupo = lâminas que acendem o item)
  menu: [
    { rotulo: 'Início', alvo: 'capa', grupo: ['capa', 'pa-acesso'] },
    { rotulo: 'Localização', alvo: 'pa-localizacao', grupo: ['pa-localizacao'] },
    { rotulo: 'PA em números', alvo: 'pa-numeros', grupo: ['pa-numeros', 'pa-video'] },
    { rotulo: 'Estrutura do PA', alvo: 'pa-estrutura', grupo: ['pa-estrutura', 'pa-ambientes', 'pa-raiox', 'pa-procedimentos', 'pa-observacao'] },
    { rotulo: 'Funcionamento', alvo: 'pa-fluxo', grupo: ['pa-fluxo', 'pa-horario'] },
    { rotulo: 'Conheça a UORT', alvo: 'transicao', grupo: ['transicao', 'numeros', 'estrutura-fisica', 'especialidades', 'tecnologia', 'tratamentos', 'continuidade', 'encerramento'] },
  ],

  // Sequência das lâminas (cada uma = uma página do PDF).
  // fixa: altura da lâmina fixada, em telas (scroll storytelling); alvos: paradas das setas do teclado.
  // ancoras: identificadores antigos que continuam funcionando como links (#id).
  laminas: [
    { id: 'capa', capitulo: 'pa', titulo: 'Capa', tema: 'dark' },
    { id: 'pa-acesso', capitulo: 'pa', titulo: 'Acesso imediato', tema: 'teal', fixa: 1.7, alvos: [0.08, 0.96], ancoras: ['pa-abertura'] },
    { id: 'pa-localizacao', capitulo: 'pa', titulo: 'Localização', tema: 'light', fixa: 3.6, alvos: [0.02, 0.34, 0.6, 0.78, 0.98] },
    { id: 'pa-numeros', capitulo: 'pa', titulo: 'O PA em números', tema: 'dark', fixa: 2.2, alvos: [0.06, 0.62, 0.98] },
    { id: 'pa-video', capitulo: 'pa', titulo: 'Por dentro do PA', tema: 'light' },
    { id: 'pa-estrutura', capitulo: 'pa', titulo: 'Estrutura física e assistencial', tema: 'light', fixa: 3.2, alvos: [0.07, 0.21, 0.36, 0.5, 0.64, 0.79, 0.95] },
    { id: 'pa-ambientes', capitulo: 'pa', titulo: 'Conheça nossa estrutura', tema: 'dark', fixa: 3.4, alvos: [0, 0.34, 0.67, 1] },
    { id: 'pa-raiox', capitulo: 'pa', titulo: 'Raio X digital', tema: 'navy', fixa: 2, alvos: [0.1, 0.96] },
    { id: 'pa-procedimentos', capitulo: 'pa', titulo: 'Procedimentos e medicação', tema: 'light' },
    { id: 'pa-observacao', capitulo: 'pa', titulo: 'Observação', tema: 'teal', fixa: 1.8, alvos: [0.1, 0.96] },
    { id: 'pa-fluxo', capitulo: 'pa', titulo: 'Fluxo assistencial', tema: 'light', fixa: 2.4, alvos: [0.48, 0.98] },
    { id: 'pa-horario', capitulo: 'pa', titulo: 'Horários', tema: 'dark' },
    { id: 'transicao', capitulo: 'institucional', titulo: 'A estrutura por trás do cuidado', tema: 'dark', fixa: 1.7, alvos: [0.04, 0.96], ancoras: ['estrutura-movimento'] },
    { id: 'numeros', capitulo: 'institucional', titulo: 'UORT em números', tema: 'dark' },
    { id: 'estrutura-fisica', capitulo: 'institucional', titulo: 'Estrutura física geral', tema: 'light', fixa: 2.6, alvos: [0.04, 0.96] },
    { id: 'especialidades', capitulo: 'institucional', titulo: 'Especialidades', tema: 'dark' },
    { id: 'tecnologia', capitulo: 'institucional', titulo: 'Tecnologia e equipamentos', tema: 'dark' },
    { id: 'tratamentos', capitulo: 'institucional', titulo: 'Tratamentos e fisioterapia', tema: 'teal', ancoras: ['fisioterapia'] },
    { id: 'continuidade', capitulo: 'institucional', titulo: 'Continuidade do cuidado', tema: 'light', fixa: 2.4, alvos: [0.16, 0.36, 0.56, 0.76, 0.98] },
    { id: 'encerramento', capitulo: 'institucional', titulo: 'Encerramento', tema: 'dark' },
  ],

  /* ---------------------------------------------------------------------
     CAPÍTULO 01 · PRONTO ATENDIMENTO ORTOPÉDICO
     --------------------------------------------------------------------- */
  pa: {
    nome: 'Pronto Atendimento Ortopédico UORT',
    subtitulo: 'Estrutura, capacidade assistencial e acesso ao cuidado especializado.',
    acesso: {
      titulo: 'Salvador já tem acesso imediato.',
      destaque: 'Pronto Atendimento UORT',
      texto: 'Atendimento ortopédico sem necessidade de agendamento prévio, com estrutura própria para avaliação médica, exames, procedimentos e observação.',
      // "acesso imediato" = sem agendamento; não é promessa de ausência de espera
      nota: '“Acesso imediato” refere-se ao atendimento sem agendamento prévio.',
      pilares: [
        { titulo: 'Avaliação ortopédica', texto: 'Consultórios para atendimento médico.' },
        { titulo: 'Raio X digital', texto: 'Sala de exames de imagem na própria estrutura.' },
        { titulo: 'Procedimentos', texto: 'Sala para gesso e sutura.' },
        { titulo: 'Observação assistencial', texto: 'Box com leito de observação.' },
      ],
    },
    // capacidade informada pela unidade (único número do PA exibido)
    capacidade: {
      valor: 180, rotulo: 'pacientes', periodo: 'por dia',
      texto: 'Recepção, triagem, consultórios, raio X digital, procedimentos e observação na mesma estrutura.',
    },
    // Recursos confirmados. icone: desenho de linha em laminas.js
    recursos: [
      { nome: 'Recepção do Pronto Atendimento', texto: 'Acolhimento do paciente na chegada.', icone: 'recepcao' },
      { nome: 'Sala de triagem', texto: 'Avaliação inicial para organizar o atendimento.', icone: 'triagem' },
      { nome: 'Consultórios para atendimento médico', texto: 'Ambientes destinados à avaliação médica.', icone: 'consultorio' },
      { nome: 'Sala de procedimentos', texto: 'Destinada a gesso e sutura.', icone: 'procedimentos' },
      { nome: 'Box com poltrona', texto: 'Para medicação rápida.', icone: 'medicacao' },
      { nome: 'Sala de raio X digital', texto: 'Exames de imagem na estrutura do Pronto Atendimento.', icone: 'raiox' },
      { nome: 'Box com leito de observação', texto: 'Observação de 6 a 12 horas, conforme indicação médica.', icone: 'observacao' },
    ],
    raiox: {
      titulo: 'Recursos de imagem na própria estrutura',
      destaque: 'Sala de raio X digital',
      complemento: 'Disponível na estrutura do Pronto Atendimento UORT, para exames de imagem durante o atendimento.',
    },
    procedimentos: {
      nucleos: [
        { titulo: 'Procedimentos ortopédicos', itens: ['Sala de procedimentos', 'Gesso', 'Sutura'], foto: 'boxGesso' },
        { titulo: 'Medicação', itens: ['Box com poltrona para medicação rápida'] },
      ],
      nota: 'As condutas são definidas conforme a avaliação médica de cada caso.',
    },
    observacao: {
      destaque: '6 a 12 horas',
      de: 6,
      ate: 12,
      texto: 'Box com leito de observação, conforme necessidade e indicação médica.',
      nota: 'Recurso disponível quando indicado: nem todos os pacientes passam por observação, e o período varia conforme cada caso.',
    },
    fluxo: ['Chegada', 'Recepção', 'Triagem', 'Avaliação médica'],
    encaminhamentos: ['Raio X', 'Gesso ou sutura', 'Medicação', 'Observação', 'Orientações e acompanhamento'],
    notaFluxo: 'Fluxo ilustrativo: nem todos os pacientes passam por todas as etapas. Os encaminhamentos dependem da avaliação médica.',
    horarios: [
      { dia: 'Segunda', curto: 'Seg', abre: 7, fecha: 19 },
      { dia: 'Terça', curto: 'Ter', abre: 7, fecha: 19 },
      { dia: 'Quarta', curto: 'Qua', abre: 7, fecha: 19 },
      { dia: 'Quinta', curto: 'Qui', abre: 7, fecha: 19 },
      { dia: 'Sexta', curto: 'Sex', abre: 7, fecha: 19 },
      { dia: 'Sábado', curto: 'Sáb', abre: 7, fecha: 13 },
      { dia: 'Domingo', curto: 'Dom', abre: null, fecha: null },
    ],
  },

  // Localização confirmada: OpenStreetMap (way 109787628, "Empresarial Thomé de Souza",
  // Av. ACM 3244) e ficha da UORT no Google Maps (marcador a cerca de 25 m do centro do edifício).
  // A sala 616 é o endereço cadastrado da clínica; a localização interna do PA não foi
  // confirmada, por isso a sala não é exibida.
  localizacao: {
    titulo: 'Cuidado ortopédico em uma localização estratégica de Salvador',
    edificio: 'Centro Empresarial Thomé de Souza',
    logradouro: 'Avenida Antônio Carlos Magalhães, 3244',
    bairro: 'Caminho das Árvores',
    cidade: 'Salvador, Bahia',
    cep: '41820-000',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=UORT%20Ortopedia%20e%20Traumatologia%2C%20Av.%20Ant%C3%B4nio%20Carlos%20Magalh%C3%A3es%2C%203244%2C%20Salvador',
    qr: '/institucional/img/qr-localizacao.svg',
    atribuicao: '© colaboradores do OpenStreetMap · OpenMapTiles · OpenFreeMap',
    atribuicaoUrl: 'https://www.openstreetmap.org/copyright',
  },

  // Vídeo institucional hospedado no Google Drive (não é copiado para o repositório).
  // Formato vertical 9:16, 48 segundos; conferido em 03/12/2026: acesso público pelo link.
  video: {
    titulo: 'Por dentro do Pronto Atendimento UORT',
    view: 'https://drive.google.com/file/d/1YfWdR7EKlNFreQcXynZzRDYHlz6z41v0/view',
    preview: 'https://drive.google.com/file/d/1YfWdR7EKlNFreQcXynZzRDYHlz6z41v0/preview',
    proporcao: '9 / 16',
    duracao: '0:48',
    capa: 'fachadaLetreiro',
    qr: '/institucional/img/qr-video.svg',
  },

  // Contatos oficiais (briefing da UORT)
  contatos: [
    { tipo: 'telefone', rotulo: 'Central de atendimento', valor: '(71) 3011-1719', href: 'tel:+557130111719' },
  ],

  /* ---------------------------------------------------------------------
     CAPÍTULO 02 · ESTRUTURA GERAL DA UORT
     --------------------------------------------------------------------- */
  transicao: {
    titulo: 'O Pronto Atendimento faz parte de uma estrutura ainda maior',
    subtitulo: 'Conheça os recursos, especialidades e possibilidades de continuidade assistencial da UORT.',
  },

  // Indicadores gerais (estrutura geral, separados do PA). valor: null = sem dado oficial → não é exibido.
  indicadores: [
    { id: 'especialidades', valor: 10, rotulo: 'especialidades', fonte: 'briefing' },
    { id: 'consultorios', valor: 5, rotulo: 'consultórios médicos', fonte: 'estrutura' },
    { id: 'salas-procedimentos', valor: 5, rotulo: 'salas de procedimentos', fonte: 'estrutura' },
    { id: 'equipamentos', valor: 5, rotulo: 'aparelhos de SIS, ondas de choque e ultrassom, somados', detalhe: '2 + 1 + 2', fonte: 'estrutura' },
    // Previstos para inclusão futura (preencher somente com dados oficiais):
    { id: 'atendimentos-mes', valor: null, rotulo: 'atendimentos gerais por mês', futuro: true },
    { id: 'atendimentos-ano', valor: null, rotulo: 'atendimentos gerais por ano', futuro: true },
    { id: 'profissionais', valor: null, rotulo: 'profissionais', futuro: true },
    { id: 'sessoes-fisioterapia', valor: null, rotulo: 'sessões de fisioterapia', futuro: true },
    { id: 'procedimentos', valor: null, rotulo: 'procedimentos realizados', futuro: true },
  ],

  andares: [
    {
      numero: 6,
      titulo: '6º andar',
      itens: [
        { qtd: null, nome: 'Recepção geral' },
        { qtd: 5, nome: 'consultórios médicos' },
        { qtd: 5, nome: 'salas de procedimentos' },
      ],
    },
    {
      numero: 11,
      titulo: '11º andar',
      itens: [{ qtd: null, nome: 'Sala de fisioterapia' }],
      horario: 'Segunda a sexta, das 6h30 às 19h',
    },
  ],

  // Especialidades. ponto = coordenada na figura anatômica (viewBox 400 × 800).
  especialidades: [
    { id: 'ombro', nome: 'Ombro', lado: 'e', ponto: [130, 172] },
    { id: 'cotovelo', nome: 'Cotovelo', lado: 'e', ponto: [108, 322] },
    { id: 'mao', nome: 'Mão e punho', lado: 'e', ponto: [88, 486] },
    { id: 'coluna', nome: 'Coluna', lado: 'd', ponto: [200, 280] },
    { id: 'quadril', nome: 'Quadril', lado: 'd', ponto: [238, 420] },
    { id: 'joelho', nome: 'Joelho', lado: 'd', ponto: [224, 600] },
    { id: 'pe', nome: 'Pé e tornozelo', lado: 'd', ponto: [228, 770] },
    // complementares: não associadas a uma região isolada do corpo
    { id: 'ortopediatria', nome: 'Ortopediatria', complementar: true, texto: 'Cuidado ortopédico da infância e da adolescência' },
    { id: 'tumor', nome: 'Tumor ósseo', complementar: true, texto: 'Atuação que pode envolver diferentes regiões do esqueleto' },
    { id: 'reumato', nome: 'Reumatologia', complementar: true, texto: 'Condições que podem afetar articulações e tecidos de forma ampla' },
  ],

  equipamentos: [
    { id: 'sis', qtd: 2, nome: 'Sistema Super Indutivo', sigla: 'SIS', unidade: 'aparelhos', grafico: 'campo', legenda: 'Linhas de campo magnético' },
    { id: 'ondas', qtd: 1, nome: 'Ondas de choque', sigla: null, unidade: 'aparelho', grafico: 'ondas', legenda: 'Ondas concêntricas em propagação' },
    { id: 'ultrassom', qtd: 2, nome: 'Ultrassom', sigla: null, unidade: 'aparelhos', grafico: 'pulso', legenda: 'Linhas de frequência e pulsos' },
  ],

  tratamentos: ['Fisioterapia', 'Sistema Super Indutivo', 'Terapia por ondas de choque', 'Infiltração com ácido hialurônico'],
  fisioterapia: { andar: '11º andar', dias: 'Segunda a sexta', horario: 'das 6h30 às 19h' },

  continuidade: {
    titulo: 'O cuidado não termina no Pronto Atendimento',
    etapas: [
      { titulo: 'Pronto Atendimento', texto: 'Atendimento ortopédico sem agendamento prévio.' },
      { titulo: 'Avaliação especializada', texto: '10 especialidades na estrutura geral da UORT.' },
      { titulo: 'Tratamentos', texto: 'SIS, ondas de choque e infiltração, quando indicados.' },
      { titulo: 'Fisioterapia', texto: 'Sala dedicada no 11º andar.' },
      { titulo: 'Acompanhamento', texto: 'Continuidade conforme a evolução de cada caso.' },
    ],
    nota: 'Possibilidades de cuidado disponíveis na UORT, conforme indicação profissional. Nem todos os pacientes passam por todas as etapas.',
  },

  // Fotografias reais (otimizadas em /institucional/img; ver tools/pdf/otimizar-fotos.mjs).
  // legenda: só quando o ambiente está confirmado (ex.: pela sinalização visível na foto).
  // pessoas: true = há pessoas identificáveis → confirmar autorização de uso institucional.
  fotos: {
    fachadaLetreiro: { arquivo: 'pa-fachada-letreiro', larguras: [800, 1600], w: 1600, h: 2400, alt: 'Letreiro iluminado da UORT com a identificação do Pronto Atendimento Ortopédico e Ambulatorial', legenda: 'Fachada do Pronto Atendimento' },
    fachadaNoite: { arquivo: 'pa-fachada-noite', larguras: [1200, 2400], w: 2400, h: 1600, alt: 'Fachada da UORT à noite, com o letreiro do Pronto Atendimento Ortopédico e Ambulatorial', legenda: 'Fachada do Pronto Atendimento', pessoas: true },
    boxGesso: { arquivo: 'pa-box-gesso', larguras: [800, 1600], w: 1600, h: 2400, alt: 'Box com maca e placa de identificação “Box gesso / redução de fraturas”', legenda: 'Box de gesso e redução de fraturas' },
    ambienteLeito: { arquivo: 'pa-ambiente-leito', larguras: [1200, 2400], w: 2400, h: 1600, alt: 'Ambiente do Pronto Atendimento com maca e cilindro de oxigênio', legenda: null },
    recepcaoGeral: { arquivo: 'geral-recepcao', larguras: [287], w: 287, h: 510, alt: 'Recepção da UORT com o logotipo iluminado ao fundo', legenda: 'Recepção · estrutura geral', pessoas: true },
    corredorGeral: { arquivo: 'geral-corredor', larguras: [382], w: 382, h: 510, alt: 'Corredor da estrutura geral da UORT com portas e sinalização', legenda: 'Estrutura geral' },
  },
  // Ordem do percurso fotográfico da galeria (somente fotos do PA)
  galeria: ['fachadaNoite', 'fachadaLetreiro', 'boxGesso', 'ambienteLeito'],
  // true = oculta da apresentação as fotos marcadas com pessoas: true
  ocultarFotosComPessoas: false,
};
