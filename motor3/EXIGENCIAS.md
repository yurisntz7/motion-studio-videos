# Exigências permanentes do Motor Cinematográfico V3

Valem para **todos os próximos episódios** e devem ser resolvidas **no motor principal** (`motor3/`, `audio3/`,
`narracao/`, `auditor/`), nunca só com remendos no arquivo de um episódio.

## Orientação geral (do Yuri, literal)

> Não quero apenas que o sistema passe nos testes automáticos. Quero qualidade artística, movimentos convincentes
> e histórias que prendam a atenção. Os testes técnicos não substituem uma revisão visual. Não acrescente
> elementos ao roteiro quando minha observação estiver relacionada a um defeito de animação. As melhorias devem
> ser aplicadas ao motor principal, e não apenas corrigidas individualmente em cada episódio. Preserve as tarefas
> agendadas, a infraestrutura de publicação e a geração automática de voz até a aprovação das alterações.

### Regras de trabalho que decorrem disso

- **R1. Defeito de animação não é pedido de roteiro.** Se o Yuri descreve algo que "parece" acontecer
  ("parece que ele está voando"), trata-se de um erro a corrigir na animação, não de uma ideia nova para a cena.
  Em caso de dúvida, perguntar antes de mudar o roteiro.
- **R2. Aprovação = teste automático + revisão visual.** Nenhum episódio é dado como pronto só porque o auditor
  passou. Antes de entregar: folha de contato (1 quadro a cada 0,5 s), os 3 primeiros segundos quadro a quadro
  e os planos com ação corporal assistidos em velocidade normal.
- **R3. Correção vai para o motor.** Todo defeito encontrado num episódio vira uma regra ou função do motor e,
  quando possível, um teste do auditor (item 40).
- **R4. Nada é integrado à produção sem aprovação:** tarefas agendadas, `infra-publicacao` e `infra-narracao`
  ficam intactas.

## Legenda do estado

| Estado | Significado |
|---|---|
| ✅ feito | implementado no motor e verificado |
| 🟡 parcial | existe no motor, mas ainda não atinge o nível pedido ou não tem teste |
| ⬜ pendente | ainda não implementado |
| 🤖 | verificado automaticamente pelo auditor |
| 👁 | só a revisão visual humana verifica |

Estado em 28/11, depois do h04. Eu atualizo esta tabela a cada episódio.

## 1. As 17 correções anteriores

| # | Exigência | Estado | Como o motor garante / o que falta | Verificação |
|---|---|---|---|---|
| 1 | Remover faixas pretas indesejadas | 🟡 | Interiores do h04 com fundo cheio; o data center ainda mostrou faixas. **Falta:** cenário sempre cobrindo a tela inteira, inclusive com o dolly da câmera | 🤖 (a criar: detecção de bordas pretas por plano) + 👁 |
| 2 | Transições sem quadros brancos ou clarões involuntários | 🟡 | Já existem `corte`, `fusao`, `chicote`. **Falta:** `flash` deixar de ser padrão e só existir quando declarado como impacto | 🤖 (a criar: salto de brilho > limiar fora de flash declarado) |
| 3 | Mãos, dedos e articulações melhores | 🟡 | 6 formas de mão com dedos, IK com joelho e cotovelo no sentido anatômico. **Falta:** polegar opositor, pegada que envolve o objeto | 🤖 joelhos (A5) + 👁 |
| 4 | Menos reutilização de cenários | 🟡 | Biblioteca com cerca de 40 cenários. **Falta:** regra de que o mesmo cenário não se repete em mais de 2 planos sem variação de ângulo, luz ou hora | 🤖 (a criar: contagem de cenário por episódio) |
| 5 | Planos fechados mostrando emoção | 🟡 | `camSet` permite close; 10 expressões. **Falta:** close obrigatório nos momentos de virada emocional do roteiro | 👁 |
| 6 | Iluminação cinematográfica | 🟡 | Paletas por clima e hora, persiana, luz da TV, bloom, gradação, vinheta. **Falta:** luz de recorte (contraluz) nos personagens e sombras projetadas pela fonte | 👁 |
| 7 | Personagens secundários com ações independentes | ⬜ | Os NPCs andam, mas não fazem nada próprio. **Falta:** rotinas de fundo (conversar, mexer no celular, carregar coisas) com fases e defasagem | 👁 |
| 8 | Não transformar a história em apresentação com perguntas numeradas | ⬜ | **O h04 viola isto** ("Primeira/Segunda/Terceira pergunta"). **Falta:** as perguntas da pauta viram situações vividas pelo personagem | 👁 (revisão de roteiro antes de narrar) |
| 9 | Contar pela perspectiva do protagonista | ⬜ | **Falta:** regra de roteiro, em que cada bloco parte do que o protagonista vê, sente ou decide | 👁 roteiro |
| 10 | Mostrar as consequências na vida do personagem | ⬜ | **Falta:** cada fato do tema tem um efeito visível na casa, no trabalho ou nas pessoas do protagonista | 👁 roteiro |
| 11 | Mostrar em vez de só explicar | ⬜ | **Falta:** limite de narração "explicativa" sem ação correspondente na imagem | 👁 |
| 12 | Mais variedade de enquadramentos | 🟡 | A câmera tem dolly, paralaxe e foco. **Falta:** cada plano declarar o tipo (geral, médio, close, detalhe, plongée, contra-plongée, sobre o ombro), proibindo 3 iguais seguidos | 🤖 (a criar a partir de `STUDIO.planos`) |
| 13 | Movimentos corporais e expressões melhores | 🟡 | `acoes.js` (andar, correr, sentar, levantar, pegar, porta, escada) e expressões misturadas. Ver itens 19–21, 25 e 37 | 🤖 A1–A5 + 👁 |
| 14 | Efeitos sonoros para emoção e impacto | ✅ | `audio3/sonoplastia.py` com eventos por plano, ducking e trilha por clima | 👁 (ouvir) |
| 15 | Preservar as melhorias de narração, legendas e áudio | ✅ | Kokoro com verificação Whisper, legenda palavra a palavra, −14 LUFS | 🤖 pronúncia, legenda, loudness |
| 16 | Resolução 1080×1920 e 60 FPS reais | ✅ | Render quadro a quadro em t = n/60 | 🤖 ffprobe + contagem de quadros |
| 17 | Precisão factual e científica | ✅ | Tabela de fatos com fonte no README de cada episódio | 👁 checagem das fontes antes de narrar |

## 2. Correções novas (28/11)

| # | Exigência | Estado | Como o motor garante / o que falta | Verificação |
|---|---|---|---|---|
| 18 | Remover a cena inicial do sonho com o Davi voando | ⬜ | **O h04 atual ainda tem o sonho; precisa sair.** A abertura volta a ser só o mundo real. Regra R1 acima | 👁 |
| 19 | Movimento ao despertar mais natural | 🟡 | `acordarLevantar()` em etapas (despertar → tronco → sentar com apoio da mão → pés no chão → levantar). **Falta:** tempos variáveis, espreguiçar, esfregar o rosto, hesitação | 🤖 A1–A6 + 👁 |
| 20 | Corpo não parecer marionete | ⬜ | **Falta:** sobreposição de ação (as partes não começam e param juntas), arcos nos movimentos, antecipação e acomodação em toda ação | 🤖 (a criar: membros com início e fim simultâneos) + 👁 |
| 21 | Melhor distribuição do peso | 🟡 | Centro de massa sobre a base dos pés em `levantar` e `pegarObjeto`. **Falta:** transferência de peso entre os pés parado (contrapposto) e ao virar | 🤖 equilíbrio (A3) |
| 22 | Colchão deforma quando o personagem se apoia | ⬜ | **Falta:** colchão e almofadas com afundamento sob quadril e mãos (ponto de apoio → curva) | 👁 |
| 23 | Interação física entre personagens e objetos | 🟡 | `maosMundo`, `pegarObjeto`, `abrirPorta`. **Falta:** objetos com peso (braço desce com carga) e reação (celular vibra na mesa, cadeira empurrada) | 👁 |
| 24 | Perspectiva e proporção corretas dos móveis | ⬜ | **Falta:** móveis desenhados a partir de uma única linha do horizonte e ponto de fuga do plano, com escala pela altura do personagem (`CORPO`) | 👁 (+ 🤖 a criar: altura de cama, mesa e porta em relação ao corpo) |
| 25 | Cabeça, olhos, braços e pernas com movimentos independentes | 🟡 | Os olhos piscam e a cabeça tem rotação própria. **Falta:** olhar que guia a cabeça (os olhos chegam antes), braços com balanço próprio fora do ciclo de andar | 👁 |
| 26 | Movimentos secundários de roupa e cabelo | 🟡 | Cabelo e camisa com vento. **Falta:** atraso e acomodação depois de cada movimento do corpo (inércia), e não só por vento | 👁 |
| 27 | Mais profundidade nos ambientes | 🟡 | Câmera 2.5D com paralaxe e desfoque por camada. **Falta:** primeiro plano em todo plano interior, perspectiva atmosférica | 👁 |
| 28 | Cenários sem parecer desenhos planos sobrepostos | ⬜ | **Falta:** sombras de contato entre camadas, oclusão (objeto atrás de objeto), luz da cena atingindo todas as camadas da mesma forma | 👁 |
| 29 | Notificações do celular maiores e legíveis | 🟡 | Aumentadas no h04. **Falta:** tamanho mínimo garantido (texto ≥ 34 px na tela final, ≥ 1,2 s visível) | 🤖 (a criar via `STUDIO.layout`) |
| 30 | Acontecimento principal nos primeiros 3 segundos | ⬜ | **Falta:** o roteiro abre já com o fato do tema visível na imagem (ex.: h04, notificação de demissão na tela do celular), sem prólogo | 🤖 (a criar: primeiro evento marcado como "tema" ≤ 3 s) + 👁 |
| 31 | Nenhuma cena sem finalidade narrativa | ⬜ | **Falta:** cada plano declara `finalidade` (o que o espectador aprende ou sente); um plano sem finalidade não renderiza | 🤖 (campo obrigatório) + 👁 |
| 32 | Suspense por acontecimentos, não só pela narração | ⬜ | **Falta:** em cada bloco, um evento visível (algo some, quebra, chega, muda) antes de a narração explicar | 👁 |
| 33 | Nenhum personagem parado enquanto a câmera se move | ⬜ | **Falta:** a respiração não basta; todo personagem em quadro tem ação ou microação (peso, olhar, mãos) | 🤖 (a criar: deslocamento das articulações ≈ 0 com a câmera em movimento) |
| 34 | Continuidade entre movimentos e cenas | 🟡 | Teste de consistência de personagem. **Falta:** a pose e a direção do fim de um plano batem com o início do próximo (raccord) | 🤖 (a criar a partir de `REG.corpo`) + 👁 |
| 35 | Objetos não atravessam personagens nem móveis | 🟡 | Os pés respeitam o chão e os degraus. **Falta:** caixas de colisão de corpo e móveis registradas e testadas | 🤖 (a criar: interseção de caixas por quadro) |
| 36 | Anatomia consistente em todos os enquadramentos | 🟡 | Proporções fixas em `CORPO` e escala `s` única por plano. **Falta:** checar comprimento de membro e tamanho de cabeça entre planos | 🤖 (a criar a partir de `REG.corpo`) |
| 37 | Não repetir demais poses, gestos e expressões | ⬜ | **Falta:** contagem por episódio e variações automáticas (amplitude, lado, tempo) | 🤖 (a criar: mesma expressão ou gesto > N vezes) |
| 38 | Melhor direção de arte e composição | ⬜ | **Falta:** regras de composição (terços, linhas guia, contraste do assunto principal, área da legenda livre) aplicadas na escolha da câmera | 👁 |
| 39 | Espectador sentir que vive a história | ⬜ | Resultado dos itens 8–11, 30–33 e 38: câmera subjetiva em momentos-chave, som do ambiente do personagem | 👁 |
| 40 | Erros de cada episódio evoluem o motor permanentemente | 🟡 | Este arquivo + regra R3. **Falta:** registro de defeitos por episódio (`episodios/<id>/defeitos.md`) com o link para a correção no motor | 👁 |

## 2b. Narração (28/11): a voz atual do Kokoro não está aprovada

> Uma voz pode pronunciar todas as palavras corretamente e ainda assim parecer robótica, monótona e desagradável.
> Quero uma narração profissional, natural, expressiva, cinematográfica e capaz de prender a atenção.

**Regra R5:** o Whisper e a taxa de erros (WER) medem só a **inteligibilidade**. Eles são um piso, não um critério
de aprovação. A voz só é aprovada pelo Yuri, ouvindo amostras. **Nenhum vídeo completo é renderizado com uma voz
nova antes dessa aprovação**: primeiro vêm amostras de 20 a 30 s, todas com o mesmo roteiro, de vários modelos e
vozes, comparadas com a gravação de referência do ElevenLabs.

**Regra R6:** não ficar preso ao Kokoro só porque ele já funciona. A meta de custo zero continua, mas a qualidade
vem antes da ferramenta.

| # | Exigência | Estado | Como o motor garante / o que falta | Verificação |
|---|---|---|---|---|
| 41 | Eliminar a aparência de voz robótica | ⬜ | Depende da escolha do modelo (itens 53–54); o Kokoro tem um limite próprio de expressividade | 👁 ouvir (R5) |
| 42 | Entonação mais natural | ⬜ | **Falta:** modelo com prosódia condicionada por referência ou emoção; frases com curva de entonação (pergunta, afirmação, suspense) | 👁 |
| 43 | Pausas naturais e dramáticas | 🟡 | `PAUSAS` e pausas por pontuação existem. **Falta:** pausa dramática marcada no roteiro (`[pausa 0.6]`) e respiração audível antes de frases de impacto | 👁 + 🤖 (pausa declarada = silêncio medido) |
| 44 | Velocidade variável conforme o contexto | 🟡 | Velocidade por fala e por emoção. **Falta:** variação dentro da frase (acelerar na tensão, desacelerar na revelação) | 👁 |
| 45 | Evitar a leitura mecânica | ⬜ | **Falta:** a narração deixa de ser "uma frase = uma síntese igual"; ênfase em palavras-chave marcada no roteiro | 👁 |
| 46 | Emoções coerentes com cada cena | 🟡 | `EMOCOES` mexem em ritmo, tom e volume (aproximação). **Falta:** modelo com controle real de emoção | 👁 |
| 47 | Vozes distintas para personagens e narrador | 🟡 | Voz fixa por personagem em `personagens.json`. **Falta:** distinção clara de timbre e idade (hoje os dois são do mesmo tipo) | 👁 |
| 48 | Pronúncia e sotaque brasileiros melhores | 🟡 | `pronuncia.json` + espeak pt-BR. **Falta:** modelo treinado em pt-BR nativo (o Kokoro pt-BR tem sotaque artificial) | 👁 + 🤖 Whisper como piso |
| 49 | Evitar padrões vocais repetidos | ⬜ | **Falta:** variar o início e o fim das frases (não terminar todas com a mesma queda de tom) | 👁 |
| 50 | Melhor interpretação do texto | ⬜ | **Falta:** marcação de intenção por fala no roteiro (ironia, dúvida, espanto, confidência) usada pelo modelo | 👁 |
| 51 | Emoção da voz sincronizada com a expressão do personagem | 🟡 | A boca segue os fonemas. **Falta:** a expressão facial (`EXP`) vem da emoção declarada na fala, no mesmo instante | 🤖 (a criar: emoção da fala = expressão no plano) + 👁 |
| 52 | Roteiro escrito para ser falado | ⬜ | **Falta:** revisão de roteiro, com frases curtas, linguagem oral, sem estruturas de texto escrito ("Primeira pergunta:"), números por extenso naturais | 👁 roteiro |
| 53 | Pesquisar alternativas gratuitas ao Kokoro com mais emoção | 🟡 | Pesquisa em andamento (28/11): Chatterbox reavaliado + modelos do GitHub compatíveis com CPU sem GPU | relatório de comparação |
| 54 | Comparar com a referência do ElevenLabs | ⬜ | Amostras de 20–30 s, mesmo roteiro, mesma mixagem, lado a lado com o ElevenLabs | 👁 Yuri |
| 55 | Não aprovar uma voz só porque passou no Whisper | ✅ | Regra R5: `produzir.py` exige uma voz marcada como aprovada pelo Yuri | 👁 |

## 3. Detalhamento já implementado

### A. Física corporal (desde o h04)

| # | Exigência | Como o motor garante | Verificação |
|---|---|---|---|
| A1 | Gravidade: não flutuar quando apoiado | `pessoa()` mantém os pés no referencial do chão; o quadril se move sobre eles | 🤖 pé de apoio a ≤ 6 px do chão ou degrau (amostra a cada 0,1 s) |
| A2 | Sentado e deitado sempre sobre assento ou cama | Ações declaram `apoios` e `estado` | 🤖 sentado ou deitado sem apoio reprova |
| A3 | Equilíbrio | `levantar()` só sobe depois que o centro de massa chega sobre os pés; `pegarObjeto()` agacha pelos joelhos | 🤖 centro de massa fora da base reprova |
| A4 | Sem patinar | Fase do passo vem da distância percorrida | 🤖 pé no chão andando > 4 px por quadro reprova (ignora cortes) |
| A5 | Articulações anatômicas | IK com joelho para a frente; `maosMundo` | 🤖 joelho invertido reprova |
| A6 | Acordar e levantar em etapas reais | `acordarLevantar(t)` | `testes/folha_cama.js` + 🤖 A1–A5 |
| A7 | Andar, correr, sentar, levantar, pegar, abrir porta, subir escada | `acoes.js` | `testes/folha_acoes.js` + 🤖 A1–A5 |
| A8 | Nada de trocar pose por interpolação direta | Ações por fases com contatos | 🤖 A1–A4 + 👁 |
| A9 | Voo, queda e sonho só quando o **roteiro aprovado** pedir, e declarados | `estado: 'voando' / 'caindo' / 'sonho'` (isentos de A1–A4). Nunca usar para "resolver" um defeito (R1) | 👁 |

### B. Abertura

| # | Exigência | Como |
|---|---|---|
| B1 | O fato principal do tema aparece em ≤ 3 s (item 30), no mundo real | Primeiro plano já mostra o acontecimento; sem prólogo, sem sonho (item 18) |
| B2 | Contar com objetos do cenário | Relógio, calendário, crachá, TV com manchete, celular com notificações legíveis (item 29) |
| B3 | Câmera e luz cinematográficas | Foco entre objetos, luz recortada, luz da tela no rosto (item 6) |

### C. Testes técnicos do auditor (já existentes)

Formato 1080×1920 a 60 FPS reais · H.264 + AAC · duração do áudio = duração do vídeo · integridade · sem congelamento > 1 s não intencional ·
sem tela preta indevida · −14 LUFS · pico ≤ −1 dBTP · sem saturação · sem silêncio inesperado · pronúncia (Whisper ≤ 15% por linha) ·
legenda = narração, palavra por palavra, sincronizada · legendas na área segura · legenda não cobre rosto · personagens
consistentes · página sem erros · física corporal (A1–A5).

## 4. Ordem de implementação proposta

1. **Roteiro e estrutura (itens 8–11, 18, 30–32):** o maior ganho de retenção. Campos obrigatórios `finalidade` e
   `evento` por plano, abertura com o fato em ≤ 3 s, sem perguntas numeradas.
2. **Corpo vivo (19–21, 25, 26, 33, 37):** sobreposição de ação, antecipação, olhar guiando a cabeça, inércia de
   roupa e cabelo, microações constantes, variação de poses.
3. **Mundo físico (22–24, 27, 28, 35):** colchão que deforma, perspectiva única por plano, colisões, sombras de
   contato entre camadas.
4. **Câmera e arte (1, 2, 5, 6, 12, 38):** tipos de plano declarados, closes emocionais, contraluz, flash só
   intencional.
5. **Novos testes do auditor:** bordas pretas, clarões, repetição de enquadramento, pose ou expressão, personagem
   estático com câmera em movimento, colisões, raccord, tamanho das notificações, fato em ≤ 3 s.

## Melhorias futuras registradas no fechamento do h04 (não bloqueiam a produção)
1. **Olho de lado (pedido do Yuri):** em 3/4 (yaw de .5 a .6) o olho de trás aparece cortado pelo contorno e ainda parece estranho. Desenhar um olho próprio para a vista 3/4/perfil, em forma de amêndoa e de lado, em vez de cortar o olho frontal.
2. Pontos de apoio no quarto em z = 0: o celular e o relógio ficam na borda do criado-mudo, e o Davi deita na beira do colchão. O certo é z ≈ 60–150, com `apoio(dx, dz)`.
3. O auditor conta planos, não tomadas. Fazer a C8 registrar as tomadas para o teste de ritmo e para `DIRECAO.auditar()`.
4. Chão liso da renda e das ruas: há vazio na parte de baixo dos planos gerais (detalhar o piso ou mudar o cenário).
5. Seguir alguém numa multidão não considera quem passa na frente.
6. Movimento contínuo de câmera (`corte: false`) ainda não foi usado em episódio.
7. Pose deitada com esqueleto próprio; "tubo" do ombro ao segurar o celular; troca gradual da boca (o → tensa).
8. Voz do Davi diferente da do narrador quando as falas vierem separadas.

## Regra de colaboração (a partir do h05)
- Cada episódio começa com a divisão de responsabilidades já definida entre ChatGPT e Claude. Ninguém faz tudo sozinho enquanto o outro só revisa.
- Já combinado para o próximo episódio:
  - **ChatGPT:** olhos em perfil e três quartos (C9). O pacote do código facial está em `revisao/motor-olhos/etapa-1`.
  - **Claude:** física corporal, pontos de apoio, pose deitada e ombros.
- Todos os recursos dos módulos C1–C8.1, `cenas_persp.js` e as correções de determinismo são requisitos permanentes do motor.
- Rodadas curtas: uma folha representativa e um relatório curto. O episódio inteiro só é renderizado quando a narração estiver escolhida.
