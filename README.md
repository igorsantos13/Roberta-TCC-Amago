# Âmago

Apresentação do TCC **Âmago: Arquitetura Inclusiva e Neurodiversidade – Diretrizes projetuais em forma de Cartilha**.

## Rodar localmente

Na pasta do projeto, com Node.js 22 ou superior:

```sh
npm ci
npm run dev
```

Abra http://localhost:3000. Para verificar a versão de produção, rode `npm run build` e depois `npm start`.

## Publicar na Vercel

Importe o repositório em um novo projeto na Vercel e selecione **Next.js**. Se a pasta do projeto estiver dentro de um repositório maior, indique-a em **Root Directory**. O projeto não exige variáveis de ambiente.

## Percurso e leitura

- O scroll nativo move uma câmera em uma galeria Three.js. O mapa, os botões anterior/próximo e as setas do teclado na navegação dão acesso às sete paradas.
- O botão **Ler diretriz** abre a prancha do ponto atual. A tecla Esc fecha a prancha e retorna ao controle que a abriu.
- **Modo leitura** oferece acesso direto à cartilha. O site inicia em leitura estática quando o sistema pede movimento reduzido e recorre a ela se WebGL estiver indisponível.
- A cartilha vem depois do percurso, com os seis capítulos do PDF em ordem e nas cores do sumário. Visão, Tato, Olfato, Audição e Orientação têm comparadores arrastáveis nas imagens e diretrizes expansíveis.
- Nos comparadores, use o divisor sobre a imagem por mouse ou toque, ou navegue até ele com Tab e use as setas.

## Manutenção

- `app/gallery-world.js` monta e renderiza a galeria 3D em torno das ilustrações planas da cartilha.
- `app/experience.jsx` liga ScrollTrigger à câmera e controla o mapa e a leitura de cada parada.
- `app/stops.js` concentra as legendas e as descrições do percurso 3D. Suas sete ilustrações ficam em `public/ambientes`.
- `app/cartilha/` reúne a transcrição dos capítulos do PDF. `public/cartilha/` reúne as ilustrações extraídas, e `app/companion.jsx` e `app/image-comparison.jsx` exibem a cartilha.
- `DESIGN.md` registra a direção visual e os modos de interação.

A cartilha segue as páginas 6–101 de `Cartilha_compressed.pdf`. O capítulo Orientação contém 14 diretrizes no corpo do PDF, embora o sumário indique 15. A versão web segue a contagem do corpo.

## Referências de experiência

- [Monet 100](https://100yearsmonet.com/) para a ideia de um percurso contínuo por obras. [Artigo técnico do autor](https://dev.to/galiy/how-i-built-monet-100-walking-on-water-through-monets-paintings-with-blender-and-threejs-5b5g).
- [Atlas Motion](https://atlasmotion.com/) para a navegação por etapas durante a rolagem.
- A referência [Patronus](https://my.wizardingworld.com/patronus) redirecionou para o portal Harry Potter.
