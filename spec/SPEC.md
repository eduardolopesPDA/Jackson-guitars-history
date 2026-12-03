# Spec — Jackson: da madeira ao palco

Spec do projeto, preenchida a partir do [kit de site cinematográfico](../../metallica-83-91/kit/README.md) (`spec/SPEC-modelo.md`). Referência de estilo: o reel do redesign conceitual do Café Pilão por _marsdesigner (dez/2026): tipografia gigante, produto em 3D que se transforma com a rolagem, cor de fundo que muda por seção, catálogo no fim.

Status: **etapa 0 aprovada em 03/12/2026; etapa 1 (conteúdo) em andamento.**

---

## 1. O projeto

| Campo | Valor |
|---|---|
| Nome | Jackson: da madeira ao palco |
| Tipo | Projeto pessoal: homenagem / redesign conceitual de portfólio (não oficial, sem vínculo com a marca) |
| Assunto | Como uma guitarra Jackson nasce: da madeira bruta até o palco |
| Recorte | A construção de uma guitarra, em cinco etapas, e as linhas de modelos no fim |
| Público | Quem vê o portfólio (recrutadores, clientes, a comunidade de design no Instagram/LinkedIn) e guitarristas |
| Objetivo | Mostrar, numa peça só, domínio de narrativa por rolagem, direção de arte e produto em movimento. Quem vê deve sair sentindo que entendeu como a guitarra é feita e querendo ver o próximo projeto |
| Idiomas | pt-BR (padrão) e EN, com troca de idioma no topo |
| Responsável pelo conteúdo | Eduardo |
| Prazo | sem prazo (projeto pessoal) |

**Objetivo em uma frase:** contar, guiado pela rolagem, como uma guitarra Jackson vai da madeira ao palco.

## 2. A ideia em três camadas

1. **Capítulos com identidade.** São cinco capítulos de construção, mais a abertura e o catálogo. Cada um tem um conceito de uma palavra.
2. **Uma história que conecta.** A guitarra é o fio. Cada vídeo de capítulo **começa no último frame do anterior**, então a peça visivelmente "vira" a próxima etapa sem cortes.
3. **Confiança.** Toda informação técnica (madeiras, construção neck-through, captadores, ponte) entra com fonte, e nada é inventado.

| # | Capítulo | Conceito | Por que essa palavra |
|---|---|---|---|
| P | Prólogo: a origem da marca | **Origem** | Abertura curta: a oficina, o primeiro pedido, o nome. Contextualiza antes de a guitarra aparecer |
| 0 | Abertura: "DA MADEIRA AO PALCO" | **Promessa** | Mostra a guitarra pronta por um instante e a desmonta em madeira: o site promete reconstruí-la |
| 1 | Madeira | **Bruto** | O bloco cru, os veios, a serragem. É a matéria antes da forma |
| 2 | Corpo | **Corte** | O formato pontudo sai do bloco. As bordas afiadas são a assinatura visual da marca |
| 3 | Braço | **Espinha** | O braço atravessa o corpo e termina no headstock em bico. É a estrutura que segura tudo |
| 4 | Eletrônica | **Voltagem** | Os captadores e a ponte entram, as cordas se esticam, a guitarra "acende" |
| 5 | Palco | **Explosão** | Luz, fumaça e o primeiro acorde. É o motivo de tudo o que veio antes |
| 6 | Catálogo | **Escolha** | Os formatos clássicos de corpo lado a lado (Rhoads, Soloist, King V, Kelly, Dinky), cada um com sua cor |

## 3. Mapa do site

**Estrutura B — página única**, em duas línguas. É uma landing como a do reel: o conteúdo por capítulo é curto e o impacto vem da continuidade.

```
/              (pt-BR) Prólogo → abertura → 5 capítulos → catálogo → rodapé (créditos, aviso de não oficial, link para fontes)
/fontes/       Fontes e status de cada informação
/en/           A mesma página em inglês
/en/sources/   Fontes em inglês
```

Os textos dos dois idiomas ficam em `src/data/` (um campo `pt` e um `en` por texto). O idioma escolhido fica salvo, e há `hreflang` entre as versões.

Navegação: uma barra de progresso fixa com os 6 marcos (Madeira · Corpo · Braço · Eletrônica · Palco · Modelos), clicáveis.

## 4. O filme

O "filme" aqui não é feito de cenas em SVG, como no site do Metallica. **É uma guitarra 3D construída em código (Three.js) e animada pela rolagem (GSAP ScrollTrigger)**: as peças surgem, são cortadas e se encaixam diante da câmera. *(Mudança de 03/12/2026: a ideia inicial era usar vídeo de IA → frames; foi trocada por 3D em código para ter custo zero e consistência total da guitarra.)*

### 4.1 Narrativa
- Prólogo: sim, curto (3 ou 4 batidas sobre a origem da marca, com tipografia e linha do tempo, sem vídeo de guitarra). Epílogo: o próprio palco + catálogo + créditos.
- Cada capítulo tem **3 ou 4 batidas**. Cada batida é um estado da guitarra 3D, com um título gigante e 1 ou 2 frases de narração.
- Voz: terceira pessoa, frases curtas e diretas.
- Transição: é sempre o mesmo objeto 3D. O estado final de um capítulo é o estado inicial do próximo.

### 4.2 Linguagem visual
- Palco preso na tela (`position: sticky`) com o canvas WebGL da guitarra.
- **Texto em camadas:** o título fica parte atrás e parte na frente da guitarra, como "DO GRÃO AO COADOR" com o coador por cima no reel. Isso é feito com uma máscara por capítulo ou com o título em duas camadas.
- A cor de fundo é interpolada entre os capítulos conforme a rolagem.
- Partículas leves em canvas por cima do vídeo, conforme o tema: serragem, faíscas, poeira de luz.

### 4.3 Rolagem automática
Botão "Assistir como filme" e controle fixo, com cerca de 6 s por capítulo. Para com qualquer gesto.

### 4.4 Imagens — tudo em código
1. **A guitarra** (Three.js): o corpo é uma extrusão de contornos desenhados à mão, com bordas chanfradas. O braço atravessa o corpo. Também são modelados o headstock pontudo, a escala com 24 trastes e os inlays, os captadores, a ponte e as cordas. Cada peça é um objeto separado, para poder ser montada e desmontada.
2. **Materiais procedurais**: os veios da madeira, o ébano, o metal e a pintura são gerados por shader ou por textura em canvas. Não há imagem externa nem logo, e o headstock não tem texto.
3. **Os 5 formatos do catálogo** são contornos originais desenhados por mim, aproximados, e não decalques de fotos. A mesma guitarra muda de forma entre eles.
4. **Atmosfera**: serragem, faíscas, fumaça e feixes de luz em partículas no WebGL.
5. **Movimento reduzido e WebGL indisponível**: uma imagem estática de cada estado, renderizada pelo próprio Three.js no build ou capturada.

Alvo de peso: a guitarra inteira em JS com menos de 300 KB comprimido. O Three.js é carregado só depois do primeiro desenho da página.

## 5. Identidade por capítulo

Uma família tipográfica para o site inteiro: display condensada e ultra pesada (Anton ou Big Shoulders Display) + uma sans neutra para a narração (Inter). A paleta varia por capítulo dentro de uma base preto/off-white.

| Campo | 0 Abertura | 1 Madeira | 2 Corpo | 3 Braço | 4 Eletrônica | 5 Palco | 6 Catálogo |
|---|---|---|---|---|---|---|---|
| Conceito | Promessa | Bruto | Corte | Espinha | Voltagem | Explosão | Escolha |
| Paleta | preto, off-white | creme, castanho, serragem | off-white, vermelho sangue | grafite, marfim (inlays) | azul elétrico, cromo | preto, laranja/âmbar de luz | por modelo |
| Fundo | preto | creme | branco | grafite | quase preto azulado | preto com luz | neutro |
| Efeito | desmonte | serragem caindo | linha de corte que rasga o título | título "atravessado" pelo braço | faíscas e linhas de corrente | fumaça e feixes de luz | cards com tilt |
| Ritmo | lento | pesado | seco e rápido | longo, contínuo | nervoso | explosivo | calmo |
| Som (opcional, desligado) | — | serra | corte | — | zumbido do amplificador | acorde | — |

## 6. Conteúdo e fontes

**Origem:** pesquisa própria. A etapa 1 entrega o documento de fatos com status e fontes (site oficial da marca, manuais e catálogos, imprensa especializada).

Tópicos a pesquisar: a origem da marca (prólogo); madeiras; construção neck-through e bolt-on; o headstock em bico e os inlays "shark fin"; os captadores e as pontes mais comuns; os formatos clássicos de corpo (Rhoads, Soloist, King V, Kelly, Dinky). Os números de preço ficam de fora.

## 7. Direitos e limites

- Projeto **não oficial**: aviso visível no rodapé e em `/fontes/`.
- **Nenhum logo, foto oficial ou imagem de catálogo** da marca. Toda imagem é desenhada em código, sem logo nem texto na guitarra.
- O nome "Jackson" e os nomes dos modelos aparecem só como referência (uso nominativo).
- Os vídeos não imitam artista real nenhum: no palco não há rosto reconhecível.
- **Antes de publicar como trabalho comercial, é preciso revisar marcas e trade dress** (os formatos de corpo são marca da empresa). Como peça conceitual de portfólio, segue o mesmo padrão do reel de referência.

## 8. Requisitos técnicos

- Stack: **Astro + GSAP ScrollTrigger + Lenis + Three.js** (a guitarra 3D).
- Conteúdo em `src/data/*.js` (capítulos, batidas, catálogo, fontes).
- Um único loop de animação, pausado com a aba oculta, e DPR limitado a 2.
- `prefers-reduced-motion`: quadros-chave estáticos e todo o texto acessível.
- Sem rolagem lateral de 320 a 1920 px. Narração no HTML, legível por leitor de tela.
- Desempenho: LCP < 2,5 s no 4G (o pôster do primeiro capítulo carrega antes de qualquer frame).
- Hospedagem: Vercel, *decidir depois*.
- Sem IA generativa por enquanto (custo zero). Se um dia valer a pena, o caminho combinado é a API do Veo/Gemini com limite de gasto, e só para fundos.
- Hardware de teste: notebook i5-1235U com vídeo integrado Intel. **A cena 3D tem que rodar bem nele.**

## 9. Processo e aprovações

| Etapa | Entrega | Aprovação |
|---|---|---|
| 0. Briefing | esta spec | ✅ aprovada em 03/12/2026 |
| 1. Conteúdo | documento de fatos com status e fontes (`docs/conteudo.md`) | ✅ 03/12/2026 (Warrior fora) |
| 2. Roteiro | capítulos, batidas, textos e **coreografia da guitarra 3D** (`docs/roteiro.md`) | ✅ 03/12/2026 (Rhoads como guitarra principal; catálogo com transformação) |
| 3. Identidade + guitarra | a guitarra 3D modelada + a abertura | ✅ 03/12/2026 (a abertura depois virou vídeo de IA) |
| 4. Base | página inteira em PT e EN: prólogo, abertura, 5 capítulos de construção com a guitarra 3D e o catálogo com a transformação | ✅ 03/12/2026 |
| 5. Filme | partículas (serragem, faíscas, fumaça, poeira de luz), reação ao corte por capítulo, barra de capítulos e "Assistir como filme"; **sem som** (decisão de 03/12/2026) | ✅ 03/12/2026 |
| 6. Fechamento | catálogo, `/fontes/` e `/en/sources/` (status, fontes agrupadas, correções, o que ficou de fora, sites bloqueados, origem das imagens), créditos e link no rodapé | capturas ← entregue em 03/12/2026 |
| 7. Revisão | 390 / 820 / 1440 px + movimento reduzido, em PT e EN: zero rolagem lateral e zero erros de console. Corrigido: botão e pontos do topo sobre o rótulo e os títulos no celular/tablet; botões do catálogo sobre a guitarra no celular; reflexo estourado do foco no palco; frases da abertura sobrepostas com movimento reduzido | relatório ← entregue em 03/12/2026 |
| 8. Entrega | commit, publicação, README (sem setup) | **explícita a cada commit, push e deploy** |

## 10. Critérios de aceite

- [ ] Cada capítulo é reconhecível sem ler o título.
- [ ] A guitarra nunca "pula" entre capítulos: o estado final de um é o estado inicial do outro.
- [ ] A cena 3D roda fluida no notebook de vídeo integrado.
- [ ] Nenhum logo nem texto da marca nas imagens; aviso de não oficial presente.
- [ ] Nada não confirmado no site.
- [ ] A rolagem roda a 60 fps num notebook comum e não trava no celular.
- [ ] Zero rolagem lateral e zero erros de console em 390, 820 e 1440 px.
- [ ] Movimento reduzido: todos os capítulos legíveis, com imagem parada.

## 11. Pendências

- **Visual da guitarra (03/12/2026):** a animação foi aprovada, mas o Eduardo achou o modelo feio. Ela vai ser trocada mais tarde. Caminhos possíveis:
  1. melhorar o modelo em código (proporções, bordas arredondadas, luz de estúdio, oclusão);
  2. usar um modelo 3D pronto (glTF) com licença livre, separado nas mesmas peças;
  3. modelar no Blender.

  A coreografia move só peças com nome (`upper`, `lower`, `center`, `spine`, `board`, `pickups`, `bridge`, `strings`, `controls`, `block`). Qualquer modelo novo que siga esses nomes entra sem mudar a animação.
- **Abertura em vídeo de IA (03/12/2026):** a guitarra em código da abertura foi trocada por um vídeo gerado pelo Eduardo no Dreamina AI (5 s, 1280×720, 120 frames em WebP, em `public/abertura/`), controlado pela rolagem. Decisões:
  - A **marca d'água "Dreamina AI" fica**: o vídeo é exibido inteiro, sem cortar as bordas. Nos créditos, entra "vídeo da guitarra gerado com Dreamina AI".
  - O headstock tem um **rabisco ilegível inventado pela IA**. Não é o logo da marca; foi aceito.
  - O corpo do vídeo é uma **estrela de 4 pontas**, não a Rhoads do roteiro. O esboço do prólogo continua sendo a Rhoads (é o fato histórico). Mas o elo "o traço do esboço vira a linha da CNC" (cap. 2) precisa ser revisto quando os capítulos seguintes forem feitos.
  - Sem fundo recortável: os dois títulos da abertura ficam **na frente** do vídeo.
  - No celular, o frame é **girado 90°** para a guitarra ficar em pé.
  - A guitarra 3D em código continua no projeto: ela vira o bloco cru do capítulo 1 e é construída nos capítulos 1 a 5 (`world.js`). O estado "explodido" da abertura em código foi removido (está no histórico do Git).
- **Vídeos dos capítulos (03/12/2026):** foram passadas ao Eduardo specs de vídeo para os capítulos 1 a 5, com menos de 4.000 caracteres cada, fora do Git. Se algum vídeo sair bom, ele substitui a guitarra em código daquele capítulo. Se não, fica o código.
- **Som:** o site fica sem som (decisão de 03/12/2026).
