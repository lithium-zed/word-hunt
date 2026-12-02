#!/usr/bin/env python3
"""
Generates all game sounds as original synthesized WAV files (nothing sampled or copied).
Usage:  python3 tools/generate_sounds.py        (needs: pip install numpy)
Output: assets/audio/*.wav
Tweak the numbers in the SFX / MUSIC sections and rerun to change how things sound.
"""
import os
import wave
import numpy as np

SR = 44100            # sample rate for sound effects
SR_MUSIC = 22050      # music is lower rate to keep the file small
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'audio')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- building blocks
def tone(freq, dur, partials=((1, 1.0),), decay=10.0, attack=0.003, sweep=0.0, sweep_rate=25.0, sr=SR):
    """One note: sum of sine partials, fast attack, exponential decay.
    sweep > 0 starts the pitch higher and glides down, sweep < 0 starts lower and glides up."""
    t = np.arange(int(dur * sr)) / sr
    f = freq * (1 + sweep * np.exp(-t * sweep_rate))
    phase = 2 * np.pi * np.cumsum(f) / sr
    sig = sum(a * np.sin(m * phase) for m, a in partials)
    env = np.exp(-decay * t) * np.minimum(1.0, t / attack)
    env *= np.minimum(1.0, (dur - t) / 0.01)  # tiny fade-out so there is never a click
    return sig * env


MALLET = ((1, 1.0), (4, 0.28), (9.9, 0.08))            # woody marimba-like
BELL = ((1, 1.0), (2, 0.38), (3, 0.14), (2.76, 0.10))  # soft glassy bell
SOFT = ((1, 1.0), (2, 0.30))


def place(buf, sig, start, gain=1.0, sr=SR):
    i = int(start * sr)
    end = min(len(buf), i + len(sig))
    if i < len(buf):
        buf[i:end] += sig[: end - i] * gain


def reverb(sig, wet=0.2, tail=0.5, sr=SR):
    n = int(tail * sr)
    t = np.arange(n) / sr
    ir = rng.standard_normal(n) * np.exp(-t * 7.0)
    ir = np.convolve(ir, np.ones(8) / 8, mode='same')   # darken it a little
    ir /= np.sqrt(np.sum(ir ** 2))
    size = len(sig) + n
    wet_sig = np.fft.irfft(np.fft.rfft(sig, size) * np.fft.rfft(ir, size), size)
    out = np.zeros(size)
    out[: len(sig)] += sig * (1 - wet * 0.5)
    out += wet_sig * wet
    return out


def save(name, sig, peak=0.7, sr=SR):
    sig = np.asarray(sig, dtype=np.float64)
    sig = sig - np.mean(sig)
    m = np.max(np.abs(sig)) or 1.0
    sig = sig / m * peak
    # trim trailing near-silence
    idx = np.where(np.abs(sig) > 0.002)[0]
    if len(idx):
        sig = sig[: idx[-1] + int(0.02 * sr)]
    data = (sig * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(data.tobytes())
    print(f'{name:10s} {len(sig) / sr:5.2f}s')


def note(semi_from_c5):  # frequency of a note, in semitones above C5
    return 523.25 * 2 ** (semi_from_c5 / 12)


# ---------------------------------------------------------------- SFX: menus
def two_note(f1, f2, gap, partials=SOFT, decay=22, d=0.16):
    buf = np.zeros(int(0.45 * SR))
    place(buf, tone(f1, d, partials, decay), 0)
    place(buf, tone(f2, d, partials, decay), gap)
    return buf


save('tap', tone(1046, 0.09, SOFT, decay=45, sweep=0.12), peak=0.55)                  # light click
save('confirm', two_note(1318.5, 1975.5, 0.06, decay=20), peak=0.65)                  # rising "yes"
save('back', two_note(987.8, 659.3, 0.06, decay=24), peak=0.55)                       # falling "back"
save('toggleOn', two_note(1046.5, 1568.0, 0.05, decay=26, d=0.12), peak=0.6)          # up-blip
save('toggleOff', two_note(1318.5, 880.0, 0.05, decay=26, d=0.12), peak=0.55)         # down-blip

locked = np.zeros(int(0.4 * SR))                                                      # dull double-thud
place(locked, tone(196, 0.1, ((1, 1), (2, 0.4)), decay=34), 0)
place(locked, tone(185, 0.1, ((1, 1), (2, 0.4)), decay=34), 0.1, gain=0.8)
save('locked', locked, peak=0.5)

save('miss', tone(392, 0.16, ((1, 1), (3, 0.15)), decay=18, sweep=0.22, sweep_rate=14), peak=0.35)  # soft "bwip"

# ---------------------------------------------------------------- SFX: swiping letters
# Each new letter in a swipe plays the next note of a pentatonic scale, so dragging
# across a long word plays a little rising melody (and dragging back plays it down).
PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]   # C D E G A C D E G A
for i, s in enumerate(PENTATONIC):
    save(f'tick{i}', tone(note(s), 0.14, MALLET, decay=26), peak=0.55)

# ---------------------------------------------------------------- SFX: found a word
# found0..4: a bright arpeggio. Every further word in the same puzzle starts higher.
ROOTS = [0, 2, 4, 7, 9]
for i, r in enumerate(ROOTS):
    buf = np.zeros(int(1.4 * SR))
    for k, ratio in enumerate([1, 2 ** (4 / 12), 2 ** (7 / 12), 2.0]):
        place(buf, tone(note(r) * ratio, 0.7, BELL, decay=7), k * 0.065, gain=0.8 + 0.06 * k)
    place(buf, tone(note(r) * 4, 0.3, ((1, 1),), decay=14), 0.22, gain=0.25)         # sparkle on top
    save(f'found{i}', reverb(buf, wet=0.22, tail=0.5), peak=0.7)

# ---------------------------------------------------------------- SFX: level complete jingle
buf = np.zeros(int(3.2 * SR))
for k, s in enumerate([0, 4, 7, 12, 16]):
    place(buf, tone(note(s), 0.6, BELL, decay=6), k * 0.1, gain=0.85)
for s in [12, 16, 19, 24]:
    place(buf, tone(note(s), 1.4, BELL, decay=2.6), 0.55, gain=0.55)
for k, s in enumerate([24, 28, 31]):
    place(buf, tone(note(s), 0.4, ((1, 1),), decay=9), 0.7 + k * 0.08, gain=0.22)    # sparkles
save('complete', reverb(buf, wet=0.25, tail=0.9), peak=0.75)


# ---------------------------------------------------------------- MUSIC: calm 8-bar loop
def make_music():
    bpm = 92
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    n = int(bar * bars * SR_MUSIC)
    tail = int(4 * SR_MUSIC)
    buf = np.zeros(n + tail)

    # chords as semitones above C4 (C4 = 261.63 Hz): Cmaj7 | Am7 | Fmaj7 | G6, played twice
    chords = [
        [0, 4, 7, 11],
        [-3, 0, 4, 7],
        [-7, -3, 0, 4],
        [-5, -1, 2, 4],
    ]
    c4 = 261.63

    def f(semi):
        return c4 * 2 ** (semi / 12)

    for b in range(bars):
        ch = chords[b % 4]
        t0 = b * bar
        # soft pad: long notes with slow attack and release
        for s in ch:
            tt = np.arange(int((bar + 1.2) * SR_MUSIC)) / SR_MUSIC
            env = np.minimum(1, tt / 0.5) * np.exp(-0.35 * tt) * np.minimum(1, (bar + 1.2 - tt) / 0.8)
            sig = (np.sin(2 * np.pi * f(s) * tt) + 0.35 * np.sin(2 * np.pi * f(s) * 2 * tt)) * env
            place(buf, sig, t0, gain=0.10, sr=SR_MUSIC)
        # bass on beats 1 and 3
        root = ch[0] - 12
        for hit in (0, 2):
            place(buf, tone(f(root), 0.9, ((1, 1), (2, 0.2)), decay=3.2, sr=SR_MUSIC), t0 + hit * beat, gain=0.34, sr=SR_MUSIC)
        # gentle eighth-note arpeggio
        pattern = [0, 2, 1, 3, 2, 1, 3, 2]
        for k, idx in enumerate(pattern):
            place(buf, tone(f(ch[idx] + 12), 0.5, MALLET, decay=9, sr=SR_MUSIC), t0 + k * beat / 2, gain=0.13, sr=SR_MUSIC)

    # sparse pentatonic melody (marimba), different in each half
    scale = [0, 2, 4, 7, 9, 12, 14, 16, 19]    # above C5
    mel_rng = np.random.default_rng(3)
    idx = 4
    for b in range(bars):
        for k in range(8):
            if mel_rng.random() < (0.55 if k % 2 == 0 else 0.3):
                idx = int(np.clip(idx + mel_rng.choice([-2, -1, -1, 0, 1, 1, 2]), 0, len(scale) - 1))
                place(buf, tone(note(scale[idx]), 0.6, MALLET, decay=6.5, sr=SR_MUSIC),
                      b * bar + k * beat / 2, gain=0.3, sr=SR_MUSIC)

    buf = reverb(buf, wet=0.28, tail=1.5, sr=SR_MUSIC)
    # fold the tail back onto the start so the loop is seamless
    tail_len = len(buf) - n
    out = buf[:n].copy()
    k = min(tail_len, n)
    out[:k] += buf[n:n + k]
    return out


save('music', make_music(), peak=0.8, sr=SR_MUSIC)
print('done ->', os.path.abspath(OUT))
