"""Fails if a tracked file looks like it holds a key or a password. Prints the file, the line and the kind, never the value.

    python -m scripts.check_secrets
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
KINDS = {
    "OpenRouter/OpenAI key": r"\bsk-(or-|proj-)?[A-Za-z0-9_-]{20,}",
    "Resend key": r"\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}",
    "GitHub token": r"\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})",
    "AWS key": r"\bAKIA[0-9A-Z]{16}\b",
    "private key": r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    "JWT": r"\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.",
    "database password": r"\bpostgres(ql)?://[^\s:/@]+:(?!local-test-only)[^\s@]+@",
}


def main() -> int:
    found = 0
    for name in subprocess.run(["git", "ls-files", "-z"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split("\0"):
        path = ROOT / name
        if not name or not path.is_file() or path.stat().st_size > 2_000_000:
            continue
        try:
            lines = path.read_text(encoding="utf-8").splitlines()
        except UnicodeDecodeError:
            continue
        for i, line in enumerate(lines, 1):
            for kind, pattern in KINDS.items():
                if re.search(pattern, line):
                    found += 1
                    print(f"{name}:{i}: {kind}")
    print("possible secrets:", found)
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
