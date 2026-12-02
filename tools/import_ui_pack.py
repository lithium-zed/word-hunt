#!/usr/bin/env python3
"""
Turns the "UI Utility Pack Vol 1" (JC Sounds, CC BY 4.0) into the game's sound files.

Setup (once):
  1. Unzip/extract the pack so you have  tools/ui_pack_source/Set 1/..., tools/ui_pack_source/Loops/...
  2. pip install numpy scipy
Run:
  python3 tools/import_ui_pack.py
Output:
  assets/audio/*.wav  (overwrites the synthesized placeholder sounds with the same names)

To change how something sounds: edit the file names in MAPPING / TICK_SOURCE / FOUND_SOURCE
below, then run the script again and reload the app. Listen to the originals in the pack
folders to choose; each "Set" is a matching family of sounds.
"""
import difflib
import os
import sys
import wave
from math import gcd

import numpy as np
from scipy.io import wavfile
from scipy.signal import resample, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
PACK = os.path.join(HERE, 'ui_pack_source')
OUT = os.path.join(HERE, '..', 'assets', 'audio')
SR = 44100
MUSIC_SR = 22050

# ------------------------------------------------------------------ what plays when
# game sound name -> file inside the pack folder. Optional second value = peak level (0-1).
MAPPING = {
    'tap':       ('Set 11/UI_TwoNote Up_Set 11_02.wav', 0.55),        # any button / card press
    'confirm':   ('Set 11/UI_TwoNote Up_Set 11_03.wav', 0.65),        # main buttons (Play, Next...)
    'back':      ('Set 11/UI_TwoNote Down_Set 11_01.wav', 0.55),      # back arrow
    'toggleOn':  ('Set 19/UI_Single Up_Set 19_01.wav', 0.55),         # switch turned on
    'toggleOff': ('Set 19/UI_Single Down_Set 19_01.wav', 0.55),       # switch turned off
    'locked':    ('Set 4/UI_Swell Down_Set 4_02.wav', 0.5),           # tapping a locked level
    'miss':      ('Set 11/UI_TwoNote Down_Set 11_01.wav', 0.35),      # swipe that is not a word
    'complete':  ('Set 19/UI_Med_Flourish Up_Set 19_01.wav', 0.75),   # level complete jingle
}

# Swiping: ONE short sound is pitch-shifted into 10 notes of a rising scale
# (1 letter selected = lowest note). Numbers = semitones relative to the original sound.
TICK_SOURCE = 'Set 5/UI_Single_Set 5_01.wav'
TICK_SEMITONES = [-7, -5, -3, 0, 2, 5, 7, 9, 12, 14]
TICK_PEAK = 0.55

# Finding words: ONE flourish pitch-shifted into 5 steps, each word found in a puzzle
# plays the next step up.
FOUND_SOURCE = 'Set 14/UI_Flourish Up_Set 14_01.wav'
FOUND_SEMITONES = [-4, -2, 0, 3, 5]
FOUND_PEAK = 0.7

# Background music: None keeps the synthesized loop. To use a loop from the pack, set e.g.
# 'Loops/UI_Loop_01.wav' (note: these are UI ambience loops, not full songs; listen first).
MUSIC_SOURCE = None


# ------------------------------------------------------------------ helpers
def read_wav(rel):
    path = os.path.join(PACK, rel)
    if not os.path.isfile(path):
        folder = os.path.dirname(path)
        hint = ''
        if os.path.isdir(folder):
            near = difflib.get_close_matches(os.path.basename(path), os.listdir(folder), n=3)
            hint = f'  Did you mean: {near}' if near else ''
        raise FileNotFoundError(f'Not found: {rel}{hint}')
    sr, data = wavfile.read(path)
    if data.dtype == np.int16:
        x = data / 32768.0
    elif data.dtype == np.int32:
        x = data / 2147483648.0
    elif data.dtype == np.uint8:
        x = (data.astype(np.float64) - 128) / 128.0
    else:
        x = data.astype(np.float64)
    if x.ndim == 2:
        x = x.mean(axis=1)            # stereo -> mono
    return x, sr


def to_rate(x, sr, target):
    if sr == target:
        return x
    g = gcd(sr, target)
    return resample_poly(x, target // g, sr // g)


def trim(x, sr, db=-50.0, lead=0.002, tail=0.03):
    peak = np.max(np.abs(x)) or 1.0
    idx = np.where(np.abs(x) > peak * 10 ** (db / 20))[0]
    if len(idx) == 0:
        return x
    start = max(0, idx[0] - int(lead * sr))
    end = min(len(x), idx[-1] + int(tail * sr))
    return x[start:end]


def pitch_shift(x, semitones):
    """Resampling shift: higher = shorter, lower = longer (fine for short UI sounds)."""
    if semitones == 0:
        return x
    ratio = 2 ** (semitones / 12)
    return resample(x, max(16, int(round(len(x) / ratio))))


def finish(x, sr, peak):
    x = x - np.mean(x)
    fi, fo = int(0.002 * sr), int(0.008 * sr)
    if len(x) > fi + fo:
        x[:fi] *= np.linspace(0, 1, fi)
        x[-fo:] *= np.linspace(1, 0, fo)
    m = np.max(np.abs(x)) or 1.0
    return x / m * peak


def write(name, x, sr):
    data = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    os.makedirs(OUT, exist_ok=True)
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(data.tobytes())
    print(f'  {name:10s} {len(x) / sr:5.2f}s')


def load_clean(rel):
    x, sr = read_wav(rel)
    return trim(to_rate(x, sr, SR), SR)


# ------------------------------------------------------------------ main
def main():
    if not os.path.isdir(PACK):
        sys.exit(f'Pack folder not found: {PACK}\nExtract the pack there so "Set 1", "Loops", ... are inside it.')
    errors = []

    print('Menu sounds')
    for name, (rel, peak) in MAPPING.items():
        try:
            write(name, finish(load_clean(rel), SR, peak), SR)
        except FileNotFoundError as e:
            errors.append(str(e))

    print('Swipe notes')
    try:
        base = load_clean(TICK_SOURCE)
        for i, semi in enumerate(TICK_SEMITONES):
            write(f'tick{i}', finish(pitch_shift(base, semi), SR, TICK_PEAK), SR)
    except FileNotFoundError as e:
        errors.append(str(e))

    print('Word-found steps')
    try:
        base = load_clean(FOUND_SOURCE)
        for i, semi in enumerate(FOUND_SEMITONES):
            write(f'found{i}', finish(pitch_shift(base, semi), SR, FOUND_PEAK), SR)
    except FileNotFoundError as e:
        errors.append(str(e))

    if MUSIC_SOURCE:
        print('Music')
        try:
            x, sr = read_wav(MUSIC_SOURCE)
            x = to_rate(x, sr, MUSIC_SR)
            x = x - np.mean(x)
            write('music', x / (np.max(np.abs(x)) or 1.0) * 0.8, MUSIC_SR)  # not trimmed, keeps the loop point
        except FileNotFoundError as e:
            errors.append(str(e))
    else:
        print('Music: keeping the synthesized loop')

    if errors:
        print('\nProblems (those sounds were NOT replaced):')
        for e in errors:
            print('  -', e)
        sys.exit(1)
    print('\nDone. Restart the app (npx expo start -c) to hear them.')


if __name__ == '__main__':
    main()
