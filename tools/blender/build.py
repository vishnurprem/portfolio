# splices the scene script from its parts (template, computer, rest, full)
import os
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(here, f), encoding="utf-8").read()
t, c, r = rd("_v2_template.py"), rd("_computer_block.py"), rd("_v2_rest.py")
r = r.replace("(cx, -0.46, DZ1), seg=24).rotation_euler = (-math.pi / 2, 0, 0)", "(cx, -0.46, DZ1), seg=24).rotation_euler = (math.pi / 2, 0, 0)")
r = r.replace("lift * math.sin(math.pi * (0.5 + 0.5 * i / nu)) * 0 + lift * (1 - (i / nu)) ** 2", "lift * ((1 - i / nu) if flip else (i / nu)) ** 2")
r = r.replace("pr = page(X, ruled, 0.62, 0.8, (NBX + 0.31, 0.02, NBZ), NBR, 0.0)\npr.scale = (-1, 1, 1)", "pr = page(X, ruled, 0.62, 0.8, (NBX + 0.31, 0.02, NBZ), NBR, 0.04, flip=True)")
r = r.replace('font="georgiab.ttf", rz=rz)', 'font="georgiab.ttf", rot=(math.pi / 2, 0, rz))')
r = r.replace("bx, bz = -2.55, 0.35", "bx, bz = -2.55, 0.15")
full = rd("_v2_full.py") if os.path.exists(os.path.join(here, "_v2_full.py")) else ""
out = t.replace("#@COMPUTER@", c + "\n" + r).replace("#@FULL@", full)
open(os.path.join(here, "kerala_room.py"), "w", encoding="utf-8").write(out)
print("built", len(out.splitlines()), "lines")
