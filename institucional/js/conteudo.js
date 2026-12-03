/* ==========================================================================
   UORT · Apresentação institucional — CONTEÚDO
   Fonte única de dados para a versão digital (/institucional) e para o PDF
   (/institucional/pdf). Para atualizar a apresentação, edite apenas este
   arquivo e depois regenere o PDF (ver README.md).

   Regra de integridade: use somente informações oficiais da UORT.
   Indicadores sem dado oficial ficam com valor null e NÃO aparecem.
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
    { id: 'briefing', titulo: 'Briefing institucional da UORT', conteudo: 'Especialidades, tratamentos e posicionamento' },
  ],
  // Data de referência dos indicadores: preencher quando a UORT informar (ex.: 'novembro de 2026')
  dataReferencia: null,

  capitulos: [
    { id: 'institucional', numero: '01', titulo: 'UORT Institucional' },
    { id: 'pa', numero: '02', titulo: 'Pronto Atendimento Ortopédico' },
  ],

  // Menu principal: rótulo → lâmina de destino
  menu: [
    { rotulo: 'UORT', alvo: 'capa', grupo: ['capa', 'estrutura-movimento', 'numeros'] },
    { rotulo: 'Estrutura', alvo: 'estrutura-fisica', grupo: ['estrutura-fisica'] },
    { rotulo: 'Especialidades', alvo: 'especialidades', grupo: ['especialidades'] },
    { rotulo: 'Tecnologia', alvo: 'tecnologia', grupo: ['tecnologia', 'tratamentos', 'fisioterapia'] },
    { rotulo: 'Pronto Atendimento', alvo: 'pa-abertura', grupo: ['pa-abertura', 'pa-numeros', 'pa-estrutura', 'pa-ambientes', 'pa-fluxo', 'pa-horario', 'encerramento'] },
  ],

  // Sequência das lâminas (cada uma = uma página do PDF)
  laminas: [
    { id: 'capa', capitulo: 'institucional', titulo: 'Capa', tema: 'dark' },
    { id: 'estrutura-movimento', capitulo: 'institucional', titulo: 'Uma estrutura dedicada ao movimento', tema: 'light' },
    { id: 'numeros', capitulo: 'institucional', titulo: 'UORT em números', tema: 'dark' },
    { id: 'estrutura-fisica', capitulo: 'institucional', titulo: 'Estrutura física', tema: 'light', fixa: 2.6, alvos: [0.04, 0.96] },
    { id: 'especialidades', capitulo: 'institucional', titulo: 'Especialidades', tema: 'dark' },
    { id: 'tecnologia', capitulo: 'institucional', titulo: 'Tecnologia e recursos', tema: 'dark' },
    { id: 'tratamentos', capitulo: 'institucional', titulo: 'Tratamentos e continuidade', tema: 'light', fixa: 2.4, alvos: [0.22, 0.46, 0.72, 0.98] },
    { id: 'fisioterapia', capitulo: 'institucional', titulo: 'Fisioterapia', tema: 'teal' },
    { id: 'pa-abertura', capitulo: 'pa', titulo: 'Pronto Atendimento Ortopédico', tema: 'dark', fixa: 2.2, alvos: [0.02, 0.98] },
    { id: 'pa-numeros', capitulo: 'pa', titulo: 'Pronto Atendimento em números', tema: 'dark' },
    { id: 'pa-estrutura', capitulo: 'pa', titulo: 'Estrutura própria do PA', tema: 'light', fixa: 3.2, alvos: [0.07, 0.21, 0.36, 0.5, 0.64, 0.79, 0.95] },
    { id: 'pa-ambientes', capitulo: 'pa', titulo: 'Conheça os ambientes', tema: 'dark', fixa: 3.4, alvos: [0, 0.5, 1] },
    { id: 'pa-fluxo', capitulo: 'pa', titulo: 'Do acolhimento à assistência', tema: 'light', fixa: 2.4, alvos: [0.55, 0.98] },
    { id: 'pa-horario', capitulo: 'pa', titulo: 'Horário e acesso', tema: 'dark' },
    { id: 'encerramento', capitulo: 'pa', titulo: 'Encerramento', tema: 'dark' },
  ],

  pilares: [
    { id: 'especialidades', titulo: 'Especialidades', texto: '10 áreas de atuação em ortopedia e reumatologia' },
    { id: 'tecnologia', titulo: 'Recursos tecnológicos', texto: 'SIS, ondas de choque e ultrassom' },
    { id: 'procedimentos', titulo: 'Procedimentos', texto: '5 salas de procedimentos' },
    { id: 'fisioterapia', titulo: 'Fisioterapia', texto: 'Sala dedicada no 11º andar' },
    { id: 'pa', titulo: 'Pronto Atendimento Ortopédico', texto: 'Atendimento sem agendamento prévio' },
  ],

  // Indicadores gerais. valor: null = sem dado oficial → não é exibido.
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
  etapasCuidado: ['Avaliação médica', 'Definição da conduta', 'Tratamento indicado', 'Acompanhamento e recuperação'],

  fisioterapia: { andar: '11º andar', dias: 'Segunda a sexta', horario: 'das 6h30 às 19h' },

  pa: {
    mensagem: 'Salvador já tem acesso imediato: UORT.',
    indicadores: [
      { id: 'atendimentos', valor: 88, rotulo: 'atendimentos', periodo: 'por semana' },
      { id: 'raiox', valor: 67, rotulo: 'exames de raio X', periodo: 'por semana' },
    ],
    notaIndicadores: 'Médias semanais informadas pela unidade.',
    recursos: [
      { nome: 'Recepção do Pronto Atendimento', texto: 'Acolhimento do paciente na chegada.' },
      { nome: 'Sala de triagem', texto: 'Avaliação inicial para organizar o atendimento.' },
      { nome: 'Consultórios para atendimento médico', texto: 'Ambientes destinados à avaliação médica.' },
      { nome: 'Sala de procedimentos', texto: 'Destinada a gesso e sutura.' },
      { nome: 'Box com poltrona', texto: 'Para medicação rápida.' },
      { nome: 'Sala de raio X digital', texto: 'Exames de imagem na estrutura do Pronto Atendimento.' },
      { nome: 'Box com leito de observação', texto: 'Observação de 6 a 12 horas.' },
    ],
    fluxo: ['Chegada', 'Recepção', 'Triagem', 'Avaliação médica'],
    conduta: 'Conduta indicada',
    encaminhamentos: ['Exames de raio X', 'Procedimentos de gesso ou sutura', 'Medicação', 'Observação', 'Orientações e acompanhamento posterior'],
    horarios: [
      { dia: 'Segunda', abre: 7, fecha: 19 },
      { dia: 'Terça', abre: 7, fecha: 19 },
      { dia: 'Quarta', abre: 7, fecha: 19 },
      { dia: 'Quinta', abre: 7, fecha: 19 },
      { dia: 'Sexta', abre: 7, fecha: 19 },
      { dia: 'Sábado', abre: 7, fecha: 13 },
      { dia: 'Domingo', abre: null, fecha: null },
    ],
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
  // true = oculta da apresentação as fotos marcadas com pessoas: true
  ocultarFotosComPessoas: false,

  // Contatos: incluir somente dados oficiais e confirmados pela UORT.
  contatos: [],
};
