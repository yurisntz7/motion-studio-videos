# Resposta às 9 correções da etapa 1

Tudo foi corrigido no MOTOR (motor3/) sempre que a causa era do motor; no episódio só ficou a coreografia e a câmera.
Nada foi publicado. Não houve render do episódio completo, nem narração nova (o áudio não faz parte deste teste).

## 01. Anatomia e contato com a cama
- **Causa:** a cama era um bloco único com colchão fino e travesseiro pequeno; o corpo deitado ficava sobre a cabeceira e não havia ordem clara de camadas.
- **Solução (motor):** `camaV2` refeita em partes: cabeceira atrás, estrado com pés, colchão grosso, lençol e travesseiro que **amassa** sob a cabeça. O topo do colchão **afunda** sob o quadril e as mãos (`afunda`, função `topoColchao`), o que também atende a exigência 22. A ordem de desenho é cama → pessoa → cobertor. A altura do colchão virou uma constante (`CAMA_TOPO`) usada pela física corporal, então o corpo apoia exatamente no colchão.
- **Arquivos:** motor3/cenarios2.js, motor3/acoes.js
- **Limitação:** a pose deitada ainda é o esqueleto do corpo girado, só que agora apoiado e com os braços ao longo do corpo. Uma pose deitada desenhada do zero não foi feita nesta etapa.

## 02. Sentar e peso
- **Causa:** a cama era alta demais para as pernas (com o joelho a 90° o pé não chegava ao chão, e a IK esticava a perna na diagonal). Além disso, o episódio "congelava" o corpo no meio da cama e só depois o arrastava até a beirada.
- **Solução:** colchão mais baixo (150) e quadril apoiado na superfície. A sequência agora é contínua: deita → senta com as duas mãos no colchão (uma empurra) → desliza até a beirada → pés no chão → fica sentado respirando → levanta.
- **Arquivos:** motor3/acoes.js (`acordarLevantar`), episódio h04
- **Limitação:** a narração diz "pega o aparelho" um pouco antes de ele pegar (cerca de 1 s).

## 03. Rosto, mãos e celular
- **Causa:** a mão fazia um caminho reto da coberta até a frente do rosto, e as mãos no referencial do tronco deitado faziam o cotovelo subir sobre a cara.
- **Solução (motor):** nova função `caminhoMao` (arco por pontos de passagem). A mão vai do colchão ao criado-mudo e volta para a frente do PEITO, sem passar pelo rosto. Ao sentar, as duas mãos ficam no colchão; ao despertar, os braços se espreguiçam ao longo do corpo. Os olhos olham para baixo, para a tela, e a expressão evolui: sono → curioso → surpresa → susto.
- **Limitação:** o nariz de perfil continua sendo o desenho do personagem (vista 3/4). Um redesenho do rosto não foi feito nesta etapa. Os dedos usam a forma "segura" já existente.

## 04. Celular no cenário e gancho
- **Solução:** novo `celularEmPe` (motor): o celular fica em pé no criado-mudo, com a tela acesa mostrando a mensagem e ondas de vibração. A abertura é um plano de detalhe do celular e do relógio 07:00. A notificação grande na tela reforça o que já está na tela do aparelho e sai assim que ele pega o celular.

## 05. Layout das notificações
- **Causa:** cartões de tamanho fixo e posição animada; o texto não era medido.
- **Solução (motor):** `pilhaNotificacoes` (motor3/efeitos.js). O texto é medido e, se não couber, encolhe e é cortado com "…". Cada cartão tem posição fixa, então eles nunca se sobrepõem. A entrada é progressiva e o cartão registra a área em `REG.areas`.
- **Limitação:** ainda não há teste automático no auditor; a medição está no próprio componente.

## 06. Enquadramento
- **Solução:** planos com função clara: detalhe (celular + relógio) → rosto no travesseiro → plano médio ao sentar e pegar → plano próximo do rosto com o celular → plano aberto ao levantar. O rosto aparece inteiro nos planos de reação.

## 07. Cenário
- **Solução:** a TV mudou de lugar e não cobre mais o calendário; o uniforme virou camisa (gola, mangas, botões, crachá); a cama ganhou sombra lateral e partes legíveis.
- **Limitação:** perspectiva com ponto de fuga e sombras de contato entre todas as camadas ainda não foram feitas (exigências 24 e 28 continuam pendentes).

## 08. Legendas
- **Solução (motor):** faixa fixa (y 1420) neste plano. As palavras ainda não ditas ficaram mais legíveis (opacidade 0,68 em tom escuro, em vez de 0,42 em cinza/lilás). A legenda agora também desvia das áreas importantes (`REG.areas`), além dos rostos.

## 09. Naturalidade
- **Solução (motor):** respiração deitado e sentado; pequeno movimento de cabeça; reação a cada vibração do celular; colchão que afunda com o peso.
- **Limitação:** sobreposição de ações (articulações começando em tempos diferentes) ainda não é geral no motor (exigência 20 parcial).
