"""Loopback-only UI fixture; never connects to or controls a Home Assistant home."""

import argparse
from datetime import datetime,timedelta,timezone
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
import sys
from urllib.parse import unquote,urlsplit

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from custom_components.scene_library.daylight.curves import defaults,evaluate


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        path=unquote(urlsplit(self.path).path)
        if path=="/fixture.json":
            day=datetime(2026,3,21,tzinfo=timezone.utc)
            events=[{name:day+timedelta(days=offset,hours=hour)
                     for name,hour in (("sunrise",6),("noon",12),("sunset",18),("midnight",0))}
                    for offset in (-1,0,1)]
            data={
                "catalog":json.loads((ROOT/"custom_components/scene_library/catalog/catalog.json").read_text(encoding="utf-8")),
                "defaults":defaults(),
                "samples":[{"hour":index/4,**evaluate(day+timedelta(minutes=index*15),defaults(),events)} for index in range(96)],
            }
            body=json.dumps(data).encode()
            content_type="application/json"
        else:
            if path=="/":
                file=ROOT/"frontend/preview.html"
            else:
                prefixes={
                    "/scene_library/static/0.1.0/":ROOT/"custom_components/scene_library/frontend",
                    "/scene_library/catalog/":ROOT/"custom_components/scene_library/catalog",
                }
                selected=next(((prefix,root) for prefix,root in prefixes.items() if path.startswith(prefix)),None)
                if not selected:
                    self.send_error(404)
                    return
                prefix,root=selected
                file=(root/path[len(prefix):]).resolve()
                if not file.is_relative_to(root):
                    self.send_error(404)
                    return
            if not file.is_file():
                self.send_error(404)
                return
            body=file.read_bytes()
            content_type="text/javascript" if file.suffix==".js" else mimetypes.guess_type(file)[0] or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type",content_type)
        self.send_header("Content-Length",str(len(body)))
        self.send_header("Cache-Control","no-store")
        self.end_headers()
        self.wfile.write(body)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port",type=int,default=8124)
    args=parser.parse_args()
    print(f"UI fixture: http://127.0.0.1:{args.port}",flush=True)
    ThreadingHTTPServer(("127.0.0.1",args.port),Handler).serve_forever()
