import type { CourseBundle, QuizQuestion } from '../types';

export const COURSE_BUNDLES: CourseBundle[] = [
  {
    id: 'bundle-tech',
    title: 'Pacote Full-Stack & Dados',
    subtitle: 'Domine React + TypeScript e Python + SQL com desconto especial.',
    courseIds: ['react-ts', 'python-sql'],
    price: 3900,
    originalPrice: 5400,
    endsInLabel: 'Oferta válida por 48h',
  },
  {
    id: 'bundle-negocios',
    title: 'Pacote Gestão & Design',
    subtitle: 'Combine Excel Financeiro com UI/UX para acelerar a sua carreira.',
    courseIds: ['excel-financas', 'ui-ux-figma'],
    price: 2650,
    originalPrice: 3700,
    endsInLabel: 'Oferta de lançamento',
  },
];

export function isLessonLocked(releaseDate?: string): boolean {
  if (!releaseDate) return false;
  const today = new Date().toISOString().slice(0, 10);
  return releaseDate > today;
}

export function getModuleQuizQuestions(moduleTitle: string): QuizQuestion[] {
  const lower = moduleTitle.toLowerCase();
  if (lower.includes('react') || lower.includes('hook') || lower.includes('component') || lower.includes('typescript')) {
    return [
      {
        id: 'q-1',
        question: 'Qual é o principal benefício de usar TypeScript em projetos React?',
        options: [
          'Detetar erros de tipo antes da execução em produção',
          'Substituir completamente o CSS na aplicação',
          'Eliminar a necessidade de navegadores modernos',
        ],
        correctIndex: 0,
      },
      {
        id: 'q-2',
        question: 'Quando deve utilizar o hook useEffect?',
        options: [
          'Para declarar variáveis simples sem efeitos externos',
          'Para sincronizar o componente com sistemas externos (APIs, eventos, timers)',
          'Para criar rotas diretamente no servidor DNS',
        ],
        correctIndex: 1,
      },
      {
        id: 'q-3',
        question: 'Porque devemos evitar passar índices do array como key em listas dinâmicas?',
        options: [
          'Porque o React proíbe arrays em JSX',
          'Porque pode causar falhas na reconciliação de estado ao reordenar ou remover itens',
          'Porque aumenta automaticamente o tamanho das imagens',
        ],
        correctIndex: 1,
      },
    ];
  }

  if (lower.includes('python') || lower.includes('sql') || lower.includes('dados') || lower.includes('power bi')) {
    return [
      {
        id: 'q-1',
        question: 'Qual cláusula SQL é usada para filtrar registos antes de agrupar?',
        options: ['ORDER BY', 'WHERE', 'LIMIT'],
        correctIndex: 1,
      },
      {
        id: 'q-2',
        question: 'Qual é a boa prática ao automatizar relatórios em Python?',
        options: [
          'Validar valores nulos e tipos de dados antes dos cálculos',
          'Copiar manualmente cada célula para o código',
          'Ignorar exceções sem registar erros',
        ],
        correctIndex: 0,
      },
      {
        id: 'q-3',
        question: 'O que garante uma apresentação clara em dashboards analíticos?',
        options: [
          'Colocar o máximo de gráficos diferentes no mesmo ecrã',
          'Hierarquia visual limpa com métricas-chave e contexto comparativo',
          'Esconder sempre as unidades monetárias',
        ],
        correctIndex: 1,
      },
    ];
  }

  return [
    {
      id: 'q-1',
      question: `Qual é o objetivo central estudado em "${moduleTitle}"?`,
      options: [
        'Aplicar os fundamentos de forma estruturada em casos reais',
        'Memorizar termos técnicos sem prática',
        'Evitar documentação e validação de resultados',
      ],
      correctIndex: 0,
    },
    {
      id: 'q-2',
      question: 'Qual prática aumenta mais a retenção durante uma aula online?',
      options: [
        'Assistir apenas uma vez em silêncio sem anotar',
        'Praticar os exercícios, registar notas com tempo marcado e rever dúvidas',
        'Pular diretamente para o certificado final',
      ],
      correctIndex: 1,
    },
    {
      id: 'q-3',
      question: 'Antes de avançar para o próximo módulo, o que deve confirmar?',
      options: [
        'Se conseguiu reproduzir o exemplo principal sem bloqueios',
        'Se a sua senha foi partilhada com colegas',
        'Se desativou todas as notificações de progresso',
      ],
      correctIndex: 0,
    },
  ];
}

export function getSubtitleForTime(lessonTitle: string, elapsedSeconds: number): string {
  const cleanTitle = lessonTitle.replace(/^\d+\.\d+\s*/, '');
  const cues = [
    `Bem-vindo à aula "${cleanTitle}". Vamos rever os pontos principais.`,
    'Preste atenção ao fluxo prático apresentado no ecrã e anote os detalhes.',
    'Pode ajustar a velocidade ou a qualidade do vídeo para poupar dados móveis.',
    'Use o botão "+ Inserir tempo" nas anotações para voltar exatamente a este ponto.',
    'No final deste módulo, complete o quiz rápido para validar a aprendizagem.',
  ];
  const idx = Math.floor(elapsedSeconds / 18) % cues.length;
  return cues[idx];
}
