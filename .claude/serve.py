"""手元で確かめるためのサーバー。public/ をそのまま配信する。

python3 -m http.server は、ファイルの有効期限を伝えない。そのためブラウザが前の版の JS を使い続け、
新しい HTML と混ざって画面が動かなくなることがある。no-store を付けて、毎回読み直させる。
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PORT = 8765
PUBLIC = Path(__file__).resolve().parent.parent / "public"


class NoStoreHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", PORT), partial(NoStoreHandler, directory=str(PUBLIC))).serve_forever()
