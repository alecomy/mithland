#!/bin/sh
# Zurna.net için hazır ayar. Kanal adını aşağıda değiştir.
# Mithland'a yansıtmak için bu klasöre anahtar.txt koy (içinde Cloudflare'deki IRC_ANAHTAR ile aynı yazı).
# anahtar.txt yoksa köprü yalnızca kendi sayfasında (http://localhost:8080) gösterir.
cd "$(dirname "$0")"
[ -f anahtar.txt ] && MITHLAND_ANAHTAR="$(tr -d ' \r\n' < anahtar.txt)"
IRC_HOST="${IRC_HOST:-irc.zurna.net}" \
IRC_PORT="${IRC_PORT:-6667}" \
IRC_TLS="${IRC_TLS:-false}" \
IRC_CHANNEL="${IRC_CHANNEL:-#sohbet}" \
IRC_NICK="${IRC_NICK:-midlandayna}" \
WEB_PORT="${WEB_PORT:-8080}" \
MITHLAND_ADRES="${MITHLAND_ADRES:-https://mithland.com}" \
MITHLAND_ANAHTAR="${MITHLAND_ANAHTAR:-}" \
MITHLAND_GX="${MITHLAND_GX:-ana}" \
node server.js
