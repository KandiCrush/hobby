#!/usr/bin/env python3
"""
Génère les narrations avec Voicebox (serveur local) et les range dans l'application.

    python3 scripts/generate-narration.py [--only cle1,cle2] [--limit N]

- Lit audio-scripts/narration.json (produit par scripts/narration-scripts.ts).
- Pour chaque entrée sans fichier : génère avec le profil cloné (Chatterbox, français),
  convertit en AAC (.m4a, léger) et note la durée dans public/audio/manifest.json.
- Reprend là où il s'est arrêté : seuls les fichiers absents, ou dont le texte a changé,
  sont (re)générés.
"""
import json, os, subprocess, sys, tempfile, time, urllib.request

API = "http://127.0.0.1:17493"
PROFILE = "bd5c9b2b-f533-4ea6-942e-4a9cabcf8933"  # voix clonée (Chatterbox)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "public", "audio")
MANIFEST = os.path.join(AUDIO, "manifest.json")


def req(method, path, body=None, raw=False):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(API + path, data=data, method=method, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=600) as res:
        b = res.read()
        return b if raw else json.loads(b or b"null")


def duration(path):
    out = subprocess.run(["afinfo", path], capture_output=True, text=True).stdout
    for line in out.splitlines():
        if "estimated duration" in line:
            return round(float(line.split(":")[1].split()[0]), 2)
    return None


def load_manifest():
    if os.path.exists(MANIFEST):
        with open(MANIFEST) as f:
            m = json.load(f)
    else:
        m = {}
    m.setdefault("files", {})
    return m


def save_manifest(m):
    with open(MANIFEST, "w") as f:
        json.dump(m, f, indent=1, ensure_ascii=False)


def main():
    args = sys.argv[1:]
    only = set(args[args.index("--only") + 1].split(",")) if "--only" in args else None
    limit = int(args[args.index("--limit") + 1]) if "--limit" in args else None
    entries = json.load(open(os.path.join(ROOT, "audio-scripts", "narration.json")))
    if only:
        entries = [e for e in entries if e["key"] in only]
    manifest = load_manifest()
    # À (re)générer : fichier absent, ou texte modifié depuis la dernière génération
    def stale(e):
        f = manifest["files"].get(e["key"])
        return not isinstance(f, dict) or f.get("text") != e["text"]
    todo = [e for e in entries if stale(e)]
    if limit:
        todo = todo[:limit]
    print(f"{len(todo)} fichier(s) à générer", flush=True)

    for n, e in enumerate(todo, 1):
        key = e["key"]
        t0 = time.time()
        try:
            g = req("POST", "/generate", {
                "profile_id": PROFILE,
                "text": e["text"],
                "language": "fr",
                "engine": "chatterbox",
                "max_chunk_chars": 250,
                "crossfade_ms": 60,
                "normalize": True,
                "require_downloaded": True,
            })
            gid = g["id"]
            status = g.get("status")
            while status not in ("completed", "failed", "error", "cancelled"):
                time.sleep(1.5)
                s = req("GET", f"/history/{gid}")
                status = s.get("status") if isinstance(s, dict) else status
            if status != "completed":
                print(f"[{n}/{len(todo)}] ÉCHEC {key} : {status}", flush=True)
                continue
            wav = req("GET", f"/audio/{gid}", raw=True)
            out = os.path.join(AUDIO, key + ".m4a")
            os.makedirs(os.path.dirname(out), exist_ok=True)
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                tmp.write(wav)
            subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "64000", tmp.name, out], check=True)
            os.unlink(tmp.name)
            manifest = load_manifest()
            manifest["files"][key] = {"src": key + ".m4a", "duration": duration(out), "text": e["text"]}
            save_manifest(manifest)
            print(f"[{n}/{len(todo)}] {key} · {manifest['files'][key]['duration']} s · généré en {time.time() - t0:.0f} s", flush=True)
        except Exception as ex:  # on continue : un échec ne bloque pas le reste
            print(f"[{n}/{len(todo)}] ERREUR {key} : {ex}", flush=True)


if __name__ == "__main__":
    main()
    # Repérage des phrases dans les pistes (calage du texte sur la voix)
    subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "align-narration.py")])
