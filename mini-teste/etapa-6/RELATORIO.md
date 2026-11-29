# Etapa 6 — integração da C4 (resumo)

**Integrado sem alterações:** as 7 expressões (surpresa, susto, choque, preocupado, medo, desespero, tristeza), logo depois do `EXP` original.
No h04 a leitura agora é: curioso → surpresa → susto → **choque** (nova).

**Testes (sem assinatura):** `node --check`: OK · 0 erros de JS · folha das 8 expressões em frente, 3/4 e perfil · quadros 9, 10, 11 e 12 s.

**Resultado:**
- **O choque não parece mais sorriso** (11 e 12 s). A causa era o `EXP.susto` antigo (`boca: 'aberta'`, `sorri: -.3`, com os dentes em cima).
- **Boca do Davi durante a narração:** conferido. `bocaFala` devolve `null` fora das falas dele, então a boca segue a expressão e não os fonemas do narrador.
- A alegria continua igual (controle).
- Preocupado e tristeza estão bem diferentes entre si e das outras.
- **Limitação (como você previu):** surpresa, susto, choque e medo ficaram parecidos entre si (todos com a boca "o"); o desespero se diferencia só pela lágrima e pelo suor. Uma geometria de **boca tensa** (cantos para baixo e para os lados, lábio inferior esticado) resolveria. Ela fica com você, se quiser.

**Pendências do Claude (próximas):** braço que segura o celular, cobertor aos 6 s, pose deitada própria, perspectiva, sombras e luz no rosto.
