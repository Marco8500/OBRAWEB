"""Voz de cada paso (piper, más pausada que en los reels) y su duración. Uso: python3 -I voz-pasos.py DIR"""
import json, os, subprocess, sys, wave
D = sys.argv[1]; M = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "instagram", "scripts", "modelos", "vits-piper-es_ES-davefx-medium", "es_ES-davefx-medium.onnx")
os.makedirs(os.path.join(D, "voz"), exist_ok=True); dur = {}
for s in json.load(open(os.path.join(D, "pasos.json"))):
    v = os.path.join(D, "voz", s["id"] + ".wav")
    if not os.path.exists(v):
        raw = v + ".raw.wav"
        subprocess.run(["piper", "-m", M, "-c", M + ".json", "--length_scale", "1.02", "--sentence_silence", "0.32", "-f", raw], input=s["texto"].encode(), check=True, capture_output=True)
        subprocess.run(["ffmpeg", "-y", "-i", raw, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                        "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=4dB", "-ar", "24000", "-ac", "1", v], check=True, capture_output=True)
        os.remove(raw)
    with wave.open(v) as w: dur[s["id"]] = round(w.getnframes() / w.getframerate(), 2)
json.dump(dur, open(os.path.join(D, "duraciones.json"), "w"), indent=1)
print(len(dur), "voces,", round(sum(dur.values()) / 60, 1), "min")
