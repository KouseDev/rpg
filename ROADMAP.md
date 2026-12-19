# Aetherion Online — visão e roadmap

## Visão
Um pequeno RPG multiplayer original inspirado na sensação de mundos de aventura: amigos começam humildes, exploram, formam grupos, aprendem habilidades, conquistam chefes e desbloqueiam novos andares juntos. Não é um simulador de batalha nem uma reprodução de uma obra existente. O progresso do personagem é individual; a conquista de andares é individual por participação no chefe.

## Versões
- **0.11.3** O Forasteiro usa um único tronco articulado, com braçadeiras e postura própria. A aparência jogável mantém as mãos e os encaixes de armas. Missão e progresso preservados.

- **0.11.2** Corrigido o travamento com sombras em Thalor, Nharis e Nocthar. Entrada por portal e retorno pelo save usam a mesma configuração de neblina. Sem migração de personagens. Uma pista local com distância, direção, marcador no cenário e no mapa aparece a até 65 m do Forasteiro antes da descoberta.

- **0.11.1 — Moradas dos Reinos:** compra de casas por ouro, registro persistente por mundo, descanso e renascimento, colisores exatos e interação contextual. Próximo: interiores funcionais, móveis, visitas de amigos, revisão de colisões em GPU e playtest.
- **0.11.0 — Sete Reinos:** sete andares, nível 85, 88 missões, HUD compacto, criaturas por bioma, forasteiro secreto, itens do mestre e reset online com backup. Próximo: playtest em máquinas reais, feedback sobre colisões, balanceamento de 5–7 e animação de importados.
- **0.10.0 — Ascensão de Vesper:** oito modelos otimizados, 20 variantes, dragão no quarto andar, chefes com áreas de ataque, 69 missões, talentos e nova apresentação. Próximo: medir FPS e latência em hardware real, polir poses e telegráficos, criar dungeons de grupo.
- **0.9.1 — Aliança Arcana:** sete estilos, 28 artes, efeitos elementais, maestria 1–10, curandeiro, grupos por convite, elixir de mana, proteção e progressão cooperativa. Próximo: balanceamento de chefes em grupo, visual de conjurações em GPU, árvores de especialização e dungeons.
- **0.9.0 — Artes de Combate e Arcana:** correção visual do fio, seis estilos, doze artes originais, mana, cajados progressivos, recarga persistida por slot e efeitos limitados. Próximo: playtest de poses/latência, balancear artes e custo.
- **0.8.5 — Ofícios e Empunhaduras:** postos de trabalho fixos, golpe de martelo na bigorna, serviços em localizações sincronizadas e correção das mãos/armas. Próximo: validar cidade, ofícios e combate com o grupo online.
- **0.8.4 — Forjas e Horizontes:** forja de equipamentos, 12 contratos adicionais, ciclo atmosférico, identidade das criaturas e descarregamento de modelos distantes. Próximo: sessões com amigos, medições de desempenho em hardware real e avaliação de economia.
- **0.8.3 — Guarda em Movimento:** marcha direcional de defesa com escudo levantado, local e remota; playtest visual pendente.
- **0.8.2 — Movimento e Vigor:** adereços pequenos atravessáveis, cobertura da pele articulada nos trajes, marcha suavizada e stamina progressiva. Validar poses e travessias com amigos em hardware real.
- **0.8.1 — Passos e Travessias:** modelos aprovados no navegador, marcha pelo deslocamento e caminhos ajustados.
- **0.8.0 — Renascimento:** temporada reiniciada com backup, oficina completa de criação dos personagens, modelos articulados, combate mais fluido e interface renovada. Próximo: playtest das malhas durante todas as poses, novos conteúdos e otimização dos modelos detalhados.
- **0.3.0 (base):** cenário, física, combate, multiplayer por código de mundo.
- **0.4.0 — O despertar:** perfil, XP, nível, atributos, ouro, itens, equipamentos, poções, regiões/monstros, persistência. Critério de aceite: dois amigos conseguem entrar no mesmo mundo, lutar, evoluir, equipar loot e voltar depois sem perder os dados.
- **0.5.0 — Um mundo vivo (entrega de testes):** vila com zona segura, três NPCs, quatro missões, comércio, minimapa e executável Windows x64. Critérios pendentes: rodar no PC dos amigos e ajustar balanceamento.
- **0.5.1 — Horizontes de Aetheria:** personalização e visual humanoide, expansão de mapa, seis espécies e seis missões, praça/castelo suspenso e saída segura. 
- **0.5.2 — Cidadela de Aetheria:** cidade no terreno com colisão, três portões, NPC importado, novos visuais de monstros e armas. Próximo: interiores, feedback da cidade e party.
- **0.5.3 — Caminhos da Vigília:** física compartilhada, limpeza da cidade, portões e mercado, animações retargetadas, raio 300, 44 spawns e postos de exploração.
- **0.5.4 — Escadas da Cidadela:** navegação por alturas, degraus, plataformas, varanda e sincronização multiplayer; ainda sem pisos sobrepostos e interiores.
- **0.5.5 — Reino de Aetheria:** cidade construída em módulos, casas texturizadas, três interiores, avatares com deformação por pesos e colisores analíticos compartilhados.
- **0.5.6 — Empunhaduras da Vigília:** ajuste individual de cabos e orientação de cinco espadas; mão direita fechada e troca consistente em rede.
- **0.6.0 — Além da Vigília:** placas físicas, telhados e sombras aprimorados, Arauto de Âmbar, conquista persistente por código de mundo, portal para Jardins de Lúmina, segundo andar com três espécies e dois equipamentos.
- **0.6.1 — Ecos da Vigília:** apresentação, bestiário, áudio, floreios visualmente não sólidos e convite por URL HTTPS opcional; teste de estabilidade em grupo antes de expansão.
- **0.6.2 — Correção da Vigília:** bloqueio de recompensa duplicada, estado de morte preservado, desvio de obstáculos e recuperação limitada; regressões de combate compartilhadas.
- **0.7.0 Beta — Expedição dos Reinos:** quatro andares, 39 missões repetíveis, 26 tipos de criatura, 12 NPCs, mapa, diário, Solária e Vesper, conquistas, itens e nível 50. Teste em grupo e balanceamento pendentes.
- **0.7.1 Beta — Caminhos das Lâminas:** cinco estilos, armas originais, retarget do Viajante 3D, criaturas detalhadas, casas texturizadas e defesa/combos autoritativos.
- **0.7.2 Beta — Reinos Vivos:** quatro biomas enriquecidos, 740 posições de cenário, 14 locais novos, 8 bacias, 31 moradores cosméticos e 47 missões; mitigação de desempenho e testes de colisão/rotas.
- **0.7.3 Beta — Interface da Vigília:** HUD responsivo, controlador de telas, inventário e serviços por abas, mapa/diário/bestiário com rolagem e correções de sobreposição.
- **0.7.4 Beta — Expedição Leve:** preset de desempenho, tiles, culling, lotes de cenário, carregamento sob demanda e métricas de FPS. Playtest em hardware antigo pendente.
- **0.7.8 Beta Mestre de Jogo:** pose de escudo sem acúmulo de rotações, regressão visual e de rede; painel individual do dono com chave de ambiente, validação server-side e persistência.
- **0.7.7 Beta Estabilidade:** correções de colisão, câmera, telhados e orientação dos NPCs; distribuição e renascimento de monstros com aggro coordenado; playtest em grupo pendente.
- **0.7.6 Beta Combate:** arco carregável, escudo funcional, encaixes do montante, regressão de movimento e conquista individual; validar animações e colisões em sessão Windows com amigos.
- **0.7.5 Beta Cloud:** persistência Supabase, configuração Render, protocolo 0.7.4 mantido; teste de implantação real e carga pendentes.
- **0.7.x Beta:** correções de playtest e desempenho; habilidades, maestria, aprimoramento/crafting, formação de grupos, dungeon e importação opcional de saves locais para armazenamento em nuvem.
- **1.0.0:** quatro andares estabilizados, economia e atividades paralelas, trocas/guildas para amigos, balanceamento e testes de estabilidade.

## Princípios
- Entregar ciclos completos jogáveis antes de novos sistemas; evitar adicionar conteúdo sem utilidade.
- Preservar os controles e o estilo procedural low-poly, melhorar a arte conforme o conteúdo exigir.
- Multijogador primeiro: servidor autoritativo para XP, loot, ações, economia e progresso. Não misturar o save solo com o online.
- Evolução gradual, sem grind excessivo. Derrota deve trazer aprendizado, não apagar horas de jogo.
- Primeiro tornar um andar divertido; ampliar depois.

### 0.8.1 — pós-teste
- [x] Apoio de pé por distância real e travessia da ponte sul.
- [x] Avatar e roupas articuladas aprovadas disponíveis no servidor web.
- [ ] Validar com a equipe os quatro andares e registrar coordenadas de colisores ainda problemáticos.
- [ ] Rever as animações de combate e demais modelos após teste visual dos usuários.


## Próxima etapa — Maestria e cooperação arcana
- Validar a etapa 0.9.1 em máquinas reais, especialmente duplas, montante e cajados, entre dois ou mais amigos.
- Após estabilizar: maestria por uso válido (limites anti-farm), pergaminhos e treinamento nos NPCs, novos combos com eventos de acerto explícitos e limitados, novos tipos de magia.
- Formar grupos oficiais, suporte e cura manual consentida, proteção curta; contabilizar suporte real para participação de chefes sem permitir farm/curas infinitas. Magias de controle com duração reduzida em chefes, recarga e resistências; testar PvP e FPS.
