/* =========================================================
   CONTEÚDO — todo o texto do site, em PT e EN.
   Base: docs/roteiro.md (aprovado) e docs/conteudo.md.
   Cada batida: cartela, título gigante (atrás da guitarra),
   narração. "kind": still (tela preta, só texto) ou strike.
   ========================================================= */

export const UI = {
  pt: {
    lang: 'pt-BR', other: 'en', otherHref: '/en/', home: '/',
    brand: 'da madeira ao palco', hint: 'Role ↓', previously: 'Anteriormente',
    catalogTitle: 'Os formatos', catalogHint: 'Escolha um formato',
    disclaimer: 'Projeto conceitual e não oficial, sem vínculo com a Jackson Guitars ou a Fender. Jackson e os nomes dos modelos são marcas de seus donos.',
    credits: 'Design e código: Eduardo. Guitarra 3D desenhada em código. Vídeo da abertura gerado com Dreamina AI.',
    sources: 'Fontes',
    watch: 'Assistir como filme', pause: 'Pausar o filme', chapters: 'Capítulos', models: 'Modelos',
    title: 'Jackson: da madeira ao palco',
    description: 'Projeto conceitual e não oficial: como uma guitarra Jackson vai da madeira ao palco, contado pela rolagem.',
  },
  en: {
    lang: 'en', other: 'pt', otherHref: '/', home: '/en/',
    brand: 'from wood to stage', hint: 'Scroll ↓', previously: 'Previously',
    catalogTitle: 'The shapes', catalogHint: 'Pick a shape',
    disclaimer: 'Unofficial concept project, not affiliated with Jackson Guitars or Fender. Jackson and model names are trademarks of their respective owners.',
    credits: 'Design and code: Eduardo. 3D guitar drawn in code. Opening video generated with Dreamina AI.',
    sources: 'Sources',
    watch: 'Watch as a film', pause: 'Pause the film', chapters: 'Chapters', models: 'Models',
    title: 'Jackson: from wood to stage',
    description: 'Unofficial concept project: how a Jackson guitar goes from wood to stage, told by scrolling.',
  },
};

/* Cores de cada capítulo: fundo, texto, texto secundário, título gigante. */
export const THEMES = {
  prologo:    { bg: '#120e0b', ink: '#efe6d6', muted: '#a8998a', title: '#3a2c22' },
  abertura:   { bg: '#0b0b0c', ink: '#efe6d6', muted: '#b9b0a3', title: '#efe6d6' },
  madeira:    { bg: '#efe6d6', ink: '#2a1d10', muted: '#6f5638', title: '#c9a46a' },
  corpo:      { bg: '#f4f1ea', ink: '#1d1a17', muted: '#6b625a', title: '#c8141f' },
  braco:      { bg: '#2a2b2e', ink: '#ecebe6', muted: '#a3a6ab', title: '#3d4046' },
  eletronica: { bg: '#0e1420', ink: '#e6eefb', muted: '#8fa3c4', title: '#17305c' },
  palco:      { bg: '#050505', ink: '#f5ead8', muted: '#b19d85', title: '#2a1606' },
  catalogo:   { bg: '#e9e6df', ink: '#17171a', muted: '#66625c', title: '#d8d3ca' },
};

const t = (pt, en) => ({ pt, en });

export const PROLOGO = {
  id: 'prologo',
  label: t('Prólogo', 'Prologue'),
  beats: [
    { cartela: t('Azusa, Califórnia · 1974', 'Azusa, California · 1974'), title: t('1974', '1974'),
      text: t('Wayne Charvel abre uma oficina de reparos de guitarra.', 'Wayne Charvel opens a guitar repair shop.') },
    { cartela: t('Fim de 1978', 'Late 1978'), title: t('1978', '1978'),
      text: t('Grover Jackson compra o negócio, e a marca Charvel vem junto.', 'Grover Jackson buys the business, and the Charvel name comes with it.') },
    { cartela: t('23 de dezembro de 1980', 'December 23, 1980'), title: t('O esboço', 'The sketch'), sketch: true,
      text: t('Randy Rhoads chega à oficina com um desenho: um V assimétrico, com uma asa mais curta que a outra.', 'Randy Rhoads walks into the shop with a drawing: an asymmetric V, one wing shorter than the other.') },
    { cartela: t('O nome', 'The name'), title: t('Jackson', 'Jackson'), strike: t('Charvel', 'Charvel'), kind: 'strike',
      text: t('O formato é radical demais. Com medo de prejudicar a marca Charvel, Grover põe o próprio sobrenome no headstock.', 'The shape is too radical. Afraid it might hurt the Charvel brand, Grover puts his own last name on the headstock.') },
    { cartela: t('Março de 1982', 'March 1982'), kind: 'still',
      text: t('Randy Rhoads morre num acidente aéreo, na Flórida. O desenho dele vira um modelo de produção.', 'Randy Rhoads dies in a plane crash in Florida. His design becomes a production model.') },
    { hook: t('Tudo começou num esboço. Agora, a madeira.', 'It all started with a sketch. Now, the wood.') },
  ],
};

export const ABERTURA = {
  id: 'abertura',
  titleBack: t('Da madeira', 'From wood'),
  titleFront: t('ao palco', 'to stage'),
  beat1: t('Uma guitarra Jackson começa muito antes do primeiro acorde.', 'A Jackson guitar starts long before the first chord.'),
  beat2: t('Vamos montar uma, peça por peça.', "Let's build one, piece by piece."),
};

export const CHAPTERS = [
  {
    id: 'madeira', n: 1, label: t('Madeira', 'Wood'),
    previously: t('Um esboço de 1980 virou um nome. Agora vira matéria.', 'A 1980 sketch became a name. Now it becomes matter.'),
    beats: [
      { cartela: t('Matéria-prima', 'Raw material'), title: t('Bordo', 'Maple'),
        text: t('A primeira Concorde era toda de bordo: um bloco no centro e duas "asas" coladas dos lados.', 'The first Concorde was all maple: a center block with two "wings" glued to its sides.') },
      { cartela: t('As asas', 'The wings'), title: t('Asas', 'Wings'),
        text: t('Hoje, a madeira das asas muda conforme a série: amieiro, mogno, poplar. O bordo segue no centro.', 'Today the wing wood changes from series to series: alder, mahogany, poplar. Maple stays in the center.') },
      { cartela: t('A escala', 'The fretboard'), title: t('Ébano', 'Ebony'),
        text: t('Por cima, a escala: nas séries mais altas, de ébano.', 'On top, the fretboard: ebony, on the higher-end series.') },
      { hook: t('Agora é tirar a forma de dentro do bloco.', 'Now the shape has to come out of the block.') },
    ],
  },
  {
    id: 'corpo', n: 2, label: t('Corpo', 'Body'),
    previously: t('Bordo no centro, asas dos lados, ébano por cima.', 'Maple in the center, wings on the sides, ebony on top.'),
    beats: [
      { cartela: t('Custom Shop', 'Custom Shop'), title: t('Máquina e mão', 'Machine & hand'),
        text: t('No Custom Shop, gabaritos, máquinas CNC e trabalho manual dividem o serviço.', 'At the Custom Shop, templates, CNC machines and handwork share the job.') },
      { cartela: t('O formato', 'The shape'), title: t('Corte', 'Cut'), kind: 'strike', split: true,
        text: t('Uma asa mais curta que a outra: o V assimétrico do esboço, agora em madeira.', 'One wing shorter than the other: the asymmetric V from the sketch, now in wood.') },
      { cartela: t('Acabamento', 'Finishing'), title: t('Lixa', 'Sanding'),
        text: t('Segundo uma visita ao Custom Shop em 2014, o lixamento começa na máquina e termina à mão.', 'According to a 2014 Custom Shop visit, sanding starts on machines and ends by hand.') },
      { hook: t('O corpo tem forma. Falta o que o atravessa.', 'The body has its shape. Now for what runs through it.') },
    ],
  },
  {
    id: 'braco', n: 3, label: t('Braço', 'Neck'),
    previously: t('O corpo saiu do bloco. Mas o bloco do meio nunca foi só corpo.', 'The body came out of the block. But the center block was never just body.'),
    beats: [
      { cartela: t('Neck-through', 'Neck-through'), title: t('Atravessa', 'Through'),
        text: t('O braço atravessa o corpo de ponta a ponta. Foi assim na Concorde, e foi o que separou a Jackson dos braços parafusados da Charvel.', 'The neck runs through the body end to end. So it was on the Concorde, and that set Jackson apart from Charvel’s bolt-on necks.') },
      { cartela: t('O headstock', 'The headstock'), title: t('A ponta', 'The point'),
        text: t('O headstock pontudo é uma versão angulosa do headstock do Explorer, desenhada para o Rhoads em 1980.', 'The pointy headstock is an angular take on the Explorer headstock, drawn for the Rhoads in 1980.') },
      { cartela: t('A escala', 'The fretboard'), title: t('24', '24'), counter: true,
        text: t('Vinte e quatro trastes. O raio da escala vai de 12 a 16 polegadas e fica mais plano perto dos agudos.', 'Twenty-four frets. The fretboard radius goes from 12 to 16 inches, flatter toward the high notes.') },
      { cartela: t('Por dentro', 'Inside'), title: t('Grafite', 'Graphite'),
        text: t('Por dentro, duas barras de grafite correm ao lado do tensor.', 'Inside, two graphite rods run alongside the truss rod.') },
      { hook: t('Madeira não faz som sozinha.', 'Wood makes no sound on its own.') },
    ],
  },
  {
    id: 'eletronica', n: 4, label: t('Eletrônica', 'Electronics'),
    previously: t('Corpo e braço são uma peça só. Agora, o que transforma vibração em sinal.', 'Body and neck are one piece. Now, what turns vibration into signal.'),
    beats: [
      { cartela: t('Captadores', 'Pickups'), title: t('Humbucker', 'Humbucker'),
        text: t('Na Rhoads da série americana, dois captadores Seymour Duncan.', 'On the American Series Rhoads, two Seymour Duncan pickups.') },
      { cartela: t('A ponte', 'The bridge'), title: t('Floyd Rose', 'Floyd Rose'),
        text: t('Ponte Floyd Rose: a peça que define o superstrat, junto com o braço passante e os humbuckers.', 'A Floyd Rose bridge: with the neck-through and the humbuckers, the piece that defines the superstrat.') },
      { cartela: t('As cordas', 'The strings'), title: t('Tensão', 'Tension'), kind: 'strike',
        text: t('Seis cordas, da ponte até a ponta.', 'Six strings, from the bridge to the tip.') },
      { hook: t('Pronta. Falta o lugar para onde ela foi feita.', 'Ready. Now for the place it was made for.') },
    ],
  },
  {
    id: 'palco', n: 5, label: t('Palco', 'Stage'),
    previously: t('Madeira, corte, braço, voltagem. Agora, volume.', 'Wood, cut, neck, voltage. Now, volume.'),
    beats: [
      { kind: 'silence',
        text: t('A Fender descreve a Jackson como a guitarra feita para música pesada.', 'Fender describes Jackson as the guitar built for heavy music.') },
      { title: t('Palco', 'Stage'), kind: 'strike',
        text: t('Segundo a Guitar World, passaram por ela Randy Rhoads, Phil Collen, Dave Mustaine, Marty Friedman, Scott Ian e David Ellefson.', 'According to Guitar World, Randy Rhoads, Phil Collen, Dave Mustaine, Marty Friedman, Scott Ian and David Ellefson all played them.') },
      { cartela: t('1980 → hoje', '1980 → today'), title: t('Da madeira ao palco', 'From wood to stage'),
        text: t('Da madeira ao palco.', 'From wood to stage.') },
      { hook: t('E uma forma só nunca bastou.', 'And one shape was never enough.') },
    ],
  },
];

export const CATALOGO = [
  { id: 'rhoads', name: 'Rhoads', color: '#c8141f', bg: '#f1e4e2',
    year: t('Desde 1980', 'Since 1980'),
    text: t('V assimétrico, com a asa de baixo mais curta. Nasceu do esboço de Randy Rhoads.', 'An asymmetric V with a shorter lower wing. Born from Randy Rhoads’ sketch.') },
  { id: 'soloist', name: 'Soloist', color: '#1f4fd1', bg: '#e3e8f3',
    year: t('Desde 1984', 'Since 1984'),
    text: t('Estilo strat, esculpida de forma agressiva. Braço passante, 24 trastes e Floyd Rose: a receita do superstrat.', 'Strat-style, aggressively carved. Neck-through, 24 frets and a Floyd Rose: the superstrat recipe.') },
  { id: 'kingv', name: 'King V', color: '#2b2b30', bg: '#e4e4e6',
    year: t('Meados dos anos 80', 'Mid-1980s'),
    text: t('V simétrico de asas longas. Popularizado por Dave Mustaine, que não o desenhou.', 'A symmetric V with long wings. Made popular by Dave Mustaine, who did not design it.') },
  { id: 'kelly', name: 'Kelly', color: '#6f9a12', bg: '#ebf0dc',
    year: t('Início dos anos 80', 'Early 1980s'),
    text: t('Uma releitura pontuda e assimétrica do Explorer.', 'A pointy, asymmetric take on the Explorer.') },
  { id: 'dinky', name: 'Dinky', color: '#6b2fb3', bg: '#ece4f4',
    year: t('Depois da Soloist', 'After the Soloist'),
    text: t('A mesma ideia da Soloist, num corpo menor e com braço parafusado.', 'The Soloist idea in a smaller body with a bolt-on neck.') },
];

export const TIMELINE = [
  { y: '1974', t: t('a oficina de Wayne Charvel', 'Wayne Charvel’s repair shop') },
  { y: '1978', t: t('Grover Jackson compra o negócio', 'Grover Jackson buys the business') },
  { y: '1980', t: t('o esboço de Randy Rhoads', 'Randy Rhoads’ sketch') },
  { y: '1984', t: t('a Soloist', 'the Soloist') },
  { y: '2002', t: t('a Fender compra a marca', 'Fender buys the brand') },
  { y: '2013', t: t('a fábrica de Corona renovada', 'the renovated Corona factory') },
  { y: '2022', t: t('a primeira série americana de produção com braço passante', 'the first US production series with neck-through') },
];
