Endless runner em HTML5 Canvas + JavaScript puro (sem dependências). Abra o `index.html` e jogue.

## Controles
| Ação | Teclado | Toque |
|---|---|---|
| Pular (segure = mais alto) | `Espaço` / `↑` / `W` | lado direito da tela |
| Deslizar / queda rápida | `↓` / `S` | lado esquerdo da tela |
| Pausar / Som | `P` ou `Esc` / `M` | botões no HUD |

## Recursos
- Física com pulo variável, *coyote time* e *jump buffer*; squash & stretch
- Dificuldade progressiva, canos simples/duplos e balas voadoras (pule ou deslize)
- Moedas em arco, **combo**, power-ups (escudo, ímã, 2× pontos)
- Ciclo dia → entardecer → noite com estrelas, parallax, partículas e screen shake
- Economia: **loja** (pulo duplo, upgrades, rastros), **missões diárias**, **presente diário** com sequência, **reviver** por 50 moedas
- Sons sintetizados (WebAudio), progresso salvo em `localStorage`
- Responsivo (desktop e celular), pausa automática ao perder o foco

## Estrutura
`index.html` · `style.css` · `app.js` · `media/` (`sprites.png`, `pipe-sm.png`, `cloud.png`, `ground.jpg` são versões otimizadas dos assets originais)