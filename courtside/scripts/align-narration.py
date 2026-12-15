#!/usr/bin/env python3
"""
Calage texte / voix : repère dans chaque piste le début et la fin de chaque phrase.

    python3 scripts/align-narration.py

Méthode : on mesure l'énergie du son toutes les 10 ms pour trouver les silences,
puis on choisit ceux qui séparent les phrases (points, points d'exclamation,
d'interrogation, de suspension) : la meilleure combinaison donne à chaque phrase
une durée proportionnelle à sa longueur, en privilégiant les longues pauses.
Le résultat est écrit dans public/audio/manifest.json, clé « sent » :
[[début, fin], …] en secondes, une paire par phrase.
L'application allume ensuite chaque phrase du texte pendant qu'elle est prononcée.
"""
import array, json, os, re, subprocess, tempfile, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "public", "audio")
MANIFEST = os.path.join(AUDIO, "manifest.json")
FRAME = 0.01  # 10 ms

# Même découpage en phrases que l'application (src/ui/RichText.tsx)
SENTENCE = re.compile(r"[^.!?…]+(?:[.!?…]+[»\"]?|$)\s*")


def sentences(text):
    return [s for s in SENTENCE.findall(text) if s.strip()]


def energy(path):
    """Énergie (RMS) par tranche de 10 ms."""
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav = tmp.name
    subprocess.run(["afconvert", "-f", "WAVE", "-d", "LEI16@16000", "-c", "1", path, wav], check=True, capture_output=True)
    with wave.open(wav) as w:
        data = array.array("h", w.readframes(w.getnframes()))
        rate = w.getframerate()
    os.unlink(wav)
    n = int(rate * FRAME)
    out = []
    for i in range(0, len(data) - n, n):
        chunk = data[i : i + n]
        out.append((sum(x * x for x in chunk) / n) ** 0.5)
    return out


def speech_segments(rms):
    """Segments de parole [début, fin] (secondes), les micro-silences < 120 ms fusionnés."""
    if not rms:
        return []
    srt = sorted(rms)
    thr = max(srt[int(len(srt) * 0.95)] * 0.07, 60)
    voiced = [v > thr for v in rms]
    segs = []
    start = None
    for i, v in enumerate(voiced):
        if v and start is None:
            start = i
        if not v and start is not None:
            segs.append([start, i])
            start = None
    if start is not None:
        segs.append([start, len(voiced)])
    merged = []
    for s in segs:
        if merged and (s[0] - merged[-1][1]) * FRAME < 0.12:
            merged[-1][1] = s[1]
        else:
            merged.append(s)
    # on ignore les bruits très courts (< 60 ms)
    merged = [s for s in merged if (s[1] - s[0]) * FRAME >= 0.06] or merged
    return [[a * FRAME, b * FRAME] for a, b in merged]


def align(text, segs):
    """
    Choisit, parmi tous les silences, ceux qui séparent les phrases : la combinaison
    retenue donne à chaque phrase une durée de parole proportionnelle à sa longueur,
    en privilégiant les longues pauses (programmation dynamique).
    """
    sents = sentences(text)
    if not segs:
        return None
    onset, offset = segs[0][0], segs[-1][1]
    S = len(sents)
    if S <= 1:
        return [[round(onset, 2), round(offset, 2)]]
    gaps = [(segs[i][1], segs[i + 1][0]) for i in range(len(segs) - 1) if segs[i + 1][0] - segs[i][1] >= 0.1]
    if len(gaps) < S - 1:
        return None  # pas assez de pauses : l'application répartira à l'estimation

    def active(a, b):
        return sum(max(0.0, min(b, y) - max(a, x)) for x, y in segs)

    chars = [len(x) for x in sents]
    rate = active(onset, offset) / sum(chars)  # secondes de parole par caractère
    W, R = 4.0, 2.0

    def cost(k, a, b):
        exp = chars[k] * rate
        return W * ((active(a, b) - exp) / exp) ** 2

    INF = float("inf")
    G = len(gaps)
    dp = [[INF] * G for _ in range(S - 1)]
    back = [[-1] * G for _ in range(S - 1)]
    for j, g in enumerate(gaps):
        dp[0][j] = cost(0, onset, g[0]) - R * (g[1] - g[0])
    for k in range(1, S - 1):
        for j, g in enumerate(gaps):
            for i in range(j):
                if dp[k - 1][i] == INF:
                    continue
                v = dp[k - 1][i] + cost(k, gaps[i][1], g[0]) - R * (g[1] - g[0])
                if v < dp[k][j]:
                    dp[k][j], back[k][j] = v, i
    best, bj = INF, -1
    for j, g in enumerate(gaps):
        if dp[S - 2][j] == INF:
            continue
        v = dp[S - 2][j] + cost(S - 1, g[1], offset)
        if v < best:
            best, bj = v, j
    if bj < 0:
        return None
    chosen = []
    k, j = S - 2, bj
    while k >= 0:
        chosen.append(gaps[j])
        j = back[k][j]
        k -= 1
    chosen.reverse()
    out, start = [], onset
    for g in chosen:
        out.append([round(start, 2), round(g[0], 2)])
        start = g[1]
    out.append([round(start, 2), round(offset, 2)])
    return out


def main():
    m = json.load(open(MANIFEST))
    done = 0
    for key, f in m["files"].items():
        if not isinstance(f, dict) or not f.get("text"):
            continue
        sents = align(f["text"], speech_segments(energy(os.path.join(AUDIO, f["src"]))))
        if sents:
            f["sent"] = sents
            done += 1
    json.dump(m, open(MANIFEST, "w"), indent=1, ensure_ascii=False)
    print(f"{done} pistes calées")


if __name__ == "__main__":
    main()
