"""Partie « Découvrir » de la trigonométrie : chaque défi se valide par la manipulation, pas avant ; le quiz accepte les bonnes réponses."""
import sys, subprocess, time, os, math
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8797', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
fails = 0
def check(c, m):
    global fails
    if not c: fails += 1; print('ECHEC', m)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name, vp in (('mobile', {'width': 390, 'height': 844}), ('desktop', {'width': 1280, 'height': 900})):
            c = b.new_context(viewport=vp); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto('http://localhost:8797/trigonometrie/'); pg.wait_for_timeout(500)
            put = lambda i, v: pg.evaluate("([i,v])=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", [i, v])
            ok = lambda n: pg.locator(f'#intro{n} .defi.ok').count() == 1
            check(pg.locator('.defi.ok').count() == 0, 'aucun défi validé au départ')
            for n in range(1, 6): pg.locator(f'#intro{n}').screenshot(path=f'/tmp/intro{n}-{name}.png')
            put('i1-r', 10); check(not ok(1), 'd1 trop tôt'); put('i1-r', 2); check(ok(1), 'd1')
            put('i2-y', 1); pg.click('#intro2 button.primary'); check(not ok(2), 'd2 faux accepté'); check('règle de trois' in pg.inner_text('#intro2 .readout'), 'd2 message proportionnalité')
            pg.locator('#intro2').screenshot(path=f'/tmp/intro2b-{name}.png')
            pg.click('#intro2 button:has-text("Autre angle")'); check('45' in pg.inner_text('#intro2 .readout'), 'd2 angle suivant')
            put('i2-y', 0.71); pg.click('#intro2 button.primary'); check(ok(2), 'd2')
            for v in ('Vecteur', 'Triangle'): pg.click(f'#intro3 button:has-text("{v}")'); check(v.lower() in pg.inner_text('#intro3 .readout').lower(), v)
            put('i3-r', 2); put('i3-a', 120); check(ok(3), 'd3'); pg.locator('#intro3').screenshot(path=f'/tmp/intro3b-{name}.png')
            put('i4-t', 3.14); check(not ok(4), 'd4 sans enrouler'); pg.click('#intro4 button.primary'); pg.wait_for_timeout(1600); check(pg.input_value('#i4-w') == '1', 'enroulement animé'); check(ok(4), 'd4')
            pg.locator('#intro4').screenshot(path=f'/tmp/intro4b-{name}.png')
            put('i5-a', 0); put('i5-b', 90); check(not ok(5), 'd5 trop tôt'); put('i5-b', 120); check(ok(5), 'd5')
            for q, a in (('i01', 'Il ne change pas'), ('i02', 'Environ 0,87'), ('i03', '(4 ; 3)'), ('i04', '(0 ; 1)'), ('i05', 'sin 100° est plus grand')): pg.locator(f'#ex-{q} .answers button', has_text=a).click()
            check(pg.inner_text('#intro-quiz .ex-progress b') == '5 / 5', 'quiz')
            pg.reload(); pg.wait_for_timeout(400); check(pg.locator('.defi.ok').count() == 5, 'défis conservés')
            pg.screenshot(path=f'/tmp/haut-{name}.png'); check(not errs, errs)
            check(pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth') <= 2, 'débordement')
            c.close()
        b.close()
finally: srv.terminate()
assert abs(2 * math.cos(math.radians(120)) + 1) < 1e-9
print('OK' if not fails else f'{fails} échec(s)'); sys.exit(1 if fails else 0)
