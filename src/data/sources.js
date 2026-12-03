/* =========================================================
   FONTES — base: docs/conteudo.md (aprovado em 03/12/2026).
   Os títulos das fontes ficam no idioma original.
   ========================================================= */
const t = (pt, en) => ({ pt, en });

export const SOURCES_UI = {
  pt: {
    title: 'Fontes', back: '← Voltar ao site', home: '/', other: '/en/sources/',
    intro: 'Tudo o que o site afirma vem de uma fonte, ou ficou de fora. Cada informação recebeu um status antes de entrar no roteiro.',
    statusTitle: 'Como cada informação foi tratada',
    usedTitle: 'Fontes usadas', leftTitle: 'O que ficou de fora', fixesTitle: 'Correções',
    blockedTitle: 'Sites que não puderam ser lidos',
    blocked: 'jacksonguitars.com (página de história removida, páginas de produto bloqueadas para leitura automática), fender.com/newsroom, Reverb News, guitar.com e charvel.com recusaram o acesso automático. Onde só o trecho do buscador foi lido, isso está indicado.',
    imagesTitle: 'Imagens',
    images: 'A guitarra 3D, os contornos dos formatos e o esboço são desenhos originais feitos em código, sem fotos nem logos da marca. O vídeo da abertura foi gerado com Dreamina AI. Nenhum artista aparece em imagem.',
    researched: 'Pesquisa feita em 03/12/2026.',
  },
  en: {
    title: 'Sources', back: '← Back to the site', home: '/en/', other: '/fontes/',
    intro: 'Everything the site states comes from a source, or was left out. Each piece of information got a status before it went into the script.',
    statusTitle: 'How each piece of information was handled',
    usedTitle: 'Sources used', leftTitle: 'What was left out', fixesTitle: 'Corrections',
    blockedTitle: 'Sites that could not be read',
    blocked: 'jacksonguitars.com (history page removed, product pages blocked for automated reading), fender.com/newsroom, Reverb News, guitar.com and charvel.com refused automated access. Where only the search snippet was read, it is noted.',
    imagesTitle: 'Images',
    images: 'The 3D guitar, the shape outlines and the sketch are original drawings made in code, with no brand photos or logos. The opening video was generated with Dreamina AI. No artist appears in any image.',
    researched: 'Research done on December 3, 2026.',
  },
};

export const STATUSES = [
  { k: t('Confirmado', 'Confirmed'), d: t('Duas ou mais fontes confiáveis e independentes, ou documento oficial. Entra como fato.', 'Two or more reliable, independent sources, or an official document. Stated as fact.') },
  { k: t('Uma fonte', 'Single source'), d: t('Só uma fonte. Entra atribuída ("segundo…"), ou fica de fora.', 'Only one source. Attributed ("according to…"), or left out.') },
  { k: t('Versões diferentes', 'Conflicting versions'), d: t('As fontes divergem. Entra só o que elas têm em comum (ex.: "início dos anos 80").', 'Sources disagree. Only what they share goes in (e.g. "early 1980s").') },
  { k: t('Não confirmado', 'Unconfirmed'), d: t('Sem fonte sólida. Fica de fora.', 'No solid source. Left out.') },
];

export const SOURCE_GROUPS = [
  {
    name: t('Oficiais (Jackson / Fender)', 'Official (Jackson / Fender)'),
    items: [
      ['Blog Jackson — A dozen stunning Jackson Custom models to celebrate our 40th anniversary (2020)', 'https://blog.jacksonguitars.com/a-dozen-stunning-jackson-custom-models-to-celebrate-our-40th-anniversary/'],
      ['Blog Jackson — Where did the Concorde come from? (2010)', 'https://blog.jacksonguitars.com/?p=1050'],
      ['Fender press release — Jackson American Series Soloist SL3 (Sep 7, 2022)', 'https://prnewswire.com/news-releases/jackson-introduces-the-american-series-soloist-sl3-made-in-the-usa-built-for-speed-and-ready-for-the-next-generation-of-heavy-metal-guitarists-301618799.html'],
      ['Fender Newsroom — renovated Jackson/Charvel/EVH facility (2013)', 'https://www.fender.com/newsroom/271333-fender-musical-instruments-corporation-celebrates-renovated-jackson-charvel-evh-manufacturing-facility/', t('só o trecho do buscador', 'search snippet only')],
      ['Guitar Center Riffs — Built for speed: Jackson American Series Soloist SL3 (Jon Romanowski, Fender, 2022)', 'https://guitarcenter.com/riffs/interviews/guitars/built-for-speed-jackson-american-series-soloist-sl3'],
      ['jacksonguitars.com', 'https://www.jacksonguitars.com/'],
    ],
  },
  {
    name: t('Imprensa especializada', 'Specialist press'),
    items: [
      ['Guitar World — The history of Jackson Guitars (Jonathan Horsley, 2020)', 'https://www.guitarworld.com/features/the-history-of-jackson-guitars'],
      ['Guitar World — Charvel Guitars: Built for Speed (Eric Kirkland, 2010)', 'https://www.guitarworld.com/features/charvel-guitars-built-speed'],
      ['Guitar World — The legend and legacy of Randy Rhoads’ Jackson Concorde (Nick Bowcott, 2022)', 'https://guitarworld.com/features/the-legacy-and-legend-of-randy-rhoads-iconic-jackson-concorde'],
      ['Guitar World — 30th Anniversary Soloist (A. di Perna, 2014)', 'https://guitarworld.com/gear/jackson-guitars-limited-run-30th-anniversary-soloist-celebrates-models-super-strat-legacy-video'],
      ['Guitar World — Jackson American Series Soloist SL3 review (2023)', 'https://www.guitarworld.com/reviews/jackson-american-series-soloist-sl3-review'],
      ['Guitar World — Dave Mustaine: a life in guitars (A. Daly, 2026)', 'https://www.guitarworld.com/artists/guitarists/dave-mustaine-a-life-in-guitars'],
      ['Guitar World — Jackson American Series Rhoads (Matt Owen, 2025)', 'https://www.guitarworld.com/gear/electric-guitars/jackson-american-series-rhoads'],
      ['Premier Guitar — The Making of Randy Rhoads’ Famous Vs (Gerry Ganaden, 2008)', 'https://www.premierguitar.com/gear/the-making-of-randy-rhoads-famous-vs'],
      ['Premier Guitar — Builder Profile: Jackson Custom Shop (Oscar Jordan, 2011)', 'https://www.premierguitar.com/articles/Builder_Profile_Jackson_Custom_Shop'],
      ['Premier Guitar — Action Jackson (Zachary R. Fjestad, 2008)', 'https://www.premierguitar.com/action-jackson'],
      ['Louder / Classic Rock — The Guitars That Built Rock: The Jackson Randy Rhoads (Ed Mitchell, 2016)', 'https://www.loudersound.com/features/the-guitars-that-built-rock-the-jackson-randy-rhoads'],
      ['MusicRadar — Jackson American Series (Rob Laing, 2022)', 'https://musicradar.com/news/jackson-american-series-soloist-guitar'],
      ['MusicRadar — In praise of the Jackson Randy Rhoads (2015)', 'https://www.musicradar.com/news/guitars/in-praise-of-jackson-randy-rhoads-618712'],
      ['MusicRadar — Jackson 30th Anniversary Soloist review', 'https://www.musicradar.com/reviews/guitars/jackson-30th-anniversary-soloist-599487'],
      ['Guitar Player — Jackson American Series Soloist SL3 (Jonathan Horsley, 2022)', 'https://guitarplayer.com/news/jackson-american-series-soloist-sl3'],
    ],
  },
  {
    name: t('Lojas com conteúdo próprio', 'Retailers with original content'),
    items: [
      ['The Music Zoo — Factory tour: Jackson Custom Shop (2014)', 'https://www.themusiczoo.com/blogs/news/factory-tour-jackson-custom-shop'],
      ['The Music Zoo — Mike Shannon: the untold history of Jackson Guitars (2026)', 'https://www.themusiczoo.com/blogs/news/mike-shannon-the-untold-history-of-jackson-guitars-randy-rhoads-evh-electric-history'],
    ],
  },
];

export const LEFT_OUT = [
  t('Quem sugeriu o nome "Jackson" (só um podcast resumido por um blog).', 'Who suggested the name "Jackson" (only a podcast summarized by a blog).'),
  t('A origem exata dos inlays em barbatana (um único depoimento).', 'The exact origin of the shark-fin inlays (a single account).'),
  t('Horas de trabalho e número de etapas por guitarra (nenhuma fonte publica).', 'Labor hours and number of steps per guitar (no source publishes them).'),
  t('O circuito JE-1200 e os captadores J-50/J-200 dos anos 80 (só fóruns).', 'The 1980s JE-1200 circuit and J-50/J-200 pickups (forums only).'),
  t('O corpo "7/8" da Dinky e os anos exatos da Kelly e da Dinky (fontes divergem).', 'The Dinky "7/8" body and the exact years of the Kelly and Dinky (sources disagree).'),
  t('As origens do King V (Robbin Crosby) e do nome Kelly (Bradford Kelly): uma fonte só.', 'The origins of the King V (Robbin Crosby) and of the Kelly name (Bradford Kelly): single source.'),
];

export const FIXES = [
  [t('"Dave Mustaine desenhou o King V."', '"Dave Mustaine designed the King V."'), t('Ele popularizou o modelo, mas não o desenhou.', 'He made it popular, but did not design it.')],
  [t('"A Soloist foi o primeiro superstrat."', '"The Soloist was the first superstrat."'), t('Foi pioneira do formato; nada prova que foi a primeira.', 'It pioneered the format; nothing proves it was the first.')],
  [t('"A J0001 era do K.K. Downing."', '"J0001 belonged to K.K. Downing."'), t('Foi registrada para ele, mas ele nunca a recebeu (blog oficial da Jackson).', 'It was registered to him, but he never received it (official Jackson blog).')],
];
