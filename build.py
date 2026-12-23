#!/usr/bin/env python3
"""index.html + styles.css + app.js + data/vacation-schedule.json -> 한 파일 배포용

사용:  python3 build.py
결과:  standalone.html, index.html  (CSS/JS/시간표 JSON이 모두 인라인된 한 파일)

- styles.css / app.js를 고친 뒤 실행하면 index.html 안의 인라인 블록도 최신 내용으로 다시 채워진다.
- index.html이 아직 외부 링크(<link href="styles.css">, <script src="app.js">) 형태여도 그대로 인라인한다.
"""
import json, pathlib, re, sys

root = pathlib.Path(__file__).parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "styles.css").read_text(encoding="utf-8")
js = (root / "app.js").read_text(encoding="utf-8")
vac_path = root / "data" / "vacation-schedule.json"
vac = json.loads(vac_path.read_text(encoding="utf-8"))
vl_path = root / "data" / "vacation-lunch.json"
vl = json.loads(vl_path.read_text(encoding="utf-8")) if vl_path.exists() else None

# 1) CSS: 외부 링크가 있으면 인라인으로 바꾸고, 이미 인라인돼 있으면 내용만 최신으로 교체
if re.search(r'<link rel="stylesheet" href="styles\.css[^"]*">', html):
    html = re.sub(r'<link rel="stylesheet" href="styles\.css[^"]*">', lambda m: "<style>\n" + css + "\n</style>", html, count=1)
elif re.search(r'<style>\n.*?\n</style>', html, re.S):
    html = re.sub(r'<style>\n.*?\n</style>', lambda m: "<style>\n" + css + "\n</style>", html, count=1, flags=re.S)
else:
    sys.exit("CSS 인라인 실패: styles.css를 넣을 자리를 찾지 못했습니다.")

# 2) JS: 같은 방식으로 인라인
if re.search(r'<script src="app\.js[^"]*"></script>', html):
    html = re.sub(r'<script src="app\.js[^"]*"></script>', lambda m: "<script>\n" + js + "\n</script>", html, count=1)
elif re.search(r'<script>\n.*?\n</script>', html, re.S):
    html = re.sub(r'<script>\n.*?\n</script>', lambda m: "<script>\n" + js + "\n</script>", html, count=1, flags=re.S)
else:
    sys.exit("JS 인라인 실패: app.js를 넣을 자리를 찾지 못했습니다.")

# 3) 방학 시간표 JSON: 오프라인·파일로 열어도 보이도록 HTML 안에 함께 넣는다
vac_json = json.dumps(vac, ensure_ascii=False, indent=2)
if re.search(r'<script id="vacationData" type="application/json">.*?</script>', html, re.S):
    html = re.sub(r'(<script id="vacationData" type="application/json">).*?(</script>)',
                  lambda m: m.group(1) + "\n" + vac_json + "\n" + m.group(2), html, count=1, flags=re.S)
else:
    html = html.replace('<script>\n/* ==========================================================\n   차차 × 순둥이 합동 비서실 — app.js',
                        '<script id="vacationData" type="application/json">\n' + vac_json + '\n</script>\n\n<script>\n/* ==========================================================\n   차차 × 순둥이 합동 비서실 — app.js', 1)

if 'href="styles.css"' in html or 'src="app.js"' in html:
    sys.exit("인라인 실패: 남아 있는 외부 참조가 있습니다.")

# 4) 방학 급식 식단표 JSON도 오프라인에서 보이도록 함께 넣는다
if vl is not None:
    vl_json = json.dumps(vl, ensure_ascii=False, indent=2)
    if re.search(r'<script id="vacationLunchData" type="application/json">.*?</script>', html, re.S):
        html = re.sub(r'(<script id="vacationLunchData" type="application/json">).*?(</script>)',
                      lambda m: m.group(1) + "\n" + vl_json + "\n" + m.group(2), html, count=1, flags=re.S)
    else:
        html = html.replace('<script id="vacationData" type="application/json">',
                            '<script id="vacationLunchData" type="application/json">\n' + vl_json + '\n</script>\n\n<script id="vacationData" type="application/json">', 1)

out = root / "standalone.html"
out.write_text(html, encoding="utf-8")
(root / "index.html").write_text(html, encoding="utf-8")
print(f"wrote {out} and index.html ({len(html)/1024:.1f} KB)")
