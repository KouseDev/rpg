# Instruções de desenvolvimento de Aetherion Online

Leia ROADMAP.md e README.md antes de alterar sistemas. Mantenha a proposta de RPG cooperativo persistente para amigos, e não só uma arena.

- Não reescreva o cenário ou combate funcional sem motivo. Preserve saves, controles e protocolo quando viável.
- Faça mudanças em branch separada e mantenha a main jogável. Não inclua node_modules, data, senhas ou tokens.
- Toda recompensa, compra, equipamento ou progresso online deve ser decidida pelo servidor. Regras puras compartilhadas ficam em public/rpg.js. O save solo deve ficar separado.
- Atualize documentação e testes juntamente com o código. Execute npm test e verificações de sintaxe, teste o navegador se possível e relate limitações reais.
- Priorize uma experiência completa por versão; registre mudanças no CHANGELOG e próximos passos no ROADMAP. Não declare teste visual ou gameplay sem ter feito.
