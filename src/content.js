export const CONCEPTS = ['cota', 'tokenizacao', 'carteira', 'registro', 'risco'];

export const SIMULATION_NOTICE = 'Tudo nesta experiência é fictício: dinheiro, ativo, tokens, carteiras, registros e personagens existem apenas nesta simulação educativa.';

export const TEACH_BACK_PROMPT = 'Explique com suas palavras: por que possuir um token não garante lucro nem venda rápida?';

export const CONCEPT_SUMMARIES = {
  cota: 'Uma cota representa uma fração da participação definida em uma operação; os direitos dela dependem da estrutura jurídica e contratual.',
  tokenizacao: 'Tokenização é representar digitalmente um ativo ou direitos relacionados a ele; o token não elimina riscos nem exigências jurídicas.',
  carteira: 'Uma carteira digital permite armazenar e gerenciar ativos digitais, por isso credenciais e chaves precisam ser protegidas.',
  registro: 'Registros ajudam a acompanhar emissões e movimentações, mas não substituem automaticamente todos os registros jurídicos ou cadastrais.',
  risco: 'Ativos tokenizados continuam sujeitos a riscos operacionais, financeiros, tecnológicos, jurídicos, de liquidez e de segurança.'
};

export const ASSESSMENT_QUESTIONS = {
  pre: [
    {
      id: 'pre-cota',
      concept: 'cota',
      prompt: 'Em uma operação de investimento, o que uma cota normalmente representa?',
      options: [
        { id: 'fraction', text: 'Uma fração da participação definida na operação.' },
        { id: 'deed', text: 'Um documento que sempre representa o imóvel inteiro.' },
        { id: 'prize', text: 'Um prêmio concedido a quem investe primeiro.' }
      ],
      correctOptionId: 'fraction',
      explanation: 'A cota representa uma fração da participação definida; os direitos dependem da estrutura jurídica e contratual.'
    },
    {
      id: 'pre-tokenizacao',
      concept: 'tokenizacao',
      prompt: 'O que significa tokenizar um ativo ou direito?',
      options: [
        { id: 'digital-representation', text: 'Criar uma representação digital de um ativo ou de direitos relacionados a ele.' },
        { id: 'replace-law', text: 'Substituir todos os contratos e registros jurídicos.' },
        { id: 'increase-price', text: 'Fazer o preço do ativo sempre aumentar.' }
      ],
      correctOptionId: 'digital-representation',
      explanation: 'Tokenizar é representar digitalmente; isso não substitui automaticamente a estrutura jurídica da operação.'
    },
    {
      id: 'pre-carteira',
      concept: 'carteira',
      prompt: 'Para que serve uma carteira digital nesse tipo de simulação?',
      options: [
        { id: 'manage-assets', text: 'Armazenar e gerenciar ativos digitais.' },
        { id: 'bank-password', text: 'Guardar senhas bancárias para compartilhar com a equipe.' },
        { id: 'insurance', text: 'Proteger automaticamente contra qualquer perda financeira.' }
      ],
      correctOptionId: 'manage-assets',
      explanation: 'A carteira permite armazenar e gerenciar ativos digitais; credenciais e chaves precisam ser protegidas.'
    },
    {
      id: 'pre-registro',
      concept: 'registro',
      prompt: 'O que um registro de movimentações ajuda a fazer?',
      options: [
        { id: 'track', text: 'Acompanhar emissões e transferências registradas.' },
        { id: 'erase', text: 'Apagar movimentações indesejadas.' },
        { id: 'quality', text: 'Provar sozinho que um investimento é de boa qualidade.' }
      ],
      correctOptionId: 'track',
      explanation: 'O registro ajuda a acompanhar emissões e transferências, mas não avalia sozinho a qualidade do investimento.'
    },
    {
      id: 'pre-risco',
      concept: 'risco',
      prompt: 'Se o preço da cota em dólar ficar igual, mas o dólar valer menos em reais, o saldo em reais pode cair?',
      options: [
        { id: 'yes-exchange', text: 'Sim, porque a variação do câmbio afeta o valor convertido; o registro não impede essa perda.' },
        { id: 'no-token', text: 'Não, porque o token impede qualquer oscilação.' },
        { id: 'no-register', text: 'Não, porque o registro em blockchain elimina o risco cambial.' }
      ],
      correctOptionId: 'yes-exchange',
      explanation: 'Câmbio, preço do ativo e registro são coisas diferentes. A tecnologia de registro não elimina risco cambial.'
    }
  ],
  post: [
    {
      id: 'post-cota',
      concept: 'cota',
      prompt: 'Se uma operação de R$ 100 mil usa cotas de R$ 1 mil, quantas cotas correspondem a essa participação?',
      options: [
        { id: 'ten', text: '10 cotas.' },
        { id: 'hundred', text: '100 cotas.' },
        { id: 'thousand', text: '1.000 cotas.' }
      ],
      correctOptionId: 'hundred',
      explanation: 'Divide-se o valor investido pelo valor de cada cota: R$ 100 mil ÷ R$ 1 mil = 100 cotas.'
    },
    {
      id: 'post-tokenizacao',
      concept: 'tokenizacao',
      prompt: 'Na operação simulada, qual é a principal função dos tokens?',
      options: [
        { id: 'rights', text: 'Representar digitalmente direitos definidos na operação.' },
        { id: 'building', text: 'Substituir completamente o imóvel físico.' },
        { id: 'buyer', text: 'Criar obrigação de alguém comprar o token depois.' }
      ],
      correctOptionId: 'rights',
      explanation: 'Os tokens representam digitalmente direitos definidos; a tecnologia não elimina a estrutura jurídica nem os riscos.'
    },
    {
      id: 'post-carteira',
      concept: 'carteira',
      prompt: 'Qual atitude é adequada ao usar uma carteira digital?',
      options: [
        { id: 'protect', text: 'Proteger credenciais e seguir procedimentos de segurança.' },
        { id: 'share', text: 'Compartilhar a senha com qualquer especialista que pedir.' },
        { id: 'ignore', text: 'Ignorar alertas de acesso para não perder tempo.' }
      ],
      correctOptionId: 'protect',
      explanation: 'Credenciais e chaves controlam o acesso aos ativos e nunca devem ser compartilhadas.'
    },
    {
      id: 'post-registro',
      concept: 'registro',
      prompt: 'Um registro mostra que 50 tokens saíram da carteira de Bruno para outra carteira. O que é possível concluir?',
      options: [
        { id: 'transfer', text: 'Houve uma transferência registrada para outra carteira.' },
        { id: 'vanished', text: 'Os tokens desapareceram sem deixar informação.' },
        { id: 'legal', text: 'O registro substitui automaticamente todos os documentos jurídicos.' }
      ],
      correctOptionId: 'transfer',
      explanation: 'O histórico permite acompanhar a movimentação registrada; ele não substitui automaticamente todos os registros jurídicos.'
    },
    {
      id: 'post-risco',
      concept: 'risco',
      prompt: 'Um investidor quer vender tokens, mas não encontra compradores. O que essa situação mostra?',
      options: [
        { id: 'liquidity', text: 'Existe risco de liquidez: nem sempre haverá comprador quando alguém quiser vender.' },
        { id: 'impossible', text: 'Tokens nunca podem ser transferidos.' },
        { id: 'technology', text: 'A tecnologia obriga a empresa a comprar os tokens.' }
      ],
      correctOptionId: 'liquidity',
      explanation: 'A existência de tokens não assegura compradores; a venda depende das condições da operação e do mercado.'
    }
  ]
};

export const MISSION_CONTENT = [
  {
    id: 'cota',
    concept: 'cota',
    title: 'Divida para conquistar',
    durationMinutes: 2,
    character: 'Marina',
    linaPose: 'lina-prancheta.png',
    briefing: 'A Construtora Horizonte precisa captar R$ 1.000.000 fictícios para concluir o Edifício Aurora. Marina pede que você organize a participação dos investidores em cotas.',
    instructions: 'Compare as divisões possíveis, confirme o valor de cada cota na estrutura principal e distribua as 1.000 cotas da simulação.',
    operationValueLabel: 'R$ 1.000.000',
    operationValue: 1000000,
    totalQuotasLabel: '1.000 cotas',
    totalQuotas: 1000,
    quotaValue: 1000,
    quotaStructures: [
      { id: 'A', quotas: 100, value: 10000 },
      { id: 'B', quotas: 500, value: 2000 },
      { id: 'C', quotas: 1000, value: 1000 }
    ],
    divisionQuestion: {
      checkpointId: 'division-total',
      prompt: 'Se R$ 1.000.000 for dividido em 1.000 cotas, qual será o valor de cada cota?',
      options: [
        { id: '100', text: 'R$ 100' },
        { id: '1000', text: 'R$ 1.000' },
        { id: '10000', text: 'R$ 10.000' }
      ],
      correctOptionId: '1000',
      feedbackCorrect: 'Correto: R$ 1.000.000 dividido por 1.000 cotas resulta em R$ 1.000 por cota.',
      feedbackIncorrect: 'Quase. Divida o valor total pela quantidade de cotas para encontrar o valor de cada uma.'
    },
    allocationTargets: {
      ana: { label: 'Ana', invested: 100000, quotas: 100 },
      bruno: { label: 'Bruno', invested: 200000, quotas: 200 },
      carlos: { label: 'Carlos', invested: 300000, quotas: 300 },
      available: { label: 'Disponível para outros investidores', invested: 400000, quotas: 400 }
    },
    feedbackCorrect: 'Excelente! Você dividiu o investimento em 1.000 cotas e distribuiu as participações corretamente.',
    feedbackIncorrect: 'Confira as quantidades. Cada cota vale R$ 1.000; divida o valor investido pelo valor da cota.',
    learning: CONCEPT_SUMMARIES.cota,
    checkpoints: [
      { id: 'division-total', points: 50, kind: 'accuracy' },
      { id: 'quota-allocation', points: 150, kind: 'accuracy' }
    ]
  },
  {
    id: 'tokenizacao',
    concept: 'tokenizacao',
    title: 'Transforme em digital',
    durationMinutes: 2.5,
    character: 'Rafael',
    linaPose: 'lina-explicando.png',
    briefing: 'As cotas estão definidas. Rafael orienta você a criar representações digitais dos direitos definidos na operação.',
    instructions: 'Inicie a tokenização simulada das 1.000 cotas e depois identifique a função dos tokens.',
    totalTokensLabel: '1.000 tokens',
    actionLabel: 'Tokenizar as cotas',
    tokenQuestion: {
      checkpointId: 'token-purpose',
      prompt: 'Qual é a função dos tokens nessa operação?',
      options: [
        { id: 'replace-property', text: 'Substituir completamente o imóvel.' },
        { id: 'represent-rights', text: 'Representar digitalmente os direitos definidos na operação.' },
        { id: 'promise-profit', text: 'Garantir lucro aos investidores.' }
      ],
      correctOptionId: 'represent-rights',
      feedbackCorrect: 'Isso mesmo. Os tokens representam digitalmente direitos associados à operação, sem eliminar a necessidade de estrutura jurídica adequada.',
      feedbackIncorrect: 'Não é bem assim. O token é uma representação digital; ele não substitui o ativo nem elimina riscos.'
    },
    feedbackCorrect: 'Simulação concluída: 1.000 cotas foram representadas por 1.000 tokens.',
    learning: CONCEPT_SUMMARIES.tokenizacao,
    checkpoints: [
      { id: 'start-tokenization', points: 50, kind: 'completion' },
      { id: 'token-purpose', points: 150, kind: 'accuracy' }
    ]
  },
  {
    id: 'carteira',
    concept: 'carteira',
    title: 'Cada um com sua carteira',
    durationMinutes: 1.5,
    character: 'Rafael',
    linaPose: 'lina-cofrinho.png',
    briefing: 'Os tokens foram emitidos na simulação. Agora eles precisam ser disponibilizados nas carteiras dos investidores.',
    instructions: 'Distribua 100 tokens para Ana, 200 para Bruno e 300 para Carlos. Ao final, 400 tokens devem continuar disponíveis.',
    totalSupply: 1000,
    walletTargets: {
      ana: { label: 'Ana', tokens: 100 },
      bruno: { label: 'Bruno', tokens: 200 },
      carlos: { label: 'Carlos', tokens: 300 }
    },
    expectedDistributed: 600,
    expectedRemaining: 400,
    feedbackCorrect: 'Muito bem! Cada investidor recebeu a quantidade correspondente à sua participação na simulação.',
    feedbackIncorrect: 'Confira as quantidades e o saldo disponível. Ana deve receber 100, Bruno 200 e Carlos 300 tokens.',
    learning: CONCEPT_SUMMARIES.carteira,
    checkpoints: [
      { id: 'wallet-ana', points: 50, kind: 'accuracy' },
      { id: 'wallet-bruno', points: 50, kind: 'accuracy' },
      { id: 'wallet-carlos', points: 50, kind: 'accuracy' },
      { id: 'wallet-total', points: 50, kind: 'accuracy' }
    ]
  },
  {
    id: 'registro',
    concept: 'registro',
    title: 'O mistério dos tokens desaparecidos',
    durationMinutes: 2,
    character: 'Bruno',
    linaPose: 'lina-comparando.png',
    briefing: 'Bruno tinha 200 tokens, mas agora aparecem apenas 150. Você precisa investigar o histórico simulado.',
    instructions: 'Consulte o registro da operação e descubra o que aconteceu com os 50 tokens.',
    ledger: [
      { event: 'Emissão total da operação', quantity: 1000 },
      { event: 'Transferência para Bruno', quantity: 200 },
      { event: 'Transferência de Bruno para outra carteira', quantity: -50 },
      { event: 'Saldo atual de Bruno', quantity: 150 }
    ],
    ledgerQuestion: {
      checkpointId: 'ledger-transfer',
      prompt: 'O que aconteceu com os 50 tokens?',
      options: [
        { id: 'destroyed', text: 'Foram destruídos.' },
        { id: 'transfer', text: 'Foram transferidos para outra carteira.' },
        { id: 'vanished', text: 'Desapareceram do sistema.' }
      ],
      correctOptionId: 'transfer',
      feedbackCorrect: 'Investigação concluída! O registro mostra que houve uma transferência de 50 tokens para outra carteira.',
      feedbackIncorrect: 'Observe o histórico: existe uma movimentação de −50 tokens saindo da carteira de Bruno.'
    },
    learning: CONCEPT_SUMMARIES.registro,
    checkpoints: [
      { id: 'inspect-ledger', points: 50, kind: 'completion' },
      { id: 'ledger-transfer', points: 150, kind: 'accuracy' }
    ]
  },
  {
    id: 'risco',
    concept: 'risco',
    title: 'A operação sob pressão',
    durationMinutes: 2,
    character: 'Marina',
    linaPose: 'lina-alerta.png',
    briefing: 'A operação enfrenta problemas. Marina pede que você escolha respostas responsáveis para três eventos.',
    instructions: 'Analise cada evento e escolha a decisão mais adequada. Erros viram aprendizado com feedback imediato.',
    events: [
      {
        id: 'delay',
        checkpointId: 'risk-delay',
        title: 'Atraso na obra',
        description: 'A construção atrasou seis meses.',
        options: [
          { id: 'ignore', text: 'Ignorar o problema.' },
          { id: 'communicate', text: 'Comunicar os investidores e reavaliar o cronograma.' },
          { id: 'promise-more', text: 'Prometer retorno maior para compensar.' }
        ],
        correctOptionId: 'communicate',
        feedback: 'Transparência e reavaliação ajudam a administrar o risco operacional de forma responsável.'
      },
      {
        id: 'liquidity',
        checkpointId: 'risk-liquidity',
        title: 'Falta de compradores',
        description: 'Carlos quer vender seus tokens, mas não encontra compradores.',
        options: [
          { id: 'explain-liquidity', text: 'Explicar as condições de transferência e a possível falta de liquidez.' },
          { id: 'company-buy', text: 'Garantir que a empresa comprará todos os tokens.' },
          { id: 'instant-sale', text: 'Dizer que todo token pode ser vendido imediatamente.' }
        ],
        correctOptionId: 'explain-liquidity',
        feedback: 'A existência de tokens não assegura compradores; a venda depende das condições da operação e do mercado.'
      },
      {
        id: 'security',
        checkpointId: 'risk-security',
        title: 'Carteira comprometida',
        description: 'Ana percebe uma tentativa de acesso indevido à sua carteira.',
        options: [
          { id: 'ignore-alert', text: 'Ignorar o alerta.' },
          { id: 'share-password', text: 'Compartilhar a senha com Rafael.' },
          { id: 'secure-credentials', text: 'Acionar os procedimentos de segurança e proteger as credenciais.' }
        ],
        correctOptionId: 'secure-credentials',
        feedback: 'Credenciais devem ser protegidas. Nunca compartilhe senhas ou chaves privadas.'
      }
    ],
    learning: CONCEPT_SUMMARIES.risco,
    checkpoints: [
      { id: 'risk-delay', points: 60, kind: 'accuracy' },
      { id: 'risk-liquidity', points: 60, kind: 'accuracy' },
      { id: 'risk-security', points: 60, kind: 'accuracy' },
      { id: 'risk-reflection', points: 20, kind: 'completion' }
    ]
  }
];
