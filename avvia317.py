"""Server locale per la versione PC, inclusi intervalli HTTP per i filmati."""
import os
import re
import sys
import webbrowser
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

BASE = Path(__file__).resolve().parent
PORT = 8317

class LocalGame(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      '.glb': 'model/gltf-binary', '.mjs': 'text/javascript',
                      '.js': 'text/javascript', '.webp': 'image/webp',
                      '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json'}

    def list_directory(self, path):
        return self.send_error(404)

    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if not path.is_relative_to(BASE) or '.git' in path.parts:
            return self.send_error(404)
        self.remaining = None
        match = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', ''))
        if not match or not path.is_file():
            return super().send_head()
        length = path.stat().st_size
        start = int(match[1])
        end = min(length - 1, int(match[2]) if match[2] else length - 1)
        if start > end:
            return self.send_error(416)
        self.remaining = end - start + 1
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(str(path)))
        self.send_header('Content-Range', f'bytes {start}-{end}/{length}')
        self.send_header('Content-Length', str(self.remaining))
        self.end_headers()
        f = path.open('rb')
        f.seek(start)
        return f

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def copyfile(self, source, outputfile):
        try:
            if self.remaining is None:
                return super().copyfile(source, outputfile)
            while self.remaining > 0:
                data = source.read(min(self.remaining, 262144))
                if not data:
                    break
                self.remaining -= len(data)
                outputfile.write(data)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    def log_message(self, fmt, *args):
        if len(args) < 2 or str(args[1]) not in ('200', '206', '304'):
            super().log_message(fmt, *args)

if __name__ == '__main__':
    os.chdir(BASE)
    url = f'http://127.0.0.1:{PORT}/?mode=pc&v=317'
    with ThreadingHTTPServer(('127.0.0.1', PORT), LocalGame) as server:
        server.request_queue_size = 64
        print('OmegaReal Play V317   |  ', url, flush=True)
        print('Tieni aperta questa finestra durante il gioco. Premi Ctrl+C per chiudere.')
        if '--no-browser' not in sys.argv:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

