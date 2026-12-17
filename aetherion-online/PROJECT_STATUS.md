# Estado do projeto

Versão proposta: 0.5.4 (Escadas da Cidadela), base 0.5.3.

Correção: piso navegável derivado da malha com altura, acesso e espaço livre, compartilhado no solo/online. Caminhos sobre quatro escadas do cristal, patamares e varanda testados; dois bonecos estáticos retirados e poste reposicionado. Regras, mapa, assets e progresso da 0.5.3 preservados.

Implementados: física de terreno e colisores comuns cliente/servidor; movimento varrido, correção de empurrões e recuperação de saves; raio 300 e 44 spawns. Praça limpa, vias aderentes ao terreno, três portões com sinalização, banca, torres e postos; armas encaixadas; clipes UAL1/2 retargetados para avatar e Lyra, trecho MCO de ataque pesado. Mantidos seis tipos de inimigo, seis missões, níveis, inventário, aparência, comércio e encerramento.

Modelos e dados de animação opcionais estão no pacote privado, não no Git. UAL possui licença CC0; demais licenças não foram confirmadas. Catálogo .blend 5.3 não abre no Blender 4.3; usados os FBX do Part 2, manifesto e texturas bônus. Interiores fechados, múltiplos pisos sobrepostos e escalada livre de estruturas ainda não são jogáveis.

Validação: testes de regras, trajetórias/colisão, multiplayer, persistência, comércio e encerramento. Cliente Chromium com assets. Execução nativa Windows ainda precisa do usuário.

Próximo objetivo: feedback sobre física, animações, balanceamento e iniciar habilidades/party.
