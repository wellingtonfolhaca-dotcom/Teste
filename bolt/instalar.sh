#!/bin/bash
# Instala o Bolt em ~/.bolt e junta statusLine + hooks no ~/.claude/settings.json sem apagar nada.
# Uso: ./instalar.sh        (mostra o diff e pede ok)
#      ./instalar.sh -y     (aplica sem perguntar)
set -euo pipefail
aqui="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$HOME/.bolt" "$HOME/.claude"
cp "$aqui/bolt.sh" "$aqui/status.sh" "$aqui/bolt.html" "$HOME/.bolt/"
chmod +x "$HOME/.bolt/bolt.sh" "$HOME/.bolt/status.sh"
echo "Scripts copiados para ~/.bolt"

cfg="$HOME/.claude/settings.json"
[ -s "$cfg" ] || echo '{}' > "$cfg"
if ! command -v jq >/dev/null; then
  echo "jq nao encontrado: junte bolt/settings-bolt.json manualmente em $cfg"; exit 0
fi
novo="$(mktemp)"
# statusLine do Bolt + hooks somados aos existentes (sem duplicar se rodar de novo)
jq -s '
  .[0] as $a | .[1] as $b
  | ($a + {statusLine: $b.statusLine})
  | .hooks = (reduce ($b.hooks | to_entries[]) as $e (($a.hooks // {});
      .[$e.key] = ((.[$e.key] // []) + ($e.value - (.[$e.key] // [])))))
' "$cfg" "$aqui/settings-bolt.json" > "$novo"

if diff -u "$cfg" "$novo"; then echo "settings.json ja esta em dia."; rm -f "$novo"; exit 0; fi
if [ "${1:-}" != "-y" ]; then
  read -r -p "Aplicar este diff em $cfg? [s/N] " ok
  [[ "$ok" =~ ^[sSyY]$ ]] || { echo "Nada alterado."; rm -f "$novo"; exit 0; }
fi
cp "$cfg" "$cfg.bak-bolt-$(date +%s)"
mv "$novo" "$cfg"
echo "Pronto. Backup salvo ao lado do settings.json."
echo 'Teste: echo {} | ~/.bolt/status.sh'
echo 'Janela: python3 -m http.server 4173 --bind 127.0.0.1 --directory ~/.bolt  ->  http://127.0.0.1:4173/bolt.html?janela'
