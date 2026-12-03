#!/bin/bash
# Bolt na status line do Claude Code: le o estado e desenha o rosto
cat > /dev/null
arq="$HOME/.bolt/estado.json"
estado=$(sed -E 's/.*"estado":"([a-z]+)".*/\1/' "$arq" 2>/dev/null)
t=$(sed -E 's/.*"t":([0-9]+).*/\1/' "$arq" 2>/dev/null)
idade=$(( $(date +%s) - ${t:-0} ))
[ "$estado" = "pronto" ] && [ "$idade" -gt 30 ] && estado="ocioso"
[ "$estado" = "ocioso" ] && [ "$idade" -gt 300 ] && estado="dormindo"
case "$estado" in
  pensando)    rosto="[ ° ° ]" ;;
  trabalhando) rosto="[ • • • ]" ;;
  pronto)      rosto="[ ✓ ✓ ]" ;;
  erro)        rosto="[ x x ]" ;;
  esperando)   rosto="[ O O ]" ;;
  dormindo)    rosto="[ - - ] zZ" ;;
  *)           rosto="[ ▮ ▮ ]"; estado="ocioso" ;;
esac
laranja='\033[38;5;208m'; zera='\033[0m'
printf "${laranja}●${zera} Bolt %s %s\n" "$rosto" "$estado"
