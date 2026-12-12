"""Suggest word priorities from a German word-frequency list.

Usage: python3 -I scripts/frequency-priorities.py <de_50k.txt> <word list>
Prints `German|rank|priority` per word. The frequency list (FrequencyWords,
OpenSubtitles 2018, CC BY-SA 4.0) is not part of this repository; only the
coarse priority derived from it is stored in the word list.
"""
import re
import sys

freq_path, words_path = sys.argv[1], sys.argv[2]
rank = {}
for i, line in enumerate(open(freq_path, encoding='utf8')):
    word = line.split(' ')[0]
    rank.setdefault(word, i + 1)

SPECIAL = {'ander-': 'andere', 'best-': 'beste', 'nächst-': 'nächste', 'welch-': 'welche', 'Lieblings-': 'lieblings'}
FILLER = {'der', 'die', 'das', 'sein', 'sich', 'auf', 'zu', 'gehen', 'spielen', 'tun', 'haben'}

def keys(german):
    german = SPECIAL.get(german, german)
    german = re.sub(r'\(.*?\)', '', german).replace('der/die ', '').strip()
    parts = [p for p in re.split(r'[ ,]+', german) if p]
    content = [p for p in parts if p.lower() not in FILLER] or parts
    return [w.lower() for w in content]

for line in open(words_path, encoding='utf8'):
    if line.startswith('#') or not line.strip():
        continue
    german = line.split('|')[1]
    ranks = [rank.get(k) for k in keys(german)]
    known = [r for r in ranks if r]
    r = min(known) if known else None
    priority = 1 if r and r <= 600 else 2 if r and r <= 3000 else 3
    print(f'{german}|{r or "-"}|{priority}')
