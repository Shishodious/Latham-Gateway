"""
Generates src/data/heroTrace.json: line art of the building in the hero photo,
used by <HeroTrace> to "hand draw" the building before the photo fades in.

Coordinates are in a 1600x1200 space matching public/images/IMG_4822.jpeg (4:3).
If the hero photo changes, the trace must be regenerated (masks below are tuned
to this photo).

  python3 -m venv /tmp/cv && /tmp/cv/bin/pip install opencv-python-headless numpy
  /tmp/cv/bin/python scripts/generate-hero-trace.py
"""
import json, os
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "public/images/IMG_4822.jpeg")
OUT = os.path.join(ROOT, "src/data/heroTrace.json")
W, H, K = 1600, 1200, 2

big = cv2.resize(cv2.imread(SRC), (W * K, H * K), interpolation=cv2.INTER_AREA)
gray = cv2.cvtColor(big, cv2.COLOR_BGR2GRAY)
small = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)

# ── Architecture: straight horizontal/vertical segments inside the facade ──
facade = np.zeros((H, W), np.uint8)
cv2.fillPoly(facade, [np.array([(342, 446), (1292, 430), (1292, 690), (342, 690)])], 255)
cv2.fillPoly(facade, [np.array([(1095, 410), (1135, 470), (1188, 600), (1192, 690),
                                (1040, 690), (1048, 560), (1082, 470)])], 0)  # spruce
cv2.rectangle(facade, (330, 440), (395, 690), 0, -1)    # bare tree, far left
cv2.rectangle(facade, (1210, 560), (1300, 690), 0, -1)  # bare shrub, far right
facadeK = cv2.resize(facade, (W * K, H * K), interpolation=cv2.INTER_NEAREST)

raw = []
for x1, y1, x2, y2 in cv2.createLineSegmentDetector(cv2.LSD_REFINE_STD).detect(gray)[0].reshape(-1, 4):
    if np.hypot(x2 - x1, y2 - y1) < 14 * K:
        continue
    ang = abs(np.degrees(np.arctan2(y2 - y1, x2 - x1))) % 180
    if not (ang < 3 or ang > 177 or 87 < ang < 93):
        continue
    mx, my = int((x1 + x2) / 2), int((y1 + y2) / 2)
    if facadeK[int(y1), int(x1)] and facadeK[int(y2), int(x2)] and facadeK[my, mx]:
        raw.append([x1 / K, y1 / K, x2 / K, y2 / K])


def merge(segs, horiz):
    items = sorted(
        [((y1 + y2) / 2, *sorted([x1, x2])) if horiz else ((x1 + x2) / 2, *sorted([y1, y2]))
         for x1, y1, x2, y2 in segs])
    groups = []
    for c, a, b in items:
        for g in groups:
            if abs(g[0] - c) < 2.2 and a <= g[2] + 6 and b >= g[1] - 6:
                n = g[3]
                g[:] = [(g[0] * n + c) / (n + 1), min(g[1], a), max(g[2], b), n + 1]
                break
        else:
            groups.append([c, a, b, 1])
    return [[a, c, b, c] if horiz else [c, a, c, b] for c, a, b, _ in groups if b - a >= 16]


hs = [s for s in raw if abs(s[3] - s[1]) < abs(s[2] - s[0])]
vs = [s for s in raw if abs(s[3] - s[1]) >= abs(s[2] - s[0])]
for _ in range(3):
    hs, vs = merge(hs, True), merge(vs, False)

# Drop noise: short verticals (curtain folds) and lawn marks below the foundation
vs = [s for s in vs if s[3] - s[1] >= 22]
hs = [s for s in hs if not (s[1] > 652 and s[2] < 880)]

# Roof slab and building ends, drawn by hand (the roof is in perspective, so not axis-aligned)
roof = [[345, 443, 1290, 426], [345, 450, 1290, 434]]
ends = [[345, 443, 345, 541], [1290, 426, 1290, 540]]

# Draw order: long structural horizontals (top-down), verticals (left-right), then the rest
long_h = sorted([s for s in hs if s[2] - s[0] > 180], key=lambda s: s[1])
short_h = sorted([s for s in hs if s[2] - s[0] <= 180], key=lambda s: (s[1], s[0]))
vs.sort(key=lambda s: (s[0], s[1]))
lines = [[round(float(v), 1) for v in s] for s in roof + ends + long_h + vs + short_h]

# ── Foliage: smooth outlines ──
hsv = cv2.cvtColor(cv2.GaussianBlur(small, (7, 7), 0), cv2.COLOR_BGR2HSV)
green = cv2.inRange(hsv, (35, 45, 25), (100, 255, 200))
roi = np.zeros_like(green)
cv2.rectangle(roi, (480, 400), (1200, 700), 255, -1)
green = cv2.bitwise_and(green, roi)
green = cv2.morphologyEx(green, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
green = cv2.morphologyEx(green, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
curves = []
for c in cv2.findContours(green, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
    if cv2.contourArea(c) < 2000:
        continue
    pts = cv2.approxPolyDP(c, 1.5, True).reshape(-1, 2)
    pts = [p for p in pts if p[0] < 1046]  # keep shrubs; the spruce is drawn by hand below
    if len(pts) > 4:
        curves.append([[int(x), int(y)] for x, y in pts])

# Blue spruce (too grey to segment by colour): tiered silhouette, tip to base on each side
tip = [1108, 414]
left = [(1100, 440), (1092, 452), (1098, 455), (1086, 478), (1080, 488), (1088, 490), (1074, 515),
        (1066, 528), (1076, 530), (1062, 560), (1056, 575), (1066, 577), (1052, 610), (1048, 630),
        (1058, 632), (1046, 665), (1052, 685)]
right = [(1118, 440), (1126, 455), (1120, 457), (1134, 480), (1142, 492), (1134, 494), (1148, 520),
         (1158, 535), (1148, 537), (1162, 565), (1172, 582), (1160, 584), (1174, 615), (1182, 640),
         (1170, 642), (1184, 670), (1176, 686)]
curves.append([tip] + [list(p) for p in left])
curves.append([tip] + [list(p) for p in right])

# Ground line under the building
curves.append([[330, 692], [700, 690], [1000, 689], [1300, 686]])

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w") as f:
    json.dump({"w": W, "h": H, "lines": lines, "curves": curves}, f, separators=(",", ":"))
print(f"{len(lines)} lines, {len(curves)} curves -> {os.path.relpath(OUT, ROOT)}")
