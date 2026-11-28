# Exigências permanentes do Motor Cinematográfico V3

Valem para **todos** os episódios. Cada item diz como é garantido no motor e como é verificado.

## A. Física corporal (adicionada em 28/11, após o h04)

| # | Exigência | Como o motor garante | Como é verificado |
|---|---|---|---|
| A1 | Gravidade: personagem não flutua quando deveria estar apoiado | `pessoa()` mantém os pés no referencial do chão; o quadril se move sobre eles (`pelve`, `bob`) e o tronco gira no quadril sem arrastar as pernas | Auditor: "pés apoiados" — pé de apoio a ≤ 6 px do chão/degrau em cada amostra (a cada 0,1 s) |
| A2 | Pontos de apoio: sentado e deitado sempre sobre assento/cama | Ações declaram `apoios` (assento, cama) e `estado` | Auditor: sentado/deitado sem apoio declarado reprova |
| A3 | Distribuição do peso / equilíbrio | `levantar()` só sobe o quadril depois que o tronco inclina e o centro de massa chega sobre os pés; `pegarObjeto()` agacha pelos joelhos | Auditor: em pé/agachado com centro de massa fora da base dos pés reprova |
| A4 | Pé de apoio não desliza (sem "patinar") | `andarFisico()`/`subirEscada()`: a fase do passo vem da distância percorrida | Auditor: pé no chão andando > 4 px por quadro reprova (cortes de plano ignorados) |
| A5 | Articulações no sentido anatômico | IK com preferência de joelho para a frente; mãos presas a pontos do mundo (`maosMundo`) | Auditor: joelho invertido reprova |
| A6 | Acordar e levantar em etapas reais (despertar → tronco → sentar com apoio da mão → pés no chão → mãos nos joelhos → levantar → equilíbrio) | `acordarLevantar(t)` (`motor3/acoes.js`) | Folha de movimentos `testes/folha_cama.js` + auditor A1–A5 |
| A7 | Andar, correr (fase aérea curta), sentar, levantar, pegar objetos, abrir portas, subir escadas | `andarFisico`, `correrFisico`, `sentar`, `levantar`, `pegarObjeto`, `abrirPorta`+`porta`, `subirEscada`+`escada` | `testes/folha_acoes.js` + auditor A1–A5 |
| A8 | Nada de trocar de pose por interpolação direta (deslizar/flutuar) | Ações por fases com contatos; personagens em movimento usam as funções físicas | Auditor A1–A4; revisão humana da folha de contato |
| A9 | Voo, queda e sonho só quando a história pede, e declarados | `estado: 'voando' / 'caindo' / 'sonho'` (isentos dos testes A1–A4) | Revisão humana: precisa estar claro na imagem que é sonho/metáfora |

## B. Abertura (gancho)

| # | Exigência | Como |
|---|---|---|
| B1 | Gancho visual forte nos primeiros segundos, sem confundir o tema | Plano de abertura curto (≤ 5–6 s) ligado ao tema (ex.: h04, sonho com ícones de apps que viram notificações) |
| B2 | Revelar a realidade logo depois | Corte claro (flash/impacto) para o mundo real |
| B3 | Contar a história com objetos do cenário | Ex.: relógio 07:00, calendário, crachá do trabalho, TV com manchete, celular com notificações empilhadas |
| B4 | Câmera e luz cinematográficas | Plano-sequência com foco entre objetos, luz recortada (persiana), luz da TV no rosto |

## C. Já existentes (resumo dos testes técnicos do auditor)

Formato 1080×1920 a 60 FPS reais · H.264+AAC · duração áudio = vídeo · integridade · sem congelamento > 1 s não intencional ·
sem tela preta indevida · −14 LUFS · pico ≤ −1 dBTP · sem saturação · sem silêncio inesperado · pronúncia (Whisper ≤ 15%/linha) ·
legenda = narração, palavra por palavra, sincronizada · legendas na área segura · legenda não cobre rosto · personagens
consistentes · página sem erros · **física corporal (A1–A5)**.

> Observação: a mensagem mencionou "17 correções anteriores", mas essa lista não está nesta conversa.
> Se você me mandar as 17, eu as incorporo aqui com o mesmo formato (exigência → como o motor garante → como é verificado).
