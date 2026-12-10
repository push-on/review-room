#!/usr/bin/env python3
"""Review Room: a small self-hosted video review app (timecoded comments, drawings on the frame, versions, approvals).

One file, Python 3.8+ standard library only. ffmpeg / ffprobe on PATH are optional (posters, video info, `frame`).

  python reviewroom.py serve [--port 8765] [--share] [--open]     start the app at http://127.0.0.1:8765
  python reviewroom.py add VIDEO... --project NAME [--asset ID]      add videos (with --asset: a new version of it)
  python reviewroom.py list                                          projects, assets and versions
  python reviewroom.py comments [--project P] [--asset A] [--open] [--json]
  python reviewroom.py reply ID "text" [--by NAME] [--resolve]
  python reviewroom.py resolve ID [--reopen]
  python reviewroom.py status PROJECT ASSET STATUS [--version N]    needs-review | in-progress | changes | approved | none
  python reviewroom.py frame ID [-o out.jpg]                         the commented frame as an image (needs ffmpeg)
  python reviewroom.py key [--new]                                   the share key

Data: ./data next to this file (or --data DIR / REVIEWROOM_DATA). See AGENTS.md for the format and the HTTP API.
"""
import argparse
import contextlib
import hmac
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import threading
import time
import uuid
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

APP = Path(__file__).resolve().parent
WEB = APP / "web"
VERSION = "1.0.0"
STATUSES = ("needs-review", "in-progress", "changes", "approved")
VIDEO_EXT = (".mp4", ".mov", ".webm", ".m4v")
TOOLS = ("pen", "arrow", "rect", "ellipse")
LOOPBACK = ("127.0.0.1", "localhost", "::1")
SAFE = re.compile(r"[a-z0-9][a-z0-9-]{0,63}")
TYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
         ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json",
         ".png": "image/png", ".jpg": "image/jpeg", ".mp4": "video/mp4", ".m4v": "video/mp4",
         ".mov": "video/quicktime", ".webm": "video/webm"}


class HttpError(Exception):
    def __init__(self, code, msg):
        super().__init__(msg)
        self.code, self.msg = code, msg


def now():
    return time.strftime("%Y-%m-%d %H:%M:%S")


def new_id():
    return uuid.uuid4().hex[:10]


def slug(s, taken=()):
    base = re.sub(r"[^a-z0-9]+", "-", str(s).lower()).strip("-")[:48].strip("-") or "item"
    out, i = base, 2
    while out in taken:
        out, i = f"{base}-{i}", i + 1
    return out


def num(v, lo=None, hi=None):
    try:
        f = float(v)
    except (TypeError, ValueError):
        return None
    if f != f:  # NaN
        return None
    if lo is not None:
        f = max(lo, f)
    if hi is not None:
        f = min(hi, f)
    return f


def timecode(t, fps):
    r = max(1, round(fps or 30))
    f = round((t or 0) * r)
    s = f // r
    return "%02d:%02d:%02d:%02d" % (s // 3600, s // 60 % 60, s % 60, f % r)


# ---------------------------------------------------------------- media helpers (ffmpeg is optional)
def probe(path):
    exe = shutil.which("ffprobe")
    if not exe:
        return {}
    try:
        out = subprocess.run([exe, "-v", "error", "-select_streams", "v:0", "-show_entries",
                              "stream=width,height,r_frame_rate:format=duration", "-of", "json", str(path)],
                             capture_output=True, text=True, timeout=60, stdin=subprocess.DEVNULL).stdout
        j = json.loads(out or "{}")
        s = (j.get("streams") or [{}])[0]
        a, _, b = (s.get("r_frame_rate") or "0/1").partition("/")
        fps = float(a) / float(b or 1) if float(b or 1) else 0
        info = {"w": s.get("width"), "h": s.get("height"), "dur": round(float((j.get("format") or {}).get("duration") or 0), 3)}
        if 1 <= fps <= 240:
            info["fps"] = round(fps, 3)
        return {k: v for k, v in info.items() if v}
    except (OSError, ValueError, subprocess.SubprocessError):
        return {}


def make_poster(src, dst, dur):
    exe = shutil.which("ffmpeg")
    if not exe:
        return False
    t = min(1.0, (dur or 0) / 3)
    try:
        subprocess.run([exe, "-nostdin", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", str(src), "-frames:v", "1",
                        "-vf", "scale=640:640:force_original_aspect_ratio=decrease", "-q:v", "4", str(dst)],
                       capture_output=True, timeout=120)
    except (OSError, subprocess.SubprocessError):
        return False
    return dst.exists()


# ---------------------------------------------------------------- storage
class FileLock:
    """Cross-process lock so the server and the CLI can both write the data folder."""

    def __init__(self, path):
        self.path = path

    def __enter__(self):
        end = time.time() + 15
        while True:
            try:
                self.fd = os.open(self.path, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
                return self
            except FileExistsError:
                with contextlib.suppress(OSError):
                    if time.time() - self.path.stat().st_mtime > 60:
                        self.path.unlink()
                if time.time() > end:
                    raise HttpError(503, "the data folder is locked by another process")
                time.sleep(0.02)

    def __exit__(self, *a):
        os.close(self.fd)
        with contextlib.suppress(OSError):
            self.path.unlink()


class Store:
    def __init__(self, root):
        self.root = Path(root).resolve()
        (self.root / "projects").mkdir(parents=True, exist_ok=True)
        self.mutex = threading.Lock()

    # files
    def pdir(self, pid):
        return self.root / "projects" / pid

    def ids(self):
        return sorted(p.parent.name for p in (self.root / "projects").glob("*/project.json"))

    def load(self, pid):
        if not SAFE.fullmatch(pid or ""):
            return None
        f = self.pdir(pid) / "project.json"
        return json.loads(f.read_text(encoding="utf-8")) if f.exists() else None

    def require(self, pid):
        p = self.load(pid)
        if p is None:
            raise HttpError(404, f"no project '{pid}'")
        return p

    def _save(self, p):
        d = self.pdir(p["id"])
        d.mkdir(parents=True, exist_ok=True)
        p["rev"] = p.get("rev", 0) + 1
        p["updated"] = now()
        tmp = d / "project.json.tmp"
        tmp.write_text(json.dumps(p, indent=1, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp, d / "project.json")

    @contextlib.contextmanager
    def edit(self, pid):
        with self.mutex, FileLock(self.root / ".lock"):
            p = self.require(pid)
            yield p
            self._save(p)

    # lookups
    def find_project(self, name):
        name = str(name or "").strip()
        for pid in self.ids():
            p = self.load(pid)
            if p and (pid == name or p["title"].lower() == name.lower()):
                return p
        return None

    @staticmethod
    def asset(p, aid):
        a = next((a for a in p["assets"] if a["id"] == aid), None)
        if not a:
            raise HttpError(404, f"no asset '{aid}' in '{p['id']}'")
        return a

    @staticmethod
    def version(a, n=None):
        if not a["versions"]:
            raise HttpError(404, "asset has no versions")
        if n in (None, "", 0):
            return a["versions"][-1]
        v = next((v for v in a["versions"] if v["n"] == int(n)), None)
        if not v:
            raise HttpError(404, f"no version {n}")
        return v

    def find_comment(self, cid):
        for pid in self.ids():
            p = self.load(pid)
            for c in p["comments"]:
                if c["id"] == cid:
                    return p, c
        raise HttpError(404, f"no comment '{cid}'")

    # projects and assets
    def create(self, title):
        title = str(title or "").strip()[:120]
        if not title:
            raise HttpError(400, "title required")
        with self.mutex, FileLock(self.root / ".lock"):
            p = {"id": slug(title, self.ids()), "title": title, "created": now(), "assets": [], "comments": []}
            self._save(p)
        return p

    def add_video(self, pid, src, name, asset=None, title=None, move=False):
        ext = Path(name).suffix.lower()
        if ext not in VIDEO_EXT:
            raise HttpError(400, f"unsupported file type '{ext}' (use {', '.join(VIDEO_EXT)})")
        self.require(pid)
        info = probe(src)
        # copy outside the lock (files can be large), then claim the version number under it
        stage = self.pdir(pid) / "media" / ".incoming"
        stage.mkdir(parents=True, exist_ok=True)
        tmp = stage / (new_id() + ext)
        (shutil.move if move else shutil.copy2)(str(src), str(tmp))
        try:
            with self.edit(pid) as p:
                a = self.asset(p, asset) if asset else None
                if not a:
                    t = (title or Path(name).stem).strip()[:120] or "Untitled"
                    a = {"id": slug(t, {x["id"] for x in p["assets"]}), "title": t, "created": now(), "versions": []}
                    p["assets"].append(a)
                n = max([v["n"] for v in a["versions"]] or [0]) + 1
                d = self.pdir(pid) / "media" / a["id"]
                d.mkdir(parents=True, exist_ok=True)
                f = d / f"v{n}{ext}"
                os.replace(tmp, f)
                v = {"n": n, "file": f.name, "name": Path(name).name, "created": now(), "size": f.stat().st_size,
                     "status": "needs-review", **info}
                a["versions"].append(v)
                if info.get("fps"):
                    a["fps"] = info["fps"]
        finally:
            with contextlib.suppress(OSError):
                tmp.unlink()
        if make_poster(f, d / f"v{n}.jpg", info.get("dur")):
            with self.edit(pid) as p:
                self.version(self.asset(p, a["id"]), n)["poster"] = f"v{n}.jpg"
        return a, v

    def trash(self, pid, aid, n=None):
        """Moves an asset (or one version) into data/trash; nothing is deleted."""
        with self.edit(pid) as p:
            a = self.asset(p, aid)
            dst = self.root / "trash" / f"{time.strftime('%Y%m%d-%H%M%S')}-{pid}-{aid}"
            dst.mkdir(parents=True, exist_ok=True)
            src = self.pdir(pid) / "media" / aid
            if n:
                v = self.version(a, n)
                for f in src.glob(f"v{v['n']}.*"):
                    shutil.move(str(f), str(dst / f.name))
                a["versions"].remove(v)
                gone = [c for c in p["comments"] if c["asset"] == aid and c["v"] == v["n"]]
            else:
                if src.exists():
                    shutil.move(str(src), str(dst / "media"))
                p["assets"].remove(a)
                gone = [c for c in p["comments"] if c["asset"] == aid]
            (dst / "removed.json").write_text(json.dumps({"asset": a, "comments": gone}, indent=1, ensure_ascii=False), encoding="utf-8")
            p["comments"] = [c for c in p["comments"] if c not in gone]
            if not a["versions"] and a in p["assets"]:
                p["assets"].remove(a)

    def set_status(self, pid, aid, status, n=None):
        status = "" if status in (None, "none") else status
        if status and status not in STATUSES:
            raise HttpError(400, f"status must be one of {', '.join(STATUSES)} or none")
        with self.edit(pid) as p:
            v = self.version(self.asset(p, aid), n)
            v["status"] = status
            v["status_at"] = now()
            return v

    # comments
    @staticmethod
    def clean_draw(d):
        out = []
        for s in (d if isinstance(d, list) else [])[:100]:
            if not isinstance(s, dict) or s.get("tool") not in TOOLS:
                continue
            pts = []
            for q in (s.get("pts") or [])[:2000]:
                if isinstance(q, (list, tuple)) and len(q) == 2:
                    x, y = num(q[0], 0, 1), num(q[1], 0, 1)
                    if x is not None and y is not None:
                        pts.append([round(x, 4), round(y, 4)])
            if len(pts) < 2:
                continue
            c = s.get("c") if isinstance(s.get("c"), str) and re.fullmatch(r"#[0-9a-fA-F]{3,8}", s.get("c")) else "#ff3b30"
            out.append({"tool": s["tool"], "c": c, "pts": pts if s["tool"] == "pen" else pts[:1] + pts[-1:]})
        return out

    def add_comment(self, pid, d):
        text = str(d.get("text") or "").strip()[:5000]
        if not text:
            raise HttpError(400, "text required")
        with self.edit(pid) as p:
            a = self.asset(p, d.get("asset"))
            v = self.version(a, d.get("v"))
            x, y = num(d.get("x"), 0, 1), num(d.get("y"), 0, 1)
            c = {"id": new_id(), "asset": a["id"], "v": v["n"], "t": round(num(d.get("t"), 0) or 0, 3),
                 "x": None if x is None or y is None else round(x, 4), "y": None if x is None or y is None else round(y, 4),
                 "draw": self.clean_draw(d.get("draw")), "text": text,
                 "author": str(d.get("author") or "Guest").strip()[:40] or "Guest",
                 "status": "open", "created": now(), "replies": []}
            p["comments"].append(c)
        return c

    def patch_comment(self, pid, cid, d, can_edit_any=True):
        with self.edit(pid) as p:
            c = next((c for c in p["comments"] if c["id"] == cid), None)
            if not c:
                raise HttpError(404, f"no comment '{cid}'")
            if d.get("status") in ("open", "resolved"):
                c["status"] = d["status"]
                c["status_by"] = str(d.get("author") or d.get("by") or "").strip()[:40] or None
            if d.get("text"):
                if not can_edit_any and str(d.get("author") or "") != c["author"]:
                    raise HttpError(403, "only the author can edit this comment")
                c["text"] = str(d["text"]).strip()[:5000]
                c["edited"] = now()
            if d.get("reply"):
                by = str(d.get("author") or d.get("by") or "Guest").strip()[:40] or "Guest"
                c.setdefault("replies", []).append({"id": new_id(), "author": by, "text": str(d["reply"]).strip()[:5000], "created": now()})
            return c

    def delete_comment(self, pid, cid):
        with self.edit(pid) as p:
            n = len(p["comments"])
            p["comments"] = [c for c in p["comments"] if c["id"] != cid]
            if len(p["comments"]) == n:
                raise HttpError(404, f"no comment '{cid}'")

    def summary(self, p):
        last = next((a for a in reversed(p["assets"]) if a["versions"]), None)
        pv = last and last["versions"][-1]
        return {"id": p["id"], "title": p["title"], "updated": p.get("updated"), "assets": len(p["assets"]),
                "open": sum(1 for c in p["comments"] if c["status"] == "open"),
                "poster": f"media/{p['id']}/{last['id']}/{pv['poster']}" if pv and pv.get("poster") else None}

    # sharing
    def key(self, renew=False):
        f = self.root / "config.json"
        cfg = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
        if renew or not cfg.get("key"):
            cfg["key"] = new_id() + new_id()
            f.write_text(json.dumps(cfg, indent=1), encoding="utf-8")
        return cfg["key"]


# ---------------------------------------------------------------- HTTP
class Handler(BaseHTTPRequestHandler):
    store = None
    share = False
    server_version = "ReviewRoom/" + VERSION

    def log_message(self, *a):
        pass

    # responses
    def send_json(self, code, data, extra=()):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def send_file(self, path, cache="no-cache"):
        size = path.stat().st_size
        start, end, code = 0, size - 1, 200
        m = re.fullmatch(r"bytes=(\d*)-(\d*)", (self.headers.get("Range") or "").strip())
        if m and (m.group(1) or m.group(2)):
            if m.group(1):
                start = int(m.group(1))
                end = min(int(m.group(2)), size - 1) if m.group(2) else size - 1
            else:
                start = max(0, size - int(m.group(2)))
            if start > end:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            code = 206
        self.send_response(code)
        self.send_header("Content-Type", TYPES.get(path.suffix.lower(), "application/octet-stream"))
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", cache)
        if code == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        if self.command == "HEAD":
            return
        try:
            with open(path, "rb") as f:
                f.seek(start)
                left = end - start + 1
                while left > 0:
                    chunk = f.read(min(512 * 1024, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    # who is asking
    def role(self, q):
        """'owner' for this machine's own browser, 'guest' for someone holding the share key, else None."""
        host = urlsplit("//" + (self.headers.get("Host") or "")).hostname
        if self.client_address[0] in ("127.0.0.1", "::1") and host in LOOPBACK:
            return "owner"
        if not self.share:
            return None
        key = self.store.key()
        given = (q.get("key") or [""])[0]
        for part in (self.headers.get("Cookie") or "").split(";"):
            k, _, v = part.strip().partition("=")
            if k == "rr_key" and not given:
                given = v
        return "guest" if given and hmac.compare_digest(given, key) else None

    def check_write(self, kinds):
        origin = self.headers.get("Origin")
        if origin and urlsplit(origin).netloc != (self.headers.get("Host") or ""):
            raise HttpError(403, "cross-site request refused")
        ctype = (self.headers.get("Content-Type") or "").split(";")[0].strip().lower()
        if not any(ctype == k or (k.endswith("/") and ctype.startswith(k)) for k in kinds):
            raise HttpError(415, f"Content-Type must be {' or '.join(kinds)}")

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 2_000_000:
            raise HttpError(413, "body too large")
        try:
            d = json.loads(self.rfile.read(n) or b"{}")
        except ValueError:
            d = None
        if not isinstance(d, dict):
            raise HttpError(400, "body must be a JSON object")
        return d

    def do_GET(self):
        self.dispatch("GET")

    def do_HEAD(self):
        self.dispatch("GET")

    def do_POST(self):
        self.dispatch("POST")

    def do_PATCH(self):
        self.dispatch("PATCH")

    def do_DELETE(self):
        self.dispatch("DELETE")

    def dispatch(self, method):
        u = urlsplit(self.path)
        q = parse_qs(u.query)
        path = u.path
        try:
            role = self.role(q)
            if role is None:
                raise HttpError(401, "this review room needs the share link (ask the owner for it)")
            if role == "guest" and q.get("key"):   # remember the key in a cookie, then drop it from the address bar
                self.send_response(302)
                self.send_header("Set-Cookie", f"rr_key={q['key'][0]}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000")
                self.send_header("Location", path or "/")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            if path.startswith("/api/"):
                return self.api(method, path, q, role)
            if method != "GET":
                raise HttpError(405, "method not allowed")
            m = re.fullmatch(r"/media/([a-z0-9-]+)/([a-z0-9-]+)/(v\d+\.(?:mp4|mov|webm|m4v|jpg))", path)
            if m:
                f = self.store.pdir(m.group(1)) / "media" / m.group(2) / m.group(3)
                if SAFE.fullmatch(m.group(1)) and SAFE.fullmatch(m.group(2)) and f.is_file():
                    return self.send_file(f, "private, max-age=86400")
                raise HttpError(404, "not found")
            name = "index.html" if path in ("", "/") else path.lstrip("/")
            f = (WEB / name).resolve()
            if WEB.resolve() in f.parents and f.is_file():
                return self.send_file(f)
            raise HttpError(404, "not found")
        except HttpError as e:
            self.send_json(e.code, {"error": e.msg})
        except Exception as e:  # keep serving; report the problem to the caller
            self.send_json(500, {"error": f"{type(e).__name__}: {e}"})

    def api(self, method, path, q, role):
        S = self.store
        owner = role == "owner"
        parts = [p for p in path.split("/")[2:] if p]

        def need_owner():
            if not owner:
                raise HttpError(403, "only the owner can do this")

        if parts == ["info"] and method == "GET":
            return self.send_json(200, {"app": "review-room", "version": VERSION, "role": role, "share": self.share,
                                        "statuses": STATUSES, "ffmpeg": bool(shutil.which("ffmpeg"))})
        if parts == ["projects"]:
            if method == "GET":
                return self.send_json(200, [S.summary(S.load(i)) for i in S.ids()])
            if method == "POST":
                need_owner()
                self.check_write(["application/json"])
                return self.send_json(201, S.create(self.body().get("title")))
        if len(parts) >= 2 and parts[0] == "projects":
            pid = parts[1]
            rest = parts[2:]
            if not rest:
                if method == "GET":
                    p = S.require(pid)
                    rev = (q.get("rev") or [""])[0]
                    return self.send_json(200, {"rev": p.get("rev"), "same": True} if rev == str(p.get("rev")) else p)
                if method == "PATCH":
                    need_owner()
                    self.check_write(["application/json"])
                    title = str(self.body().get("title") or "").strip()[:120]
                    if not title:
                        raise HttpError(400, "title required")
                    with S.edit(pid) as p:
                        p["title"] = title
                    return self.send_json(200, p)
            if rest == ["upload"] and method == "POST":
                need_owner()
                self.check_write(["video/", "application/octet-stream"])
                return self.upload(pid, q)
            if len(rest) == 2 and rest[0] == "assets":
                aid = rest[1]
                if method == "PATCH":
                    self.check_write(["application/json"])
                    d = self.body()
                    if "title" in d:
                        need_owner()
                        with S.edit(pid) as p:
                            S.asset(p, aid)["title"] = str(d["title"]).strip()[:120] or aid
                    if "status" in d:
                        S.set_status(pid, aid, d["status"], d.get("v"))
                    return self.send_json(200, S.require(pid))
                if method == "DELETE":
                    need_owner()
                    self.check_write(["application/json"])
                    S.trash(pid, aid, (q.get("v") or [None])[0])
                    return self.send_json(200, S.require(pid))
            if rest == ["comments"] and method == "POST":
                self.check_write(["application/json"])
                return self.send_json(201, S.add_comment(pid, self.body()))
            if len(rest) == 2 and rest[0] == "comments":
                self.check_write(["application/json"])
                if method == "PATCH":
                    return self.send_json(200, S.patch_comment(pid, rest[1], self.body(), can_edit_any=owner))
                if method == "DELETE":
                    need_owner()
                    S.delete_comment(pid, rest[1])
                    return self.send_json(200, {"ok": True})
        raise HttpError(404, "no such API route")

    def upload(self, pid, q):
        name = Path((q.get("name") or ["video.mp4"])[0]).name
        if Path(name).suffix.lower() not in VIDEO_EXT:
            raise HttpError(400, f"unsupported file type (use {', '.join(VIDEO_EXT)})")
        n = int(self.headers.get("Content-Length") or 0)
        if n <= 0:
            raise HttpError(411, "Content-Length required")
        self.store.require(pid)
        tmpdir = self.store.root / "tmp"
        tmpdir.mkdir(exist_ok=True)
        tmp = tmpdir / (new_id() + Path(name).suffix.lower())
        left = n
        try:
            with open(tmp, "wb") as f:
                while left > 0:
                    chunk = self.rfile.read(min(1 << 20, left))
                    if not chunk:
                        break
                    f.write(chunk)
                    left -= len(chunk)
            if left:
                raise HttpError(400, "upload was cut off")
            a, v = self.store.add_video(pid, tmp, name, (q.get("asset") or [None])[0], (q.get("title") or [None])[0], move=True)
        finally:
            with contextlib.suppress(OSError):
                tmp.unlink()
        return self.send_json(201, {"asset": a["id"], "v": v["n"]})


def lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))   # no packet is sent; this only picks the outgoing interface
        ip = s.getsockname()[0]
        s.close()
        return ip
    except OSError:
        return None


# ---------------------------------------------------------------- CLI
def data_dir(args):
    return Path(args.data or os.environ.get("REVIEWROOM_DATA") or APP / "data")


def cmd_serve(S, a):
    Handler.store, Handler.share = S, a.share
    srv = ThreadingHTTPServer(("0.0.0.0" if a.share else "127.0.0.1", a.port), Handler)
    srv.daemon_threads = True
    url = f"http://127.0.0.1:{a.port}/"
    print(f"Review Room {VERSION}  data: {S.root}")
    print(f"  open        {url}")
    if a.share:
        k, ip = S.key(), lan_ip()
        if ip:
            print(f"  share (LAN) http://{ip}:{a.port}/?key={k}")
        print(f"  share (internet): run a tunnel to port {a.port} (see README), then add ?key={k} to its address")
    print("  Ctrl+C to stop")
    if a.open:
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


def cmd_add(S, a):
    p = S.find_project(a.project) or S.create(a.project)
    for v in a.videos:
        if not Path(v).is_file():
            sys.exit(f"not a file: {v}")
        asset, ver = S.add_video(p["id"], Path(v), Path(v).name, a.asset, a.title)
        print(f"{p['id']}/{asset['id']} v{ver['n']}  {v}")


def cmd_list(S, a):
    for pid in S.ids():
        p = S.load(pid)
        print(f"{pid}  \"{p['title']}\"  ({sum(1 for c in p['comments'] if c['status'] == 'open')} open comments)")
        for x in p["assets"]:
            for v in x["versions"]:
                print(f"   {x['id']} v{v['n']}  {v.get('status') or '-':12} {v.get('dur', '?')}s  {v['name']}")


def cmd_comments(S, a):
    out = []
    for pid in S.ids():
        p = S.load(pid)
        if a.project and pid != a.project and p["title"].lower() != a.project.lower():
            continue
        fps = {x["id"]: x.get("fps", 30) for x in p["assets"]}
        for c in sorted(p["comments"], key=lambda c: (c["asset"], c["v"], c["t"])):
            if (a.asset and c["asset"] != a.asset) or (a.open and c["status"] != "open"):
                continue
            out.append(dict(c, project=pid, timecode=timecode(c["t"], fps.get(c["asset"], 30))))
    if a.json:
        return print(json.dumps(out, indent=1, ensure_ascii=False))
    for c in out:
        pin = f"  pin {c['x']},{c['y']}" if c["x"] is not None else ""
        drw = f"  drawing: {len(c['draw'])} shape(s)" if c["draw"] else ""
        print(f"[{c['status']}] {c['id']}  {c['project']}/{c['asset']} v{c['v']} @ {c['timecode']} ({c['t']}s){pin}{drw}")
        print(f"    {c['author']}: {c['text']}")
        for r in c.get("replies", []):
            print(f"      > {r['author']}: {r['text']}")
    if not out:
        print("no comments")


def cmd_reply(S, a):
    p, c = S.find_comment(a.id)
    d = {"reply": a.text, "author": a.by}
    if a.resolve:
        d["status"] = "resolved"
    S.patch_comment(p["id"], a.id, d)
    print(f"replied to {a.id}" + (" and resolved it" if a.resolve else ""))


def cmd_resolve(S, a):
    p, c = S.find_comment(a.id)
    S.patch_comment(p["id"], a.id, {"status": "open" if a.reopen else "resolved", "author": a.by})
    print(("reopened " if a.reopen else "resolved ") + a.id)


def cmd_status(S, a):
    p = S.find_project(a.project)
    if not p:
        sys.exit(f"no project '{a.project}'")
    v = S.set_status(p["id"], a.asset, a.status, a.version)
    print(f"{p['id']}/{a.asset} v{v['n']}: {v['status'] or 'none'}")


def cmd_frame(S, a):
    p, c = S.find_comment(a.id)
    v = S.version(S.asset(p, c["asset"]), c["v"])
    src = S.pdir(p["id"]) / "media" / c["asset"] / v["file"]
    out = Path(a.o or f"frame_{c['id']}.jpg")
    exe = shutil.which("ffmpeg")
    if not exe:
        sys.exit("ffmpeg is not on PATH")
    vf = []
    if c["x"] is not None:   # mark the pin with a box
        vf.append(f"drawbox=x=iw*{c['x']}-24:y=ih*{c['y']}-24:w=48:h=48:color=red@0.9:t=6")
    for s in c["draw"]:
        if s["tool"] in ("rect", "ellipse", "arrow"):
            (x1, y1), (x2, y2) = s["pts"]
            vf.append(f"drawbox=x=iw*{min(x1, x2)}:y=ih*{min(y1, y2)}:w=iw*{abs(x2 - x1)}:h=ih*{abs(y2 - y1)}:color=red@0.8:t=4")
    subprocess.run([exe, "-nostdin", "-v", "error", "-y", "-ss", str(c["t"]), "-i", str(src), "-frames:v", "1"]
                   + (["-vf", ",".join(vf)] if vf else []) + [str(out)], check=True)
    print(f"{out}  ({c['author']}: {c['text']})")


def main(argv=None):
    ap = argparse.ArgumentParser(prog="reviewroom", description="Review Room: video review with timecoded comments.")
    ap.add_argument("--data", help="data folder (default ./data next to reviewroom.py, or REVIEWROOM_DATA)")
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("serve", help="start the web app")
    s.add_argument("--port", type=int, default=8765)
    s.add_argument("--share", action="store_true", help="let others with the share link review (LAN / tunnel)")
    s.add_argument("--open", action="store_true", help="open the browser")
    s = sub.add_parser("add", help="add videos to a project (created if missing)")
    s.add_argument("videos", nargs="+")
    s.add_argument("--project", required=True)
    s.add_argument("--asset", help="existing asset id: add as its next version")
    s.add_argument("--title")
    sub.add_parser("list", help="projects, assets and versions")
    s = sub.add_parser("comments", help="list comments")
    s.add_argument("--project")
    s.add_argument("--asset")
    s.add_argument("--open", action="store_true", help="only open comments")
    s.add_argument("--json", action="store_true")
    s = sub.add_parser("reply", help="reply to a comment")
    s.add_argument("id")
    s.add_argument("text")
    s.add_argument("--by", default="Claude")
    s.add_argument("--resolve", action="store_true")
    s = sub.add_parser("resolve", help="resolve (or --reopen) a comment")
    s.add_argument("id")
    s.add_argument("--reopen", action="store_true")
    s.add_argument("--by", default="Claude")
    s = sub.add_parser("status", help="set a version's review status")
    s.add_argument("project")
    s.add_argument("asset")
    s.add_argument("status", choices=STATUSES + ("none",))
    s.add_argument("--version", type=int)
    s = sub.add_parser("frame", help="save the commented frame as an image")
    s.add_argument("id")
    s.add_argument("-o")
    s = sub.add_parser("key", help="show the share key")
    s.add_argument("--new", action="store_true", help="make a new key (old links stop working)")
    a = ap.parse_args(argv)
    S = Store(data_dir(a))
    try:
        {"serve": cmd_serve, "add": cmd_add, "list": cmd_list, "comments": cmd_comments, "reply": cmd_reply,
         "resolve": cmd_resolve, "status": cmd_status, "frame": cmd_frame,
         "key": lambda S, a: print(S.key(a.new))}[a.cmd](S, a)
    except HttpError as e:
        sys.exit(f"error: {e.msg}")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    main()
