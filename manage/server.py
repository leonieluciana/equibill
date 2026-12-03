"""
EquiBill Manage – lokaler Vorschau-Server (nur für die Entwicklung)

Startet einen Webserver für den Ordner manage/app auf http://localhost:8745.
Unterschied zu „python3 -m http.server“: Der Browser bekommt die Anweisung,
nichts zwischenzuspeichern (Cache-Control: no-store). So läuft nach jeder
Code-Änderung sicher die neue Fassung und nicht eine alte aus dem Zwischenspeicher.

Start (im Projektordner equibill/):   python3 manage/server.py
Beenden:                              Ctrl + C

Nur Python-Standardbibliothek, nichts zu installieren. Der Server ist nur auf
diesem Rechner erreichbar (127.0.0.1), nicht im Netzwerk.
"""
import functools
import http.server
import pathlib

PORT = 8745
APP_DIR = pathlib.Path(__file__).resolve().parent / "app"


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCacheHandler, directory=str(APP_DIR))
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as server:
        print(f"EquiBill Manage läuft auf http://localhost:{PORT}  (beenden mit Ctrl + C)")
        server.serve_forever()
