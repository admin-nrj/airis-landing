#!/bin/sh
# Выкладывает страницу на свой сервер: ./deploy.sh имя-сервера-в-ssh
# Копируются только файлы из списка, поэтому .env и служебные файлы на сервер не попадут.
set -eu
cd "$(dirname "$0")"
[ $# -eq 1 ] || { echo "Укажите сервер: ./deploy.sh имя-сервера-в-ssh"; exit 1; }
python3 i18n/build.py
tar cz --owner=0 --group=0 index.html styles.css script.js en fonts | ssh "$1" '
  set -e
  new=$(mktemp -d /var/www/airis.new.XXXXXX)
  tar xz -C "$new"
  find "$new" -type d -exec chmod 755 {} + ; find "$new" -type f -exec chmod 644 {} +
  rm -rf /var/www/airis.old
  [ ! -d /var/www/airis ] || mv /var/www/airis /var/www/airis.old
  mv "$new" /var/www/airis'
echo "Страница выложена"
