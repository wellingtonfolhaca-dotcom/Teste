#!/bin/bash
# Bolt: grava o estado que o hook mandou (ocioso, pensando, trabalhando, pronto, erro, esperando)
cat > /dev/null
mkdir -p "$HOME/.bolt"
printf '{"estado":"%s","t":%s}\n' "${1:-ocioso}" "$(date +%s)" > "$HOME/.bolt/estado.json"
