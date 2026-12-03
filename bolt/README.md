# Bolt — mascote 100% SVG

- `bolt.html` — mascote (superelipse n=3.2, 16 expressões, 6 roupas, 6 animações, 7 estados, `window.setEstado`, Baixar SVG). Abra no navegador.
- `bolt.sh` / `status.sh` — hook que grava `~/.bolt/estado.json` e status line com o rosto em texto.
- `settings-bolt.json` — bloco para o `~/.claude/settings.json`.
- `instalar.sh` — copia tudo pra `~/.bolt` e junta o bloco no settings.json (mostra o diff, faz backup, não apaga hooks existentes; precisa de `jq`).

```bash
./bolt/instalar.sh
echo '{}' | ~/.bolt/status.sh          # teste
python3 -m http.server 4173 --bind 127.0.0.1 --directory ~/.bolt
# abrir http://127.0.0.1:4173/bolt.html?janela
```
