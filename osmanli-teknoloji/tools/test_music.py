import os, unittest, wave
import numpy as np

WAV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "muzik.wav")
SR = 44100


def load():
    with wave.open(WAV, "rb") as w:
        assert w.getframerate() == SR
        assert w.getnchannels() == 2
        assert w.getsampwidth() == 2
        raw = w.readframes(w.getnframes())
    x = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768.0
    return x.reshape(-1, 2)


def rms(x, a, b):
    s = x[int(a * SR):int(b * SR)]
    return float(np.sqrt(np.mean(s ** 2)))


class TestMusic(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.x = load()

    def test_format_duration(self):
        self.assertLess(abs(len(self.x) / SR - 158.0), 0.05)

    def test_peak(self):
        self.assertLess(np.max(np.abs(self.x)), 0.98)

    def test_tail_silent(self):
        self.assertLess(rms(self.x, 158 - 0.5, 158), 0.01)

    def test_intro_not_silent(self):
        self.assertGreater(rms(self.x, 0.8, 6.0), 0.02)

    def test_era_accents(self):
        for k in range(9):
            t = 6 + 16 * k
            after = rms(self.x, t, t + 0.3)
            before = rms(self.x, t - 0.3, t)
            self.assertGreaterEqual(after, before * 0.9, "era %d at t=%d" % (k, t))


if __name__ == "__main__":
    unittest.main()
