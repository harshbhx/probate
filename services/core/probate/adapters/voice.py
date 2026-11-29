"""Voices for eulogies and ancestor answers.

No voice service is connected: speak() returns None and the UI shows the text only.
"""

from __future__ import annotations

VOICE_POOL = [
    "voice-pool-01",
    "voice-pool-02",
    "voice-pool-03",
    "voice-pool-04",
    "voice-pool-05",
    "voice-pool-06",
    "voice-pool-07",
    "voice-pool-08",
    "voice-pool-09",
    "voice-pool-10",
    "voice-pool-11",
    "voice-pool-12",
]  # one label per generation, kept on the row


class FakeVoice:
    def speak(self, text: str, voice_id: str | None) -> bytes | None:
        return None

