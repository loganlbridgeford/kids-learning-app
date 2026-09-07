#!/usr/bin/env python3
"""
Local Grok Voice (xAI TTS) proxy for Learning Quest.

Never expose your API key in the browser — this proxy keeps it server-side.

Usage:
  export XAI_API_KEY=xai-...
  python3 scripts/tts-proxy.py

Listens on http://127.0.0.1:8787
  POST /tts  JSON: { "text": "...", "voice_id": "ara" }
  GET  /health
"""
from __future__ import annotations

import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

PORT = int(os.environ.get("TTS_PROXY_PORT", "8787"))
XAI_TTS = "https://api.x.ai/v1/tts"
DEFAULT_VOICE = os.environ.get("GROK_VOICE_ID", "ara")  # warm, natural for kids


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        if self.path.startswith("/health"):
            key_ok = bool(os.environ.get("XAI_API_KEY"))
            body = json.dumps({
                "ok": True,
                "grok": key_ok,
                "voice_id": DEFAULT_VOICE,
            }).encode()
            self.send_response(200)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        self.send_error(404)

    def do_POST(self):
        if self.path.rstrip("/") != "/tts":
            self.send_error(404)
            return

        api_key = os.environ.get("XAI_API_KEY", "").strip()
        if not api_key:
            body = b'{"error":"XAI_API_KEY not set on TTS proxy"}'
            self.send_response(503)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        length = int(self.headers.get("Content-Length", "0"))
        try:
            payload = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            self.send_error(400, "Invalid JSON")
            return

        text = (payload.get("text") or "").strip()
        if not text:
            self.send_error(400, "Missing text")
            return
        if len(text) > 2000:
            text = text[:2000]

        voice_id = (payload.get("voice_id") or DEFAULT_VOICE).strip() or DEFAULT_VOICE
        req_body = json.dumps({
            "text": text,
            "voice_id": voice_id,
            "language": "en",
            "speed": float(payload.get("speed") or 0.9),
            "text_normalization": True,
        }).encode()

        req = Request(
            XAI_TTS,
            data=req_body,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            method="POST",
        )
        try:
            with urlopen(req, timeout=30) as resp:
                audio = resp.read()
                ctype = resp.headers.get("Content-Type", "audio/mpeg")
        except HTTPError as e:
            err = e.read()
            self.send_response(e.code)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(err)))
            self.end_headers()
            self.wfile.write(err)
            return
        except URLError as e:
            msg = json.dumps({"error": str(e.reason)}).encode()
            self.send_response(502)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(msg)))
            self.end_headers()
            self.wfile.write(msg)
            return

        self.send_response(200)
        self._cors()
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(audio)))
        self.end_headers()
        self.wfile.write(audio)


def main() -> int:
    if not os.environ.get("XAI_API_KEY"):
        print("WARNING: XAI_API_KEY is not set — /tts will return 503 until you export it.", file=sys.stderr)
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"Grok Voice TTS proxy on http://127.0.0.1:{PORT}  (voice={DEFAULT_VOICE})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
