# Jackson: da madeira ao palco

Site conceitual e não oficial, em português e inglês, que conta pela rolagem como uma guitarra Jackson vai **da madeira ao palco**. A guitarra começa como um bloco de bordo e, capítulo a capítulo, ganha as asas, o corte do corpo, o braço passante, os trastes, a eletrônica e as cordas, até subir ao palco. No fim, um catálogo mostra os formatos clássicos da marca: Rhoads, Soloist, King V, Kelly e Dinky.

## Por que existe

É um estudo de design e animação que nasceu de um reel: o redesign conceitual de uma landing de produto em que o objeto em 3D se transforma enquanto a página rola, com tipografia gigante e cor de fundo trocando a cada seção. A pergunta era se esse formato aguentaria uma história inteira, e não só uma vitrine. A resposta foi usar o processo de fabricação como roteiro: cada etapa da construção vira um capítulo, e o objeto em cena é sempre o mesmo, do começo ao fim.

## Como a história é contada

- **Prólogo.** A origem da marca em tipografia: a oficina de Wayne Charvel em 1974, a compra por Grover Jackson em 1978, o esboço de Randy Rhoads em 23 de dezembro de 1980 desenhado a lápis na tela e o nome Charvel riscado para dar lugar a Jackson.
- **Abertura.** "Da madeira ao palco": a guitarra pronta se desmonta em vista explodida, a tinta some e as peças voltam a ser madeira crua.
- **Cinco capítulos de construção**, cada um com uma palavra que decide cor, ritmo e efeito:
  - **Madeira, *Bruto*:** o bloco de bordo, as tábuas das asas e a lâmina de ébano, com serragem caindo.
  - **Corpo, *Corte*:** um laser traça o contorno, o excesso cai e o título se parte ao meio.
  - **Braço, *Espinha*:** um raio X mostra o braço atravessando o corpo; o headstock é cortado em bico, os trastes entram de 1 a 24 e as barras de grafite aparecem por dentro.
  - **Eletrônica, *Voltagem*:** a pintura vermelha, os captadores, a ponte e as seis cordas, até a guitarra "acender".
  - **Palco, *Explosão*:** escuro, um foco, e então os feixes de luz e a fumaça.
- **Catálogo.** Ao trocar de formato, a guitarra se desmonta em placas que giram como dobradiças e remontam no formato novo, como num robô que se transforma.

Cada troca de cena tem uma reação própria (uma luminária que pisca, um risco vermelho, a varredura do raio X, um mau contato, um clarão). Uma barra lateral marca os capítulos, e o botão "Assistir como filme" rola a página sozinho até o catálogo, parando assim que o visitante mexe nela. O site não tem som. Com movimento reduzido ativado, não há partículas nem reações, e cada estado aparece pronto.

## Como foi feito

O site foi construído com o kit de sites narrativos que nasceu do meu projeto [Metallica 1983–1991](https://github.com/eduardolopesPDA/Metallica-Fan-Page): briefing e spec, pesquisa com status e fonte para cada fato, roteiro, identidade por capítulo, e só então o código, com aprovação a cada etapa. A spec, o documento de conteúdo e o roteiro estão em [`spec/`](spec/) e [`docs/`](docs/).

A guitarra é desenhada inteiramente em código: contornos feitos à mão, extrudados com bordas chanfradas, veios de madeira gerados na hora e peças separadas para poderem ser montadas e desmontadas. A cena é calculada a partir do progresso de cada capítulo, por isso rolar para trás desmonta a guitarra exatamente na ordem inversa. A abertura é um vídeo gerado com IA (Dreamina AI) e controlado frame a frame pela rolagem.

## Limites

É um projeto pessoal, sem vínculo com a Jackson Guitars ou a Fender. Nenhum logo, foto oficial ou imagem de catálogo da marca é usado; os formatos de corpo são desenhos aproximados e originais, e nenhum artista aparece em imagem. A narração não inventa falas nem números: só entram fatos confirmados por mais de uma fonte, ou atribuídos a quem os contou ("segundo…"). O que não tinha fonte sólida, como as horas de fabricação de uma guitarra ou quem sugeriu o nome Jackson, ficou de fora. A página Fontes lista as referências e explica como cada informação foi tratada.
