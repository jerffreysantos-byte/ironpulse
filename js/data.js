// ============================================================================
// IRONPULSE — Biblioteca de Exercícios, Splits, Alimentos (TACO/BR) e Cardio
// ============================================================================

export const MUSCLES = {
  chest:      { id: 'chest',      label: 'Peitoral',           idealWeeklySets: 14, recoveryHours: 60 },
  back:       { id: 'back',       label: 'Costas / Dorsal',    idealWeeklySets: 16, recoveryHours: 60 },
  shoulders:  { id: 'shoulders',  label: 'Ombros',             idealWeeklySets: 12, recoveryHours: 48 },
  biceps:     { id: 'biceps',     label: 'Bíceps',             idealWeeklySets: 10, recoveryHours: 42 },
  triceps:    { id: 'triceps',    label: 'Tríceps',            idealWeeklySets: 10, recoveryHours: 42 },
  quads:      { id: 'quads',      label: 'Quadríceps',         idealWeeklySets: 14, recoveryHours: 72 },
  hamstrings: { id: 'hamstrings', label: 'Posterior de Coxa',  idealWeeklySets: 12, recoveryHours: 66 },
  glutes:     { id: 'glutes',     label: 'Glúteos',            idealWeeklySets: 10, recoveryHours: 66 },
  calves:     { id: 'calves',     label: 'Panturrilhas',       idealWeeklySets: 10, recoveryHours: 36 },
  abs:        { id: 'abs',        label: 'Abdômen / Core',     idealWeeklySets: 10, recoveryHours: 36 }
};

export const EXERCISES = [
  // ---- PEITORAL ----
  {
    id: 'supino_inclinado_halter',
    name: 'Supino Inclinado com Halteres',
    muscle: 'chest',
    subMuscle: 'upper_chest',
    subLabel: 'Peitoral Superior (Clavicular)',
    secondary: ['shoulders', 'triceps'],
    equipment: 'Halteres',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 0.42,
    defaultKg: 26,
    repRange: [8, 12],
    restSec: 90,
    steps: ['Ajuste o banco entre 30° e 45°.', 'Desça os halteres controlando em 2-3s com cotovelos a ~45° do tronco.', 'Empurre convergindo sem bater os halteres no topo.'],
    posture: ['Escápulas retraídas e coladas no banco.', 'Pés firmes no chão mantendo leve arco lombar.'],
    mistakes: ['Abrir demais os cotovelos a 90° (sobrecarga no ombro).', 'Usar inclinação acima de 45° (recruta demais o deltoide).']
  },
  {
    id: 'supino_inclinado_smith',
    name: 'Supino Inclinado no Smith',
    muscle: 'chest',
    subMuscle: 'upper_chest',
    subLabel: 'Peitoral Superior (Clavicular)',
    secondary: ['shoulders', 'triceps'],
    equipment: 'Smith',
    gyms: ['full', 'neighborhood'],
    loadRatio: 1.00,
    defaultKg: 60,
    repRange: [8, 12],
    restSec: 90,
    steps: ['Posicione o banco inclinado a 30° alinhando a barra à parte alta do peito.', 'Desça até 2 dedos do peitoral superior.', 'Empurre explodindo na subida sem travar totalmente os cotovelos.'],
    posture: ['Punhos alinhados com os antebraços.', 'Peito estufado durante todo o percurso.'],
    mistakes: ['Descer a barra na linha do pescoço.', 'Descolar o quadril do banco ao empurrar.']
  },
  {
    id: 'crucifixo_inclinado_polia',
    name: 'Crucifixo Inclinado na Polia Baixa',
    muscle: 'chest',
    subMuscle: 'upper_chest',
    subLabel: 'Peitoral Superior (Clavicular)',
    secondary: ['shoulders'],
    equipment: 'Polia',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.45,
    defaultKg: 15,
    repRange: [10, 15],
    restSec: 60,
    steps: ['Coloque as polias na posição mais baixa.', 'Puxe em arco diagonal de baixo para cima até a altura dos olhos.', 'Segure 1s contraindo o peitoral superior.'],
    posture: ['Mantenha semiflexão fixa nos cotovelos.', 'Tronco estável com um pé à frente.'],
    mistakes: ['Transformar em elevação frontal usando só ombros.', 'Balançar o tronco para puxar a carga.']
  },
  {
    id: 'supino_reto_barra',
    name: 'Supino Reto com Barra',
    muscle: 'chest',
    subMuscle: 'mid_chest',
    subLabel: 'Peitoral Medial (Esternal)',
    secondary: ['triceps', 'shoulders'],
    equipment: 'Barra',
    gyms: ['full', 'neighborhood'],
    loadRatio: 1.00,
    defaultKg: 70,
    repRange: [6, 10],
    restSec: 120,
    steps: ['Pegada ligeiramente mais larga que os ombros.', 'Desça a barra controladamente até a linha dos mamilos.', 'Empurre em linha levemente diagonal para cima.'],
    posture: ['Escápulas fechadas (depressão + retração).', 'Glúteos sempre apoiados no banco.'],
    mistakes: ['Quicar a barra no peito.', 'Tirar a cabeça ou glúteo do banco.']
  },
  {
    id: 'supino_maquina_articulado',
    name: 'Supino Reto Máquina Articulada',
    muscle: 'chest',
    subMuscle: 'mid_chest',
    subLabel: 'Peitoral Medial (Esternal)',
    secondary: ['triceps', 'shoulders'],
    equipment: 'Máquina',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.95,
    defaultKg: 65,
    repRange: [8, 12],
    restSec: 90,
    steps: ['Ajuste o assento para que a pegada fique alinhada ao meio do peito.', 'Empurre até quase estender os cotovelos.', 'Retorne lentamente alongando bem o peitoral.'],
    posture: ['Ombros sempre baixos e longe das orelhas.', 'Costas inteiras apoiadas no encosto.'],
    mistakes: ['Projetar os ombros para frente no final do movimento.', 'Soltar o peso rápido na descida.']
  },
  {
    id: 'flexao_solo_peso',
    name: 'Flexão de Braços (Peitoral)',
    muscle: 'chest',
    subMuscle: 'mid_chest',
    subLabel: 'Peitoral Medial (Esternal)',
    secondary: ['triceps', 'abs'],
    equipment: 'Peso Corporal',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 0.65,
    defaultKg: 0,
    repRange: [12, 20],
    restSec: 60,
    steps: ['Mãos um pouco além da linha dos ombros.', 'Corpo em prancha rígida do calcanhar à cabeça.', 'Desça o peito próximo ao solo e empurre forte.'],
    posture: ['Core e glúteos contraídos para não cair o quadril.', 'Cotovelos em seta (~45°).'],
    mistakes: ['Deixar a lombar afundar.', 'Fazer amplitude curta pela metade.']
  },
  {
    id: 'peck_deck_voador',
    name: 'Peck Deck (Voador)',
    muscle: 'chest',
    subMuscle: 'mid_chest',
    subLabel: 'Peitoral Medial (Isolamento)',
    secondary: ['shoulders'],
    equipment: 'Máquina',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.70,
    defaultKg: 50,
    repRange: [10, 15],
    restSec: 60,
    steps: ['Ajuste o banco com os braços paralelos ao chão.', 'Feche os braços concentrando a força no centro do peito.', 'Segure 1s no pico e abra controlando o alongamento.'],
    posture: ['Peito alto e escápulas fixas no encosto.', 'Cotovelos levemente flexionados.'],
    mistakes: ['Abrir demais além da linha dos ombros.', 'Encolher o trapézio ao fechar.']
  },

  // ---- COSTAS ----
  {
    id: 'puxada_alta_pronada',
    name: 'Puxada Alta Aberta (Pulley)',
    muscle: 'back',
    subMuscle: 'lats_width',
    subLabel: 'Grande Dorsal (Largura)',
    secondary: ['biceps'],
    equipment: 'Polia',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 1.00,
    defaultKg: 60,
    repRange: [8, 12],
    restSec: 90,
    steps: ['Segure a barra um pouco além dos ombros.', 'Inicie abaixando os ombros e puxe os cotovelos em direção às costelas.', 'Leve a barra até a parte superior do peito e suba alongando totalmente.'],
    posture: ['Leve inclinação do tronco (15°), sem balançar.', 'Pense nos braços como ganchos; force pelos cotovelos.'],
    mistakes: ['Jogar o tronco para trás usando impulso.', 'Puxar atrás da nuca (risco articular).']
  },
  {
    id: 'barra_fixa_pronada',
    name: 'Barra Fixa Pronada (ou Graviton)',
    muscle: 'back',
    subMuscle: 'lats_width',
    subLabel: 'Grande Dorsal (Largura)',
    secondary: ['biceps', 'abs'],
    equipment: 'Barra Fixa',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 0.90,
    defaultKg: 0,
    repRange: [6, 12],
    restSec: 120,
    steps: ['Pendure-se com pegada pronada ativa.', 'Puxe o peito em direção à barra conduzindo os cotovelos para baixo.', 'Desça devagar até estender os braços.'],
    posture: ['Core travado para evitar balanço das pernas.', 'Ombros deprimidos no início da puxada.'],
    mistakes: ['Meia repetição sem alongar na descida.', 'Esticar o queixo só para "passar" da barra.']
  },
  {
    id: 'pulldown_corda',
    name: 'Pulldown na Polia Alta (Braços Estendidos)',
    muscle: 'back',
    subMuscle: 'lats_width',
    subLabel: 'Grande Dorsal (Isolamento)',
    secondary: ['triceps', 'abs'],
    equipment: 'Polia',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.55,
    defaultKg: 30,
    repRange: [12, 15],
    restSec: 60,
    steps: ['Incline o tronco ~30° com braços quase retos.', 'Puxe a barra/corda em arco até a linha da coxa.', 'Retorne controlando até alongar bem as axilas.'],
    posture: ['Coluna neutra e abdômen firme.', 'Cotovelos fixos com microflexão.'],
    mistakes: ['Dobrar os cotovelos transformando em tríceps.', 'Usar peso demais e arredondar a lombar.']
  },
  {
    id: 'remada_curvada_barra',
    name: 'Remada Curvada com Barra',
    muscle: 'back',
    subMuscle: 'mid_back',
    subLabel: 'Espessura das Costas (Romboides / Trapézio)',
    secondary: ['biceps', 'hamstrings'],
    equipment: 'Barra',
    gyms: ['full', 'neighborhood'],
    loadRatio: 1.00,
    defaultKg: 65,
    repRange: [8, 12],
    restSec: 120,
    steps: ['Incline o tronco a ~45° com joelhos semiflexionados.', 'Puxe a barra em direção ao umbigo fechando as escápulas.', 'Desça com controle mantendo a lombar neutra.'],
    posture: ['Coluna reta, olhar para o chão à frente.', 'Abdômen pressurizado (bracing).'],
    mistakes: ['Arredondar a lombar.', 'Ficar quase em pé encolhendo só o trapézio superior.']
  },
  {
    id: 'remada_baixa_triangulo',
    name: 'Remada Baixa Sentada (Triângulo)',
    muscle: 'back',
    subMuscle: 'mid_back',
    subLabel: 'Espessura das Costas (Dorsal / Miolo)',
    secondary: ['biceps'],
    equipment: 'Polia',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.90,
    defaultKg: 55,
    repRange: [8, 12],
    restSec: 90,
    steps: ['Sente-se com coluna ereta e peito aberto.', 'Puxe o triângulo até o abdômen aproximando os cotovelos do tronco.', 'Alongue bem à frente sem perder a postura lombar.'],
    posture: ['Tronco quase estático.', 'Contraia as escápulas por 1s no final da puxada.'],
    mistakes: ['Remar balançando o tronco como um barco.', 'Subir os ombros nas orelhas.']
  },
  {
    id: 'remada_serrote_halter',
    name: 'Remada Unilateral com Halter (Serrote)',
    muscle: 'back',
    subMuscle: 'mid_back',
    subLabel: 'Espessura e Dorsal Unilateral',
    secondary: ['biceps', 'abs'],
    equipment: 'Halteres',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 0.45,
    defaultKg: 28,
    repRange: [8, 12],
    restSec: 60,
    steps: ['Apoie mão e joelho no banco mantendo costas paralelas ao chão.', 'Puxe o halter em direção ao bolso da calça (quadril).', 'Desça alongando a escápula antes da próxima rep.'],
    posture: ['Quadril alinhado sem girar o tronco.', 'Cotovelo rente ao corpo.'],
    mistakes: ['Puxar o halter verticalmente para o ombro (vira bíceps).', 'Torcer a coluna para ganhar impulso.']
  },

  // ---- OMBROS ----
  {
    id: 'desenvolvimento_halter',
    name: 'Desenvolvimento com Halteres',
    muscle: 'shoulders',
    subMuscle: 'front_delt',
    subLabel: 'Deltoide Anterior & Medial',
    secondary: ['triceps'],
    equipment: 'Halteres',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 0.44,
    defaultKg: 20,
    repRange: [8, 12],
    restSec: 90,
    steps: ['Banco a ~75-80° (plano escapular).', 'Empurre os halteres para cima mantendo cotovelos levemente à frente do tronco.', 'Desça até a linha das orelhas/queixo.'],
    posture: ['Lombar apoiada sem hiperestender.', 'Core contraído.'],
    mistakes: ['Cotovelos totalmente abertos a 180°.', 'Arquear excessivamente a lombar.']
  },
  {
    id: 'desenvolvimento_maquina',
    name: 'Desenvolvimento na Máquina',
    muscle: 'shoulders',
    subMuscle: 'front_delt',
    subLabel: 'Deltoide Anterior & Medial',
    secondary: ['triceps'],
    equipment: 'Máquina',
    gyms: ['full', 'neighborhood'],
    loadRatio: 1.00,
    defaultKg: 45,
    repRange: [8, 12],
    restSec: 90,
    steps: ['Regule o assento com as manoplas na altura dos ombros.', 'Empurre para cima de forma fluida.', 'Desça controlando sem bater as placas.'],
    posture: ['Cabeça e coluna totalmente encostadas.', 'Punhos neutros.'],
    mistakes: ['Encurtar a descida.', 'Estender os cotovelos com tranco no topo.']
  },
  {
    id: 'elevacao_lateral_halter',
    name: 'Elevação Lateral com Halteres',
    muscle: 'shoulders',
    subMuscle: 'lateral_delt',
    subLabel: 'Deltoide Lateral (Largura)',
    secondary: [],
    equipment: 'Halteres',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 1.00,
    defaultKg: 10,
    repRange: [12, 16],
    restSec: 60,
    steps: ['Leve inclinação do tronco à frente (~10°).', 'Eleve os braços para os lados até a altura dos ombros conduzindo pelos cotovelos.', 'Desça em 2-3s mantendo tensão constante.'],
    posture: ['Ombros baixos, trapézio relaxado.', 'Cotovelos levemente acima dos punhos.'],
    mistakes: ['Jogar o corpo para subir peso exagerado.', 'Subir acima da cabeça recrutando só trapézio.']
  },
  {
    id: 'elevacao_lateral_polia',
    name: 'Elevação Lateral na Polia Baixa',
    muscle: 'shoulders',
    subMuscle: 'lateral_delt',
    subLabel: 'Deltoide Lateral (Tensão Constante)',
    secondary: [],
    equipment: 'Polia',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.75,
    defaultKg: 7.5,
    repRange: [12, 16],
    restSec: 45,
    steps: ['Posicione a polia na altura do punho/quadril.', 'Eleve lateralmente no plano escapular até a linha do ombro.', 'Controle o retorno até cruzar levemente a linha do corpo.'],
    posture: ['Mão livre apoiada na torre para estabilidade.', 'Sem balanço lateral.'],
    mistakes: ['Rotacionar o punho para cima.', 'Soltar o cabo rápido na descida.']
  },

  // ---- BÍCEPS ----
  {
    id: 'rosca_direta_barra_w',
    name: 'Rosca Direta com Barra W',
    muscle: 'biceps',
    subMuscle: 'biceps_long',
    subLabel: 'Bíceps Braquial Completo',
    secondary: [],
    equipment: 'Barra',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 1.00,
    defaultKg: 30,
    repRange: [8, 12],
    restSec: 60,
    steps: ['Cotovelos fixos ao lado das costelas.', 'Flexione a barra até contrair forte o bíceps.', 'Desça devagar quase estendendo os braços.'],
    posture: ['Tronco imóvel e abdômen contraído.', 'Ombros parados para trás.'],
    mistakes: ['Balançar a lombar para "roubar".', 'Jogar os cotovelos muito para frente no topo.']
  },
  {
    id: 'rosca_alternada_halter',
    name: 'Rosca Alternada com Halteres',
    muscle: 'biceps',
    subMuscle: 'biceps_long',
    subLabel: 'Bíceps Braquial (Supinação)',
    secondary: [],
    equipment: 'Halteres',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 0.45,
    defaultKg: 14,
    repRange: [10, 12],
    restSec: 60,
    steps: ['Comece com pegada neutra e gire a palma para cima (supinação) ao subir.', 'Segure 1s no topo esmagando o bíceps.', 'Desça em 2-3s de forma alternada.'],
    posture: ['Cotovelos colados na lateral do corpo.', 'Sem inclinar o tronco para o lado.'],
    mistakes: ['Subir o ombro junto com o halter.', 'Não completar a extensão na descida.']
  },
  {
    id: 'rosca_martelo_halter',
    name: 'Rosca Martelo com Halteres',
    muscle: 'biceps',
    subMuscle: 'brachialis',
    subLabel: 'Braquial & Antebraço',
    secondary: [],
    equipment: 'Halteres',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 0.50,
    defaultKg: 16,
    repRange: [10, 14],
    restSec: 60,
    steps: ['Mantenha pegada neutra (polegares apontando para cima) o tempo todo.', 'Suba até 90-120° de flexão.', 'Desça controlando totalmente o peso.'],
    posture: ['Punhos firmes e alinhados.', 'Cotovelos fixos.'],
    mistakes: ['Usar impulso com o quadril.', 'Girar o punho durante a subida.']
  },

  // ---- TRÍCEPS ----
  {
    id: 'triceps_corda_polia',
    name: 'Tríceps Corda na Polia Alta',
    muscle: 'triceps',
    subMuscle: 'triceps_lat',
    subLabel: 'Tríceps Cabeça Lateral & Medial',
    secondary: [],
    equipment: 'Polia',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 1.00,
    defaultKg: 25,
    repRange: [10, 15],
    restSec: 60,
    steps: ['Cotovelos travados ao lado do tronco.', 'Estenda os antebraços abrindo a corda ao lado das coxas no final.', 'Suba devagar até pouco acima de 90°.'],
    posture: ['Leve inclinação à frente sem curvar as costas.', 'Ombros imóveis.'],
    mistakes: ['Abrir os cotovelos para fora.', 'Usar o peso do tronco em cima da corda.']
  },
  {
    id: 'triceps_testa_barra',
    name: 'Tríceps Testa com Barra W / Halteres',
    muscle: 'triceps',
    subMuscle: 'triceps_long',
    subLabel: 'Tríceps Cabeça Longa',
    secondary: [],
    equipment: 'Halteres',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 0.85,
    defaultKg: 22,
    repRange: [8, 12],
    restSec: 75,
    steps: ['Deitado no banco reto, incline os braços levemente para trás da cabeça.', 'Flexione só os cotovelos descendo atrás da testa.', 'Estenda mantendo tensão contínua no tríceps.'],
    posture: ['Cotovelos apontando para o teto, sem abrir.', 'Lombar estável.'],
    mistakes: ['Mover os ombros como um pullover.', 'Deixar os cotovelos caírem para os lados.']
  },
  {
    id: 'triceps_frances_polia',
    name: 'Tríceps Francês na Polia (Acima da Cabeça)',
    muscle: 'triceps',
    subMuscle: 'triceps_long',
    subLabel: 'Tríceps Cabeça Longa (Alongamento Máximo)',
    secondary: [],
    equipment: 'Polia',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.90,
    defaultKg: 25,
    repRange: [10, 14],
    restSec: 60,
    steps: ['De costas para a polia, segure a corda acima da cabeça.', 'Alongue bem atrás da nuca mantendo os cotovelos fechados.', 'Estenda completamente à frente/cima.'],
    posture: ['Base alternada (um pé à frente) e abdômen firme.', 'Sem arquear a lombar.'],
    mistakes: ['Abrir demais os cotovelos.', 'Fazer amplitude curta sem alongar.']
  },

  // ---- QUADRÍCEPS ----
  {
    id: 'agachamento_livre',
    name: 'Agachamento Livre com Barra',
    muscle: 'quads',
    subMuscle: 'quads_compound',
    subLabel: 'Quadríceps & Glúteos (Composto)',
    secondary: ['glutes', 'abs', 'hamstrings'],
    equipment: 'Barra',
    gyms: ['full', 'neighborhood'],
    loadRatio: 1.00,
    defaultKg: 90,
    repRange: [6, 10],
    restSec: 150,
    steps: ['Barra apoiada no trapézio, pés na largura dos ombros.', 'Desça abrindo os joelhos na linha das pontas dos pés até quebrar a paralela.', 'Suba empurrando o chão com o pé inteiro.'],
    posture: ['Peito alto e bracing abdominal forte.', 'Calcanhares sempre firmes no chão.'],
    mistakes: ['Joelhos fechando para dentro (valgo dinâmico).', 'Levantar o calcanhar durante a descida.']
  },
  {
    id: 'leg_press_45',
    name: 'Leg Press 45°',
    muscle: 'quads',
    subMuscle: 'quads_compound',
    subLabel: 'Quadríceps & Glúteos (Composto)',
    secondary: ['glutes', 'hamstrings'],
    equipment: 'Máquina',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 2.10,
    defaultKg: 180,
    repRange: [8, 12],
    restSec: 120,
    steps: ['Pés no meio/baixo da plataforma na largura do quadril.', 'Desça até máxima amplitude sem tirar o sacro/lombar do banco.', 'Empurre sem hiperestender (travar) os joelhos no topo.'],
    posture: ['Lombar e glúteos 100% colados no encosto.', 'Mãos segurando firme nas alças laterais.'],
    mistakes: ['Tirar a lombar do banco na descida.', 'Empurrar as mãos contra os joelhos.']
  },
  {
    id: 'agachamento_bulgaro',
    name: 'Agachamento Búlgaro com Halteres',
    muscle: 'quads',
    subMuscle: 'quads_compound',
    subLabel: 'Quadríceps & Glúteo Unilateral',
    secondary: ['glutes', 'hamstrings'],
    equipment: 'Halteres',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 0.35,
    defaultKg: 16,
    repRange: [8, 12],
    restSec: 90,
    steps: ['Peito do pé de trás apoiado no banco.', 'Desça na vertical controlando o joelho da frente.', 'Empurre forte pelo calcanhar/meio do pé da frente.'],
    posture: ['Tronco estável, olhar fixo num ponto.', 'Quadril alinhado.'],
    mistakes: ['Ficar muito perto do banco (força demais o joelho).', 'Perder o equilíbrio colocando os pés na mesma linha.']
  },
  {
    id: 'cadeira_extensora',
    name: 'Cadeira Extensora',
    muscle: 'quads',
    subMuscle: 'quads_iso',
    subLabel: 'Quadríceps (Reto Femoral — Isolamento)',
    secondary: [],
    equipment: 'Máquina',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 1.00,
    defaultKg: 55,
    repRange: [10, 15],
    restSec: 60,
    steps: ['Alinhe o eixo da máquina com o joelho e o rolo acima do tornozelo.', 'Estenda totalmente segurando 1s no topo.', 'Desça controladamente em 3 segundos.'],
    posture: ['Quadril puxado para o assento segurando nas alças.', 'Pontas dos pés neutras.'],
    mistakes: ['Chutar a carga usando impulso.', 'Tirar o quadril do banco ao estender.']
  },

  // ---- POSTERIOR & GLÚTEOS ----
  {
    id: 'stiff_barra',
    name: 'Stiff com Barra (ou Halteres)',
    muscle: 'hamstrings',
    subMuscle: 'hams_hinge',
    subLabel: 'Posterior de Coxa & Glúteos (Alongamento)',
    secondary: ['glutes', 'back'],
    equipment: 'Barra',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 1.00,
    defaultKg: 70,
    repRange: [8, 12],
    restSec: 120,
    steps: ['Joelhos semiflexionados fixos (~15°).', 'Empurre o quadril para trás deslizando a barra rente às coxas/canelas.', 'Suba contraindo posterior e glúteos ao estender o quadril.'],
    posture: ['Coluna 100% neutra e escápulas firmes.', 'Barra colada no corpo o tempo todo.'],
    mistakes: ['Afastar a barra das pernas (sobrecarga lombar).', 'Arredondar as costas para tentar tocar o chão.']
  },
  {
    id: 'mesa_flexora',
    name: 'Mesa Flexora',
    muscle: 'hamstrings',
    subMuscle: 'hams_curl',
    subLabel: 'Posterior de Coxa (Flexão de Joelho)',
    secondary: ['calves'],
    equipment: 'Máquina',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 1.00,
    defaultKg: 45,
    repRange: [10, 14],
    restSec: 60,
    steps: ['Deite mantendo o quadril colado no estofado.', 'Flexione trazendo o rolo até próximo aos glúteos.', 'Desça em 3s controlando o alongamento.'],
    posture: ['Glúteos contraídos para travar a pelve no banco.', 'Pescoço relaxado.'],
    mistakes: ['Levantar o quadril do banco ao puxar.', 'Fazer repetições curtas e rápidas.']
  },
  {
    id: 'cadeira_flexora',
    name: 'Cadeira Flexora',
    muscle: 'hamstrings',
    subMuscle: 'hams_curl',
    subLabel: 'Posterior de Coxa (Flexão Sentada)',
    secondary: [],
    equipment: 'Máquina',
    gyms: ['full', 'neighborhood'],
    loadRatio: 1.05,
    defaultKg: 50,
    repRange: [10, 14],
    restSec: 60,
    steps: ['Trave bem a almofada sobre as coxas.', 'Flexione levando os calcanhares para baixo do banco.', 'Retorne lentamente até estender bem.'],
    posture: ['Costas coladas no encosto.', 'Trava firme para não levantar as coxas.'],
    mistakes: ['Deixar a trava frouxa.', 'Dar tranco no início do movimento.']
  },
  {
    id: 'elevacao_pelvica',
    name: 'Elevação Pélvica (Hip Thrust)',
    muscle: 'glutes',
    subMuscle: 'glutes_main',
    subLabel: 'Glúteo Máximo',
    secondary: ['hamstrings'],
    equipment: 'Barra',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 1.00,
    defaultKg: 100,
    repRange: [8, 12],
    restSec: 90,
    steps: ['Escápulas apoiadas no banco, barra almofadada no quadril.', 'Empurre o quadril até alinhar ombros, pelve e joelhos (90° nas canelas).', 'Segure 1-2s contraindo o glúteo no topo.'],
    posture: ['Queixo levemente encaixado olhando para frente.', 'Costelas fechadas (sem hiperextensão lombar).'],
    mistakes: ['Jogar a cabeça para trás abrindo a lombar.', 'Afastar demais os pés (recruta só posterior).']
  },

  // ---- PANTURRILHA & ABDÔMEN ----
  {
    id: 'panturrilha_em_pe',
    name: 'Panturrilha em Pé (Máquina ou Degrau)',
    muscle: 'calves',
    subMuscle: 'calves_main',
    subLabel: 'Gastrocnêmio',
    secondary: [],
    equipment: 'Máquina',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 1.00,
    defaultKg: 60,
    repRange: [12, 18],
    restSec: 45,
    steps: ['Desça o calcanhar ao máximo e pause 1s no alongamento.', 'Suba na ponta dos pés até o topo e segure 1s.', 'Evite quicar usando o tendão de Aquiles.'],
    posture: ['Joelhos quase estendidos sem travar.', 'Apoio firme na bola do pé (dedão).'],
    mistakes: ['Fazer "molinha" rápida sem pausa embaixo.', 'Meia amplitude.']
  },
  {
    id: 'abdominal_cabo_crunch',
    name: 'Abdominal Supra na Polia (Cable Crunch)',
    muscle: 'abs',
    subMuscle: 'abs_main',
    subLabel: 'Reto Abdominal',
    secondary: [],
    equipment: 'Polia',
    gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 1.00,
    defaultKg: 35,
    repRange: [12, 16],
    restSec: 45,
    steps: ['Ajoelhado, segure a corda junto às têmporas.', 'Enrole a coluna levando as costelas em direção à pelve (solte o ar).', 'Retorne controladamente mantendo tensão.'],
    posture: ['Quadril fixo (não sente nos calcanhares).', 'Movimento é flexão de coluna, não de quadril.'],
    mistakes: ['Puxar com os braços.', 'Apenas dobrar o quadril com a coluna reta.']
  },
  {
    id: 'prancha_abdominal',
    name: 'Prancha Isométrica / Infra no Solo',
    muscle: 'abs',
    subMuscle: 'abs_main',
    subLabel: 'Core & Reto Abdominal',
    secondary: [],
    equipment: 'Peso Corporal',
    gyms: ['full', 'neighborhood', 'condo', 'home'],
    loadRatio: 0.50,
    defaultKg: 0,
    repRange: [15, 25],
    restSec: 45,
    steps: ['Antebraços apoiados abaixo dos ombros.', 'Contraia abdômen e glúteos mantendo retroversão pélvica.', 'Respire curto mantendo tensão máxima (ou execute elevação de pernas).'],
    posture: ['Linha reta da cabeça aos calcanhares.', 'Não deixar o quadril cair.'],
    mistakes: ['Prender a respiração o tempo todo.', 'Subir o quadril como pirâmide.']
  },

  // ---- NOVAS MÁQUINAS REAIS DE ACADEMIA (CATÁLOGO COMPLETO 59 OPÇÕES) ----
  {
    id: 'supino_inclinado_maquina', name: 'Supino Inclinado Articulado (Máquina)', muscle: 'chest', subMuscle: 'upper_chest',
    subLabel: 'Peitoral Superior', secondary: ['shoulders', 'triceps'], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 0.90, defaultKg: 50, repRange: [8, 12], restSec: 90,
    steps: ['Ajuste o banco com as alças na linha alta do peito.', 'Empurre convergindo sem tirar as costas do encosto.', 'Desça em 2–3s alongando o peitoral superior.'],
    posture: ['Escápulas coladas no banco.', 'Ombros baixos.'], mistakes: ['Descolar os ombros no final.', 'Soltar o peso rápido.']
  },
  {
    id: 'supino_declinado_maquina', name: 'Supino Declinado Máquina', muscle: 'chest', subMuscle: 'mid_chest',
    subLabel: 'Peitoral Inferior', secondary: ['triceps'], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 0.95, defaultKg: 60, repRange: [8, 12], restSec: 90,
    steps: ['Regule o assento alto para empurrar levemente para baixo.', 'Contraia o peitoral inferior no final.', 'Retorne controlando o peso.'],
    posture: ['Peito estufado.', 'Costas apoiadas.'], mistakes: ['Encolher os ombros.', 'Travar os cotovelos com tranco.']
  },
  {
    id: 'crossover_polia_alta', name: 'Crossover na Polia Alta', muscle: 'chest', subMuscle: 'mid_chest',
    subLabel: 'Peitoral Medial & Inferior', secondary: ['shoulders'], equipment: 'Polia', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.45, defaultKg: 20, repRange: [10, 15], restSec: 60,
    steps: ['Polias no topo, dê um passo à frente.', 'Cruze as mãos à frente do umbigo mantendo cotovelos semiflexionados.', 'Segure 1s contraindo e abra devagar.'],
    posture: ['Tronco inclinado ~15° e firme.', 'Sem dobrar os braços como supino.'], mistakes: ['Usar impulso com o corpo.', 'Abrir demais atrás da linha do ombro.']
  },
  {
    id: 'puxada_triangulo', name: 'Puxada Fechada com Triângulo', muscle: 'back', subMuscle: 'lats_width',
    subLabel: 'Dorsal Inferior & Largura', secondary: ['biceps'], equipment: 'Polia', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.95, defaultKg: 60, repRange: [8, 12], restSec: 90,
    steps: ['Encaixe as coxas sob o apoio com pegada neutra no triângulo.', 'Puxe o triângulo até o alto do peito conduzindo pelos cotovelos.', 'Alongue totalmente no topo sem soltar a tensão.'],
    posture: ['Peito aberto e leve inclinação para trás.', 'Ombros baixos.'], mistakes: ['Deitar demais para trás.', 'Puxar só com os braços.']
  },
  {
    id: 'puxada_supinada', name: 'Puxada Supinada na Polia', muscle: 'back', subMuscle: 'lats_width',
    subLabel: 'Dorsal & Bíceps', secondary: ['biceps'], equipment: 'Polia', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.95, defaultKg: 55, repRange: [8, 12], restSec: 90,
    steps: ['Palmas voltadas para você na largura dos ombros.', 'Puxe os cotovelos rente às costelas até a barra tocar o peito.', 'Retorne lentamente.'],
    posture: ['Coluna ereta.', 'Escápulas deprimidas.'], mistakes: ['Balançar o tronco.', 'Meia amplitude.']
  },
  {
    id: 'remada_articulada_maquina', name: 'Remada Articulada Máquina', muscle: 'back', subMuscle: 'mid_back',
    subLabel: 'Costas Completo (Máquina)', secondary: ['biceps'], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 0.95, defaultKg: 60, repRange: [8, 12], restSec: 90,
    steps: ['Apoie o peito no encosto e segure nas manoplas.', 'Puxe fechando as escápulas por 1 segundo.', 'Alongue bem à frente controlando a descida.'],
    posture: ['Peito colado na almofada.', 'Sem levantar os ombros.'], mistakes: ['Descolar o peito do apoio.', 'Soltar o peso rápido.']
  },
  {
    id: 'remada_cavalinho', name: 'Remada Cavalinho (T-Bar)', muscle: 'back', subMuscle: 'mid_back',
    subLabel: 'Espessura das Costas', secondary: ['biceps', 'hamstrings'], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 0.90, defaultKg: 50, repRange: [8, 12], restSec: 90,
    steps: ['Apoie o peito (ou incline a 45° com coluna reta).', 'Puxe a carga fechando forte o meio das costas.', 'Desça alongando totalmente.'],
    posture: ['Coluna neutra e abdômen firme.', 'Cotovelos apontando para trás.'], mistakes: ['Arredondar a lombar.', 'Dar tranco na saída.']
  },
  {
    id: 'desenvolvimento_smith', name: 'Desenvolvimento no Smith', muscle: 'shoulders', subMuscle: 'front_delt',
    subLabel: 'Deltoide Anterior & Medial', secondary: ['triceps'], equipment: 'Smith', gyms: ['full', 'neighborhood'],
    loadRatio: 0.95, defaultKg: 45, repRange: [8, 12], restSec: 90,
    steps: ['Banco a 80° alinhado logo à frente do queixo.', 'Empurre a barra acima da cabeça sem travar os cotovelos.', 'Desça até a linha do queixo.'],
    posture: ['Costas apoiadas no encosto.', 'Core contraído.'], mistakes: ['Arquear a lombar.', 'Descer pouco.']
  },
  {
    id: 'elevacao_lateral_maquina', name: 'Elevação Lateral Máquina', muscle: 'shoulders', subMuscle: 'lateral_delt',
    subLabel: 'Deltoide Lateral (Máquina)', secondary: [], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 1.00, defaultKg: 35, repRange: [12, 16], restSec: 60,
    steps: ['Alinhe o eixo da máquina com os ombros.', 'Eleve os cotovelos lateralmente até a linha dos ombros.', 'Desça em 2–3s mantendo tensão.'],
    posture: ['Trapézio relaxado.', 'Costas apoiadas.'], mistakes: ['Encolher o pescoço.', 'Jogar o tronco para trás.']
  },
  {
    id: 'crucifixo_inverso_maquina', name: 'Crucifixo Inverso (Peck Deck)', muscle: 'shoulders', subMuscle: 'mid_back',
    subLabel: 'Deltoide Posterior', secondary: ['back'], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 0.70, defaultKg: 35, repRange: [12, 15], restSec: 60,
    steps: ['Sente-se de frente para o encosto com braços paralelos ao chão.', 'Abra os braços para trás focando na parte traseira do ombro.', 'Retorne devagar sem bater as placas.'],
    posture: ['Peito colado no banco.', 'Ombros baixos.'], mistakes: ['Fechar demais as escápulas usando só trapézio.', 'Usar peso exagerado.']
  },
  {
    id: 'rosca_scott_maquina', name: 'Rosca Scott Máquina', muscle: 'biceps', subMuscle: 'biceps_long',
    subLabel: 'Bíceps Braquial (Isolamento)', secondary: [], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 0.95, defaultKg: 35, repRange: [8, 12], restSec: 60,
    steps: ['Apoie bem os braços no banco Scott com axilas encaixadas.', 'Flexione até contrair forte o bíceps.', 'Desça devagar quase estendendo sem dar tranco.'],
    posture: ['Cotovelos fixos no apoio.', 'Ombros relaxados.'], mistakes: ['Levantar os cotovelos do banco.', 'Soltar o peso na descida.']
  },
  {
    id: 'rosca_polia_baixa', name: 'Rosca Direta na Polia Baixa', muscle: 'biceps', subMuscle: 'biceps_long',
    subLabel: 'Bíceps (Tensão Contínua)', secondary: [], equipment: 'Polia', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.90, defaultKg: 30, repRange: [10, 14], restSec: 60,
    steps: ['Use barra reta ou W na polia baixa.', 'Flexione mantendo os cotovelos colados ao corpo.', 'Desça controlando toda a descida.'],
    posture: ['Tronco imóvel.', 'Punhos neutros.'], mistakes: ['Balançar a lombar.', 'Jogar os cotovelos à frente.']
  },
  {
    id: 'rosca_martelo_polia', name: 'Rosca Martelo na Polia (Corda)', muscle: 'biceps', subMuscle: 'brachialis',
    subLabel: 'Braquial & Antebraço', secondary: [], equipment: 'Polia', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.85, defaultKg: 25, repRange: [10, 14], restSec: 60,
    steps: ['Segure a corda na polia baixa com polegares para cima.', 'Suba contraindo bíceps e antebraço.', 'Desça em 2–3s.'],
    posture: ['Cotovelos parados ao lado das costelas.', 'Abdômen firme.'], mistakes: ['Usar impulso do quadril.', 'Abrir a corda cedo demais.']
  },
  {
    id: 'triceps_barra_polia', name: 'Tríceps Barra Reta / W na Polia', muscle: 'triceps', subMuscle: 'triceps_lat',
    subLabel: 'Tríceps Lateral & Medial', secondary: [], equipment: 'Polia', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 1.05, defaultKg: 35, repRange: [10, 14], restSec: 60,
    steps: ['Cotovelos colados ao tronco.', 'Empurre a barra até estender totalmente os cotovelos.', 'Retorne devagar até 90°.'],
    posture: ['Ombros baixos e fixos.', 'Tronco estável.'], mistakes: ['Deitar em cima da barra.', 'Abrir os cotovelos.']
  },
  {
    id: 'triceps_maquina_mergulho', name: 'Tríceps Máquina (Mergulho)', muscle: 'triceps', subMuscle: 'triceps_lat',
    subLabel: 'Tríceps Completo (Máquina)', secondary: ['chest'], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 1.20, defaultKg: 55, repRange: [8, 12], restSec: 75,
    steps: ['Sente-se travando as pernas e segure nas manoplas laterais.', 'Empurre para baixo estendendo os cotovelos.', 'Suba devagar até 90°.'],
    posture: ['Tronco ereto e ombros baixos.', 'Cotovelos apontando para trás.'], mistakes: ['Subir os ombros nas orelhas.', 'Fazer amplitude curta.']
  },
  {
    id: 'agachamento_hack', name: 'Agachamento Hack 45° (Máquina)', muscle: 'quads', subMuscle: 'quads_compound',
    subLabel: 'Quadríceps Pesado (Máquina)', secondary: ['glutes'], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 1.30, defaultKg: 100, repRange: [8, 12], restSec: 120,
    steps: ['Encaixe ombros e lombar totalmente no encosto.', 'Desça o máximo mantendo calcanhares firmes na plataforma.', 'Empurre sem travar os joelhos no topo.'],
    posture: ['Lombar colada no banco.', 'Joelhos alinhados com as pontas dos pés.'], mistakes: ['Levantar os calcanhares.', 'Meia descida.']
  },
  {
    id: 'agachamento_smith', name: 'Agachamento no Smith', muscle: 'quads', subMuscle: 'quads_compound',
    subLabel: 'Quadríceps & Glúteos', secondary: ['glutes'], equipment: 'Smith', gyms: ['full', 'neighborhood'],
    loadRatio: 0.95, defaultKg: 80, repRange: [8, 12], restSec: 120,
    steps: ['Pés levemente à frente da linha da barra.', 'Desça controlando até quebrar a paralela.', 'Suba empurrando pelo pé inteiro.'],
    posture: ['Peito alto e core travado.', 'Joelhos abertos.'], mistakes: ['Joelhos fechando para dentro.', 'Descer rápido demais.']
  },
  {
    id: 'leg_press_horizontal', name: 'Leg Press Horizontal (Máquina)', muscle: 'quads', subMuscle: 'quads_compound',
    subLabel: 'Quadríceps & Glúteos', secondary: ['glutes'], equipment: 'Máquina', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 1.50, defaultKg: 110, repRange: [10, 14], restSec: 90,
    steps: ['Regule o assento para boa profundidade sem tirar o quadril.', 'Empurre a plataforma sem hiperestender os joelhos.', 'Retorne em 3 segundos.'],
    posture: ['Lombar apoiada o tempo todo.', 'Pés na largura do quadril.'], mistakes: ['Bater as placas na volta.', 'Travar os joelhos.']
  },
  {
    id: 'flexora_em_pe', name: 'Flexora em Pé Unilateral (Máquina)', muscle: 'hamstrings', subMuscle: 'hams_curl',
    subLabel: 'Posterior de Coxa Unilateral', secondary: [], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 0.55, defaultKg: 25, repRange: [10, 14], restSec: 60,
    steps: ['Apoie a coxa firme no encosto frontal.', 'Flexione o joelho trazendo o calcanhar para o glúteo.', 'Desça em 3s mantendo o quadril fixo.'],
    posture: ['Quadril imóvel sem inclinar.', 'Tronco estável.'], mistakes: ['Chutar o peso usando impulso.', 'Arquear a lombar.']
  },
  {
    id: 'cadeira_abdutora', name: 'Cadeira Abdutora (Máquina)', muscle: 'glutes', subMuscle: 'glutes_main',
    subLabel: 'Glúteo Médio & Lateral', secondary: [], equipment: 'Máquina', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.70, defaultKg: 55, repRange: [12, 16], restSec: 60,
    steps: ['Sente-se firme com coluna neutra (ou leve inclinação à frente).', 'Abra as pernas ao máximo e segure 1 segundo.', 'Feche controladamente sem bater as placas.'],
    posture: ['Quadril estável no banco.', 'Movimento controlado.'], mistakes: ['Fazer rápido demais quicando.', 'Usar impulso do tronco.']
  },
  {
    id: 'cadeira_adutora', name: 'Cadeira Adutora (Máquina)', muscle: 'quads', subMuscle: 'quads_iso',
    subLabel: 'Parte Interna da Coxa (Adutores)', secondary: [], equipment: 'Máquina', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.70, defaultKg: 55, repRange: [12, 16], restSec: 60,
    steps: ['Ajuste a abertura confortável para alongar a parte interna da coxa.', 'Feche as pernas contraindo 1s no centro.', 'Abra em 3 segundos com controle.'],
    posture: ['Costas apoiadas no encosto.', 'Mãos firmes nas alças.'], mistakes: ['Soltar o peso na abertura.', 'Amplitude curta.']
  },
  {
    id: 'gluteo_polia', name: 'Glúteo Coice na Polia Baixa', muscle: 'glutes', subMuscle: 'glutes_main',
    subLabel: 'Glúteo Máximo (Isolamento)', secondary: ['hamstrings'], equipment: 'Polia', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 0.30, defaultKg: 15, repRange: [12, 15], restSec: 60,
    steps: ['Prenda a tornozeleira na polia baixa e segure na torre.', 'Estenda a perna para trás contraindo forte o glúteo sem girar o quadril.', 'Volte devagar mantendo tensão.'],
    posture: ['Lombar neutra, sem arquear.', 'Core travado.'], mistakes: ['Arquear a lombar jogando a perna alto demais.', 'Balançar o tronco.']
  },
  {
    id: 'panturrilha_sentada', name: 'Panturrilha Sentada (Gêmeos Máquina)', muscle: 'calves', subMuscle: 'calves_main',
    subLabel: 'Sóleo & Panturrilha', secondary: [], equipment: 'Máquina', gyms: ['full', 'neighborhood'],
    loadRatio: 0.80, defaultKg: 45, repRange: [12, 18], restSec: 45,
    steps: ['Apoie as almofadas sobre a ponta das coxas.', 'Desça o calcanhar ao máximo e pause 1s embaixo.', 'Suba ao topo contraindo forte por 1s.'],
    posture: ['Coluna ereta.', 'Apoio na bola do pé.'], mistakes: ['Quicar rápido sem pausa.', 'Meia amplitude.']
  },
  {
    id: 'panturrilha_leg', name: 'Panturrilha no Leg Press 45°', muscle: 'calves', subMuscle: 'calves_main',
    subLabel: 'Gastrocnêmio Pesado', secondary: [], equipment: 'Máquina', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 1.40, defaultKg: 100, repRange: [12, 18], restSec: 45,
    steps: ['Apoie apenas a ponta dos pés na borda inferior da plataforma.', 'Alongue bem os calcanhares (pausa 1s) e empurre forte.', 'Mantenha microflexão fixa nos joelhos.'],
    posture: ['Travas de segurança próximas.', 'Sem dobrar os joelhos.'], mistakes: ['Travar o joelho totalmente.', 'Quicar o peso.']
  },
  {
    id: 'abdominal_maquina', name: 'Abdominal Máquina Sentado', muscle: 'abs', subMuscle: 'abs_main',
    subLabel: 'Reto Abdominal (Máquina)', secondary: [], equipment: 'Máquina', gyms: ['full', 'neighborhood', 'condo'],
    loadRatio: 1.00, defaultKg: 40, repRange: [12, 16], restSec: 45,
    steps: ['Encaixe os pés e segure nas alças superiores.', 'Enrole o tronco para baixo soltando todo o ar.', 'Retorne lentamente mantendo tensão no abdômen.'],
    posture: ['Quadril fixo no assento.', 'Foco em aproximar costelas da pelve.'], mistakes: ['Puxar com os braços.', 'Soltar as placas batendo.']
  }
];

export const SPLITS = {
  ABC: {
    name: 'ABC Pro (4+2+2 • Peito/Ombro/Tríceps)',
    days: [
      {
        code: 'A',
        title: 'Treino A — Peito (4) • Ombro (2) • Tríceps (2)',
        groups: [
          { label: 'Peito', count: 4, color: '#EF4444' },
          { label: 'Ombro', count: 2, color: '#F59E0B' },
          { label: 'Tríceps', count: 2, color: '#A78BFA' }
        ],
        intensity: 'normal',
        exercises: [
          'supino_inclinado_halter',
          'supino_reto_barra',
          'peck_deck_voador',
          'crucifixo_inclinado_polia',
          'desenvolvimento_halter',
          'elevacao_lateral_halter',
          'triceps_corda_polia',
          'triceps_frances_polia'
        ]
      },
      {
        code: 'B',
        title: 'Treino B — Costas (4) • Bíceps (2) • Core (1)',
        groups: [
          { label: 'Costas', count: 4, color: '#EF4444' },
          { label: 'Bíceps', count: 2, color: '#38BDF8' },
          { label: 'Core', count: 1, color: '#22C55E' }
        ],
        intensity: 'heavy',
        exercises: [
          'puxada_alta_pronada',
          'remada_curvada_barra',
          'remada_baixa_triangulo',
          'remada_serrote_halter',
          'rosca_direta_barra_w',
          'rosca_martelo_halter',
          'abdominal_cabo_crunch'
        ]
      },
      {
        code: 'C',
        title: 'Treino C — Pernas Hipertrofia Máxima (7 Pernas + Core)',
        groups: [
          { label: 'Quadríceps', count: 3, color: '#EF4444' },
          { label: 'Posterior', count: 2, color: '#F59E0B' },
          { label: 'Glúteo/Pant.', count: 2, color: '#A78BFA' },
          { label: 'Core', count: 1, color: '#22C55E' }
        ],
        intensity: 'heavy',
        exercises: [
          'agachamento_livre',
          'leg_press_45',
          'cadeira_extensora',
          'stiff_barra',
          'mesa_flexora',
          'elevacao_pelvica',
          'panturrilha_em_pe',
          'abdominal_cabo_crunch'
        ]
      }
    ]
  },
  ABCD: {
    name: 'ABCD (Divisão Intermediária)',
    days: [
      { code: 'A', title: 'Treino A — Peito & Tríceps', intensity: 'normal', exercises: ['supino_inclinado_halter', 'supino_reto_barra', 'peck_deck_voador', 'triceps_corda_polia', 'triceps_frances_polia'] },
      { code: 'B', title: 'Treino B — Costas & Bíceps', intensity: 'heavy', exercises: ['puxada_alta_pronada', 'remada_curvada_barra', 'remada_serrote_halter', 'rosca_direta_barra_w', 'rosca_martelo_halter'] },
      { code: 'C', title: 'Treino C — Pernas & Glúteos', intensity: 'heavy', exercises: ['agachamento_livre', 'leg_press_45', 'cadeira_extensora', 'stiff_barra', 'elevacao_pelvica', 'panturrilha_em_pe'] },
      { code: 'D', title: 'Treino D — Ombros & Abdômen', intensity: 'normal', exercises: ['desenvolvimento_halter', 'elevacao_lateral_halter', 'elevacao_lateral_polia', 'triceps_testa_barra', 'rosca_alternada_halter', 'abdominal_cabo_crunch'] }
    ]
  },
  ABCDE: {
    name: 'ABCDE (Foco Hipertrofia Máxima)',
    days: [
      { code: 'A', title: 'Treino A — Peitoral & Abdômen', intensity: 'normal', exercises: ['supino_inclinado_halter', 'supino_reto_barra', 'crucifixo_inclinado_polia', 'peck_deck_voador', 'abdominal_cabo_crunch'] },
      { code: 'B', title: 'Treino B — Costas Completo', intensity: 'heavy', exercises: ['puxada_alta_pronada', 'remada_curvada_barra', 'remada_baixa_triangulo', 'pulldown_corda'] },
      { code: 'C', title: 'Treino C — Quadríceps & Panturrilha', intensity: 'heavy', exercises: ['agachamento_livre', 'leg_press_45', 'agachamento_bulgaro', 'cadeira_extensora', 'panturrilha_em_pe'] },
      { code: 'D', title: 'Treino D — Ombros & Braços', intensity: 'normal', exercises: ['desenvolvimento_halter', 'elevacao_lateral_halter', 'rosca_direta_barra_w', 'triceps_corda_polia', 'triceps_frances_polia'] },
      { code: 'E', title: 'Treino E — Posterior & Glúteos', intensity: 'heavy', exercises: ['stiff_barra', 'mesa_flexora', 'elevacao_pelvica', 'panturrilha_em_pe', 'abdominal_cabo_crunch'] }
    ]
  },
  UPPER_LOWER: {
    name: 'Upper / Lower (4x Semana)',
    days: [
      { code: 'U1', title: 'Upper 1 — Força Superiores', intensity: 'normal', exercises: ['supino_reto_barra', 'remada_curvada_barra', 'desenvolvimento_halter', 'puxada_alta_pronada', 'triceps_corda_polia'] },
      { code: 'L1', title: 'Lower 1 — Quadríceps & Core', intensity: 'heavy', exercises: ['agachamento_livre', 'leg_press_45', 'mesa_flexora', 'panturrilha_em_pe', 'abdominal_cabo_crunch'] },
      { code: 'U2', title: 'Upper 2 — Hipertrofia Superiores', intensity: 'normal', exercises: ['supino_inclinado_halter', 'remada_baixa_triangulo', 'elevacao_lateral_polia', 'rosca_direta_barra_w', 'triceps_frances_polia'] },
      { code: 'L2', title: 'Lower 2 — Posterior & Glúteos', intensity: 'heavy', exercises: ['stiff_barra', 'agachamento_bulgaro', 'elevacao_pelvica', 'cadeira_extensora', 'panturrilha_em_pe'] }
    ]
  },
  FULL_BODY: {
    name: 'Full Body (3x Semana)',
    days: [
      { code: 'FB1', title: 'Full Body A — Base Composta', intensity: 'heavy', exercises: ['agachamento_livre', 'supino_inclinado_halter', 'puxada_alta_pronada', 'elevacao_lateral_halter', 'abdominal_cabo_crunch'] },
      { code: 'FB2', title: 'Full Body B — Cadeia Posterior & Push', intensity: 'heavy', exercises: ['stiff_barra', 'supino_reto_barra', 'remada_baixa_triangulo', 'rosca_alternada_halter', 'triceps_corda_polia'] },
      { code: 'FB3', title: 'Full Body C — Unilateral & Volume', intensity: 'normal', exercises: ['agachamento_bulgaro', 'desenvolvimento_halter', 'remada_serrote_halter', 'elevacao_pelvica', 'panturrilha_em_pe'] }
    ]
  }
};

// Base nutricional TACO/BR (por 100g)
export const FOOD_DB = [
  { id: 'frango',     name: 'Peito de Frango Grelhado',  kcal: 159, p: 32.0, c: 0.0,  f: 2.5,  defaultG: 180 },
  { id: 'arroz',      name: 'Arroz Branco Cozido',       kcal: 128, p: 2.5,  c: 28.1, f: 0.2,  defaultG: 200 },
  { id: 'feijao',     name: 'Feijão Carioca Cozido',     kcal: 76,  p: 4.8,  c: 13.6, f: 0.5,  defaultG: 120 },
  { id: 'patinho',    name: 'Patinho Moído Grelhado',    kcal: 219, p: 35.9, c: 0.0,  f: 7.3,  defaultG: 150 },
  { id: 'ovo',        name: 'Ovo Inteiro Cozido/Mexido', kcal: 146, p: 13.3, c: 0.6,  f: 9.5,  defaultG: 150 },
  { id: 'batatadoce', name: 'Batata Doce Cozida',        kcal: 77,  p: 0.6,  c: 18.4, f: 0.1,  defaultG: 200 },
  { id: 'macarrao',   name: 'Macarrão Cozido',           kcal: 125, p: 4.2,  c: 25.0, f: 0.8,  defaultG: 200 },
  { id: 'whey',       name: 'Whey Protein Concentrado',  kcal: 400, p: 78.0, c: 10.0, f: 5.0,  defaultG: 30 },
  { id: 'aveia',      name: 'Aveia em Flocos',           kcal: 389, p: 13.9, c: 66.6, f: 8.5,  defaultG: 50 },
  { id: 'banana',     name: 'Banana Prata',              kcal: 98,  p: 1.3,  c: 26.0, f: 0.1,  defaultG: 100 },
  { id: 'pao',        name: 'Pão Integral / Forma',      kcal: 253, p: 9.4,  c: 49.9, f: 3.7,  defaultG: 50 },
  { id: 'tilapia',    name: 'Filé de Tilápia Grelhado',  kcal: 128, p: 26.0, c: 0.0,  f: 2.7,  defaultG: 180 },
  { id: 'azeite',     name: 'Azeite de Oliva Extra',     kcal: 884, p: 0.0,  c: 0.0,  f: 100,  defaultG: 10 },
  { id: 'salada',     name: 'Salada / Legumes Cozidos',  kcal: 28,  p: 1.6,  c: 5.0,  f: 0.2,  defaultG: 120 },
  { id: 'iogurte',    name: 'Iogurte Natural Desnatado', kcal: 42,  p: 3.8,  c: 5.8,  f: 0.3,  defaultG: 170 },
  { id: 'cuscuz',     name: 'Cuscuz de Milho Cozido',    kcal: 113, p: 2.2,  c: 25.3, f: 0.7,  defaultG: 150 }
];

export const FAVORITE_MEALS = [
  {
    id: 'fav_almoco',
    title: 'Almoço Maromba Clássico',
    slot: 'lunch',
    items: [
      { foodId: 'arroz', grams: 220 },
      { foodId: 'frango', grams: 180 },
      { foodId: 'feijao', grams: 100 },
      { foodId: 'salada', grams: 100 }
    ]
  },
  {
    id: 'fav_cafe',
    title: 'Café Proteico (Ovos + Cuscuz)',
    slot: 'breakfast',
    items: [
      { foodId: 'ovo', grams: 150 },
      { foodId: 'cuscuz', grams: 150 },
      { foodId: 'banana', grams: 90 }
    ]
  },
  {
    id: 'fav_pos',
    title: 'Shake Pós-Treino (Whey + Aveia + Banana)',
    slot: 'post_workout',
    items: [
      { foodId: 'whey', grams: 35 },
      { foodId: 'aveia', grams: 45 },
      { foodId: 'banana', grams: 100 }
    ]
  }
];

export const CARDIO_MODALITIES = [
  { id: 'run',         label: 'Corrida',         icon: '🏃', met: 9.8,  hasDistance: true },
  { id: 'treadmill',   label: 'Esteira Inclin.', icon: '⚡', met: 7.5,  hasDistance: true },
  { id: 'walk',        label: 'Caminhada',       icon: '🚶', met: 4.0,  hasDistance: true },
  { id: 'bike',        label: 'Bicicleta',       icon: '🚴', met: 7.8,  hasDistance: true },
  { id: 'stairmaster', label: 'Escada / HIIT',   icon: '🔥', met: 9.0,  hasDistance: false }
];

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentário (escritório, pouco movimento)', factor: 1.25 },
  { id: 'light',     label: 'Leve (rotina leve + treino 2–3x)',         factor: 1.375 },
  { id: 'moderate',  label: 'Moderado (ativo no dia + treino 4–5x)',    factor: 1.48 },
  { id: 'active',    label: 'Intenso (trabalho físico + treino 5–6x)',  factor: 1.60 },
  { id: 'athlete',   label: 'Atleta (alto gasto diário + 2 sessões)',   factor: 1.725 }
];

// Mapa Mental de Cinesiologia (7 Blocos estilo Atlas 3D) por porção muscular
export const KINESIOLOGY_BY_SUB = {
  upper_chest: {
    primarios: ['Peitoral maior (feixe clavicular / superior)', 'Peitoral maior (feixe esternal alto)'],
    secundarios: ['Deltoide anterior', 'Tríceps braquial', 'Serrátil anterior'],
    estabilizadores: ['Core / Abdômen', 'Manguito rotador', 'Trapézio inferior (retração escapular)'],
    movimentos: ['Adução horizontal do ombro', 'Flexão do ombro', 'Extensão dos cotovelos'],
    plano: 'Plano transverso/sagital • Eixo longitudinal • Cadeia cinética aberta',
    dicaOuro: 'Banco a 30° (nunca 60°): maximiza o feixe clavicular sem roubar tensão para o ombro anterior.'
  },
  mid_chest: {
    primarios: ['Peitoral maior (feixe esternal / medial)', 'Peitoral menor'],
    secundarios: ['Tríceps braquial', 'Deltoide anterior', 'Coracobraquial'],
    estabilizadores: ['Escápulas retraídas (romboides)', 'Core / Lombares', 'Glúteos e pés firmes'],
    movimentos: ['Adução horizontal do ombro', 'Extensão dos cotovelos'],
    plano: 'Plano transverso • Eixo vertical • Cadeia cinética aberta',
    dicaOuro: 'Mantenha o peito alto e cotovelos a ~45° do tronco; segure 1s no alongamento sem quicar.'
  },
  lats_width: {
    primarios: ['Latíssimo do dorso (Grande dorsal)', 'Redondo maior'],
    secundarios: ['Bíceps braquial', 'Braquial', 'Trapézio médio e inferior', 'Romboides'],
    estabilizadores: ['Core (abdômen)', 'Eretor da espinha', 'Manguito rotador', 'Flexores de punho'],
    movimentos: ['Adução do ombro', 'Depressão escapular', 'Flexão dos cotovelos'],
    plano: 'Plano frontal (coronal) • Eixo anteroposterior • Cadeia cinética aberta',
    dicaOuro: 'Inicie o movimento abaixando os ombros (depressão escapular) e puxe os cotovelos para o quadril.'
  },
  mid_back: {
    primarios: ['Latíssimo do dorso', 'Trapézio médio e inferior', 'Romboides', 'Deltoide posterior'],
    secundarios: ['Bíceps braquial', 'Braquial', 'Braquiorradial', 'Redondo maior'],
    estabilizadores: ['Eretor da espinha', 'Core / Transverso abdominal', 'Glúteos e isquiotibiais'],
    movimentos: ['Extensão do ombro', 'Retração escapular', 'Flexão dos cotovelos'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética aberta',
    dicaOuro: 'Coluna neutra o tempo todo — conduza a barra até o umbigo fechando as escápulas por 1 segundo.'
  },
  front_delt: {
    primarios: ['Deltoide anterior', 'Deltoide lateral (porção acromial)'],
    secundarios: ['Tríceps braquial', 'Peitoral superior', 'Trapézio superior e serrátil'],
    estabilizadores: ['Manguito rotador', 'Core / Abdômen', 'Eretores espinhais'],
    movimentos: ['Abdução do ombro no plano escapular', 'Extensão dos cotovelos', 'Rotação superior escapular'],
    plano: 'Plano frontal / escapular • Eixo anteroposterior • Cadeia cinética aberta',
    dicaOuro: 'Trabalhe no plano escapular (~30° à frente da linha dos ombros) para proteger o manguito rotador.'
  },
  lateral_delt: {
    primarios: ['Deltoide lateral (porção medial / acromial)'],
    secundarios: ['Supraespinhal', 'Deltoide anterior', 'Trapézio superior'],
    estabilizadores: ['Core / Oblíquos', 'Serrátil anterior', 'Extensores de punho'],
    movimentos: ['Abdução do ombro (até 90°)', 'Estabilização escapular'],
    plano: 'Plano frontal (coronal) • Eixo anteroposterior • Cadeia cinética aberta',
    dicaOuro: 'Pense em empurrar os halteres para LONGE (para os lados), não para cima — isso tira o trapézio da jogada.'
  },
  biceps_long: {
    primarios: ['Bíceps braquial (cabeça longa e curta)', 'Braquial'],
    secundarios: ['Braquiorradial', 'Pronador redondo', 'Flexores do punho'],
    estabilizadores: ['Deltoide anterior (estático)', 'Core / Abdômen', 'Escápulas fixas'],
    movimentos: ['Flexão do cotovelo', 'Supinação do antebraço'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética aberta',
    dicaOuro: 'Trave os cotovelos junto às costelas e controle 3 segundos na descida para máximo estímulo hipertrófico.'
  },
  brachialis: {
    primarios: ['Braquial', 'Braquiorradial (antebraço)'],
    secundarios: ['Bíceps braquial (cabeça longa)'],
    estabilizadores: ['Deltoide anterior', 'Core', 'Extensores e flexores do punho'],
    movimentos: ['Flexão do cotovelo em pegada neutra'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética aberta',
    dicaOuro: 'Mantenha o polegar apontando para cima o tempo inteiro — cria volume lateral no braço e antebraço.'
  },
  triceps_lat: {
    primarios: ['Tríceps braquial (cabeça lateral e medial)'],
    secundarios: ['Ancôneo', 'Tríceps cabeça longa'],
    estabilizadores: ['Core / Abdômen', 'Grande dorsal (fixação do úmero)', 'Deltoide posterior'],
    movimentos: ['Extensão completa do cotovelo'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética aberta',
    dicaOuro: 'Abra a corda ao lado das coxas no final da extensão sem desencostar os cotovelos do tronco.'
  },
  triceps_long: {
    primarios: ['Tríceps braquial (cabeça longa — maior volume do braço)'],
    secundarios: ['Tríceps cabeça lateral e medial', 'Ancôneo'],
    estabilizadores: ['Core / Lombares', 'Manguito rotador', 'Serrátil anterior'],
    movimentos: ['Extensão do cotovelo com ombro flexionado (alongamento máximo)'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética aberta',
    dicaOuro: 'Elevar os braços acima da cabeça alonga a cabeça longa do tríceps — gera até +40% mais hipertrofia.'
  },
  quads_compound: {
    primarios: ['Quadríceps (reto femoral, vasto lateral, medial e intermédio)', 'Glúteo máximo'],
    secundarios: ['Adutor magno', 'Isquiotibiais (sinergistas)', 'Sóleo e gastrocnêmio'],
    estabilizadores: ['Eretor da espinha', 'Core / Bracing abdominal', 'Glúteo médio'],
    movimentos: ['Extensão de joelhos', 'Extensão de quadril', 'Dorsiflexão de tornozelo'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética fechada',
    dicaOuro: 'Respire fundo travando o abdômen (bracing) antes de descer e empurre o chão com o pé inteiro.'
  },
  quads_iso: {
    primarios: ['Reto femoral', 'Vasto lateral', 'Vasto medial oblíquo (VMO)', 'Vasto intermédio'],
    secundarios: ['Sartório (mínimo)'],
    estabilizadores: ['Core / Flexores do quadril', 'Mãos firmes nas alças laterais'],
    movimentos: ['Extensão isolada dos joelhos'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética aberta',
    dicaOuro: 'Segure 1 segundo no topo com contração máxima e desça devagar em 3 segundos sem chutar a carga.'
  },
  hams_hinge: {
    primarios: ['Isquiotibiais (bíceps femoral, semitendíneo e semimembranoso)', 'Glúteo máximo'],
    secundarios: ['Adutor magno', 'Eretores da espinha'],
    estabilizadores: ['Latíssimo do dorso (mantém barra colada)', 'Core / Abdômen', 'Antebraços (pegada)'],
    movimentos: ['Extensão de quadril (dobradiça pélvica)', 'Estabilização isométrica dos joelhos'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética fechada',
    dicaOuro: 'Deslize a barra rente às pernas empurrando o quadril para trás — pare assim que o quadril parar de recuar.'
  },
  hams_curl: {
    primarios: ['Isquiotibiais (bíceps femoral, semitendíneo, semimembranoso)'],
    secundarios: ['Gastrocnêmio (panturrilha)', 'Grácil', 'Sartório'],
    estabilizadores: ['Glúteos (travando a pelve no banco)', 'Core'],
    movimentos: ['Flexão isolada de joelhos'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética aberta',
    dicaOuro: 'Mantenha o quadril colado no estofado durante toda a flexão — levantar o bumbum rouba tensão do posterior.'
  },
  glutes_main: {
    primarios: ['Glúteo máximo', 'Glúteo médio (estabilização lateral)'],
    secundarios: ['Isquiotibiais', 'Quadríceps', 'Adutor magno'],
    estabilizadores: ['Core / Abdômen (retroversão pélvica)', 'Eretores da espinha'],
    movimentos: ['Extensão de quadril com pico de tensão em encurtamento'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética fechada',
    dicaOuro: 'Olhe sempre para frente (queixo encaixado) e faça 1-2s de pausa contraindo forte o glúteo no topo.'
  },
  calves_main: {
    primarios: ['Gastrocnêmio (cabeça medial e lateral)', 'Sóleo'],
    secundarios: ['Tibial posterior', 'Fibulares'],
    estabilizadores: ['Quadríceps (joelho quase estendido)', 'Core / Glúteos'],
    movimentos: ['Flexão plantar do tornozelo'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética fechada',
    dicaOuro: 'Pausa obrigatória de 1 segundo embaixo no alongamento máximo para anular o efeito mola do tendão.'
  },
  abs_main: {
    primarios: ['Reto abdominal', 'Oblíquos externos e internos'],
    secundarios: ['Transverso do abdômen', 'Serrátil anterior'],
    estabilizadores: ['Flexores do quadril (isométricos)', 'Eretores espinhais'],
    movimentos: ['Flexão da coluna toracolombar (enrolamento das costelas até a pelve)'],
    plano: 'Plano sagital • Eixo látero-lateral • Cadeia cinética aberta',
    dicaOuro: 'Solte todo o ar na contração aproximando as costelas do púbis — não dobre apenas o quadril!'
  }
};

export const GOAL_PHASES = [
  {
    id: 'lean_bulk',
    icon: '💪',
    label: 'Ganho de Massa Magra',
    short: 'Massa Magra',
    tag: '+250 kcal • Lean Bulk',
    desc: 'Superávit controlado para construir músculo seco minimizando ganho de gordura.',
    kcalDelta: 250,
    proteinPerKg: 2.1,
    fatPerKg: 0.80,
    weeklyKgRate: 0.25,
    color: '#B8FF3B'
  },
  {
    id: 'off_season',
    icon: '🦍',
    label: 'Em Off (Bulking)',
    short: 'Em Off',
    tag: '+500 kcal • Off-Season',
    desc: 'Superávit agressivo, carbo alto e força máxima para máximo ganho de volume.',
    kcalDelta: 500,
    proteinPerKg: 2.0,
    fatPerKg: 0.95,
    weeklyKgRate: 0.48,
    color: '#F59E0B'
  },
  {
    id: 'cutting',
    icon: '🔥',
    label: 'Emagrecer / Definição',
    short: 'Emagrecer',
    tag: '-500 kcal • Cutting',
    desc: 'Déficit estratégico com proteína alta para secar gordura blindando massa magra.',
    kcalDelta: -500,
    proteinPerKg: 2.3,
    fatPerKg: 0.65,
    weeklyKgRate: -0.50,
    color: '#EF4444'
  },
  {
    id: 'recomp',
    icon: '⚖️',
    label: 'Recomposição Corporal',
    short: 'Recomposição',
    tag: '-120 kcal • Recomp',
    desc: 'Ajuste fino para reduzir gordura e ganhar densidade muscular simultaneamente.',
    kcalDelta: -120,
    proteinPerKg: 2.2,
    fatPerKg: 0.75,
    weeklyKgRate: -0.10,
    color: '#38BDF8'
  },
  {
    id: 'strength',
    icon: '🏋️',
    label: 'Força Máxima',
    short: 'Força',
    tag: '+220 kcal • Powerbuilding',
    desc: 'Energia alta e foco em progressão de carga nos exercícios compostos.',
    kcalDelta: 220,
    proteinPerKg: 2.0,
    fatPerKg: 0.90,
    weeklyKgRate: 0.20,
    color: '#A78BFA'
  }
];

export const SET_TYPES = [
  { id: 'working',    label: 'Trabalho',   short: 'T',  badge: 'badge-lime' },
  { id: 'warmup',     label: 'Aquecimento',short: 'W',  badge: 'badge-amber' },
  { id: 'biset',      label: 'Bi-set',     short: 'BI', badge: 'badge-purple' },
  { id: 'triset',     label: 'Tri-set',    short: 'TRI',badge: 'badge-purple' },
  { id: 'dropset',    label: 'Drop-set',   short: 'DR', badge: 'badge-red' },
  { id: 'rest_pause', label: 'Rest-Pause', short: 'RP', badge: 'badge-cyan' }
];

// Mapa EXCLUSIVO de Imagens 3D Anatômicas HD por Exercício (22 modelos únicos, ZERO repetição no treino!)
export const EXERCISE_3D_BY_ID = {
  // ---- PEITO (4 modelos 3D exclusivos) ----
  supino_inclinado_halter: {
    image: './assets/3d/incline_press.jpg',
    tempo: { ecc: 3, pause: 1, con: 1, peak: 1, label: '3-1-1-1' },
    breathing: 'Inspire descendo os halteres com controle; expire forte ao empurrar.',
    pins: [
      { num: 1, x: 48, y: 39, color: '#EF4444', target: 'kin-1', title: 'Peitoral Superior (Clavicular)' },
      { num: 2, x: 39, y: 40, color: '#F59E0B', target: 'kin-2', title: 'Deltoide Anterior & Tríceps' },
      { num: 3, x: 52, y: 50, color: '#22C55E', target: 'kin-3', title: 'Escápulas & Core' }
    ]
  },
  supino_inclinado_smith: {
    image: './assets/3d/incline_press.jpg',
    tempo: { ecc: 3, pause: 1, con: 1, peak: 0, label: '3-1-1-0' },
    breathing: 'Inspire descendo até 2 dedos do peitoral; expire subindo sem travar.',
    pins: [
      { num: 1, x: 48, y: 39, color: '#EF4444', target: 'kin-1', title: 'Peitoral Superior' },
      { num: 2, x: 39, y: 40, color: '#F59E0B', target: 'kin-2', title: 'Deltoide Anterior' },
      { num: 3, x: 52, y: 50, color: '#22C55E', target: 'kin-3', title: 'Base Lombar & Pés' }
    ]
  },
  supino_reto_barra: {
    image: './assets/3d/flat_bench.jpg',
    tempo: { ecc: 3, pause: 1, con: 1, peak: 0, label: '3-1-1-0' },
    breathing: 'Inspire travando o peito alto na descida; expire forte ao empurrar a barra.',
    pins: [
      { num: 1, x: 54, y: 40, color: '#EF4444', target: 'kin-1', title: 'Peitoral Medial (Esternal)' },
      { num: 2, x: 62, y: 45, color: '#F59E0B', target: 'kin-2', title: 'Tríceps & Deltoide Ant.' },
      { num: 3, x: 47, y: 46, color: '#22C55E', target: 'kin-3', title: 'Arco Torácico & Core' }
    ]
  },
  supino_maquina_articulado: {
    image: './assets/3d/flat_bench.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire convergindo no centro do peito; inspire alongando devagar.',
    pins: [
      { num: 1, x: 54, y: 40, color: '#EF4444', target: 'kin-1', title: 'Peitoral Medial' },
      { num: 2, x: 62, y: 45, color: '#F59E0B', target: 'kin-2', title: 'Tríceps Braquial' },
      { num: 3, x: 47, y: 46, color: '#22C55E', target: 'kin-3', title: 'Costas Coladas no Banco' }
    ]
  },
  flexao_solo_peso: {
    image: './assets/3d/flat_bench.jpg',
    tempo: { ecc: 2, pause: 1, con: 1, peak: 0, label: '2-1-1-0' },
    breathing: 'Inspire descendo em prancha rígida; expire empurrando o solo.',
    pins: [
      { num: 1, x: 54, y: 40, color: '#EF4444', target: 'kin-1', title: 'Peitoral Medial' },
      { num: 2, x: 62, y: 45, color: '#F59E0B', target: 'kin-2', title: 'Tríceps & Ombros' },
      { num: 3, x: 47, y: 46, color: '#22C55E', target: 'kin-3', title: 'Core em Prancha' }
    ]
  },
  peck_deck_voador: {
    image: './assets/3d/peck_deck.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire fechando e segurando 1s no centro; inspire abrindo com controle.',
    pins: [
      { num: 1, x: 50, y: 38, color: '#EF4444', target: 'kin-1', title: 'Peitoral Medial (Adução)' },
      { num: 2, x: 41, y: 35, color: '#F59E0B', target: 'kin-2', title: 'Deltoide Anterior' },
      { num: 3, x: 50, y: 50, color: '#22C55E', target: 'kin-3', title: 'Escápulas Fixas no Encosto' }
    ]
  },
  crucifixo_inclinado_polia: {
    image: './assets/3d/cable_fly.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire cruzando as mãos à frente do peito; inspire mantendo cotovelos fixos.',
    pins: [
      { num: 1, x: 53, y: 34, color: '#EF4444', target: 'kin-1', title: 'Peitoral (Tensão Contínua)' },
      { num: 2, x: 58, y: 36, color: '#F59E0B', target: 'kin-2', title: 'Deltoide Anterior & Bíceps' },
      { num: 3, x: 51, y: 56, color: '#22C55E', target: 'kin-3', title: 'Base Alternada & Core' }
    ]
  },

  // ---- OMBROS (2 modelos 3D exclusivos) ----
  desenvolvimento_halter: {
    image: './assets/3d/shoulder_press.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 0, label: '3-0-1-0' },
    breathing: 'Inspire descendo até a linha das orelhas; expire empurrando no plano escapular.',
    pins: [
      { num: 1, x: 44, y: 33, color: '#EF4444', target: 'kin-1', title: 'Deltoide Anterior & Medial' },
      { num: 2, x: 37, y: 30, color: '#F59E0B', target: 'kin-2', title: 'Tríceps & Trapézio Sup.' },
      { num: 3, x: 50, y: 49, color: '#22C55E', target: 'kin-3', title: 'Core & Lombar Apoiada' }
    ]
  },
  desenvolvimento_maquina: {
    image: './assets/3d/shoulder_press.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 0, label: '3-0-1-0' },
    breathing: 'Expire empurrando acima da cabeça; inspire sem bater as placas.',
    pins: [
      { num: 1, x: 44, y: 33, color: '#EF4444', target: 'kin-1', title: 'Deltoide Anterior' },
      { num: 2, x: 37, y: 30, color: '#F59E0B', target: 'kin-2', title: 'Tríceps Braquial' },
      { num: 3, x: 50, y: 49, color: '#22C55E', target: 'kin-3', title: 'Coluna Neutra no Encosto' }
    ]
  },
  elevacao_lateral_halter: {
    image: './assets/3d/lateral_raise.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire elevando pelos cotovelos até 90°; inspire descendo em 3s.',
    pins: [
      { num: 1, x: 44, y: 24, color: '#EF4444', target: 'kin-1', title: 'Deltoide Lateral (Largura)' },
      { num: 2, x: 55, y: 23, color: '#F59E0B', target: 'kin-2', title: 'Supraespinhal' },
      { num: 3, x: 50, y: 42, color: '#22C55E', target: 'kin-3', title: 'Core Imóvel (Sem Balanço)' }
    ]
  },
  elevacao_lateral_polia: {
    image: './assets/3d/lateral_raise.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire abduzindo o braço no cabo; inspire controlando o retorno.',
    pins: [
      { num: 1, x: 44, y: 24, color: '#EF4444', target: 'kin-1', title: 'Deltoide Lateral' },
      { num: 2, x: 55, y: 23, color: '#F59E0B', target: 'kin-2', title: 'Supraespinhal' },
      { num: 3, x: 50, y: 42, color: '#22C55E', target: 'kin-3', title: 'Tronco Estável' }
    ]
  },

  // ---- TRÍCEPS (2 modelos 3D exclusivos) ----
  triceps_corda_polia: {
    image: './assets/3d/triceps_pushdown.jpg',
    tempo: { ecc: 2, pause: 0, con: 1, peak: 1, label: '2-0-1-1' },
    breathing: 'Expire abrindo a corda ao lado das coxas; inspire subindo até 90°.',
    pins: [
      { num: 1, x: 48, y: 35, color: '#EF4444', target: 'kin-1', title: 'Tríceps Lateral & Medial' },
      { num: 2, x: 50, y: 46, color: '#F59E0B', target: 'kin-2', title: 'Ancôneo & Antebraço' },
      { num: 3, x: 42, y: 38, color: '#22C55E', target: 'kin-3', title: 'Cotovelos Travados no Tronco' }
    ]
  },
  triceps_frances_polia: {
    image: './assets/3d/triceps_overhead.jpg',
    tempo: { ecc: 3, pause: 1, con: 1, peak: 1, label: '3-1-1-1' },
    breathing: 'Inspire alongando bem atrás da cabeça; expire estendendo completamente.',
    pins: [
      { num: 1, x: 49, y: 30, color: '#EF4444', target: 'kin-1', title: 'Tríceps Cabeça Longa (+Volume)' },
      { num: 2, x: 54, y: 38, color: '#F59E0B', target: 'kin-2', title: 'Antebraços & Deltoide Post.' },
      { num: 3, x: 46, y: 49, color: '#22C55E', target: 'kin-3', title: 'Core & Base Alternada' }
    ]
  },
  triceps_testa_barra: {
    image: './assets/3d/triceps_overhead.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Inspire descendo atrás da testa; expire estendendo só os cotovelos.',
    pins: [
      { num: 1, x: 49, y: 30, color: '#EF4444', target: 'kin-1', title: 'Tríceps Cabeça Longa' },
      { num: 2, x: 54, y: 38, color: '#F59E0B', target: 'kin-2', title: 'Cabeça Lateral' },
      { num: 3, x: 46, y: 49, color: '#22C55E', target: 'kin-3', title: 'Ombros Imóveis' }
    ]
  },

  // ---- COSTAS (4 modelos 3D exclusivos) ----
  puxada_alta_pronada: {
    image: './assets/3d/lat_pulldown.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire puxando os cotovelos para o quadril; inspire alongando as dorsais.',
    pins: [
      { num: 1, x: 55, y: 48, color: '#EF4444', target: 'kin-1', title: 'Grande Dorsal (Largura)' },
      { num: 2, x: 49, y: 40, color: '#F59E0B', target: 'kin-2', title: 'Bíceps & Romboides' },
      { num: 3, x: 55, y: 63, color: '#22C55E', target: 'kin-3', title: 'Core & Coxas Travadas' }
    ]
  },
  barra_fixa_pronada: {
    image: './assets/3d/lat_pulldown.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire subindo o peito até a barra; inspire descendo até estender.',
    pins: [
      { num: 1, x: 55, y: 48, color: '#EF4444', target: 'kin-1', title: 'Latíssimo do Dorso' },
      { num: 2, x: 49, y: 40, color: '#F59E0B', target: 'kin-2', title: 'Bíceps & Redondo Maior' },
      { num: 3, x: 55, y: 63, color: '#22C55E', target: 'kin-3', title: 'Core Rígido' }
    ]
  },
  pulldown_corda: {
    image: './assets/3d/lat_pulldown.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire trazendo a corda até as coxas; inspire alongando no topo.',
    pins: [
      { num: 1, x: 55, y: 48, color: '#EF4444', target: 'kin-1', title: 'Grande Dorsal (Isolamento)' },
      { num: 2, x: 49, y: 40, color: '#F59E0B', target: 'kin-2', title: 'Tríceps Longo & Redondo' },
      { num: 3, x: 55, y: 63, color: '#22C55E', target: 'kin-3', title: 'Coluna Neutra' }
    ]
  },
  remada_curvada_barra: {
    image: './assets/3d/bent_row.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Trave o abdômen; expire remando a barra ao umbigo e feche as escápulas.',
    pins: [
      { num: 1, x: 49, y: 35, color: '#EF4444', target: 'kin-1', title: 'Romboides, Trapézio & Dorsal' },
      { num: 2, x: 54, y: 43, color: '#F59E0B', target: 'kin-2', title: 'Deltoide Post. & Bíceps' },
      { num: 3, x: 43, y: 47, color: '#22C55E', target: 'kin-3', title: 'Lombar Neutra & Isquios' }
    ]
  },
  remada_baixa_triangulo: {
    image: './assets/3d/seated_row.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire puxando o triângulo ao abdômen; inspire alongando sem curvar.',
    pins: [
      { num: 1, x: 38, y: 39, color: '#EF4444', target: 'kin-1', title: 'Espessura Dorsal & Miolo' },
      { num: 2, x: 43, y: 36, color: '#F59E0B', target: 'kin-2', title: 'Deltoide Post. & Bíceps' },
      { num: 3, x: 35, y: 54, color: '#22C55E', target: 'kin-3', title: 'Tronco Ereto & Core' }
    ]
  },
  remada_serrote_halter: {
    image: './assets/3d/dumbbell_row.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire puxando o halter em direção ao quadril; inspire alongando a escápula.',
    pins: [
      { num: 1, x: 48, y: 34, color: '#EF4444', target: 'kin-1', title: 'Dorsal Unilateral & Romboides' },
      { num: 2, x: 57, y: 42, color: '#F59E0B', target: 'kin-2', title: 'Deltoide Post. & Bíceps' },
      { num: 3, x: 42, y: 46, color: '#22C55E', target: 'kin-3', title: 'Quadril Alinhado no Banco' }
    ]
  },

  // ---- BÍCEPS (2 modelos 3D exclusivos) ----
  rosca_direta_barra_w: {
    image: './assets/3d/bicep_curl.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire subindo a barra W sem mover os cotovelos; inspire descendo em 3s.',
    pins: [
      { num: 1, x: 44, y: 31, color: '#EF4444', target: 'kin-1', title: 'Bíceps Braquial Completo' },
      { num: 2, x: 44, y: 39, color: '#F59E0B', target: 'kin-2', title: 'Braquiorradial & Antebraço' },
      { num: 3, x: 50, y: 44, color: '#22C55E', target: 'kin-3', title: 'Tronco & Cotovelos Fixos' }
    ]
  },
  rosca_alternada_halter: {
    image: './assets/3d/bicep_curl.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire girando a palma para cima (supinação); inspire descendo devagar.',
    pins: [
      { num: 1, x: 44, y: 31, color: '#EF4444', target: 'kin-1', title: 'Bíceps Braquial' },
      { num: 2, x: 44, y: 39, color: '#F59E0B', target: 'kin-2', title: 'Supinador & Braquial' },
      { num: 3, x: 50, y: 44, color: '#22C55E', target: 'kin-3', title: 'Ombros Imóveis' }
    ]
  },
  rosca_martelo_halter: {
    image: './assets/3d/hammer_curl.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire flexionando com polegares para cima; inspire controlando o peso.',
    pins: [
      { num: 1, x: 45, y: 38, color: '#EF4444', target: 'kin-1', title: 'Braquial & Braquiorradial' },
      { num: 2, x: 44, y: 31, color: '#F59E0B', target: 'kin-2', title: 'Bíceps Cabeça Longa' },
      { num: 3, x: 50, y: 45, color: '#22C55E', target: 'kin-3', title: 'Punhos Neutros & Core' }
    ]
  },

  // ---- PERNAS, GLÚTEOS & PANTURRILHA (7 modelos 3D exclusivos) ----
  agachamento_livre: {
    image: './assets/3d/barbell_squat.jpg',
    tempo: { ecc: 3, pause: 1, con: 1, peak: 0, label: '3-1-1-0' },
    breathing: 'Inspire fundo travando o abdômen (bracing) na descida; expire ao subir.',
    pins: [
      { num: 1, x: 41, y: 63, color: '#EF4444', target: 'kin-1', title: 'Quadríceps & Glúteos' },
      { num: 2, x: 56, y: 74, color: '#F59E0B', target: 'kin-2', title: 'Panturrilha & Estabiliz.' },
      { num: 3, x: 49, y: 42, color: '#22C55E', target: 'kin-3', title: 'Bracing Abdominal' }
    ]
  },
  agachamento_bulgaro: {
    image: './assets/3d/barbell_squat.jpg',
    tempo: { ecc: 3, pause: 1, con: 1, peak: 0, label: '3-1-1-0' },
    breathing: 'Inspire descendo na vertical; expire empurrando forte pelo pé da frente.',
    pins: [
      { num: 1, x: 41, y: 63, color: '#EF4444', target: 'kin-1', title: 'Quadríceps & Glúteo Unil.' },
      { num: 2, x: 56, y: 74, color: '#F59E0B', target: 'kin-2', title: 'Estabilizadores Tornozelo' },
      { num: 3, x: 49, y: 42, color: '#22C55E', target: 'kin-3', title: 'Quadril Alinhado' }
    ]
  },
  leg_press_45: {
    image: './assets/3d/leg_press.jpg',
    tempo: { ecc: 3, pause: 1, con: 1, peak: 0, label: '3-1-1-0' },
    breathing: 'Inspire descendo com lombar colada; expire empurrando sem travar joelhos.',
    pins: [
      { num: 1, x: 55, y: 46, color: '#EF4444', target: 'kin-1', title: 'Quadríceps & Glúteos' },
      { num: 2, x: 48, y: 35, color: '#F59E0B', target: 'kin-2', title: 'Posterior & Panturrilha' },
      { num: 3, x: 58, y: 68, color: '#22C55E', target: 'kin-3', title: 'Lombar 100% Colada' }
    ]
  },
  cadeira_extensora: {
    image: './assets/3d/leg_extension.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire estendendo e segurando 1s no topo; inspire descendo em 3s.',
    pins: [
      { num: 1, x: 50, y: 55, color: '#EF4444', target: 'kin-1', title: 'Reto Femoral & Vastos' },
      { num: 2, x: 43, y: 68, color: '#F59E0B', target: 'kin-2', title: 'Tibial Anterior' },
      { num: 3, x: 58, y: 48, color: '#22C55E', target: 'kin-3', title: 'Quadril Travado no Assento' }
    ]
  },
  stiff_barra: {
    image: './assets/3d/stiff_rdl.jpg',
    tempo: { ecc: 3, pause: 1, con: 1, peak: 1, label: '3-1-1-1' },
    breathing: 'Inspire empurrando o quadril para trás; expire subindo rente às pernas.',
    pins: [
      { num: 1, x: 49, y: 55, color: '#EF4444', target: 'kin-1', title: 'Isquiotibiais & Glúteo' },
      { num: 2, x: 46, y: 33, color: '#F59E0B', target: 'kin-2', title: 'Eretores da Espinha' },
      { num: 3, x: 52, y: 72, color: '#22C55E', target: 'kin-3', title: 'Joelhos Semiflexionados' }
    ]
  },
  mesa_flexora: {
    image: './assets/3d/leg_curl.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire flexionando sem tirar o quadril do banco; inspire alongando em 3s.',
    pins: [
      { num: 1, x: 47, y: 46, color: '#EF4444', target: 'kin-1', title: 'Bíceps Femoral & Semitend.' },
      { num: 2, x: 39, y: 39, color: '#F59E0B', target: 'kin-2', title: 'Gastrocnêmio & Glúteos' },
      { num: 3, x: 56, y: 51, color: '#22C55E', target: 'kin-3', title: 'Pelve Travada no Estofado' }
    ]
  },
  cadeira_flexora: {
    image: './assets/3d/leg_curl.jpg',
    tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' },
    breathing: 'Expire levando os calcanhares sob o banco; inspire estendendo devagar.',
    pins: [
      { num: 1, x: 47, y: 46, color: '#EF4444', target: 'kin-1', title: 'Isquiotibiais (Alongados)' },
      { num: 2, x: 39, y: 39, color: '#F59E0B', target: 'kin-2', title: 'Panturrilha Sinergista' },
      { num: 3, x: 56, y: 51, color: '#22C55E', target: 'kin-3', title: 'Trava Firme sobre Coxas' }
    ]
  },
  elevacao_pelvica: {
    image: './assets/3d/hip_thrust.jpg',
    tempo: { ecc: 2, pause: 0, con: 1, peak: 2, label: '2-0-1-2' },
    breathing: 'Expire elevando o quadril e esmagando o glúteo por 2s; inspire descendo.',
    pins: [
      { num: 1, x: 52, y: 50, color: '#EF4444', target: 'kin-1', title: 'Glúteo Máximo (Pico 2s)' },
      { num: 2, x: 43, y: 45, color: '#F59E0B', target: 'kin-2', title: 'Quadríceps & Posterior' },
      { num: 3, x: 57, y: 34, color: '#22C55E', target: 'kin-3', title: 'Costelas Fechadas / Queixo' }
    ]
  },
  panturrilha_em_pe: {
    image: './assets/3d/calf_raise.jpg',
    tempo: { ecc: 3, pause: 1, con: 1, peak: 1, label: '3-1-1-1' },
    breathing: 'Pause 1s no alongamento embaixo; expire subindo alto na ponta dos pés.',
    pins: [
      { num: 1, x: 47, y: 69, color: '#EF4444', target: 'kin-1', title: 'Gastrocnêmio & Sóleo' },
      { num: 2, x: 47, y: 53, color: '#F59E0B', target: 'kin-2', title: 'Estabilização Posterior' },
      { num: 3, x: 51, y: 80, color: '#22C55E', target: 'kin-3', title: 'Pausa 1s no Alongamento' }
    ]
  },

  // Mapeamentos das novas máquinas adicionadas (59 exercícios no total)
  supino_inclinado_maquina: { image: './assets/3d/incline_press.jpg', tempo: { ecc: 3, pause: 1, con: 1, peak: 0, label: '3-1-1-0' }, breathing: 'Inspire descendo; expire empurrando.', pins: [] },
  supino_declinado_maquina: { image: './assets/3d/flat_bench.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire empurrando; inspire na volta.', pins: [] },
  crossover_polia_alta:     { image: './assets/3d/cable_fly.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire fechando no centro; inspire abrindo.', pins: [] },
  puxada_triangulo:         { image: './assets/3d/lat_pulldown.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire puxando ao peito; inspire alongando.', pins: [] },
  puxada_supinada:          { image: './assets/3d/lat_pulldown.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire puxando; inspire subindo.', pins: [] },
  remada_articulada_maquina:{ image: './assets/3d/seated_row.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire fechando as escápulas; inspire alongando.', pins: [] },
  remada_cavalinho:         { image: './assets/3d/bent_row.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire remando; inspire descendo.', pins: [] },
  desenvolvimento_smith:    { image: './assets/3d/shoulder_press.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 0, label: '3-0-1-0' }, breathing: 'Inspire descendo; expire empurrando.', pins: [] },
  elevacao_lateral_maquina: { image: './assets/3d/lateral_raise.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire elevando; inspire controlando.', pins: [] },
  crucifixo_inverso_maquina:{ image: './assets/3d/seated_row.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire abrindo para trás; inspire fechando.', pins: [] },
  rosca_scott_maquina:      { image: './assets/3d/bicep_curl.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire subindo; inspire descendo.', pins: [] },
  rosca_polia_baixa:        { image: './assets/3d/bicep_curl.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire flexionando; inspire controlando.', pins: [] },
  rosca_martelo_polia:      { image: './assets/3d/hammer_curl.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire subindo; inspire descendo.', pins: [] },
  triceps_barra_polia:      { image: './assets/3d/triceps_pushdown.jpg', tempo: { ecc: 2, pause: 0, con: 1, peak: 1, label: '2-0-1-1' }, breathing: 'Expire estendendo; inspire retornando.', pins: [] },
  triceps_maquina_mergulho: { image: './assets/3d/triceps_pushdown.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire empurrando para baixo; inspire subindo.', pins: [] },
  agachamento_hack:         { image: './assets/3d/barbell_squat.jpg', tempo: { ecc: 3, pause: 1, con: 1, peak: 0, label: '3-1-1-0' }, breathing: 'Inspire descendo; expire empurrando.', pins: [] },
  agachamento_smith:        { image: './assets/3d/barbell_squat.jpg', tempo: { ecc: 3, pause: 1, con: 1, peak: 0, label: '3-1-1-0' }, breathing: 'Inspire travando o core; expire subindo.', pins: [] },
  leg_press_horizontal:     { image: './assets/3d/leg_press.jpg', tempo: { ecc: 3, pause: 1, con: 1, peak: 0, label: '3-1-1-0' }, breathing: 'Inspire descendo; expire empurrando.', pins: [] },
  flexora_em_pe:            { image: './assets/3d/leg_curl.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire flexionando; inspire alongando.', pins: [] },
  cadeira_abdutora:         { image: './assets/3d/hip_thrust.jpg', tempo: { ecc: 2, pause: 0, con: 1, peak: 1, label: '2-0-1-1' }, breathing: 'Expire abrindo; inspire fechando.', pins: [] },
  cadeira_adutora:          { image: './assets/3d/leg_press.jpg', tempo: { ecc: 3, pause: 0, con: 1, peak: 1, label: '3-0-1-1' }, breathing: 'Expire fechando; inspire abrindo.', pins: [] },
  gluteo_polia:             { image: './assets/3d/hip_thrust.jpg', tempo: { ecc: 2, pause: 0, con: 1, peak: 1, label: '2-0-1-1' }, breathing: 'Expire estendendo atrás; inspire retornando.', pins: [] },
  panturrilha_sentada:      { image: './assets/3d/calf_raise.jpg', tempo: { ecc: 3, pause: 1, con: 1, peak: 1, label: '3-1-1-1' }, breathing: 'Pause 1s embaixo; expire subindo.', pins: [] },
  panturrilha_leg:          { image: './assets/3d/calf_raise.jpg', tempo: { ecc: 3, pause: 1, con: 1, peak: 1, label: '3-1-1-1' }, breathing: 'Pause 1s alongando; expire empurrando.', pins: [] },
  abdominal_maquina:        { image: './assets/3d/ab_crunch.jpg', tempo: { ecc: 2, pause: 0, con: 1, peak: 1, label: '2-0-1-1' }, breathing: 'Solte todo o ar enrolando; inspire voltando.', pins: [] },

  // ---- ABDÔMEN & CORE ----
  abdominal_cabo_crunch: {
    image: './assets/3d/ab_crunch.jpg',
    tempo: { ecc: 2, pause: 0, con: 1, peak: 1, label: '2-0-1-1' },
    breathing: 'Solte TODO o ar enrolando as costelas ao púbis; inspire ao retornar.',
    pins: [
      { num: 1, x: 50, y: 51, color: '#EF4444', target: 'kin-1', title: 'Reto Abdominal & Oblíq.' },
      { num: 2, x: 45, y: 44, color: '#F59E0B', target: 'kin-2', title: 'Serrátil & Transverso' },
      { num: 3, x: 49, y: 63, color: '#22C55E', target: 'kin-3', title: 'Quadril Imóvel' }
    ]
  },
  prancha_abdominal: {
    image: './assets/3d/ab_crunch.jpg',
    tempo: { ecc: 2, pause: 1, con: 1, peak: 1, label: 'Isometria' },
    breathing: 'Respire curto mantendo retroversão pélvica e abdômen travado.',
    pins: [
      { num: 1, x: 50, y: 51, color: '#EF4444', target: 'kin-1', title: 'Core & Reto Abdominal' },
      { num: 2, x: 45, y: 44, color: '#F59E0B', target: 'kin-2', title: 'Transverso Profundo' },
      { num: 3, x: 49, y: 63, color: '#22C55E', target: 'kin-3', title: 'Glúteos Contraídos' }
    ]
  }
};

// Fallback por grupo muscular (usado apenas se um ID customizado não estiver em EXERCISE_3D_BY_ID)
export const EXERCISE_3D_MEDIA = {
  chest: EXERCISE_3D_BY_ID.supino_inclinado_halter,
  back: EXERCISE_3D_BY_ID.remada_baixa_triangulo,
  shoulders: EXERCISE_3D_BY_ID.elevacao_lateral_halter,
  biceps: EXERCISE_3D_BY_ID.rosca_direta_barra_w,
  triceps: EXERCISE_3D_BY_ID.triceps_corda_polia,
  quads: EXERCISE_3D_BY_ID.agachamento_livre,
  hamstrings: EXERCISE_3D_BY_ID.stiff_barra,
  glutes: EXERCISE_3D_BY_ID.elevacao_pelvica,
  calves: EXERCISE_3D_BY_ID.panturrilha_em_pe,
  abs: EXERCISE_3D_BY_ID.abdominal_cabo_crunch
};
