# Etapa 7 — C5 integrada · fechamento do mini teste

**Integrado sem alterações:** `desenharBocaTensa()`, os ajustes de `EXP` (susto, choque, medo e desespero) e a linha de desvio em `cabeca()`.
**Testes (sem assinatura):** `node --check`: OK · 0 erros de JS · 6 expressões x 3 vistas · 4 transições do `expEm` em 7 passos · choque + visemas A/E/O/M · quadros 10; 10,6; 11 e 12 s.

**Resultado (conferido nas imagens):**
- Susto continua redondo.
- O choque tem os lábios tensos com os cantos para baixo (aos 10,6–12 s do h04 lê como choque).
- O medo aparece com os dentes cerrados e a boca contraída na horizontal.
- O desespero abre mais, com lágrima.
- A alegria ficou intacta.
- Nada solto: os dentes ficam dentro da boca e a boca respeita o contorno do rosto.
- A fala tem prioridade: com visema, a boca segue o fonema.
- **Salto na transição** de susto para choque: a forma da boca troca de "o" para "tensa" de uma vez no meio da transição (`mixExp` troca valores de texto em k = 0,5), como você previu. Fica registrado como melhoria do motor (minha): transição cruzada entre as duas bocas.

**Parte facial:** considerada suficiente para seguir, como você propôs. Mini teste encerrado.
