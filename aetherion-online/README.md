# Aetherion Online — 0.5.2 | Cidadela de Aetheria

RPG de ação 3D cooperativo para um grupo de amigos, com mundo persistente por código, combate em tempo real e progressão individual. O projeto usa Node.js, WebSocket e Three.js (o servidor entrega a versão fixa 0.128.0, sem depender de CDN durante o jogo online).

## Executável de testes (Windows x64)

A distribuição portátil inclui Node.js, Three.js, servidor e código do jogo. Extraia o ZIP, execute `Aetherion-Online-0.5.2-win-x64.exe` e aguarde a abertura da janela do jogo no Edge/Chrome (modo aplicativo) ou navegador padrão. Mantenha a janela de console aberta. Use Esc e Salvar e sair para salvar e encerrar o servidor local. Enter ou Ctrl+C também encerram; o launcher tenta fechar a janela dedicada. Se fechar o console à força, a página detecta a perda do servidor e pede para fechar a janela.

- O servidor abre por padrão a porta 3000. Se ocupada, use `Aetherion-Online-0.5.2-win-x64.exe --port 3001` no terminal.
- Cada amigo usa o executável ou abre a URL compartilhada no navegador. Somente um jogador precisa hospedar; quem usar o executável pode colocar o endereço do anfitrião no campo Servidor de um amigo. Use o código de mundo combinado. Todos devem usar a 0.5.2.
- A conexão funciona em LAN ou em rede VPN/servidor HTTPS já configurado. O executável não cria um túnel nem abre as portas do roteador. Não use HTTP não criptografado para enviar credenciais pela internet pública.
- O save do anfitrião fica em `%LOCALAPPDATA%\AetherionOnline\data\chars.json`. Para importar um save 0.4.0, feche o jogo, copie o arquivo de backup para esse caminho e reinicie. Não sobrescreva saves existentes sem fazer backup.
- O executável de teste não tem assinatura digital própria; pode receber avisos do Windows. Não exige instalar Node.js, mas usa Edge/Chrome ou o navegador padrão.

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
| E | Falar com NPC próximo; aceitar/resgatar missão e negociar |
| H | Poção de cura (8 s de recarga) |
| Enter | Chat |
| Esc | Menu |

A cidadela no centro do mapa é seguro e recupera vida. O HUD sugere a região adequada ao nível; N = z negativo, L = x positivo. Matar criaturas concede XP, ouro e loot automaticamente; participantes que causaram dano e estão vivos/próximos recebem recompensas individuais. Equipamentos têm nível mínimo. Não existe perda de itens na morte.

## Conteúdo da 0.5.2 — Cidadela de Aetheria

- A cidadela não é mais um castelo flutuante: reaproveita as construções do diorama ao nível do terreno, com praça, ruas, pátios, três saídas, ponte e colisões compartilhadas pelo servidor e cliente. A área urbana é segura e possui minimapa ampliado. Interiores de prédios e plataformas superiores ainda não são exploráveis.
- Lyra usa o modelo de elfa importado; Orin e Kael permanecem humanoides procedurais. As armas importadas aparecem no equipamento e na exposição de Kael.
- O Wendigo da Geada e o Devorador Ancestral usam as novas malhas texturizadas, com rig e animações procedurais de movimento e combate. Seus IDs anteriores (direwolf e guardian) são preservados em saves e missões.
- Mantém mapa de raio 240, 33 spawns em seis espécies, seis missões, personalização de personagem, comércio, equipamentos e saída segura da versão anterior. Spawns próximos foram recolocados fora da cidadela.
- Os arquivos externos não têm licença informada; confirme autorização antes de redistribuir. O código mantém visuais de reserva e não depende desses arquivos para funcionar.

### Importar os modelos autorizados (opcional, para desenvolvimento)

Com os cinco ZIPs originais numa mesma pasta, Blender 4.x e Python/Pillow instalados:

```bash
python scripts/prepare-city.py /pasta/skycastle.zip /tmp/aetherion-city
blender -b -P scripts/import-assets.py -- /pasta /tmp/aetherion-city
npm test
```

O primeiro script também atualiza a grade de colisão em public/city.js. A versão privada de teste já incorpora todos os cinco GLBs; no Git ficam apenas os scripts, a grade e o código. Não publique assets de licença desconhecida.

## Conteúdo preservado da 0.5.0

- Vila de Aetheria com três NPCs: Lyra (Vigília e missões), Orin (poções e venda de materiais), Kael (armas e armaduras).
- Quatro missões sequenciais de caça. Aceite com Lyra, complete o objetivo e retorne para receber a recompensa única.
- Ouro compra provisões e equipamentos; itens de caça podem ser vendidos. Compras e missões são validadas no servidor por distância, nível, preço e progresso.
- Minimapa, indicador de interação, objetivo ativo, painel visual atualizado e qualidade gráfica ajustável.
- Endereço de servidor externo e distribuição portátil Windows x64.

## Conteúdo preservado da 0.4.0

- Até o nível 30, com aumento automático de vida, poder e defesa.
- 17 spawns originais: javalis (Campos de Valen), gotas musgosas (Brejo de Lúmen), lobos (Floresta de Eldryn) e sentinelas de pedra (Ruínas do Eclipse).
- Armas, armaduras, poções e materiais com raridades e chances de drop. Equipamentos não empilham; materiais e poções empilham.
- Inventário, ouro, equipamento e HP persistentes; saves antigos de 0.3 recebem o perfil inicial sem perder o login e a posição.
- Modo solo explícito, com save local independente. Ao abrir diretamente o HTML (file://), o modo solo precisa de internet para baixar Three.js; a forma recomendada é iniciar o servidor.

## Dados e backup

`PORT` é opcional (3000). `DATA_FILE` seleciona o arquivo de dados (padrão: `data/chars.json`). O servidor salva recompensas/equipamentos imediatamente, periodicamente a cada 20 s, ao desconectar e no desligamento normal. Senhas são derivadas com scrypt e salt. Antes de atualizar, pare o servidor e faça uma cópia de `data/chars.json` fora do Git. O diretório `data/` não deve ser publicado.

Não há migração reversa garantida depois de jogar na 0.5.2: mantenha backup da versão anterior. Saves 0.4.0 são importados com as missões iniciadas em branco. O modo solo continua separado; mudar navegador, perfil ou porta muda a origem do armazenamento local.

## Testes

```bash
npm test
```

Testes de regras, autenticação/migração, combate via WebSocket, recompensas, equipar, isolamento de mundos, reinício, restauração, missões, comércio e distância de NPC. Com servidor rodando, `node tests/seguranca.js 3000` exercita as validações da versão anterior (usar um DATA_FILE de testes).

## Limitações

A posição continua enviada pelo cliente e validada com limites básicos; não é anti-cheat completo. A IA usa uma máquina de estados compartilhada com parâmetros por criatura, sem navegação avançada. A capacidade de 20 jogadores por mundo é configurada, não testada sob carga real. O comércio inicial usa ouro e materiais; ainda não há crafting, party, dungeon ou chefes. Equipar armas altera a cor da lâmina; armaduras têm visual e cor distintos no avatar. Os personagens ainda são modelos estilizados procedurais, não modelos humanos realistas. O balanceamento é inicial e será ajustado em partidas reais.

## Reproduzir o executável

Use Node 24.24.0 x64 (a versão do Node do host deve ser igual à do runtime-alvo), `npm ci` e uma pasta temporária para ferramentas. Em Linux x64:

```bash
mkdir -p /tmp/aeth-build
cd /tmp/aeth-build
npm install esbuild@0.27.2 postject@1.0.0-alpha.6
npm pack node-win-x64@24.24.0
tar xzf node-win-x64-24.24.0.tgz package/bin/node.exe
cd /caminho/para/aetherion-online
AETHERION_BUILD_TOOLS=/tmp/aeth-build npm run build:desktop -- win-x64 /tmp/aeth-build/package/bin/node.exe
```

Resultado em `dist/` (fora do Git). O builder gera o blob SEA, inclui HTML, regras, Three.js, GLTFLoader e o GLB opcional e injeta no PE do Node. A assinatura do runtime original é removida porque o binário é modificado. A distribuição privada de testes inclui as licenças das dependências. Um pacote Linux gerado pelo mesmo método foi executado e conferido; a execução nativa do .exe no Windows ainda requer teste do grupo.
