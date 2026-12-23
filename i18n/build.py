#!/usr/bin/env python3
"""Собирает en/index.html из index.html и переводов i18n/en.json.

Запуск из корня репозитория: python3 i18n/build.py
Если русский текст изменился, скрипт покажет строки без перевода и ничего не запишет.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CYR = re.compile('[А-Яа-яЁё]')
tr = json.loads((ROOT / 'i18n/en.json').read_text('utf-8'))
used, missing = set(), []


def t(text):
    key = ' '.join(text.split())
    if key not in tr and not CYR.search(key):
        return text
    if key not in tr:
        missing.append(key)
        return text
    used.add(key)
    lead = text[:len(text) - len(text.lstrip())]
    tail = text[len(text.rstrip()):]
    return lead + tr[key] + tail


def attr(m):
    return m[1] + t(m[2]) + '"'


html = (ROOT / 'index.html').read_text('utf-8')
out = []
for part in re.split(r'(<!--.*?-->|<[^>]+>)', html, flags=re.S):
    if part.startswith('<!--'):
        continue
    out.append(re.sub(r'(\s(?:aria-label|placeholder|content|value)=")([^"]*)"', attr, part)
               if part.startswith('<') else t(part))
page = ''.join(out)

for a, b in [
    ('<html lang="ru">', '<html lang="en">'),
    ('href="fonts/fonts.css"', 'href="../fonts/fonts.css"'),
    ('href="styles.css"', 'href="../styles.css"'),
    ('src="script.js"', 'src="../script.js"'),
    ('href="en/" hreflang="en" lang="en" aria-label="English version">EN<',
     'href="../" hreflang="ru" lang="ru" aria-label="Русская версия">RU<'),
]:
    if page.count(a) != 1:
        sys.exit(f'Не нашёл в index.html: {a}')
    page = page.replace(a, b)

if missing:
    sys.exit('Нет перевода в i18n/en.json:\n' + '\n'.join(f'  {m}' for m in dict.fromkeys(missing)))
for key in tr.keys() - used:
    print('Больше не используется:', key)
(ROOT / 'en').mkdir(exist_ok=True)
(ROOT / 'en/index.html').write_text(page, 'utf-8')
print('Готово: en/index.html')
