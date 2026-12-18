# Assets — 0.11.0 Sete Reinos

O proprietário confirmou autorização para redistribuir o personagem secreto, o novo dragão, o pacote de aldeia e texturas/animações. Sem alegar verificação independente da licença dos dois primeiros.

- `secret-forasteiro.glb`: derivado de muscle-gayb0.zip. Fonte incompleta (busto e pernas cortadas). Recorte acima da cintura; texturas embutidas, malha reduzida, corpo articulado/roupa do jogo preservados. Animação procedural.
- `beast-black-dragon.glb`: derivado do pacote Black Dragon NEW; 14.500 triângulos, texturas reduzidas, malha normalizada, rig procedural. Retrato renderizado do próprio modelo.
- `village-furniture.glb`: Bench, Crate_Wooden, Barrel e Bucket_Wooden_1, de godot-village-npc-kit-lite/demo/village, ativos Quaternius CC0 1.0 conforme LICENSE.md do pacote. Apenas modelos de demonstração CC0, sem código do kit. Instâncias normalizadas às dimensões visuais já usadas pelo cenário, sem colisores adicionais.
- Empacotamento gzip em blocos pequenos, glTF autônomo e texturas embutidas; sem downloads em runtime de origem externa. Arquivos originais grandes ou incompletos não foram publicados.

# Criaturas — 0.10.0
O proprietário do projeto confirmou em 18/12/2026 que tem autorização para redistribuir os novos modelos e texturas no GitHub e no Render. Os arquivos que recebemos não continham licenças independentes; esta declaração registra a autorização informada pelo proprietário, não constitui verificação de licenças externas.

| Modelo otimizado | Origem fornecida pelo proprietário | Triângulos aproximados |
|---|---|---:|
| beast-boar | boar.rar | 1.068 |
| beast-slime | monstro-de-gelatina.zip | 4.998 |
| beast-forest | forest-monster.zip | 14.800 |
| beast-sentinel | the-golden-sentinel-the-eternal-guardian.zip | 11.000 |
| beast-centipede | limb-queen-centipede.zip | 26.771 |
| beast-centaur | zarakhul-the-bloodthorn-centaur.zip | 12.000 |
| beast-noxariel | noxariel-the-sanctified-deathbringer.zip | 12.000 |
| beast-dragon | realistic-dragon-textures.zip | 12.506 |

Conversão com Blender: normalização, redução de geometria, reutilização das texturas válidas e exportação GLB. O runtime usa articulações e pesos procedurais; não garante reproduzir animações originais do fornecedor. Retratos e capa foram renderizados a partir dos modelos convertidos; a composição da capa é original para Aetherion. O manifesto em public/bestiary registra dimensões e hashes de cada GLB. A distribuição web usa os GLB gzip divididos em public/cloud-assets, sem os arquivos-fonte recebidos. Os demais recursos recebidos não foram redistribuídos nesta versão.
