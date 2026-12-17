# Aetherion Online — 0.4.0 | O despertar

RPG de ação 3D cooperativo para um grupo de amigos, com mundo persistente por código, combate em tempo real e progressão individual. O projeto usa Node.js, WebSocket e Three.js (o servidor entrega a versão fixa 0.128.0, sem depender de CDN durante o jogo online).

## Rodar no Codespaces ou no computador

Na pasta `aetherion-online`:

```bash
npm ci
npm start
```

Abra http://localhost:3000 (no Codespaces, use a aba Ports e abra a porta 3000). Informe personagem, senha de 4–64 caracteres e código do mundo. Todos que usam o mesmo código jogam juntos; um personagem pertence ao seu mundo. Não use senhas de outros serviços.

Para amigos de fora da sua rede, use uma instância compartilhada com HTTPS e WebSocket, por exemplo um túnel para o seu servidor, ou hospedagem persistente. Um Codespace pode ser usado para testes, mas não é um servidor de jogo permanente. Não publique o banco de personagens.

## Controles

| Controle | Ação |
|---|---|
| WASD / Shift / Espaço | Mover / correr / pular |
| Mouse | Câmera (arraste se não houver pointer lock) |
| Clique esquerdo ou J | Combo leve |
| R | Golpe pesado |
| Clique direito ou L | Bloqueio e parry |
| Q | Esquiva |
| I | Inventário e equipamentos |
| H | Poção de cura (8 s de recarga) |
| Enter | Chat |
| Esc | Menu |

O acampamento no centro do mapa é seguro e recupera vida. O HUD sugere a região adequada ao nível; N = z negativo, L = x positivo. Matar criaturas concede XP, ouro e loot automaticamente; participantes que causaram dano e estão vivos/próximos recebem recompensas individuais. Equipamentos têm nível mínimo. Não existe perda de itens na morte.

## Conteúdo da 0.4.0

- Até o nível 30, com aumento automático de vida, poder e defesa.
- 17 spawns: javalis (Campos de Valen), gotas musgosas (Brejo de Lúmen), lobos (Floresta de Eldryn) e sentinelas de pedra (Ruínas do Eclipse).
- Armas, armaduras, poções e materiais com raridades e chances de drop. Equipamentos não empilham; materiais e poções empilham.
- Inventário, ouro, equipamento e HP persistentes; saves antigos de 0.3 recebem o perfil inicial sem perder o login e a posição.
- Modo solo explícito, com save local independente. Ao abrir diretamente o HTML (file://), o modo solo precisa de internet para baixar Three.js; a forma recomendada é iniciar o servidor.

## Dados e backup

`PORT` é opcional (3000). `DATA_FILE` seleciona o arquivo de dados (padrão: `data/chars.json`). O servidor salva recompensas/equipamentos imediatamente, periodicamente a cada 20 s, ao desconectar e no desligamento normal. Senhas são derivadas com scrypt e salt. Antes de atualizar, pare o servidor e faça uma cópia de `data/chars.json` fora do Git. O diretório `data/` não deve ser publicado.

Não há migração reversa garantida depois de jogar na 0.4.0: mantenha backup da 0.3.0. Salvos novos são compatíveis com o formato base, mas versões antigas não conhecem os campos de RPG.

## Testes

```bash
npm test
```

Testes de regras, autenticação/migração, combate via WebSocket, recompensas, equipar, isolamento de mundos, reinício e restauração. Com servidor rodando, `node tests/seguranca.js 3000` exercita as validações da versão anterior (usar um DATA_FILE de testes).

## Limitações

A posição continua enviada pelo cliente e validada com limites básicos; não é anti-cheat completo. A IA usa uma máquina de estados compartilhada com parâmetros por criatura, sem navegação avançada. A capacidade de 20 jogadores por mundo é configurada, não testada sob carga real. Materiais e ouro serão usados em comércio/crafting no futuro; ainda não há NPCs, missões formais, party, dungeon ou chefes. Equipar armas altera a cor da lâmina local; armaduras alteram defesa, mas ainda não têm modelos visuais distintos. O balanceamento é inicial e será ajustado em partidas reais.
