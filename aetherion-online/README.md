# Aetherion Online — Fases 1 a 3

RPG de ação 3D no navegador. O cliente é uma página única (`public/index.html`, Three.js via CDN) e o
servidor é Node.js + WebSocket (`server.js`). Sem servidor, a página roda em **modo solo**.

## Rodar localmente
```bash
npm install
npm start            # http://localhost:3000
```
Abra o endereço no navegador, informe **personagem**, **senha** (mín. 4 caracteres) e **mundo** (código) e clique em Jogar.
Quem usar o mesmo código de mundo entra no mesmo mundo. Primeiro acesso cria o personagem; nos seguintes a senha é exigida.

Variáveis opcionais: `PORT` (padrão 3000) e `DATA_FILE` (padrão `data/chars.json`).

## Jogar com amigos
- **Mesma rede (LAN):** descubra seu IP local (`ipconfig` / `ip a`) e passe `http://SEU-IP:3000`. Libere a porta 3000 no firewall.
- **Internet, sem abrir portas:** use um túnel, por exemplo `cloudflared tunnel --url http://localhost:3000` ou `ngrok http 3000`.
  O túnel entrega HTTPS e o cliente passa a usar `wss://` automaticamente.
- **Servidor 24 h:** qualquer VPS com Node 18+ (`npm start`, de preferência sob `pm2` ou `systemd`) e um proxy HTTPS (Caddy/nginx) com suporte a WebSocket.

## Backup e atualização
- Todo o progresso fica em `data/chars.json` (senhas com scrypt + salt). Para backup, copie esse arquivo com o servidor parado ou logo após um salvamento.
- Para atualizar: substitua `server.js` e/ou `public/index.html`, mantenha `data/` e reinicie.

## O que o servidor decide (autoritativo)
Vida, stamina, dano, postura, IA e reaparecimento dos javalis, parry/bloqueio/esquiva, morte e respawn, chat (com limite de frequência).

## Limitações conhecidas
- **Posição dos jogadores** é enviada pelo cliente e só *validada* (limite de velocidade, de mapa e teletransporte). Um cliente adulterado ainda pode acelerar dentro desse limite.
- Sem predição/reconciliação elaborada; interpolação simples dos jogadores remotos. A animação de ataque dos remotos é aproximada.
- Sem compensação de latência; o parry tem janela ampliada para tolerar ~70 ms.
- Persistência em arquivo JSON (adequada a um grupo de amigos, não a muitos jogadores).
- Sem XP, inventário, loot, missões nem áudio ainda.
- Capacidade de 20 jogadores por mundo definida, **não medida** com carga real.

## Verificação
`tests/seguranca.js` (servidor rodando em `PORT`): `node tests/seguranca.js 3000`.
