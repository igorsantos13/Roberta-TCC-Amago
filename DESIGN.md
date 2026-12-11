# Âmago

## Ficha

- Exposição navegável de um TCC sobre arquitetura inclusiva e neurodiversidade.
- Para a banca em projeção e para visitantes em computador e celular.
- Nos primeiros segundos, o hall, a palavra Âmago e o nome do trabalho apresentam a visita.
- A ação principal é entrar e atravessar as sete paradas.
- As ilustrações fornecidas são as pranchas da exposição e da cartilha.

## Atmosfera

Pedra mineral, madeira de sinalização e papel de cartilha. A luz vem dos vãos e das molduras. A tela de visita lembra uma sala de projeção em azul mineral, com creme e ocre para leitura. A cartilha retoma o papel claro, o verde e a marcação em rosa. A serifada Fraunces dá escala editorial ao nome e aos títulos. Manrope organiza informação e navegação.

## Composição

| Capítulo | Pergunta | Colunas | Estrutura dominante e razão |
| --- | --- | --- | --- |
| Entrada | Onde começa a visita? | 4/8 | Hall em perspectiva e título editorial à esquerda. A ilustração ocupa a área de visão da travessia. |
| Percurso 3D | Onde estou e para onde sigo? | 4/8 | Espaço contínuo com portais físicos, legenda fixa e mapa linear. O chão e as colunas dão referência de profundidade. |
| Diretriz | O que observar nesta prancha? | 7/5 | Prancha ampliada e nota de leitura em papel mineral. |
| Cartilha | Como aplicar essas ideias? | 6/6, depois 12 | Capítulos numerados na ordem do PDF. O título e a explicação abrem a seção, seguidos da prancha comparativa e das diretrizes expansíveis. |

## Tokens e movimento

A paleta original está em `app/globals.css`. No fim do percurso, o papel #e7e1d1 recebe as cores amostradas no sumário, com verde #555d50 em Neurodiversidade e Arquitetura e Audição, azul #3b5e74 em Visão e Orientação, rosa #bd607c em Tato e ocre #d8b580 em Olfato. O rosa e o ocre usam as variantes de tinta e superfície necessárias à leitura.

O comparador sobrepõe as ilustrações originais em uma única moldura. O divisor e a alça ficam sobre a imagem e o controle nativo responde a toque, arraste e teclado. Cada capítulo abre suas diretrizes em uma lista expansível. A introdução mantém os subtópicos previstos no sumário.

A câmera perspectiva muda de posição em uma cena WebGL contínua, passando pela sucessão de pórticos. Cada prancha é uma ilustração plana integrada ao volume arquitetônico. ScrollTrigger liga a posição da câmera à rolagem. A rolagem continua nativa e reversível. Renderize quando câmera, recurso ou viewport mudar, com resolução limitada em telas pequenas. Ofereça leitura estática quando a pessoa desativa a travessia, prefere movimento reduzido ou o navegador fica sem WebGL.

Verificar a 360, 390 e 1440 px. Cobrir teclado, movimento reduzido, mapa, navegação reversível e legibilidade da cartilha.
