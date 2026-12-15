# Música de fondo original (sintetizada): pad suave + arpegio + pulso, 50 s, 96 BPM
import numpy as np, wave
SR = 44100; DUR = 50.0; BPM = 96; beat = 60 / BPM
t = np.arange(int(SR * DUR)) / SR
out = np.zeros_like(t)
def note(m): return 440 * 2 ** ((m - 69) / 12)
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
bar = 4 * beat
for k in range(int(DUR / bar) + 1):
    ch = prog[k % 4]; s0 = k * bar
    i0, i1 = int(s0 * SR), min(int((s0 + bar + 0.6) * SR), len(t))
    if i0 >= len(t): break
    tt = t[i0:i1] - s0
    env = np.minimum(1, tt / 0.8) * np.exp(-np.maximum(0, tt - bar) * 4)
    for m in ch:
        for det in (-0.08, 0.08):
            out[i0:i1] += 0.05 * env * np.sin(2 * np.pi * note(m + 12) * (1 + det / 100) * tt)
    out[i0:i1] += 0.09 * env * np.sin(2 * np.pi * note(ch[0] - 12) * tt)  # bajo
    # arpegio en corcheas (entra a los 10 s)
    if s0 >= 10:
        for j in range(8):
            m = ch[[0, 1, 2, 1][j % 4]] + 24
            a0 = s0 + j * beat / 2; b0 = int(a0 * SR); b1 = min(b0 + int(0.5 * SR), len(t))
            if b0 >= len(t): continue
            ta = t[b0:b1] - a0
            out[b0:b1] += 0.035 * np.exp(-ta * 7) * np.sin(2 * np.pi * note(m) * ta)
    # pulso suave (entra a los 15 s, sale a los 43 s)
    if 15 <= s0 < 43:
        for j in range(4):
            a0 = s0 + j * beat; b0 = int(a0 * SR); b1 = min(b0 + int(0.25 * SR), len(t))
            ta = t[b0:b1] - a0
            out[b0:b1] += 0.12 * np.exp(-ta * 18) * np.sin(2 * np.pi * (55 + 60 * np.exp(-ta * 30)) * ta)
fade = np.minimum(1, t / 2.0) * np.minimum(1, (DUR - t) / 3.0)
out = out * fade; out = out / np.max(np.abs(out)) * 0.8
pcm = (out * 32767).astype(np.int16)
with wave.open('build/musica.wav', 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
