"""
Hosting lokal (127.0.0.1:8765) untuk versi web Sketch Sticky Notes.
Dijalankan tanpa jendela console:  pythonw web\\serve.pyw

Server melayani root repo supaya web/index.html bisa memuat
../shared/core.js yang sama dengan platform lain.
"""

import http.server
import os
import socketserver
import sys

WEB_DIR = os.path.dirname(os.path.abspath(__file__))
BASE_DIR = os.path.dirname(WEB_DIR)
PORT = 8765
LOG_FILE = os.path.join(BASE_DIR, "server.log")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def log_message(self, fmt, *args):
        try:
            with open(LOG_FILE, "a", encoding="utf-8") as f:
                f.write((fmt % args) + "\n")
        except Exception:
            pass


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    try:
        with Server(("127.0.0.1", PORT), Handler) as srv:
            srv.serve_forever()
    except OSError:
        # kemungkinan besar hosting sudah berjalan di port yang sama
        sys.exit(0)


if __name__ == "__main__":
    main()
