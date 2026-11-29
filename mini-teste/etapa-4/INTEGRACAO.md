# Integração da entrega do ChatGPT — etapa 4

## O que chegou
- **C1 `cabeca()`**: chegou completa e foi integrada **sem nenhuma alteração** em `motor3/personagens.js` (há um comentário marcando a autoria).
- **C2 `cabelo()` (com o 6º parâmetro) e C3 `polegarCelular()`**: **não chegaram**. A mensagem colada continha só a função `cabeca`.
  Como `cabeca` chama `cabelo(C, phi, back, vento, t, { deitado })`, o motor continua usando o `cabelo()` antigo, que ignora o 6º argumento. Isso é compatível e não deu erro.

## Testes (nenhuma assinatura usada)
1. **Sintaxe**: `node --check` em nucleo + camera + luz + personagens + acoes. Resultado: OK.
2. **Página do episódio e das folhas no Chromium (Playwright)**: 0 erros de JavaScript.
3. **Folha anatômica** com as 3 vistas e 3 expressões, mais as 4 poses: `folha_validacao_depois.jpg` (a anterior é `folha_validacao_antes.jpg`; lado a lado em `rosto_antes_depois.jpg`).
4. **Checagens extras pedidas**: piscada 50% e 100%, olhar para a esquerda e para baixo, visemas A/O/E/M (de frente e em 3/4), Rosa (óculos e coque) nas 3 vistas, de costas, gorro de frente e em 3/4, e mais 6 expressões. Arquivo: `folha_checagens_extras.jpg`.
5. **Abertura**: 13 quadros de 0,3 a 12 s com o rosto novo: `folha_contato_01.jpg` e `quadros/`.

## Resultado visual (conferido por mim, imagem por imagem)
**Melhorou com a C1 (ChatGPT):**
- O perfil agora tem olho visível e o nariz faz parte do contorno, sem a bolinha solta.
- Na boca aberta não aparece mais o círculo extra (a causa era o caminho do Canvas reaproveitado no `stroke`, como o ChatGPT apontou).
- As expressões ficaram legíveis: surpresa, choque e desespero (com lágrima).
- A piscada, os visemas e o olhar funcionam. De costas e com gorro também funcionam.

**Continua com problema (depende da C2, que não chegou):**
- Em 3/4 o cabelo antigo ainda cobre parte do olho distante (veja "três quartos" e "alegria").
- O cabelo da Rosa vira uma faixa sobre a testa.

**Ajustes de integração que fiz (fora das funções do ChatGPT):**
- O travesseiro "por cima da nuca" (meu) cruzava o rosto quando ele estava deitado: agora fica só atrás da nuca.
- A câmera do deitado cortava a cabeça: reenquadrei.

## Minhas contribuições nesta rodada (Claude)
- Integração, testes, as duas folhas de validação (o motor gera as duas), os quadros da abertura e as correções de integração acima.

## Contribuições do ChatGPT nesta rodada
- C1: rosto completo (contorno por vista, nariz no contorno, olhos com oclusão do olho distante, boca com caminho próprio, óculos, lágrima, suor).
- Diagnóstico da causa do círculo solto na boca.

## Pendências reais
1. **C2 `cabelo()`** e **C3 `polegarCelular()`**: o ChatGPT precisa reenviar. São as únicas tarefas dele em aberto.
2. (Claude) Pose deitada com esqueleto próprio. Na posição deitada, o braço ainda aparece sob a borda do cobertor.
3. (Claude) Perspectiva dos móveis, sombras de contato e luz no rosto.
