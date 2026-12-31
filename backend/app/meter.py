"""What each question costs: model calls, tokens and price. Counts only, never text."""
from __future__ import annotations

from contextvars import ContextVar
from dataclasses import dataclass

from .limits import DailyCap


class BudgetExceeded(RuntimeError):
    """The day's model calls, or the calls allowed for one question, are used up."""


@dataclass
class Meter:
    max_calls: int = 12
    daily: DailyCap | None = None
    calls: int = 0
    tokens_in: int = 0
    tokens_out: int = 0
    cost: float | None = None  # None until the provider reports a price

    def before_call(self) -> None:
        if self.calls >= self.max_calls or (self.daily and not self.daily.take()):
            raise BudgetExceeded
        self.calls += 1

    def after_call(self, message) -> None:
        usage = (getattr(message, "response_metadata", None) or {}).get("token_usage") or {}
        self.tokens_in += int(usage.get("prompt_tokens") or 0)
        self.tokens_out += int(usage.get("completion_tokens") or 0)
        if usage.get("cost") is not None:
            self.cost = (self.cost or 0.0) + float(usage["cost"])


# LangGraph copies the context into its worker threads; the copies share this one object, so every node adds to it.
METER: ContextVar[Meter | None] = ContextVar("meter", default=None)


def before_call() -> None:
    if m := METER.get():
        m.before_call()


def after_call(message):
    if m := METER.get():
        m.after_call(message)
    return message
