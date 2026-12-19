# Aetherion Online — 0.11.3 Beta Moradas dos Reinos

RPG de ação 3D cooperativo para um grupo de amigos, com mundo persistente por código, combate em tempo real e progressão individual. O projeto usa Node.js, WebSocket e Three.js (o servidor entrega a versão fixa 0.128.0, sem depender de CDN durante o jogo online).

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

## 0.7.9 Beta Evolução
- Empunhaduras: punhos orientados e ajustados com IK no repouso, marcha e guarda; montagem fixa do cabo e punho esquerdo fechado para espadas duplas e montante.
- Visual: três novas cores de roupa, acabamentos de metal e couro no viajante texturizado, ajustes do material dos modelos.
- Rebalanceamento dos quatro andares: HP, ataque, postura e XP de todas as criaturas recalculados pela faixa de nível; proteção proporcional das armaduras e XP reduzido em inimigos muito inferiores.
- PvP/fogo amigo habilitado apenas fora das zonas seguras, com bloqueio, esquiva, abatimentos sem XP/ouro e limite de dano por golpe. Pulo duplo com Espaço duas vezes; segundo impulso no ar, sem terceiro e com validação no servidor.
- Colisões: caixas orientadas pela rotação, bases medidas em GLB, troncos sem a área das copas, ajustes de torres e objetos pequenos. A geometria é compartilhada entre solo e rede; os sólidos continuam impedindo atravessar paredes.
- Mestre de jogo: lista privada e atualizada dos personagens conectados ao mesmo mundo; selecione qualquer um para adicionar ouro, definir nível ou conceder equipamentos. A autenticação e a validação no servidor continuam obrigatórias; admin deve permanecer em zona segura.
- Saves e conquistas preservados. Todos precisam atualizar para 0.7.9.

### Ativar painel de proprietário na nuvem
No serviço existente do Render (aetherion-online), abra Environment e configure:
- AETHERION_OWNER_NAME: nome exato do seu personagem (comparação sem distinguir maiúsculas).
- AETHERION_OWNER_KEY: chave privada aleatória de 32 a 256 caracteres. Use Generate no Render; nunca a coloque no Git, convite, EXE ou chat.
- AETHERION_OWNER_WORLD (opcional, recomendado): código exato do seu mundo, para limitar a permissão a um único mundo.

Salve e aguarde o deploy. Entre com o personagem e senha normais, em uma zona segura. Esc > Painel do mestre de jogo, informe a chave privada e desbloqueie. O botão só aparece para a conta elegível; os comandos são validados no servidor e podem alterar apenas o personagem conectado que você selecionar, no mesmo mundo. O acesso é revogado ao bloquear ou desconectar. O painel exige HTTPS ou servidor local. Não altera desbloqueios de andares nem concede conquistas. Alterar o nível reinicia o XP do nível atual; reduzir nível pode desequipar itens que exigem nível superior. Não há chave padrão.

## 0.7.7 Beta Estabilidade (histórico)
- Acesso à forja do Kael e à taverna sem colisores obsoletos; câmera com consulta de colisão única por raio e iluminação interna estável.
- Telhados, empenas, torres e fundações corrigidos; casas importadas assentadas como unidades completas em terreno irregular.
- NPCs viram antes de caminhar, com marcha baseada em deslocamento e eixo anatômico dos modelos importados.
- 161 spawns preservados com espaçamento mínimo de 14 m (24 m dos chefes); renascimento espera a área ficar livre, seguido de alguns segundos de graça. Iniciantes enfrentam até um perseguidor regular por vez, e demais jogadores até dois; ataques comuns se alternam.
- Saves e conquistas individuais preservados; atualização de protocolo 0.7.7 requer o mesmo EXE para todos.

## 0.7.6 Beta Combate (histórico)

- Arco: mantenha clique esquerdo ou J para tiro normal, R para tiro forte. Solte para disparar; quanto maior a carga, maior o dano e alcance. Q, guarda, menu ou troca de equipamento cancelam a carga.
- Escudo (Espada e Escudo ou equipamento equivalente): segure botão direito ou L e mire na direção do inimigo. Bloqueio frontal consome stamina, mas não HP; golpes de trás e quebra de guarda causam dano.
- O montante usa duas mãos no mesmo cabo; as espadas duplas mantêm um cabo por mão.
- Para conquistar um andar, cause dano real ou bloqueie/apare um golpe do chefe e permaneça na área até a derrota (até 35 m, no mesmo andar). Quem não participou continua no andar atual. O próximo chefe exige a conquista anterior. O save legado mantém o acesso disponível nos personagens já existentes.
- O servidor Render permanece na mesma branch e URL; atualize o EXE para 0.7.6.

## Hospedagem Cloud — Render + Supabase

A versão atual do servidor e cliente web é 0.11.0. Recarregue a página com Ctrl+F5; clientes antigos precisam atualizar. A temporada online é reiniciada uma única vez com backup, preservando as credenciais. Os assets privados continuam exclusivos da distribuição privada. O navegador recebe os ativos autorizados e usa visuais de reserva quando os opcionais não estão no Git. Não publique modelos/áudios de terceiros sem confirmar licença. O save local e solo não são transferidos automaticamente.

1. Crie o projeto Supabase e execute `deploy/supabase.sql` uma única vez (se ainda não foi aplicado). O registro `id=1` é privado, com RLS habilitada e acesso de leitura/atualização apenas pelo `service_role` da API, além dos administradores do banco.
2. No Render, New > Web Service > GitHub `KouseDev/rpg`, branch `aetherion/v0.7.5-cloud-beta`, Node, Root Directory vazio, `npm ci`, `npm start`. Escolha Free para testes e a região do banco. Health Check Path: `/health`.
3. Em Environment Variables: `SUPABASE_URL=https://SEU-PROJETO.supabase.co` e `SUPABASE_SECRET_KEY=sb_secret_...` (a chave secreta do painel Supabase; nunca Git, cliente, chat ou log). O Render fornece `PORT`. A ausência/configuração inválida de credenciais no Render interrompe o servidor em vez de começar um save vazio.
4. Faça o deploy, espere o servidor emitir `Save cloud carregado.` e a URL HTTPS ficar acessível. Compartilhe a URL apenas com amigos. A partir da 0.8.1, o navegador carrega os modelos de aventureiro, roupas e clipes aprovados diretamente do servidor. Os executáveis anteriores não contêm as artes/visuais novos e são incompatíveis com a versão atual do servidor. Use o navegador para esta versão. Usem Copiar convite para enviar o endereço e o código exato de mundo juntos, e senhas exclusivas. Para hospedar no computador, apague o endereço ou use `--local`. O modo solo mantém seu save separado. Após repouso do Render Free, aguarde as tentativas de reconexão durante o despertar. Se a página estiver parada mesmo após carregar, confira WebGL e aceleração gráfica.
5. Use uma única instância do servidor. Escritas de snapshot são serializadas, com revisão condicional para rejeitar sobrescritas de uma segunda instância e repetição segura quando a resposta é perdida. Se falhar, o servidor mantém alterações na memória e tenta novamente; uma interrupção abrupta durante falha de rede pode perder mudanças ainda não confirmadas. Não é um sistema de backup: exporte o save periodicamente de forma privada.

Sem as duas variáveis e fora do Render, mantém o arquivo JSON local, com escrita atômica. Não use o mesmo banco em várias instâncias/testes. A migração de personagens do PC exige backup e importação deliberada, sem sobrescrever o banco ativo. O plano grátis pode suspender por inatividade, e capacidade/latência sob carga ainda precisam de playtest. O Supabase guarda o progresso; não simula o jogo nem renderiza 3D.

## Executável de testes (Windows x64)

A distribuição portátil inclui Node.js, Three.js, servidor e código do jogo. Extraia o ZIP, execute `Aetherion-Online-0.7.9-win-x64.exe` e aguarde a abertura da janela do jogo no Edge/Chrome (modo aplicativo) ou navegador padrão. Mantenha a janela de console aberta. Use Esc e Salvar e sair para salvar e encerrar o servidor local. Enter ou Ctrl+C também encerram; o launcher tenta fechar a janela dedicada. Se fechar o console à força, a página detecta a perda do servidor e pede para fechar a janela.

- O servidor abre por padrão a porta 3000. Se ocupada, use `Aetherion-Online-0.7.9-win-x64.exe --port 3001` no terminal.
- Cada amigo usa o executável ou abre a URL compartilhada no navegador. Somente um jogador precisa hospedar; quem usar o executável pode colocar o endereço do anfitrião no campo Servidor de um amigo. Use o código de mundo combinado. Todos devem usar a 0.7.6 Beta.
- Modo internet opcional: execute o launcher com `--internet` (ou MODO INTERNET.bat do ZIP) após instalar o cloudflared oficial. O console e o menu exibem o endereço temporário HTTPS. Gere um código aleatório, copie o convite e envie à galera. Amigos abrem o link no navegador, sem instalar o executável. Consulte a seção abaixo. LAN/VPN continuam funcionais. Não exponha HTTP não criptografado à internet pública.
- O save do anfitrião fica em `%LOCALAPPDATA%\AetherionOnline\data\chars.json`. Para importar um save 0.4.0, feche o jogo, copie o arquivo de backup para esse caminho e reinicie. Não sobrescreva saves existentes sem fazer backup.
- O executável de teste não tem assinatura digital própria; pode receber avisos do Windows. Não exige instalar Node.js, mas usa Edge/Chrome ou o navegador padrão.

## Internet para o grupo de testes

1. Somente o anfitrião: baixe o executável Windows x64 do cloudflared no [site oficial](https://developers.cloudflare.com/tunnel/downloads/), renomeie para `cloudflared.exe` e coloque junto do jogo (ou instale no PATH).
2. Abra `MODO INTERNET.bat` e confirme. O launcher inicia o servidor local e solicita um [Quick Tunnel](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) temporário HTTPS, sem conta ou domínio. Aguarde o URL aparecer no menu. Se o túnel falhar, o modo local continua.
3. Gere um código de mundo novo (ou mantenha o código exato de um mundo existente) e clique Copiar convite. Envie o URL completo apenas aos amigos pelo chat. Cada um abre o link no Chrome/Edge, escolhe nome e senha exclusiva e entra. O código já vem preenchido. Se usarem o EXE, colem o convite completo no campo Servidor.
4. Mantenha seu PC, jogo e console abertos. O link muda ao reiniciar o túnel, mas o mesmo código mantém o mundo e saves. O modo Esc > Salvar e sair ou Enter no console fecha o servidor e o túnel.
5. Quick Tunnel é público para quem tem a URL e destina-se a testes, não é hospedagem privada ou SLA. Não compartilhe o link publicamente; use código aleatório e senhas exclusivas. Não abra portas no roteador. Se já utiliza VPN privada, compartilhe seu IP da VPN e o código em vez do túnel. Se o túnel ficar indisponível, o link pode expirar.

O ping aparece no HUD, e a lista de colegas informa distância/andar. Reconexão automática tem 12 tentativas progressivas. O servidor detecta conexões mortas, limita abertura de sessões/autenticações e descarta snapshots obsoletos quando a conexão está congestionada. Não há garantia de jogo sem lag; velocidade e latência dependem do anfitrião e da rede.

## 0.7.4 Beta — Expedição Leve

Para PCs antigos: Esc > Gráficos, áudio e controle > **Muito leve · PC fraco**. É uma escolha local salva por navegador; os amigos podem usar presets diferentes no mesmo mundo. A escala 3D pode ser configurada em 35%, 50%, 70% ou 100%, independentemente do preset. O contador de FPS é opcional, e o limite padrão do modo Muito leve é 30 FPS; escolha 30, 60 ou Sem limite. O HUD fica na resolução da janela, só o cenário 3D usa a escala reduzida.

- Terreno dividido em tiles com os mesmos vértices, cores, normais e alturas; culling de instâncias por distância/câmera, matrizes estáticas congeladas, personagens/inimigos distantes sem trabalho visual.
- Os 161 inimigos mantêm os estados e regras de combate; seus modelos são construídos quando entram no alcance visível.
- Muito leve: escala 50%, céu sem shader, sem sombras/partículas/vegetação fina/moradores cosméticos, casas e adereços em lotes coloridos, geometria simplificada, assets de moradores e adereços detalhados carregados somente ao subir a qualidade. NPCs de missão, portais, sinais, objetos sólidos e todos os andares continuam presentes. Sinais e interface mantêm sua legibilidade.
- Leve: escala 72%, sem sombras; Equilibrada: 100% e sombras de 1024; Alta: até 150% e sombras de 2048 (conforme DPR). Sem MSAA para reduzir custo. Níveis mais altos mantêm os modelos detalhados.
- A renderização usa tempo real para medir FPS e janela em pausa tem renderização limitada; física, rede, missões, recompensas e saves não mudaram. O desempenho real depende do hardware e navegador; não há promessa de 30/60 FPS.

## 0.7.3 Beta — Interface da Vigília

- HUD em regiões responsivas: personagem/missão à esquerda, inimigo e notificações ao centro, mapa/grupo à direita, chat, interação e combate embaixo.
- Inventário com abas de equipamento e aparência, serviços dos NPCs em categorias, atlas e diário com área rolável independente.
- Troca de telas por atalhos I/B/M/U; Esc volta ao jogo. Menu de pausa com Continuar aventura. A interface de jogo fica oculta em diálogos e a derrota tem prioridade.
- Mesmos quatro andares, 47 missões, saves e regras de rede da versão anterior. Todos devem atualizar para a mesma versão.

## 0.7.2 Beta — Reinos Vivos

A atualização transforma a aparência dos **quatro andares** e os torna mais interessantes de explorar sem reiniciar a campanha. Mantém os 161 pontos de spawn, 26 criaturas, cinco estilos, 41 equipamentos, 12 NPCs interativos e nível máximo 50.

- 740 posições de cenário sólido (edifícios, árvores, bancas, postes, carroças, poços, bancos, suprimentos, fogueiras e mobiliário), 14 vilas/entrepostos/acampamentos/santuários e 8 bacias de água ou lava, com borda natural. As bacias são obstáculos, não há natação nem dano de lava nesta versão. As novas residências e tendas são fechadas; os três interiores existentes continuam acessíveis.
- 31 moradores ambientais derivados do pack de pessoas com texturas e rigs, percursos curtos validados pelas colisões, caminhada, movimentos de cabeça, pausas e roupas variadas. Não substituem os NPCs de missão e são cosméticos locais, não replicados pelo servidor. Os conjuntos Quaternius de roupa são usados como manequins de alfaiataria, não sobrepostos ao rig incompatível do jogador. Armas do pack Kickin' It Studios foram usadas em mostruários da forja; equipamentos e grips da 0.7.1 foram mantidos.
- Folhagem próxima instanciada e adaptada à qualidade: gramíneas ao vento, arbustos/ flores, fungos e cristais de Lúmina, folhagem dourada de Solária, árvores secas e brasas de Vesper. Águas animadas, barcos, aves, calçamento humano, montanhas suavizadas e paletas de céu por andar.
- 8 contratos repetíveis de exploração ligados aos novos locais; total de 47 missões, pontos acessíveis e registrados no Atlas [M], diário [U] e marcador existente. As regras de progresso e resgate continuam autoritativas, sem alteração dos IDs antigos.
- As residências antigas usam uma variante de malha decimada com mesmos materiais, cerca de 42% das faces originais. Instâncias de árvores e rochas são agrupadas por setores e renderizadas conforme distância e qualidade; objetos de decoração distante são ocultados, sem alterar IA, alcance de detecção ou colisões. Quedas de FPS continuam possíveis em PCs fracos, especialmente na capital.
- Cenário determinístico idêntico em Node e browser, com colisão compartilhada. Os pontos de nascimento/portais/NPCs antigos são reservados, caminhos comprovados por busca em grade, recuperação de saves dentro de obstáculos novos. Nenhuma alteração no armazenamento ou no modo internet. Todos os anfitriões devem atualizar para 0.7.2.

Assets de cenário privados: execute `blender -b -t 3 -P scripts/import-living-world.py -- /pasta/upload` com os conjuntos enviados (CraftPix, coleção modular, Kickin' It Studios e Quaternius). Roupas são convertidas como manequins e os moradores mantêm seu esqueleto. A variante de casas existentes é gerada por `blender -b -t 3 -P scripts/optimize-city-houses.py` a partir de `public/assets/city-houses.glb`. Não é necessário instalar Blender para jogar. Os GLBs e materiais privados não entram no Git; os arquivos originais não são redistribuídos. Consulte os termos de cada artista antes de publicar o jogo. Os arquivos anteriores e sistemas de combate continuam integrados.

Validação: suíte Node + WebSocket, screenshots reais dos quatro refúgios e da lagoa de Lúmina em navegador com renderização por software; testes adicionais de rotas e novos contratos. Desempenho e execução nativa Windows ainda exigem o playtest com amigos.

## 0.7.1 Beta — Caminhos das Lâminas

Cinco estilos determinados pela arma equipada, com 17 novos equipamentos e progressão por nível e reino. O servidor calcula a classe, dano, alcance, custo, postura e alvo usando exclusivamente o equipamento persistido. Não há perda de saves nem classe permanente; equipes podem trocar de estilo equipando uma arma que possuam. O arco dispara em cone estreito e atinge somente o primeiro inimigo válido, com linha de visão e sem dano em zona segura. O efeito da flecha é visual; acerto autoritativo instantâneo no momento de soltar a corda. O combo só pode encadear o próximo golpe legítimo depois dos frames ativos; cada golpe captura o poder da arma de início. Guarda e esquiva têm custo por estilo.

| Estilo | Primeira arma | Nível | Preço |
|---|---|---:|---:|
| Cavaleiro | Espada de aprendiz | 1 | inicial |
| Arqueiro | Arco do Batedor | 2 | 70 ouro |
| Assassino | Adagas da Névoa | 3 | 145 ouro |
| Espadachim pesado | Montante do Peregrino | 5 | 300 ouro |
| Dançarino das Lâminas | Gêmeas do Firmamento | 34 | 23.500 ouro (Solária) |

Gêmeas do Equinócio: Nv. 46, 46.000 ouro em Vesper. Ambas as armas duplas só estão disponíveis por compra nos ferreiros avançados. Outros estilos têm equipamentos de progressão na loja e drops raros adequados ao nível. Adagas privilegiam críticos, arco a distância, montante postura e cavaleiro defesa; dois sabres consomem mais stamina. As espadas duplas são designs originais, não cópias de espadas específicas de outras obras. Escudo e equipamentos continuam usando J/R/L/Q; arco usa mira e corda visual, montante tenta alcançar o cabo com a mão auxiliar.

Novo visual Viajante 3D em Inventário > Aparência > Visual. Malha do aventureiro fornecido, retargetada para o esqueleto de gameplay mantendo o movimento e sockets. Personagens antigos preservam aparência; skins clássicas continuam disponíveis. Novos personagens começam com o Viajante; modelagem texturizada tem cabelo fixo e tintas aproximadas (pele, cabelo e roupa). Alguns comerciantes e guardas usam o modelo; Lyra e outros NPCs mantêm identidade anterior. Animais e sentinelas foram remodelados com silhuetas arredondadas, membros articulados, presas, olhos, pelagem, armaduras, chifres e materiais; Leão da Aurora quadrúpede e Soberano com asas. Criaturas externas wendigo e ghoul preservadas. Malhas compartilhadas para reduzir consumo de memória.

Pure3D Medieval bld_13: OBJ com albedo e normal corretos, redimensionado à pegada sólida preexistente em algumas casas de Solária. Não prometemos interior no novo asset. HouseTexture.rar é atlas UV; recorte de pedra e normal foi usado em materiais de ruína, sem aplicar o atlas inteiro em UV incompatível. Arquivos duplicados, STL pesados e modelos de armas reconhecíveis de obras externas não foram importados indiscriminadamente. Revise licenças dos terceiros antes de publicar. Modelos e mídia derivados continuam no build privado; o repositório só guarda código, roteiro de importação e referência aos nomes dos assets.

## 0.7.0 Beta — Expedição dos Reinos

Primeira beta privada. Quatro andares independentes e progressão persistente por mundo. O código de mundo, nome, senha, personagens, XP, ouro, equipamento, missões anteriores e posição válida continuam compatíveis com 0.6.2. O nível máximo passa de 30 para 50.

| Andar | Região | Missões | Pontos de spawn | Tipos | Chefe |
|---|---|---:|---:|---:|---|
| 1 | Aetheria | 18 | 80 | 11 | Arauto de Âmbar (18) |
| 2 | Jardins de Lúmina | 8 | 37 | 6 | Regente de Cristal (26) |
| 3 | Reino de Solária | 7 | 25 | 5 | Leão da Aurora (34) |
| 4 | Caldeira de Vesper | 6 | 19 | 4 | Soberano do Crepúsculo (45) |

- 39 contratos com caça, entrega de materiais (consumidos no resgate) e exploração por pontos em ordem. Todos podem ser repetidos após conclusão com XP/ouro a 65% da primeira recompensa e nova execução do objetivo. Pré-requisitos permanecem concluídos quando uma missão é repetida. O servidor exige o NPC correto e proximidade; visita só conta em coordenada válida e entrega é atômica.
- [M] Atlas completo com quatro andares, limites de conquista, níveis das regiões, refúgios ampliáveis, NPCs, portais, aliados e objetivo rastreado. [U] Diário com em andamento/disponíveis/concluídas, rastreamento selecionável e rota discreta. Os mapas não teletransportam. O marcador 3D usa teste de profundidade e aparece somente perto do objetivo selecionado. Indicadores !/? nos NPCs.
- HUD e menus novos, contador de poções e recarga, elementos de missão, inventário com equipamento lendário, personagens de NPC com vestimentas e acessórios, gestos e caminhada curta perto da posição de interação. Novos 14 equipamentos (24 ao todo), materiais de três regiões e cinco novos materiais/selos no total. Poções curam no mínimo 45 PV ou 25% da vida máxima.
- Lúmina ampliada de raio 88 para 112, com refúgio, cristais, contratos e portal seguinte. Solária tem cidade modular com castelo, muralhas, torres, praça, fonte, casas texturizadas, três NPCs, floresta outonal e chefes. Vesper é uma caldeira de obsidiana com bastião e dois comerciantes/vigias. Os modelos de criaturas e equipamentos reutilizam famílias e malhas calibradas, com variantes de aparência — não são 26 malhas autorais distintas. Novos edifícios são sólidos (não têm interiores navegáveis).
- Regente, Leão e Soberano alternam investida e onda de choque com aviso no chão; fúria a meia vida. Conquista sequencial gravada no servidor e save solo; derrota de Vesper marca a campanha concluída sem apagar atividades repetíveis.
- IA: patrulha próxima de jogador, linha de visão para iniciar perseguição, preparação de ataque que para de rastrear nos últimos instantes, cancelamento quando alvo está longe, respeito à zona segura e retorno limitado preservado. Consultas de colisão usam grade espacial compartilhada. Renderização oculta cenário de outros andares e evita redesenhar durante painéis grandes.
- O backend continua local/host autoritativo por código de mundo. O Supabase foi conectado, mas não houve migração do banco nem criação de projeto remoto; não exige conta paga ou serviço novo. Usar MODO INTERNET para amigos (Quick Tunnel opcional, temporário). O mapa não revela personagens de outros mundos.

**Teste:** executar toda a suíte; validar as rotas entre NPCs, portais e regiões; testar resgates, repetição, segurança, migração e chefes em grupo. A beta ainda requer balanceamento com jogadores reais e validação nativa Windows. Sem promessa de ausência total de bugs. 

## Correção de combate 0.6.2

- Corrige a colisão que podia trocar o estado de morte por retorno, deixando o monstro recuperar vida e repetindo XP, ouro, itens e progresso de missão.
- Cliente solo e servidor usam o mesmo ciclo de vida: dano letal interrompe o deslocamento, concede recompensa uma vez por nascimento e mantém o cadáver até o tempo normal de reaparecimento.
- Monstros tentam desviar de obstáculos. Uma investida bloqueada entra em recuperação; se a perseguição ou retorno ficar preso, volta ao ponto de origem após um limite. Durante o retorno, não há cura incremental ou dano/recompensa; HUD sinaliza invulnerabilidade. O mapa ainda não usa navegação avançada.
- Saves preservados. Valores já ganhos no bug não são apagados automaticamente; faça backup antes de atualizar. No lançamento 0.6.2, todos os clientes precisavam atualizar; o mesmo vale para 0.7.0.

## Mídia e apresentação 0.6.1

Menu de entrada, HUD compacto, atalhos e bestiário [B]. O bestiário separa as 10 criaturas jogáveis das 30 ilustrações de arquivo para regiões futuras; não são novos inimigos 3D. Animações do colosso de gelo em retratos (idle, andar, corrida, grito, ataque, dano e derrota). Efeitos dos monstros com atenuação por distância e volume ajustável; ruídos procedurais de golpes e passos, som de evolução, aviso visual de ataque. Flores/relva da cidade sem bloqueio físico; brados não tocam em outro andar. Modelos de criaturas distantes carregam sob demanda e mídia é cacheada.

Importação dos arquivos fornecidos (Linux com Python, Pillow, FFmpeg e libarchive.so.13):

```bash
python scripts/prepare-media.py /pasta/dos/arquivos
```

Os três arquivos de sprites são versões sobrepostas da mesma criatura; comparamos quantidade de frames, usamos a versão separada de alta resolução e exportamos sete clipes WebP sem duplicar frames. As 30 ilustrações e quatro fundos são reduzidos para WebP; 107 sons de monstros são recodificados para uso no jogo, não distribuídos como pacote de assets. Créditos dos SFX: Riria / Ririsaurus. Os originais e mídia derivada não entram no Git; somente build privado. Não publique ou revenda assets de terceiros sem autorização. Termos dos demais arquivos precisam ser verificados com a origem.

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
| B | Bestiário / arquivo de criaturas |
| M | Atlas do mundo / mapa por andar |
| U | Diário de aventura e rastrear missão |
| I | Inventário e equipamentos |
| E | Falar com NPC próximo; negociar, realizar missões ou atravessar um portal |
| H | Poção de cura (8 s de recarga) |
| Enter | Chat |
| Esc | Menu |

A cidadela no centro do mapa é segura e recupera vida. O HUD sugere a região adequada ao nível; N = z negativo, L = x positivo. Matar criaturas concede XP, ouro e loot automaticamente; participantes que causaram dano e estão vivos/próximos recebem recompensas individuais. Equipamentos têm nível mínimo. Não existe perda de itens na morte.

## Conteúdo da 0.6.0 — Além da Vigília

- As placas do Salão, Estalagem, Forja e banca agora são painéis físicos fixos, abaixo dos telhados; telhas com UVs por face, fachadas com empenas e vigas, sombras de alta resolução no modo Alta.
- O Arauto de Âmbar (Nv. 18, 1050 HP) espera nas Terras de Âmbar em (204, 170). Ele entra em fúria com metade da vida, preparando ataques mais rápidos; o HUD e um aviso visual sinalizam o perigo. Recomenda-se combater em grupo, com equipamento adequado.
- A derrota do Arauto desbloqueia o segundo andar somente para participantes da luta que estiverem próximos. O servidor grava a conquista por personagem. Volte ao portal em frente ao Salão da Vigília (0, -20) e pressione E. O portal é validado por proximidade no servidor, não aceita teleporte por movimento ou mensagens de progresso do cliente. Novos amigos precisam participar da própria conquista. Personagens antigos preservam os acessos já liberados antes da 0.7.6.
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

Testes de regras, autenticação/migração, combate via WebSocket, recompensas, equipar, isolamento de mundos, reinício, restauração, missões, comércio, distância de NPC, derrota do Arauto, desbloqueio por participação e viagem entre andares. Com servidor rodando, `node tests/seguranca.js 3000` exercita as validações da versão anterior (usar um DATA_FILE de testes).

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

### Reproduzir os assets privados da 0.7.1

```bash
blender -b -P scripts/import-beta-house.py -- /pasta/Pure3D_Medieval_bld_13.zip
python scripts/prepare-beta-assets.py /pasta/HouseTexture.rar /pasta/aetherion-adventurer-rig.glb
```

Esses arquivos não são baixados automaticamente de serviços externos. Utilize somente os assets de origem e com licenças compatíveis.

### 0.8.0 — Renascimento (beta)
- O executável completo inclui quatro corpos/roupas articulados dos modelos Quaternius enviados, com cabeça e mãos integradas à estrutura de combate, seis penteados, olhos, tom de pele, oito paletas e acessórios. A aba Aparência tem prévia rotacionável, botão de sorteio e restauração.
- Modelos de duas lâminas enviados pelo usuário, calibrados no centro do cabo, são opcionais e ficam no pacote privado. Se ausentes, o jogo usa as armas originais procedurais.
- O cliente completo inclui 41 clipes de animação do avatar; transições, animação social, pulo duplo, golpes remotos sincronizados e movimento das criaturas revisados. Servidor continua autoritativo.
- Primeira inicialização da versão no Render configurado para o projeto de produção: reset único de todos os personagens (nível 1, ouro/XP/missões/inventário/conquistas/posição e aparência iniciais). Credenciais e nomes preservados. A cópia privada do progresso anterior fica no marcador `#season/0.8.0-avatar-reset` no snapshot Supabase. A operação usa o mesmo controle de revisão do save e não se repete nos reinícios. Não se aplica a saves locais ou solo. Para outros hosts cloud, o operador deve optar explicitamente com `AETHERION_RESET_SEASON=0.8.0`. Defina `AETHERION_RESET_SEASON=off` para desativar a migração.
- Todos os jogadores precisam do cliente 0.8.0. Modelos e clipes privados ficam no executável; no cliente web sem estes arquivos, a apresentação usa os modelos e as animações de fallback.

### 0.8.1 — Passos e Travessias
- Modelos de avatar compactos em public/cloud-assets, com publicação autorizada dos modelos originais e CC0. Outros recursos privados não são incluídos.
- Os saves online existentes são preservados. O servidor aceita a revisão visual anterior (0.8.0) e a atual.
- A passagem sul usa o nível real das tábuas e uma rampa contínua; os movimentos de rede e solo consultam as mesmas regras de caminhada.

## 0.8.2 Beta — Movimento e Vigor
- Jardineiras, caixotes, vasos, fardos, barris e outros adereços pequenos não bloqueiam jogadores; continuam no mesmo lugar. Muros, casas, árvores e bacias continuam sólidos.
- Camada articulada de pele cobre antebraços expostos dos trajes importados, preservando roupas e mãos. Transições de marcha, comprimento do passo, balanço de braços e rotação do corpo suavizados de acordo com o deslocamento real.
- Stamina máxima de 100 + 5 por nível acima do primeiro (145 no nível 10, 345 no nível 50). A diferença de capacidade é acrescentada ao subir de nível; regeneração, renascimento e HUD respeitam o novo máximo. Aplicável a solo, recompensas de combate/missões e alterações autorizadas de nível.
- Saves preservados; servidor aceita 0.8.0 e 0.8.1 para compatibilidade, mas clientes antigos continuam exibindo até 100 de stamina e têm animações/colisões próprias. Atualize o navegador para os novos ajustes. Sem reset desta versão.

## 0.8.3 Beta — Guarda em Movimento
- Caminhada em defesa separa pernas e tronco: marcha direcional pelo deslocamento real, com passos curtos à frente, atrás, aos lados e diagonais, sem mudar a direção da guarda nem balançar os braços.
- O mesmo ajuste vale para o personagem local e para os avatares remotos interpolados. Parar ou pular interrompe os passos em guarda.
- Nenhuma mudança de regras de dano, escudo, velocidade, stamina ou saves. Clientes 0.8.2 continuam compatíveis, mas devem recarregar o jogo para corrigir a animação.

## 0.8.4 Beta — Forjas e Horizontes
- Forja dos quatro reinos: aprimoramentos persistentes de +1 a +5, custos crescentes de ouro e materiais, bônus de ataque/defesa por equipamento, nível e armeiro adequados. Operação validada pelo servidor, sem falha aleatória e sem cobrança duplicada pela repetição de um pedido antigo.
- Doze novos contratos repetíveis em todos os andares (59 no total), com caça, entrega de materiais e exploração de locais existentes.
- Ciclo visual dia/noite de 30 minutos baseado no relógio, cores de iluminação e névoa por bioma, amanhecer, entardecer, estrelas, lua e aurora de Lúmina. Sem penalidades de visibilidade ou combate por horário.
- Silhuetas e ornamentos originais diferenciados de criaturas regionais e chefes; pernas usam deslocamento real, gosmas mudam de forma ao preparar o ataque. Preset leve oculta detalhes opcionais. Modelos já autorizados mantidos.
- Modelos distantes descarregados após 20 segundos fora do alcance de renderização, sem interferir no estado dos monstros, e reconstrução do HUD de grupo evitada quando os dados exibidos não mudam.
- Saves, progresso anterior e protocolo compatível com clientes 0.8.0–0.8.3; o HUD dos clientes antigos não conhece as forjas. Não é necessária nova migração destrutiva.
- Game Development Studio analisado: CLI game-dev não está instalada neste ambiente. Não houve uso de créditos ou novas publicações de assets privados. Shader do céu compilado e rasterizado isoladamente em Mesa llvmpipe; falta validar a cena completa em browser/GPU e medir FPS em hardware real.

Para aprimorar: aproxime-se de Kael (andar 1), Aren (andar 2), Helia (andar 3) ou Bram (andar 4), pressione E e abra a aba Aprimorar. O jogo mostra o valor do próximo bônus, o custo e os materiais disponíveis. O item continua com a melhoria quando trocado.
