FROM evoapicloud/evolution-api:latest@sha256:966625532d9076a2381e973a271307d107e6f070450de3abeeea8bd18be07252

# 07/11/2026: corrige as quedas de 50 em 50 minutos e o estado "fantasma" (conectado, mas sem receber mensagens).
# O Baileys 7.0.0-rc.9 não confirmava o aviso <status> do WhatsApp. Veja patch-baileys-status.cjs.
COPY patch-baileys-status.cjs /tmp/patch-baileys-status.cjs
RUN node /tmp/patch-baileys-status.cjs /evolution/node_modules/baileys/lib/Socket/messages-recv.js \
    && node --check /evolution/node_modules/baileys/lib/Socket/messages-recv.js \
    && grep -q "ws.on('CB:status'" /evolution/node_modules/baileys/lib/Socket/messages-recv.js \
    && rm /tmp/patch-baileys-status.cjs

# 14/12/2026: mensagem de contato novo que não abre (criptografia) vira aviso para o robô, que avisa a loja.
# Veja patch-evolution-nao-abriu.cjs. O build falha se a Evolution mudar e o trecho não for achado.
COPY patch-evolution-nao-abriu.cjs /tmp/patch-evolution-nao-abriu.cjs
RUN node /tmp/patch-evolution-nao-abriu.cjs /evolution/dist/main.js \
    && node --check /evolution/dist/main.js \
    && grep -q "naoAbriu:!0" /evolution/dist/main.js \
    && rm /tmp/patch-evolution-nao-abriu.cjs
