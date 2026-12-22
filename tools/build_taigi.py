"""Build an inline Taiwanese Hokkien announcement bank. See README for model and licence."""
import base64
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
from gua_hang_tts import GuaHangTTS

# Numbered Tâi-lô. Money, minutes and distances are composed locally during playback.
phrases = {
    "hello": "li2 ho2, huan1-ging5 tse7 tshia1. tshiann2 pak8 ho2 an1-tsuan5-tua3.",
    "night": "tsit4-ma2 si7 am3-si5, tshia1-tsinn5 ke1-siu1",
    "extra": "tsit4-pai2 koh4 ke1-siu1",
    "percent": "pah4-hun1-tsi1",
    "distance": "i2-king1 kiann5",
    "km": "kong1-li2",
    "fare": "tsit4-ma2 e5 tshia1-tsinn5 si7",
    "money": "khoo1.",
    "traffic": "tsit4-ma2 teh4 that4-tshia1, i2-king1 tan2",
    "minutes": "hun1-tsing1",
    "pause": "tsiam7-thing5 sng3 tsinn5.",
    "resume": "ke3-siok8 sng3 tsinn5.",
    "arrive": "kau3 ah4. tsit4-pai2 tsong2-kiong7 kiann5",
    "duration": "iong7",
    "total": "tshia1-tsinn5 tsong2-kiong7",
    "thanks": "to1-sia7 li2 tse7 tshia1. loh8-tshia1 tshiann2 se3-ji7 au7-piah4 e5 tshia1, mih8-kiann7 ai3 ki3-tit4 theh8.",
    "point": "tiam2", "10000": "ban7", "zero": "ling5", "two": "nng7",
}
digits = "khong3 tsit8 ji7 sann1 si3 goo7 lak8 tshit4 peh4 kau2".split()
for n, word in enumerate(digits):
    phrases[str(n)] = word
    if n:
        phrases[str(n*10)] = ("ji7" if n == 2 else word) + "-tsap8" if n > 1 else "tsap8"
        for size, suffix in [(100, "pah4"), (1000, "tshing1")]:
            phrases[str(n*size)] = ("nng7" if n == 2 else word) + "-" + suffix

def generate(encoder):
    tts = GuaHangTTS()
    clips, audio, offset = {}, [], 0
    rate = 24000
    for name, text in phrases.items():
        wave = tts.say_tailo(text, seed=1)
        active = np.flatnonzero(np.abs(wave) > 0.012)
        wave = wave[max(0, active[0]-1200):active[-1]+1800]
        # Keep boundaries quiet even when a browser resamples to its device rate.
        wave[:120] *= np.linspace(0, 1, 120)
        wave[-120:] *= np.linspace(1, 0, 120)
        wave *= min(.88/max(abs(wave)), .135/np.sqrt(np.mean(wave**2)))
        clips[name] = [offset, len(wave)]
        audio.extend((wave, np.zeros(3000)))
        offset += len(wave)+3000
    raw = np.concatenate(audio).astype("<f4").tobytes()
    # An ordinary file lets the encoder write gapless timing information.
    import tempfile
    with tempfile.TemporaryDirectory() as tmp:
        dest = Path(tmp) / "speech.mp3"
        subprocess.run([encoder, "-loglevel", "error", "-f", "f32le", "-ar", str(rate),
                        "-ac", "1", "-i", "-", "-b:a", "48k", str(dest)], input=raw, check=True)
        return json.dumps([rate, clips, base64.b64encode(dest.read_bytes()).decode()], separators=(",", ":"))

if __name__ == "__main__":
    print(generate(sys.argv[1] if len(sys.argv)>1 else "ffmpeg"))
