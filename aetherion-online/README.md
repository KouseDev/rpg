# Aetherion Online — 0.6.0 | Além da Vigília

RPG de ação 3D cooperativo para um grupo de amigos, com mundo persistente por código, combate em tempo real e progressão individual. O projeto usa Node.js, WebSocket e Three.js (o servidor entrega a versão fixa 0.128.0, sem depender de CDN durante o jogo online).

## Executável de testes (Windows x64)

A distribuição portátil inclui Node.js, Three.js, servidor e código do jogo. Extraia o ZIP, execute `Aetherion-Online-0.6.0-win-x64.exe` e aguarde a abertura da janela do jogo no Edge/Chrome (modo aplicativo) ou navegador padrão. Mantenha a janela de console aberta. Use Esc e Salvar e sair para salvar e encerrar o servidor local. Enter ou Ctrl+C também encerram; o launcher tenta fechar a janela dedicada. Se fechar o console à força, a página detecta a perda do servidor e pede para fechar a janela.

- O servidor abre por padrão a porta 3000. Se ocupada, use `Aetherion-Online-0.6.0-win-x64.exe --port 3001` no terminal.
- Cada amigo usa o executável ou abre a URL compartilhada no navegador. Somente um jogador precisa hospedar; quem usar o executável pode colocar o endereço do anfitrião no campo Servidor de um amigo. Use o código de mundo combinado. Todos devem usar a 0.6.0.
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
| E | Falar com NPC próximo; negociar, realizar missões ou atravessar um portal |
| H | Poção de cura (8 s de recarga) |
| Enter | Chat |
| Esc | Menu |

A cidadela no centro do mapa é segura e recupera vida. O HUD sugere a região adequada ao nível; N = z negativo, L = x positivo. Matar criaturas concede XP, ouro e loot automaticamente; participantes que causaram dano e estão vivos/próximos recebem recompensas individuais. Equipamentos têm nível mínimo. Não existe perda de itens na morte.

## Conteúdo da 0.6.0 — Além da Vigília

- As placas do Salão, Estalagem, Forja e banca agora são painéis físicos fixos, abaixo dos telhados; telhas com UVs por face, fachadas com empenas e vigas, sombras de alta resolução no modo Alta.
- O Arauto de Âmbar (Nv. 18, 1050 HP) espera nas Terras de Âmbar em (204, 170). Ele entra em fúria com metade da vida, preparando ataques mais rápidos; o HUD e um aviso visual sinalizam o perigo. Recomenda-se combater em grupo, com equipamento adequado.
- A derrota do Arauto desbloqueia o segundo andar para o código de mundo inteiro e é gravada no servidor. Volte ao portal em frente ao Salão da Vigília (0, -20) e pressione E. O portal é validado por proximidade no servidor, não aceita teleporte por movimento ou mensagens de progresso do cliente. Novos amigos no mesmo mundo também podem viajar.
- Jardins de Lúmina: novo disco jogável de raio 88, refúgio seguro, vegetação cristalina, minimapa, três famílias de inimigos (níveis 18, 20 e 22; 16 spawns) e dois equipamentos avançados. O portal de retorno fica no refúgio. As coordenadas internas estão separadas do primeiro andar, não são uma reprodução de um mundo existente.
- A lâmina de Lúmina (Nv.18) reutiliza a malha de longsword calibrada com acabamento azulado; a Couraça de Ametista (Nv.20) é uma variação visual da armadura. Ambos podem ser comprados de Kael ou obtidos no segundo andar, respeitando requisitos de nível.
- Mundo original com os 44 spawns, toda a cidade, seis missões, controles, inventário e saves preservados. Em solo, o progresso do portal é armazenado separadamente. Ao morrer em qualquer andar você retorna a Aetheria sem perder itens.
- O primeiro andar ganhou a conquista e o segundo é uma zona explorável inicial; ainda não há terceiro andar, dungeon instanciada, novas missões próprias do segundo andar ou party formal. A fase de fúria é uma variação do combate existente, não um chefe com dezenas de padrões.

## Conteúdo da 0.5.6 — Empunhaduras da Vigília

- Pivôs individuais medidos nos cabos de cinco modelos de espada; lâminas Orc corrigidas de -X para +Y. Longsword e claymore com centro no cabo, não na caixa delimitadora.
- Mão direita com quatro dedos curvados em torno do cabo, mesmo ponto de encaixe em todos os clipes. Preserva as quatro armas equipáveis e suas estatísticas, posições e animações de combate. A claymore ainda usa o conjunto de animações de uma mão.
- Trocas de armas, clonagem de avatares online e fallback de assets sem adicionar armas duplicadas. Cidade, colisões, mundo, saves, aparência e NPCs mantidos.
- Modelo de aventureiro experimental do fal permanece separado, sem alteração dos personagens personalizáveis atuais.

## Conteúdo da 0.5.5 — Reino de Aetheria

- Substitui o diorama por uma cidade modular original em escala jogável: nove residências, muralhas e torres, três portões, ruas de pedra e praça do cristal. O terreno externo preserva raio 300 e 44 spawns.
- A casa medieval fornecida recebeu sete materiais com texturas originais processuais embutidas no GLB, incluindo três variações de telhado. Os formatos duplicados e os STL de bases de mansão não foram usados.
- Salão da Vigília, Estalagem da Lua e Forja de Kael têm entradas e interiores acessíveis. Dimensões de paredes, vãos, mobília e alturas dos quatro degraus da praça são compartilhadas entre renderizador e servidor em `public/city.js`, sem projeção aproximada do diorama. As casas residenciais permanecem fechadas; ainda não há múltiplos andares nem habilidade de escalada.
- Avatares personalizáveis com braços e pernas de malha contínua, pesos de deformação para cotovelos e joelhos, cabelos, botas, roupa, acessórios e diferenciação dos dois NPCs procedurais. Mantém clipes e modelos importados da 0.5.3. Os personagens continuam estilizados.
- Saves, combate, missões, níveis, inventário, comércio e world codes preservados. Testes de rotas, portas, móveis e rede.

### Importar a nova cidade (Blender 4.x)

```bash
blender -b -P scripts/import-houses.py -- /pasta/com/Medieval_Small_House.blend
blender -b -P scripts/import-assets.py -- /pasta/dos/zips
```

O primeiro script não altera o .blend original; exporta a casa com materiais procedurais em `public/assets/city-houses.glb`. O segundo importa NPC, monstros e armas existentes. Use os importadores medievais e movimento abaixo para os demais assets. As malhas vindas de terceiros não são publicadas no Git. Confirme as permissões antes de redistribuir.

## Conteúdo da 0.5.4 — Escadas da Cidadela

- Piso de navegação compartilhado extraído da malha da cidade em células de 20 cm com alturas em intervalos de 5 cm. A rasterização identifica faces caminháveis, espaço para o corpo e caminhos conectados ao terreno; paredes e pedestais continuam obstáculos.
- Altura do piso separada do terreno visual: escadas, patamares, praça do cristal e varandas acessíveis elevam o personagem sem deformar o cenário. Transição de degraus suavizada, raio de passagem do avatar de 30 cm e validação do mesmo piso no servidor.
- Removidos dois bonecos decorativos que bloqueavam a escada sul do cristal e afastado um poste do acesso à varanda. Três saídas, ponte, missões, mapa e progressão preservados.
- Saves em pontos elevados restauram a altura correta e teletransportes de correção zeram a queda. Testes de escadas, varanda, pedestais, portas e sincronização entre dois clientes.
- É uma navegação de camada única (2,5D), não física volumétrica completa. Não é possível explorar telhados, interiores fechados ou múltiplos andares sobrepostos no mesmo ponto; alguns trechos muito estreitos podem permanecer bloqueados.

## Conteúdo da 0.5.3 — Caminhos da Vigília

- Raio do mapa passa de 240 a 300 (56,25% de área adicional), com 44 pontos de aparecimento de seis espécies, os mesmos níveis, seis missões, inventário, comércio e saves.
- Terreno e distribuição de árvores, rochas, estruturas e obstáculos compartilhados de forma determinística por cliente e servidor. Movimento varrido, não apenas posição final; colisões de paredes, árvores, rochas, portões abertos, corrimãos, banca e exposição de armas. Recoloca saves antigos que estejam dentro de algum obstáculo.
- Cidadela limpa de pedras baixas e componentes suspensos; caminhos em pedra acompanhando o solo, praça, três portões físicos com placas e letras no minimapa, banca de provisões e novos postos nas regiões distantes.
- Onze modelos do pacote Medieval Kingdom FBX Part 2 convertidos para GLB otimizado (arquitetura, torres, equipamento e armas); materiais de facção Royal Blue. Portões e estruturas são posicionados por código, não por diorama. O jogador mantém o avatar personalizável; lâminas alinhadas pelo eixo e centro da empunhadura.
- Clipes UAL1 e UAL2 de Quaternius (CC0) adaptados para os pivôs do avatar e para o rig original de Lyra; marcha, corrida, parada, defesa, salto, ataque, esquiva e NPCs vivos. Ataque pesado usa um trecho in-place do combo MCO. Física, dano e tempo de combate continuam determinados pelas regras do jogo.
- Vegetação mais suave, cores/texturas, visibilidade por distância dos monstros e placas de NPC menores. As malhas dos monstros enviados anteriormente continuam com rig procedural; não foram fornecidas animações específicas para eles.

### Importar os assets autorizados da 0.5.3

Use import-assets.py acima para gerar elfa, monstros e armas Orc; depois:

```bash
blender -b -P scripts/import-medieval.py -- /pasta/dos/zips
python scripts/prepare-motion.py /pasta/dos/zips
blender -b -P scripts/prepare-mco.py -- /pasta/dos/zips
```

O script de movimento requer NumPy/SciPy. Os arquivos .blend do catálogo e demonstrações indicam Blender 5.3, incompatível com Blender 4.3 disponível na preparação; o FBX Pack Part 2 e texturas bônus foram usados em seu lugar. O manifesto foi consultado para escalas. O build privado inclui os arquivos convertidos, sem publicar as malhas no Git. UAL é CC0; licenças dos demais modelos e MCO precisam ser verificadas antes da redistribuição.

## Conteúdo da 0.5.2 — Cidadela de Aetheria

- A cidadela não é mais um castelo flutuante: reaproveita as construções do diorama ao nível do terreno, com praça, ruas, pátios, três saídas, ponte e colisões compartilhadas pelo servidor e cliente. A área urbana é segura e possui minimapa ampliado. Interiores de prédios e plataformas superiores ainda não são exploráveis.
- Lyra usa o modelo de elfa importado; Orin e Kael permanecem humanoides procedurais. As armas importadas aparecem no equipamento e na exposição de Kael.
- O Wendigo da Geada e o Devorador Ancestral usam as novas malhas texturizadas, com rig e animações procedurais de movimento e combate. Seus IDs anteriores (direwolf e guardian) são preservados em saves e missões.
- Mantém mapa de raio 240, 33 spawns em seis espécies, seis missões, personalização de personagem, comércio, equipamentos e saída segura da versão anterior. Spawns próximos foram recolocados fora da cidadela.
- Os arquivos externos não têm licença informada; confirme autorização antes de redistribuir. O código mantém visuais de reserva e não depende desses arquivos para funcionar.

### Importação histórica do diorama (somente na branch 0.5.4 ou anterior)

Com os cinco ZIPs originais numa mesma pasta, Blender 4.x e Python/Pillow/NumPy instalados:

```bash
python scripts/prepare-city.py /pasta/skycastle.zip /tmp/aetherion-city
blender -b -P scripts/import-assets.py -- /pasta /tmp/aetherion-city
npm test
```

Na versão 0.5.4, o primeiro script também chama prepare-city-navigation.py e atualiza as grades de colisão e alturas em public/city.js. Os importadores de diorama são históricos e não modificam a cidade modular da 0.5.5. Não publique assets de licença desconhecida.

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

Não há migração reversa garantida depois de jogar na 0.5.5: mantenha backup da versão anterior. Saves 0.4.0 são importados com as missões iniciadas em branco. O modo solo continua separado; mudar navegador, perfil ou porta muda a origem do armazenamento local.

## Testes

```bash
npm test
```

Testes de regras, autenticação/migração, combate via WebSocket, recompensas, equipar, isolamento de mundos, reinício, restauração, missões, comércio, distância de NPC, derrota do Arauto, desbloqueio por mundo e viagem entre andares. Com servidor rodando, `node tests/seguranca.js 3000` exercita as validações da versão anterior (usar um DATA_FILE de testes).

## Limitações

A posição continua enviada pelo cliente e validada com limites básicos; não é anti-cheat completo. A IA usa uma máquina de estados compartilhada com parâmetros por criatura, sem navegação avançada. A capacidade de 20 jogadores por mundo é configurada, não testada sob carga real. O comércio inicial usa ouro e materiais; ainda não há crafting, party ou dungeon instanciada; existe um chefe de campo com dois ritmos de ataque. Equipar armas altera a malha ou a aparência da lâmina; armaduras têm visual e cor distintos no avatar. Os avatares usam malha estilizada com deformação por pesos, não modelos humanos realistas. As residências fechadas não são acessíveis; três edifícios públicos são transitáveis no térreo. O balanceamento é inicial e será ajustado em partidas reais.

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

Resultado em `dist/` (fora do Git). O builder gera o blob SEA, inclui HTML, regras, mundo, Three.js, GLTFLoader, clipes retargetados e GLBs opcionais e injeta no PE do Node. A assinatura do runtime original é removida porque o binário é modificado. A distribuição privada de testes inclui as licenças das dependências. Um pacote Linux gerado pelo mesmo método foi executado e conferido; a execução nativa do .exe no Windows ainda requer teste do grupo.
