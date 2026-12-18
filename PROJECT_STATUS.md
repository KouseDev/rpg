## 0.11.1 Beta — Moradas dos Reinos (18/12/2026)
- 40 propriedades com portas acessíveis: Aetheria, Solária e aldeias de exploração. Pressione E junto à porta para consultar o preço, comprar com ouro, descansar ou definir o renascimento em uma residência segura. Y (ou Inventário → Casas) abre as propriedades pessoais. O mapa completo destaca imóveis em amarelo e os próprios em verde. A compra é exclusiva por mundo e persiste inclusive quando o proprietário está offline. O solo tem save separado.
- Propriedades são residências fechadas com serviços na porta; interiores mobiliáveis e visitas privadas ficam para uma etapa futura. Os salões públicos continuam acessíveis.
- Casas substituídas por módulos coerentes, telhados unidos aos corpos, fundações e colisores retangulares com a mesma dimensão e rotação do modelo. Correção de normalização de modelos importados e eixo do banco; ornamentação pequena atravessável. Água rasa atravessável, pedras da margem assentadas; lava continua sólida.
- E sem alvo não exibe avisos. Compra, descanso, renascimento e acesso ao andar conferidos no servidor; temporada 0.11.0 permanece arquivada e o procedimento automático de reset foi removido da inicialização. Nenhum novo reset.
- Testes de geometria, UI, compra simultânea/exclusiva, persistência offline e reinício do servidor. Playtest visual em GPU e Render ainda necessário.

## 0.11.0 Beta — Sete Reinos (18/12/2026)
- Expansão a sete andares: Thalor (bosque), Nharis (necrópole) e Nocthar (céus de gelo). 218 pontos de spawn, 38 variantes, 88 missões, nível 85. Primeira ilha povoada exclusivamente por javalis, lobos e slimes, incluindo variantes de elite e seu chefe. As outras ilhas têm espécies e faixas de dificuldade próprias.
- Novas armas dos sete estilos, armaduras, materiais, forjas, mercados, refúgios, portais, missões e três chefes. O dragão de Nocthar usa o modelo fornecido, otimizado e articulado; o dragão de Vesper permanece em seu próprio andar, com área de batalha nivelada e correção vertical. Cada participante ainda conquista o andar individualmente.
- Conjuração: confirmação/recusa de artes com sequência, liberação após resposta perdida, tolerância de mira arcana, pulsos em 360 graus e feedback visual; custo e recarga continuam validados no servidor. HUD compacto, minimapa no canto original, decoração pequena e fogueiras atravessáveis; spawns com distância de segurança.
- Aparência secreta desbloqueada apenas após encontro local com um NPC escondido; contrato único, recompensa exclusiva e sem repetição. O modelo fornecido é um busto incompleto, adaptado ao esqueleto e às roupas/armas do personagem. Cinco equipamentos de mestre são exclusivos do próprio mestre autenticado; excluídos de lojas, drops e recompensas.
- Temporada nova: reset único e transacional na instância de produção do Render, com backup de progresso, mana e recargas no mesmo documento persistente. Nome/senha/código de mundo não são apagados. Saves solo permanecem independentes. O cliente web e o servidor exigem a versão 0.11.0; recarregue o navegador. Não há novo EXE nesta entrega.
- 115 testes automatizados aprovados antes da publicação; animações novas são procedurais e a sessão GPU/multijogador em computadores reais ainda deve ser validada.

## 0.10.0 Beta — Ascensão de Vesper (18/12/2026)
- Oito novos modelos texturizados, otimizados e animados proceduralmente, para 20 variantes de criaturas nos quatro andares. Vhaldrak, o dragão de Vesper, é o novo chefe do quarto andar; os IDs e conquistas anteriores continuam válidos. Veja ASSET_PROVENANCE.md.
- Chefes têm padrões distintos, com áreas de perigo visíveis, investidas, varreduras, ondas, anéis e sopro direcional. A validação de colisão/dano e o crédito por participação continuam no servidor; aparar um golpe não cancela a área para outros jogadores.
- Dez novos contratos (69 missões ao todo), novo troféu Escama de Vhaldrak; progressão de especialização Valor, Bastião e Espírito. A cada cinco níveis, um ponto de talento, até cinco níveis por ramo; alocação e redefinição na zona segura, no inventário. Pontos são calculados a partir do nível existente sem resetar personagens.
- Capa com cena original, retratos de criaturas no bestiário e no alvo, HUD reorganizado, contraste e indicadores atualizados; círculos de arena sem novas barreiras. Modelos reaproveitados via cache e descartados visualmente fora do alcance; fallback simplificado para máquinas fracas, sem dependência de CDN.
- Nenhum reset de contas, itens, níveis, ouro ou conquistas; quatro andares já existentes. Não foi gerado novo EXE nesta entrega web. Os novos modelos têm animações procedurais, não clipes autorais completos. A renderização em GPU, desempenho em PCs dos amigos e ajuste fino do combate em partida real exigem playtest.

## 0.9.1 Beta — Aliança Arcana
- Sete estilos e 28 artes originais: teclas 1–4 equipadas automaticamente conforme a arma, requisito de nível, mana/stamina e recarga por slot. Maestria de cada estilo (rank 1–10) sobe com abates válidos, preservada no save; bônus de até 9% de potência de ataque/cura. A maestria corresponde ao último estilo com contribuição válida no encontro; sem XP por PvP ou por repetir recompensa de monstros.
- Mago: Orbe Ígneo, Pulso Glacial (lentidão de marcha de 30% por 3 s; chefes 12% por 1,95 s), Relâmpagos da Tempestade (até 3 alvos), Nova Astral (até 5). Efeitos de projéteis, descargas e explosões limitados ao alcance validado pelo servidor.
- Curandeiro: cinco cetros originais progressivos; Cetro da Alvorada a 35 ouro com Kael (Nv. 1). J luz sagrada ofensiva, R cura rápida automática do aliado com menor porcentagem de vida no alcance, 1 Luz Restauradora (Nv. 2), 2 Onda de Renovação (Nv. 8), 3 Santuário de Âmbar (Nv. 14), 4 Graça da Aurora (Nv. 25). Pode curar a si mesmo e combater solo; cura limitada a 40% do máximo do destinatário por aplicação, respeita distância, linha de visão, andar e zonas de segurança. Santuário absorve até 55% de cada golpe de criatura até gastar 32% da vida máxima em proteção ou expirar após 7 s; não reduz dano PvP. Não há ressurreição por magia.
- Grupo temporário de até cinco pessoas no mesmo mundo: Esc > Grupo de aventura; líder convida, amigo aceita em 30 s. Membros não causam dano entre si; fora do grupo, PvP continua ativo fora de refúgios. O líder pode convidar outros; sua saída/desconexão dissolve o grupo, a saída dos demais não dissolve um grupo com pelo menos dois membros. Sem transferência automática de grupo entre sessões. Cura e barreiras só afetam o próprio jogador ou membros do grupo presentes no alcance.
- Curandeiro pode receber recompensa e conquistar o andar se reparar dano real recente de uma criatura sofrido por um companheiro participante daquele encontro, ou se sua barreira mitigar dano dessa criatura em um companheiro participante; continua necessário estar no andar e perto do encontro. Curar vida faltante de save/PvP, cura excedente ou ficar assistindo não concede progresso. Sem duplicação de recompensa; crédito invalida no retorno/renascimento do monstro.
- Elixir de mana à venda com comerciantes/boticária por 20 ouro, tecla T (ou inventário), recupera 38% da capacidade; 12 s de recarga persistente. Mana, cooldowns e maestria validados no servidor; HUD indica alvo de cura, quatro artes, maestria, mana e proteção. Visuais originais leves, sem luzes extras, máximo de 18 efeitos e malhas já autorizadas preservadas.
- Saves, contas, ouro, XP, itens e andares anteriores preservados; sem reset. Cliente 0.9.1 necessário online. Sem novo EXE. Balanceamento em sessão real com amigos e GPU permanece pendente.

## 0.9.0 Beta — Artes de Combate e Arcana
- Corrige especificamente o fio das espadas: a malha gira 90° no eixo do cabo sem torcer a mão. A posição das pontas fica mais vertical e à frente; ambas as espadas duplas, montantes, adagas, armas simples e opções locais importadas recebem o ajuste. Arco, escudo, cajado e ferramentas mantêm seus eixos próprios.
- Doze artes originais, duas por cada um dos seis estilos. Teclas **1 e 2**, desbloqueio automático por nível e arma equipada; indicadores de nível, custo e recarga no HUD e detalhes no inventário. J, R, guarda, esquiva, pulo e poções foram preservados.
- Mago é o sexto estilo: equipe um dos cinco cajados (Salgueiro, Bruma, Ametista, Aurora, Crepúsculo). Salgueiro custa 35 ouro no Kael, nível 1. Ataques J/R usam mana (Faísca/Raio Arcano); 1 Orbe Ígneo (Nv. 2); 2 Pulso Glacial (Nv. 8), até três alvos. Mana máxima 80 + 4 por nível ganho, regeneração 8/s fora da zona segura e 18/s no refúgio, após a conjuração. Um feitiço por ação, sem dano de contato contínuo.
- As artes usam stamina ou mana, preparação, alcance, direção, colisão, recuperação e recarga definidos/validados no servidor. Projéteis acertam o primeiro corpo válido; feitiços e artes respeitam fogo amigo fora da zona segura, limite de dano PvP e os requisitos de participação dos chefes. Recargas por slot compartilhadas entre estilos, persistentes pelo prazo restante; trocar armas ou reconectar não as reseta. Mana e recargas salvas junto ao personagem, com valores padrão seguros para saves legados. Modo solo continua separado.
- Efeitos originais limitados a 18 simultâneos, sem luzes extras e com geometria simplificada no modo Muito leve. Cajados e conjuração usam a mesma mão articulada, sem novos assets externos. NPCs e conquistas existentes mantidos.
- Nesta primeira etapa, as artes têm um único acerto validado, mesmo para as lâminas duplas; ainda não há árvore de maestria, cura em grupo, debuffs elementais, teleporte de ataque ou sequência multiacerto. Valores e visuais exigem balanceamento/playtest com amigos. Não foi gerado novo EXE; servidores e clientes web antigos precisam atualizar. Nenhum reset de personagem.

## 0.8.5 Beta — Ofícios e Empunhaduras
- Os 12 NPCs de comércio e contratos agora têm postos de trabalho fixos, sem passeios de vaivém: Lyra e Noah no Salão da Vigília; Orin no balcão da estalagem; Kael dentro da forja; Mira na boticária; Selene, Aren, Darian, Helia, Ravi, Nyra e Bram em seus postos dos andares superiores.
- Ferreiros usam martelo preso à mão e golpeiam a bigorna; escrivães e boticária trabalham em suas bancadas, com movimentos de tronco e mãos sem deslocamento de pés. Moradores decorativos ficam próximos a instalações em vez de percorrer trajetos repetidos.
- Novos postos têm mobiliário e pilares com colisores do tamanho real, telhados sem barreiras e caminhos de aproximação. Mapa, objetivos, interação e servidor usam as mesmas coordenadas. Interação em salão exige estar dentro dele.
- Empunhaduras de todas as classes usam punhos e eixos coerentes: espadas simples e duplas apontam em diagonal à frente, montante recebe a segunda mão no cabo, guarda e arco preservam a orientação dos punhos. O aventureiro texturizado usa punhos articulados no lugar das mãos abertas originais.
- Saves, níveis, XP, ouro, missões e aprimoramentos preservados; cliente 0.8.5 necessário no online por causa das novas posições/colisões dos serviços. Recarregue a página com Ctrl+F5. Sem publicação de novos modelos privados.
- Verificação isolada dos modelos em duas poses no Blender; navegador Chromium não contém executável de renderização completo neste ambiente, então o playtest completo na cidade continua pendente.

## 0.8.4 Beta — Forjas e Horizontes
- Forja dos quatro reinos: aprimoramentos persistentes de +1 a +5, custos crescentes de ouro e materiais, bônus de ataque/defesa por equipamento, nível e armeiro adequados. Operação validada pelo servidor, sem falha aleatória e sem cobrança duplicada pela repetição de um pedido antigo.
- Doze novos contratos repetíveis em todos os andares (59 no total), com caça, entrega de materiais e exploração de locais existentes.
- Ciclo visual dia/noite de 30 minutos baseado no relógio, cores de iluminação e névoa por bioma, amanhecer, entardecer, estrelas, lua e aurora de Lúmina. Sem penalidades de visibilidade ou combate por horário.
- Silhuetas e ornamentos originais diferenciados de criaturas regionais e chefes; pernas usam deslocamento real, gosmas mudam de forma ao preparar o ataque. Preset leve oculta detalhes opcionais. Modelos já autorizados mantidos.
- Modelos distantes descarregados após 20 segundos fora do alcance de renderização, sem interferir no estado dos monstros, e reconstrução do HUD de grupo evitada quando os dados exibidos não mudam.
- Saves, progresso anterior e protocolo compatível com clientes 0.8.0–0.8.3; o HUD dos clientes antigos não conhece as forjas. Não é necessária nova migração destrutiva.
- Game Development Studio analisado: CLI game-dev não está instalada neste ambiente. Não houve uso de créditos ou novas publicações de assets privados. Shader do céu compilado e rasterizado isoladamente em Mesa llvmpipe; falta validar a cena completa em browser/GPU e medir FPS em hardware real.

## 0.8.3 Beta — Guarda em Movimento
- Caminhada em defesa separa pernas e tronco: marcha direcional pelo deslocamento real, com passos curtos à frente, atrás, aos lados e diagonais, sem mudar a direção da guarda nem balançar os braços.
- O mesmo ajuste vale para o personagem local e para os avatares remotos interpolados. Parar ou pular interrompe os passos em guarda.
- Nenhuma mudança de regras de dano, escudo, velocidade, stamina ou saves. Clientes 0.8.2 continuam compatíveis, mas devem recarregar o jogo para corrigir a animação.

# 0.8.2 Beta — Movimento e Vigor

Ornamentos pequenos atravessáveis, cobertura de pele nos trajes, transições de marcha e stamina +5 por nível. Compatibilidade com clientes recentes e saves existentes. Playtest visual com GPU e vários jogadores ainda necessário.

# 0.8.0 Beta Renascimento

Reset cloud idempotente com credenciais preservadas e backup do progresso. Modelos masculinos/femininos de traje real, personalização, duas lâminas privadas calibradas, 41 clipes, HUD remodelado e 78 testes automatizados aprovados. Validação Windows e playtest em grupo seguem pendentes.

# Estado do projeto

Versão proposta: 0.7.8 Beta Mestre de Jogo, base 0.7.7.

- Escudo: a pose temporária de defesa é restaurada antes de cada animação; braço e soquete deixam de acumular rotações. A face fica vertical no repouso e virada à frente na guarda, inclusive para jogadores remotos.
- Painel privado Mestre de jogo: adicionar ouro, definir nível de 1 a 50 e adquirir qualquer arma/armadura existente. Operações apenas no próprio personagem em zonas seguras e gravadas pelo servidor.
- Permissões desativadas por padrão: configure nome do dono e uma chave privada no host. Autenticação de sessão separada, limite de tentativas, bloqueio manual e desconexão revogam o acesso. Sem segredo no cliente, no banco ou no Git.
- Saves, níveis, inventário e conquistas dos demais jogadores preservados. Todos precisam atualizar o executável/protocolo para 0.7.8.


- Acesso à forja do Kael e à taverna sem colisores obsoletos; câmera com consulta de colisão única por raio e iluminação interna estável.
- Telhados, empenas, torres e fundações corrigidos; casas importadas assentadas como unidades completas em terreno irregular.
- NPCs viram antes de caminhar, com marcha baseada em deslocamento e eixo anatômico dos modelos importados.
- 161 spawns preservados com espaçamento mínimo de 14 m (24 m dos chefes); renascimento espera a área ficar livre, seguido de alguns segundos de graça. Iniciantes enfrentam até um perseguidor regular por vez, e demais jogadores até dois; ataques comuns se alternam.
- Saves e conquistas individuais preservados; atualização de protocolo 0.7.7 requer o mesmo EXE para todos.


Arco por carga e soltura, escudo frontal, poses de arma por IK, entrega do golpe independente do quadro, movimento curto e recuperação de colisão. Conquista individual por contribuição real ao chefe, migração dos acessos de personagens antigos. Testes automatizados; validação visual Windows e playtest cloud em grupo pendentes.

Persistência Supabase opcional e configuração Render, com RLS e snapshot revisado, retry e restauração após reinício. Protocolo 0.7.4 mantido. Schema remoto criado; deploy Render confirmado pelo log do proprietário; dois personagens gravados em mundos distintos. Cliente Cloud com endereço predefinido, convite exato e retry; teste de entrada via navegador remoto limitado pela ausência de WebGL. Assets privados não entram no Git; o executável 0.7.4 continua recomendado para a apresentação completa.

Modo Muito leve para hardware limitado, terrenos em tiles, inimigos sob demanda, agrupamento de cenário, culling, resolução e limite de FPS locais, animações cosméticas dispensáveis e assets detalhados carregados sob demanda. Nenhum conteúdo jogável removido; qualidade visual reduzida deliberadamente no preset Muito leve.

HUD reorganizado em áreas responsivas sem sobreposições fixas. Controlador único de telas, foco e atalhos, abas de inventário, categorias de NPC, áreas roláveis para atlas e diário. Regras de combate, mundos e saves preservados.

Quatro andares enriquecidos: 740 posições de cenário, 14 vilas/entrepostos/acampamentos/santuários, 8 bacias, 31 moradores ambientais e oito contratos adicionais (47 missões totais). Colisão e posição determinísticas; refúgios e caminhos existentes mantidos, inclusive saves. Moradores são animação local; residências novas fechadas, bacias sem natação. Vegetação local instanciada e redução de polígonos das casas existentes. Testes reais de navegador em software e WebSocket; playtest Windows e validação de licenças antes de distribuição pública pendentes.

Cinco estilos e 17 armas adicionais (41 equipamentos no total), progressão por equipamento, mira de arqueiro, classe lendária de duas lâminas, modelo Viajante 3D, criaturas e casas melhoradas. Estilos são inferidos do equipamento autoritativo e não enviados como dano pelo cliente. Playtest nativo Windows ainda pendente; animações customizadas procedurais e retargetadas não são captura de movimento específica para cada arma.

Expansão: 4 andares completos no sentido de áreas de caça, missões, refúgios e chefe; 161 spawns em 26 tipos, 39 missões na 0.7.0, 12 NPCs, 24 equipamentos inicialmente, nível máximo 50. Sobre a arquitetura funcional anterior, adiciona Solária (cidade e palácio sólidos) e Vesper, ampliação de Lúmina, novas rotas, coleta/entrega consumível, exploração por checkpoints, repetição com prêmio reduzido, mapa e diário com rastreamento. Conquistas por mundo e recompensas validadas pelo servidor; naquela versão, nenhum banco remoto foi criado. Requer teste de equilíbrio, colisões específicas e sessão Windows com amigos.

Hotfix de teste em grupo: morte imutável, recompensa uma vez por nascimento, retorno sem cura incremental, desvio de colisor e recuperação de monstros bloqueados. Regras compartilhadas, casos de regressão no solo e servidor. Saves mantidos sem correção retroativa de XP/ouro.

Polimento audiovisual e multiplayer de testes: bestiário (10 espécies presentes e 30 artes de arquivo), 7 clipes de retrato animado, 107 sons recodificados, volume, HUD, ambiente e telegráficos de ataque. Convite preenchendo o mundo, Quick Tunnel opcional com cloudflared instalado separadamente, ping, lista de aliados, heartbeat, recuperação de conexão e testes. Mantém 0.6.0 como base jogável. O túnel real e o EXE Windows exigem teste no PC do anfitrião.

Placas de edifícios agora são painéis físicos presos à fachada sob as telhas. Telhados com UVs próprias nas águas, empenas e vigas; sombras de maior resolução no modo Alta.

Primeira conquista entre andares: Arauto de Âmbar Nv. 18, com fúria aos 50% de vida, libera o portal por código de mundo (persistido no servidor). Jardins de Lúmina têm terreno próprio, refúgio, 16 spawns em três espécies, dois equipamentos adicionais, minimapa e retorno. Solo e multiplayer mantêm progresso separado. O primeiro mapa e seus 44 spawns são preservados. A validação de movimento proíbe atravessar a separação dos andares sem portal. A nova arma usa o mesmo modelo calibrado de longsword com acabamento azulado.

Correção visual: cinco modelos de espadas com pivôs próprios, pontas Orc corrigidas, cabo encaixado na mão direita com dedos curvados. A troca funciona em jogadores locais e remotos, inclusive carregamento tardio e fallback. Combate e saves inalterados; a claymore ainda usa as animações de uma mão.

Cidadela modular original substitui o diorama: nove casas do arquivo fornecido com materiais gerados, três interiores transitáveis, praça circular em quatro níveis, muralhas e torres, três portões. Dimensões das paredes, portas, móveis e degraus compartilhadas com servidor. Mantém física do terreno, raio 300, 44 spawns, seis espécies, seis missões e todas as regras, saves e controles.

Avatares com braços e pernas contínuos e rig de dois ossos ponderados por membro; novos cabelos, tecido, acessórios, botas e detalhes para Orin e Kael. Mantém animações retargetadas UAL1/2, trecho MCO e modelo de Lyra. As malhas externas e dados de animação estão no build privado, não no Git. Materiais originais embutidos no GLB da casa; STL não utilizados. Verifique as licenças dos assets antes de redistribuir.

Limitações: residências fechadas, interiores térreos, não há física volumétrica nem exploração de andares sobrepostos. Modelos ainda estilizados. Teste nativo Windows e balanceamento com amigos pendentes.

Próximo: playtest dos quatro andares, balanceamento e estabilização, habilidades, maestria, party formal, crafting, dungeon instanciada e armazenamento opcional em nuvem.

## 0.8.1 — Passos e Travessias
Revisão focada no navegador Render: avatar original padrão, roupas CC0 e clipes leves hospedados; marcha com apoio de pé calculado pelo deslocamento; correções da ponte sul e validação de passos no servidor. Sem reset adicional.
