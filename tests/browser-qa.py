"""Real Chromium rendering and navigation regression tests. No production deployment."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
SCREENSHOTS = ROOT / "qa-screenshots"
VISUAL_PAGES = {"index.html","collaborators.html","profile.html?id=mars","profile.html?id=akiw","profile.html?id=yaya","world.html","recruit.html","news.html"}
PAGES = sorted(p.name for p in ROOT.glob("*.html"))
PROFILES = {"mars":"馬爾斯Mars","akiw":"Akiw","yaya":"芽芽","adi":"阿迪","yetu":"葉荼"}
SIZES = [(1440,900),(1024,768),(961,720),(768,1024),(390,844),(320,568),(667,375)]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

def main():
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/"
    issues=[];checks=0
    SCREENSHOTS.mkdir(exist_ok=True)
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True)
            for width,height in SIZES:
                ctx=browser.new_context(viewport={"width":width,"height":height},device_scale_factor=1)
                page=ctx.new_page()
                runtime=[]
                page.on("pageerror",lambda error:runtime.append(str(error)))
                for url in PAGES+[f"profile.html?id={i}" for i in PROFILES]+["profile.html?id=not-found"]:
                    try:
                        runtime.clear()
                        response=page.goto(base+url,wait_until="load",timeout=15000)
                        assert response and response.status==200, f"HTTP {response.status if response else '?'}"
                        assert page.locator("h1").count()==1
                        assert page.locator("main#main-content").count()==1
                        assert page.locator(".skip-link").get_attribute("href")=="#main-content"
                        errors=page.evaluate("""async () => {
                            const failures=[];
                            for(const img of document.images){
                                img.loading='eager';
                                try{await img.decode();if(!img.naturalWidth)failures.push(img.getAttribute('src'));}
                                catch(e){failures.push(img.getAttribute('src'));}
                            }
                            return failures;
                        }""")
                        assert not errors, f"broken images: {errors}"
                        overflow=page.evaluate("document.documentElement.scrollWidth-innerWidth")
                        assert overflow<=2, f"horizontal overflow {overflow}px"
                        assert not runtime, f"JS errors: {runtime}"
                        if url.startswith("profile.html?id="):
                            ident=url.split("=")[-1]
                            if ident in PROFILES:
                                assert page.locator(".page-hero h1").inner_text()==PROFILES[ident]
                                assert page.locator(".breadcrumb [aria-current=page]").inner_text()==PROFILES[ident]
                                assert page.locator(".profile-layout h2").inner_text()=="關於"+PROFILES[ident]
                            else:
                                assert page.get_by_text("尚無公開個人資料").is_visible()
                        if url=="collaborators.html":
                            assert page.locator("[data-directory=collaborators] .member-card").count()==4
                            assert page.locator(".member-card-with-photo").count()==1
                        if (width,height) in [(1440,900),(390,844)] and url in VISUAL_PAGES:
                            name=url.replace(".html","").replace("?id=","-")
                            page.screenshot(path=str(SCREENSHOTS/f"{width}x{height}-{name}.png"),full_page=True,animations="disabled")
                        checks+=1
                    except Exception as exc:
                        issues.append({"viewport":f"{width}x{height}","page":url,"error":str(exc)})
                        print("FAIL",width,height,url,str(exc),flush=True)
                try:
                    page.goto(base+"index.html",wait_until="load")
                    page.keyboard.press("Tab")
                    assert page.locator(".skip-link").evaluate("(el) => el === document.activeElement")
                    page.keyboard.press("Enter")
                    assert page.locator("main").evaluate("(el) => el === document.activeElement")
                    if width<=960:
                        toggle=page.locator(".menu-toggle")
                        assert toggle.is_visible()
                        toggle.click()
                        assert toggle.get_attribute("aria-expanded")=="true"
                        assert toggle.get_attribute("aria-label")=="關閉選單"
                        assert page.locator(".nav-links").is_visible()
                        page.keyboard.press("Escape")
                        assert toggle.get_attribute("aria-expanded")=="false"
                        assert not page.locator(".nav-links").is_visible()
                        toggle.click()
                    else:
                        assert not page.locator(".menu-toggle").is_visible()
                    page.locator(".nav-links a[href='world.html']").click()
                    page.wait_for_url("**/world.html")
                    assert page.get_by_role("heading",name="群羽之境",exact=True).is_visible()
                    page.locator(".lore-jump a[href='#inhabitants']").click()
                    page.wait_for_url("**/world.html#inhabitants")
                    page.goto(base+"collaborators.html")
                    page.locator("[data-directory=collaborators] a[href='profile.html?id=akiw']").click()
                    page.wait_for_url("**/profile.html?id=akiw")
                    assert page.locator(".profile-photo").get_attribute("src")=="assets/akiw-avatar.webp"
                    page.locator("#profile-content a[href='creators.html']").click()
                    page.wait_for_url("**/creators.html")
                    assert page.locator("[data-directory=creators] .member-card").count()==1
                    checks+=1
                except Exception as exc:
                    issues.append({"viewport":f"{width}x{height}","page":"navigation flow","error":str(exc)})
                ctx.close()
                print(f"Completed {width}x{height}: {len(issues)} issue(s) so far",flush=True)
            browser.close()
    finally:
        server.shutdown()
    print(json.dumps({"successful_checks":checks,"issues":issues},ensure_ascii=False),flush=True)
    return 1 if issues else 0
if __name__=="__main__":
    sys.exit(main())
