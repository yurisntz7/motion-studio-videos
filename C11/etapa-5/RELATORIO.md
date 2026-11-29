# C11.3: resultado (Claude) e cenas científicas do piloto

Commit a9c9b53 (motor-cinematografico-v3). Nenhum episódio renderizado; h04 idêntico (5 quadros).

## C11.3: texturas geográficas
- `motor3/c11_texturas.js` (C113) entrou sem alterações. Os três pontos de integração foram aplicados em `c11_espaco_v2.js` exatamente como enviados: `mapaReal`/`texturaId` e `clouds: false` no `sprite`, e `texturaId` também na Lua no `worldPlanet`.
- **Teste com textura sintética de orientação conhecida** (os arquivos reais da NASA ainda não estão aqui; `orientacao.jpg`; verde = norte e leste de Greenwich, laranja = oeste e sul):

| verificação | resultado |
|---|---|
| Norte para cima, leste à direita | ✅ |
| Greenwich no centro com rotação 0 | ✅ |
| Fechamento do meridiano (±180° no centro com rotação 0,5) | ✅ contínuo, sem emenda |
| Polos | ✅ calota norte visível na borda iluminada; a sul fica na borda escura (correto com essa luz) |
| Iluminação | ✅ terminador coerente com o vetor de luz |
| Determinismo (ordem invertida) | ✅ 0 |
| Desempenho | 142 / 163 ms (Terra grande, raio 0,36 do lado menor, quality 1) |
| Memória (heap) | 15 MB; com a textura real de 4096×2048, somar ~34 MB por mapa |

- ⚠️ **Sentido de rotação invertido.** Com `rotation`/`rotationSpeed` positivos, a superfície anda para a esquerda, ou seja, a Terra gira para oeste. A Terra real gira para leste: vista com o norte para cima, a superfície anda da esquerda para a direita. Correção sugerida no `sprite`: `u = ... - rotation` em vez de `+ rotation`, ou usar `rotationSpeed` negativo. Com textura procedural isso não aparece; com continentes reais, aparece.
- **quality 0,82 no vertical** (`q_compara.jpg`, à esquerda 1,0, à direita 0,82):
  - 150/166 ms → **115/126 ms** (−23%);
  - diferença média de 0,05/255 por pixel, invisível.
  - → recomendo adotar 0,82 como padrão do 9:16.

## Workflow de aquisição (preparado, NÃO ativo)
`recursos/aquisicao_texturas.yml` fica fora de `.github/workflows`, então não roda.
- O que faz: baixa Blue Marble NG e CGI Moon Kit, converte para 2:1 e grava `manifesto.json` com fonte, crédito, licença e sha256 (do original e do convertido), na branch `recursos`.
- **Conferir as duas URLs padrão nas páginas oficiais antes de rodar.** Para ativar, é preciso a autorização do Yuri.

## Cenas científicas do piloto (minha parte paralela): `motor3/c11_ciencia.js`
Folha: `folha_ciencia.jpg` (em cima, 9:16; embaixo, 16:9).
- `cenaMares`: litoral em corte com régua (marés alta e baixa de hoje, e as marcas "sem Lua" entrando aos poucos), boia que sobe e desce, amplitude reduzida para ~32%.
- `forcaMares`: barras Lua 1,00 · Sol 0,46 · total de hoje 1,46 → "≈ 1/3", com a ressalva na tela: "Approximate forces at alignment — not a tide-height forecast. Source: NOAA".
- `cenaInclinacao`: Sol, Terra com eixo de 23,4° e arco do ângulo. Sem a Lua, o eixo "vaga" (com o texto "illustrative, over millions of years").
- Tudo em coordenadas de mundo dentro de `camada()`, enquadrado pela C8.1. Determinístico; 70–75 ms por quadro.

**Próximos passos possíveis:** o ChatGPT corrige o sentido de rotação e, com os arquivos reais, a Terra real entra nas cenas. Eu monto o roteiro visual do piloto alternando ambientes (espaço → litoral → gráfico → superfície), como ele pediu, e ninguém renderiza o piloto antes da voz e da identidade aprovadas.
