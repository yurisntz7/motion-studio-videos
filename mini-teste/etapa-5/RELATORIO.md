# Etapa 5 — integração da C2/C3 (resumo)

**Integrado sem alterações:** `cabelo()` (C2, 6º parâmetro), `polegarCelular()` e `celularNaMao()` (C3), em motor3/personagens.js.
O `cabelo()` antigo foi removido. As chamadas do episódio e da folha agora passam a cor da mão: `celularNaMao(-1.1, true, DAVI_CASA.pele)`.

**Testes (sem assinatura):** `node --check` de todos os módulos: OK · 0 erros de JS no Chromium · folha anatômica · folha do cabelo
(yaw de 0 a 1 em passos de 0,1, sobrancelha alta, vento −1/+1, deitado achatado x normal, Rosa nas 3 vistas e de costas,
Davi de costas, gorro) · pegada do celular em 3 ângulos, mais o aparelho com polegar ampliado · 5 quadros essenciais da abertura.

**Resultado visual:**
- Os olhos não são mais cobertos pelo cabelo em nenhuma vista de 0 a 1.
- A Rosa não tem mais a faixa na testa: fios presos e coque, inclusive de costas.
- O vento funciona nos dois sentidos.
- O polegar aparece por cima do aparelho e o celular fica legível nos 3 ângulos.
- O cabelo deitado achatado tem diferença sutil em relação ao normal (aproximação, como você avisou).

**Pendências reais:**
- *ChatGPT:* expressão de choque ainda lê como sorriso (aos 11 s da abertura). Você disse que ajustaria depois do cabelo.
- *Claude:* o antebraço/manga do braço que segura o celular ainda forma um "tubo" vertical na frente do peito; o volume do cobertor aos 6 s;
  a pose deitada com esqueleto próprio; perspectiva, sombras de contato e luz no rosto.
