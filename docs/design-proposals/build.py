#!/usr/bin/env python3
"""Assemble sections/*.html (sorted by name) into index.html. Run: python3 build.py"""
import glob, os, re, html
here = os.path.dirname(os.path.abspath(__file__))
parts = sorted(glob.glob(os.path.join(here, "sections", "*.html")))
body, nav, last_group = [], [], None
for p in parts:
    s = open(p, encoding="utf-8").read()
    g = re.search(r'data-group="([^"]+)"', s)
    group = html.unescape(g.group(1)) if g else "Other"
    cid = re.search(r'<section[^>]*id="([^"]+)"', s)
    title = re.search(r'<h2>(.*?)</h2>', s, re.S)
    if group != last_group:
        body.append(f'<div class="g-group">{html.escape(group)}</div>')
        nav.append(f'<h4>{html.escape(group)}</h4>')
        last_group = group
    if cid and title:
        nav.append(f'<a href="#{cid.group(1)}" data-nav="{cid.group(1)}">{title.group(1)}</a>')
    body.append(s)
tpl = open(os.path.join(here, "shell.html"), encoding="utf-8").read()
out = tpl.replace("<!--NAV-->", "\n".join(nav)).replace("<!--BODY-->", "\n".join(body))
open(os.path.join(here, "index.html"), "w", encoding="utf-8").write(out)
print(f"built index.html from {len(parts)} sections")
