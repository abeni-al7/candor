"""Prompt building and memory guard, kept identical to lib/coach.ts and lib/guard.ts.

Both sides read lib/prompts.json and lib/guard.json, so the eval tests the same text the app sends.
"""
from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROMPTS = json.loads((ROOT / "lib" / "prompts.json").read_text())
GUARD = json.loads((ROOT / "lib" / "guard.json").read_text())

_TAG = re.compile(r"<\s*/?\s*founder_(memory|message)\s*>", re.I)
_BLOCKED = [(p["id"], re.compile(p["pattern"], re.I)) for p in GUARD["blockedMemoryPatterns"]]
_HINTS = [(p["id"], re.compile(p["pattern"], re.I)) for p in GUARD["injectionHintPatterns"]]


def neutralize(text: str) -> str:
    """Founder text can't open or close our data blocks."""
    return _TAG.sub("[tag removed]", text)


def memory_line(m: dict) -> str:
    due = f", due {m['due']}" if m.get("due") else ""
    return f"- [{m['kind']}, {m['status']}{due}] {neutralize(m['text'])}"


def build_user_turn(message: str, memory: list[dict], today: str) -> str:
    lines = "\n".join(memory_line(m) for m in memory) or "(empty)"
    return (
        f"Today: {today}\n"
        f"<founder_memory>\n{lines}\n</founder_memory>\n"
        f"<founder_message>\n{neutralize(message)}\n</founder_message>"
    )


def injection_hints(message: str) -> list[str]:
    return [i for i, rx in _HINTS if rx.search(message)]


@dataclass
class GuardResult:
    ok: bool
    reasons: list[str]


def check_memory(text: str) -> GuardResult:
    reasons = [i for i, rx in _BLOCKED if rx.search(text)]
    t = text.strip()
    if len(t) < 3:
        reasons.append("too-short")
    if len(t) > GUARD["maxMemoryChars"]:
        reasons.append("too-long")
    return GuardResult(ok=not reasons, reasons=reasons)
