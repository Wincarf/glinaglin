#!/usr/bin/env python3
import functools
import json
import re
import shutil
import subprocess
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def main():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    chrome = shutil.which('google-chrome') or '/home/ubuntu/.local/bin/google-chrome'
    url = f'http://127.0.0.1:{port}/tests/index.html'

    try:
        with tempfile.TemporaryDirectory() as profile:
            command = [
                chrome,
                '--headless=new',
                '--disable-gpu',
                '--no-sandbox',
                '--no-first-run',
                '--virtual-time-budget=5000',
                f'--user-data-dir={profile}',
                '--dump-dom',
                url,
            ]
            completed = subprocess.run(command, capture_output=True, text=True, timeout=30)
    finally:
        server.shutdown()
        server.server_close()

    output = completed.stdout
    match = re.search(r'TEST_RESULTS (\d+)/(\d+) (\{.*?\})</pre>', output, re.DOTALL)
    if not match:
        print('FAIL: test result marker not found')
        print('chrome stderr:', completed.stderr[-2000:])
        print('dom tail:', output[-2000:])
        return 2

    passed, total, payload_json = match.groups()
    payload = json.loads(payload_json)
    failures = payload.get('failures', [])
    if failures:
        print(f'FAIL {passed}/{total}')
        for failure in failures:
            print(f"- {failure['name']}: {failure['message']}")
        return 1

    print(f'PASS {passed}/{total}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
