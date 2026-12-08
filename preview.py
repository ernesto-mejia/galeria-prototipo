from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit, unquote

DEMO=Path(__file__).resolve().parent
PROJECT=Path(r"C:\xampp\htdocs\kc2026")
ALLOWED={"ev3","ev4","ev5_en","ev9","pv5","seltos"}
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        parts=unquote(urlsplit(path).path).strip("/").split("/")
        if parts[0] in ALLOWED:
            root=PROJECT
        elif parts[0]=="showroom-live":
            root=DEMO
            parts=parts[1:]
        else:
            root=DEMO
        dest=root.joinpath(*parts).resolve()
        return str(dest) if dest.is_relative_to(root.resolve()) else str(DEMO/"404")
    def list_directory(self,path):
        self.send_error(403)
        return None
    def end_headers(self):
        self.send_header("Cache-Control","no-cache")
        super().end_headers()

if __name__=="__main__":
    print("Demo: http://127.0.0.1:8793/showroom-live/",flush=True)
    ThreadingHTTPServer(("127.0.0.1",8793),Handler).serve_forever()

