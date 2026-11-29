"""Keep the Courthouse Sprite awake while a demo life runs.

Measured on the live Courthouse (judges play test 3, 2026-11-29): while a life ran, the Courthouse
process made progress only when an inbound request reached it. 64 of 75 outbound calls logged
within 50 ms before an inbound /api/live poll, and the gaps between completed calls were whole
multiples of the 5.7 s poll period (5.6, 11.3, 17.0 s). Five model calls started together all
finished in the same 6 ms. DNS, connecting and TLS were not the cause (0.001 s, 0.013 s, 0.12 s
per request from the Sprite). The Sprite is paused between inbound requests: its own outbound
traffic does not count as activity. Every Sprites call, mail call and Box upload therefore waited
for the next poll.

A Sprite stays awake while an exec session is open on it (docs/01-TECH-SPEC.md). So while a life
runs, this thread holds one short `sleep` exec open on the Courthouse's own Sprite, one after the
other, and stops when the life is over so everything can sleep again. It never raises into the
life: if the exec fails, it logs and tries again.
"""

from __future__ import annotations

import logging
import threading

log = logging.getLogger("probate.keepawake")

CHUNK_SECONDS = 25  # each held exec; a fresh one starts the moment it ends


class KeepAwake:
    def __init__(self, api, sprite: str, chunk: int = CHUNK_SECONDS, retry_wait: float = 3.0):
        self.api = api
        self.sprite = sprite
        self.chunk = chunk
        self.retry_wait = retry_wait
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None
        self.holds = 0  # completed holds, for tests and the log

    @property
    def running(self) -> bool:
        return self._thread is not None and self._thread.is_alive()

    def start(self) -> None:
        if self.running:
            return
        self._stop.clear()
        self._thread = threading.Thread(target=self._loop, name="keep-awake", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._stop.set()  # the exec in flight ends within one chunk; the thread is a daemon

    def _loop(self) -> None:
        while not self._stop.is_set():
            try:
                self.api.exec(self.sprite, ["sleep", str(self.chunk)], cwd="/tmp")
                self.holds += 1
            except Exception:  # keeping awake must never hurt the life
                log.warning("keep-awake exec failed; trying again", exc_info=True)
                self._stop.wait(self.retry_wait)
