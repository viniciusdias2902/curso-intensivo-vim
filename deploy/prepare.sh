#!/usr/bin/env bash
# Prepara a VPS (Debian) uma única vez. Pode rodar de novo sem problema.
#   deploy/prepare.sh root@servidor chave-publica.pub
# Cria o usuário curso-vim, que só consegue gravar na pasta do site, e instala o bloco do Caddy.
# Não recarrega o Caddy: veja docs/HOSPEDAGEM.md.
set -euo pipefail
SERVER="${1:?uso: deploy/prepare.sh root@servidor chave.pub}"
KEY="$(cat "${2:?falta o arquivo da chave pública}")"
[[ "$KEY" == ssh-* || "$KEY" == ecdsa-* ]] || { echo "isto não parece uma chave pública"; exit 1; }
cd "$(dirname "$0")"

ssh "$SERVER" 'mkdir -p /srv/sites/curso-vim && cat >/srv/sites/curso-vim/site.caddy' <site.caddy
# A chave vai pela entrada padrão, sem passar pela linha de comando.
{ cat <<'REMOTE'; printf 'install_key <<"KEY"\n%s\nKEY\n' "$KEY"; } | ssh "$SERVER" 'bash -s'
set -euo pipefail
command -v rsync >/dev/null || { apt-get update -q; DEBIAN_FRONTEND=noninteractive apt-get install -qy rsync; } </dev/null
id curso-vim >/dev/null 2>&1 || useradd --create-home --shell /bin/sh curso-vim
install -d -o curso-vim -g curso-vim -m 755 /srv/sites/curso-vim/www
install -d -o curso-vim -g curso-vim -m 700 /home/curso-vim/.ssh
install_key() {
  local key; read -r key
  # restrict + rrsync: a chave não abre terminal nem túnel e só escreve em www/.
  printf 'restrict,command="/usr/bin/rrsync -wo /srv/sites/curso-vim/www" %s\n' "$key" >/home/curso-vim/.ssh/authorized_keys
  chown curso-vim:curso-vim /home/curso-vim/.ssh/authorized_keys
  chmod 600 /home/curso-vim/.ssh/authorized_keys
  echo "pronto: curso-vim pode gravar em /srv/sites/curso-vim/www"
}
REMOTE
