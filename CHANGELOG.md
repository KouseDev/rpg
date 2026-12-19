# Changelog

## 0.11.3 Beta — O Forasteiro
- **0.11.3** O Forasteiro usa um único tronco articulado, com braçadeiras e postura própria. A aparência jogável mantém as mãos e os encaixes de armas. Missão e progresso preservados.

## 0.11.2 Beta — Correção de renderização
- **0.11.2** Corrigido o travamento com sombras em Thalor, Nharis e Nocthar. Entrada por portal e retorno pelo save usam a mesma configuração de neblina. Sem migração de personagens. Uma pista local com distância, direção, marcador no cenário e no mapa aparece a até 65 m do Forasteiro antes da descoberta.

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

## 0.8.2 Beta — Movimento e Vigor
- Jardineiras, caixotes, vasos, fardos, barris e outros adereços pequenos não bloqueiam jogadores; continuam no mesmo lugar. Muros, casas, árvores e bacias continuam sólidos.
- Camada articulada de pele cobre antebraços expostos dos trajes importados, preservando roupas e mãos. Transições de marcha, comprimento do passo, balanço de braços e rotação do corpo suavizados de acordo com o deslocamento real.
- Stamina máxima de 100 + 5 por nível acima do primeiro (145 no nível 10, 345 no nível 50). A diferença de capacidade é acrescentada ao subir de nível; regeneração, renascimento e HUD respeitam o novo máximo. Aplicável a solo, recompensas de combate/missões e alterações autorizadas de nível.
- Saves preservados; servidor aceita 0.8.0 e 0.8.1 para compatibilidade, mas clientes antigos continuam exibindo até 100 de stamina e têm animações/colisões próprias. Atualize o navegador para os novos ajustes. Sem reset desta versão.

## 0.8.1 Beta — Passos e Travessias
- Cliente web recebe o aventureiro original articulado como opção inicial masculina, quatro conjuntos Quaternius para corpos masculinos/femininos e clipes CC0; recursos compactos hospedados junto ao servidor.
- Marcha com pernas articuladas e apoio calculado pela distância realmente percorrida; animações ausentes usam caminhada procedural em vez de clipe parado, inclusive NPCs e jogadores remotos.
- Ponte sul com altura contínua e travessia em passos pequenos; colisões de corrimão ajustadas, subida de degraus e correções de posição compartilhadas pelo cliente e servidor.
- Mantidos os saves e a possibilidade de conexão do cliente 0.8.0; para receber novos modelos e animações abra o site atualizado.
- Testes de marcha, rotas públicas e entrega HTTP dos ativos 3D.

## 0.8.0 Beta Renascimento
- Reset único de progressão cloud com backup privado, preservando contas.
- Quatro conjuntos de roupas reais articulados para corpos masculinos e femininos; seis penteados, olhos, acessórios, capuz e oito paletas; prévia giratória.
- Duas lâminas fornecidas pelo usuário calibradas nos soquetes das mãos na edição privada.
- 41 clipes no pacote completo, sincronização da fase dos ataques em rede, gestos dos NPCs e poses das criaturas.
- HUD, menus, personalização, visão do grupo e indicadores de pulo revisados.
- 78 testes automatizados aprovados.

## 0.7.8 Beta Mestre de Jogo
- Escudo: a pose temporária de defesa é restaurada antes de cada animação; braço e soquete deixam de acumular rotações. A face fica vertical no repouso e virada à frente na guarda, inclusive para jogadores remotos.
- Painel privado Mestre de jogo: adicionar ouro, definir nível de 1 a 50 e adquirir qualquer arma/armadura existente. Operações apenas no próprio personagem em zonas seguras e gravadas pelo servidor.
- Permissões desativadas por padrão: configure nome do dono e uma chave privada no host. Autenticação de sessão separada, limite de tentativas, bloqueio manual e desconexão revogam o acesso. Sem segredo no cliente, no banco ou no Git.
- Saves, níveis, inventário e conquistas dos demais jogadores preservados. Todos precisam atualizar o executável/protocolo para 0.7.8.

## 0.7.7 Beta Estabilidade
- Acesso à forja do Kael e à taverna sem colisores obsoletos; câmera com consulta de colisão única por raio e iluminação interna estável.
- Telhados, empenas, torres e fundações corrigidos; casas importadas assentadas como unidades completas em terreno irregular.
- NPCs viram antes de caminhar, com marcha baseada em deslocamento e eixo anatômico dos modelos importados.
- 161 spawns preservados com espaçamento mínimo de 14 m (24 m dos chefes); renascimento espera a área ficar livre, seguido de alguns segundos de graça. Iniciantes enfrentam até um perseguidor regular por vez, e demais jogadores até dois; ataques comuns se alternam.
- Saves e conquistas individuais preservados; atualização de protocolo 0.7.7 requer o mesmo EXE para todos.

## 0.7.6 Beta Combate
- Arco: segure J/clique ou R e solte; carga, dano, alcance e alvo decididos pelo servidor, flecha sincronizada e indicador discreto.
- Montante: ambas as mãos ajustadas ao cabo por IK de dois ossos; escudo apontado para frente na guarda, dano frontal bloqueado enquanto houver stamina, flancos vulneráveis.
- Golpes não desaparecem ao perder o quadro ativo; movimento de rede aceita deslizamento curto válido e recupera posições presas.
- Chefes liberam o próximo andar apenas a quem participou perto do combate; acesso anterior de personagens antigos preservado uma vez. Saves individuais persistem no banco existente. Protocolo 0.7.6 exige atualização dos clientes.

## 0.7.5 Beta Cloud — Servidor compartilhado
- Persistência opcional no Supabase via API privada do servidor, com recuperação no boot, revisão condicional, gravações serializadas, retry e flush no desligamento.
- Configuração Render Free e schema com RLS; modo local continua disponível.
- Protocolo 0.7.4 preservado para reutilizar o EXE e os assets privados existentes.
- EXE Cloud inicia com o endereço Render preenchido; convite leva o código exato do mundo. Repetição automática durante o despertar do servidor e mensagem clara quando WebGL não inicia.
- Nova regressão de reinício, autenticação e proteção contra sobrescrita; banco de produção inicia vazio.

## 0.7.4 Beta — Expedição Leve
- Novo preset Muito leve, escala gráfica 50%, limite de FPS configurável, contador real e recomendação inicial por recursos disponíveis.
- Terreno por tiles sem alterar alturas ou atributos, culling de instâncias, matrizes estáticas e modelos de inimigos criados sob demanda.
- Lotes de arquitetura e objetos sólidos em todos os quatro andares no modo Muito leve; menos efeitos, geometria simplificada, assets cosméticos detalhados sob demanda.
- Presets existentes também ajustados, HUD nítido independente da escala gráfica.
- Mesmo conteúdo, protocolo de combate, colisões e saves; amigos podem usar níveis gráficos diferentes.

## 0.7.3 Beta — Interface da Vigília
- Layout responsivo sem coordenadas fixas individuais para HUD, mapa, grupo, alvo, chat e atalhos.
- Um único controlador de telas, incluindo morte, reconexão, foco e retorno à câmera.
- Inventário dividido em abas; lista de itens em duas colunas no desktop, serviços de NPC em categorias.
- Mapa, diário e bestiário com cabeçalhos acessíveis e áreas roláveis; avisos mudam para o painel ativo.
- Sem alterações de conteúdo, economia ou formato de saves.

## 0.7.2 Beta — Reinos Vivos
- 740 novos pontos de cenário; 14 locais de exploração e 8 lagoas/bacias, com terreno e colisões compartilhadas.
- 31 moradores ambientais animados nos quatro refúgios. Novos anexos de arquitetura, mobiliário, armas expostas e roupas em manequins.
- Vegetação dinâmica instanciada, biomas distintos, água animada, aves, barcos, calçamento revisado e céu dourado de Solária.
- Oito contratos de exploração repetíveis (47 missões totais), registrados no atlas e no diário.
- Otimização das casas antigas, culling por setores/qualidade, testes de acessibilidade dos pontos, colisão e recuperação real via WebSocket.
- Mantém progressão, equipamentos, chefes e modo Internet da beta anterior.

## 0.7.1 Beta — Caminhos das Lâminas
- Cinco estilos por equipamento: cavaleiro, arqueiro, assassino, montante e espadas duplas lendárias. 17 armas novas, lojas escalonadas, drops de classe e duas armas duplas exclusivas de compra.
- Cálculo de combate compartilhado, alvo único do arco com linha de visão, combos e stamina validados no servidor, poder de arma fixado durante golpe, efeitos de flecha sincronizados.
- Modelo Viajante 3D original retargetado aos joints do personagem, tintas de roupa e opções clássicas; alguns NPCs de maior detalhe.
- Javalis, lobos, sentinelas, slimes e chefes com formas suaves e detalhes, geometria compartilhada; wendigo/ghoul existentes preservados.
- Armas originais com sockets esquerdo/direito, corda móvel, postura de arqueiro e mão auxiliar do montante. Casas Pure3D com mapas de textura e recorte compatível do atlas de pedra; pegadas de colisão preservadas.
- Testes de estilos, compra e rede; sem migração de saves ou hospedagem.

## 0.7.0 Beta — Expedição dos Reinos
- Primeiro release beta privado: quatro andares, 161 spawns, 26 tipos de criatura, 39 missões e 12 NPCs.
- Nova progressão até Nv. 50, 14 equipamentos adicionais, materiais de Lúmina/Solária/Vesper e 4 chefes. Recompensas e conquistas autoritativas; saves antigos preservados.
- Missões repetíveis com recompensa reduzida após primeira conclusão; caça, entrega consumível, visita de pontos, histórico e pré-requisitos persistentes; NPC responsável validado.
- Atlas [M] por andar com ampliação do refúgio; diário [U], rastreamento, marcador discreto, ícones de contratos e HUD reorganizado.
- Refúgios de Lúmina e Vesper e reino de Solária com palácio, muralhas, torre, fonte e imóveis sólidos. Texturas e casas existentes preservadas; cenários e criaturas variantes originais.
- IA de patrulha e linha de visão, preparação de ataque com direção travada, ondas de choque de chefes, cura proporcional das poções, grid espacial, recuperação de combate 0.6.2 mantida.
- Novos testes de rotas, missões, repetição, consumíveis, conquistas e WebSocket. Sem migração para Supabase; modo internet optional permanece do host.


## 0.6.2 — Correção da Vigília
- Corrige morte sobrescrita por colisão e ciclo de cura/recompensa infinita. Regra compartilhada de morte e prêmio único por nascimento, sem knockback no cadáver.
- Desvio curto de obstáculos, recuperação de investida bloqueada, retorno invulnerável e limitado com cura apenas no spawn. Sincronização de reaparecimento em rede.
- Testes determinísticos solo/servidor de golpe letal próximo a colisor, spam de ataques, retorno bloqueado, reaparecimento e recompensa por participante. Sem alterações retroativas em saves.

## 0.6.1 — Ecos da Vigília
- Menu ilustrado, HUD e combate renovados, 30 artes de arquivo, 4 fundos e retrato animado do colosso com 7 clipes.
- 107 variações sonoras convertidas para uso no jogo, volume ajustável, efeitos de passos, golpes e recompensas.
- Flores e relva não sólidas, iluminação, nuvens suaves, partículas luminosas, aviso visual de ataques e cristais nos colossos.
- Convite HTTPS preenchendo o mundo, launcher opcional cloudflared, ping, colegas e distância/andar, reconexão progressiva, saída de mundo sem desligar servidor, spawns separados e heartbeat, limitação de conexões e login.
- Carregamento sob demanda dos modelos grandes de criaturas, cache/ETag e opção gráfica leve. Preserva os dois andares, missões, física e saves.

## 0.6.0 — Além da Vigília
- Corrige placas de fachadas e banca: painéis fixos abaixo dos telhados. UVs próprias nas telhas, empenas e sombras aprimoradas.
- Arauto de Âmbar (Nv. 18) com fase de fúria; derrota libera portal de Lúmina para todo o mundo e persiste no save.
- Segundo andar com raio 88, refúgio seguro, portal de retorno, minimapa, 16 spawns de três novas espécies e dois novos equipamentos.
- Movimento entre andares bloqueado fora dos portais; autoridade e persistência no servidor, save solo separado.
- Mantém os 44 spawns originais, os equipamentos calibrados, progressão e seis missões anteriores.

## 0.5.6 — Empunhaduras da Vigília
- Calibra cinco cabos de espada, inverte o eixo das lâminas Orc e centraliza as armas medievais na mão.
- Nova mão direita com dedos curvados no encaixe, fallback centrado e troca robusta de modelos em solo e rede.
- Preserva mapa, colisões, animações de combate e saves; claymore ainda usa animações de uma mão.

## 0.5.5 — Reino de Aetheria
- Cidade modular substitui o diorama: nove casas texturizadas, três interiores públicos, ruas, muralhas, praça e portões.
- Dimensões e obstáculos compartilhados pelo renderizador e servidor; quatro degraus circulares e portas sem colisão de bloco inteiro.
- Texturas originais processuais para madeira, estuque, pedra, vidro, metal e telhados; importador Blender reprodutível.
- Avatares com malhas ponderadas nos cotovelos e joelhos, cabelos, botas e acessórios redesenhados. Orin e Kael com roupas próprias.
- Preserva mapa, 44 spawns, missões e saves. Novos testes de entrada, saída e paredes.

## 0.5.4 — Escadas da Cidadela
- Piso caminhável extraído da malha, com altura e espaço livre, em vez de bloquear toda uma estrutura pela projeção plana.
- Escadas do cristal e varanda habitável; degraus suavizados e raio de passagem ajustado. Colisão de paredes, corrimãos e pedestal preservada.
- Dois bonecos decorativos removidos das escadas e poste afastado de uma escada diagonal.
- Solo e servidor usam a mesma altura, incluindo reconexão e correção de posição. Testes de navegação, dois clientes, saves e colisão de subida lateral.

## 0.5.3 — Caminhos da Vigília
- Física compartilhada com teste de trajetória em todas as estruturas, árvores e rochas; recuperação de saves em obstáculos e correção de empurrões.
- Raio 300, 44 spawns, postos externos e vegetação aprimorada.
- Cidade limpa de componentes no ar, pedras dispersas e peças estáticas na saída da praça. Estradas em pedra e nova banca.
- Onze modelos FBX medievais (portões, torres, muralhas, armas), texturas PBR e facção azul. Placas nos arcos e minimapa coerente.
- Espadas alinhadas pelo eixo longo e pivô na empunhadura. Clipes UAL1/2 retargetados, Lyra e NPCs animados; trecho MCO para golpe pesado.
- Testes de colisão compartilhada, rotas e preservação de progresso.

## 0.5.2 — Cidadela de Aetheria
- Reconstrução em escala jogável: praça no terreno, ruas, ponte, três saídas e área segura, sem base rochosa flutuante.
- Colisão derivada das construções, compartilhada pelo cliente/servidor; spawns externos, proteção e recuperação de saves em posições bloqueadas.
- Lyra com modelo de elfa; novos visuais texturizados de Wendigo e Devorador, animação procedural e armas reais no equipamento.
- Minimap local, zonas seguras, navegação e compras testadas; progresso antigo mantido.
- Importadores reprodutíveis, fallback procedural e cinco modelos embutidos na distribuição privada, pendente verificação de licença.

## 0.5.1 — Horizontes de Aetheria
- Mapa expandido, novas regiões e 33 spawns de seis espécies; duas missões adicionais.
- Avatares articulados mais detalhados, aparência personalizável persistente e sincronizada, prévia 3D, armaduras visíveis.
- Praça renovada, castelo suspenso opcional importado de asset fornecido, fallback procedural.
- Saída segura do servidor local, aviso aos amigos e tentativa de fechamento da janela dedicada.
- Saves anteriores preservados e testes de aparência e encerramento adicionados.

## 0.5.0 — Um mundo vivo
- Executável portátil Windows x64 com runtime Node SEA, servidor embutido e abertura do jogo no navegador em modo aplicativo.
- Vila de Aetheria com três NPCs de interação, quatro quests encadeadas, recompensas e comércio.
- Interface polida, minimapa, indicador de missão, qualidade de gráficos e endereço de conexão compartilhada.
- Migração de saves 0.4 e validação de comércio/missões por servidor.
- Empacotamento e assets validados em Linux; execução nativa Windows pendente.


## 0.4.0 — O despertar
- Perfil RPG compartilhado por regras puras e persistido pelo servidor.
- XP e níveis (1–30), HP máximo, ataque, defesa, ouro, materiais e loot.
- Inventário com armas, armaduras, nível mínimo e poções com cooldown.
- 17 criaturas em quatro espécies, modelos procedurais e parâmetros de IA próprios.
- Zona segura com recuperação, HUD de progressão e direção da área recomendada.
- Save solo separado e explícito; preservação do formato legado de conta.
- Three.js servido localmente pelo servidor; .gitignore e testes automatizados.
- Ajuste inicial de stamina para exigir custo inteiro e memória do ângulo do ataque no servidor.
- Próximos passos: testar balanceamento real, comércio, missões, vila e modelos de equipamento.

## 0.3.0
- Base de combate, terreno, login, mundos, chat e sincronização.
