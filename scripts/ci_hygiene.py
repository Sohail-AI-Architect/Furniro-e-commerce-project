#!/usr/bin/env python3
"""Repository hygiene checks for CI.

Checks:
- UTF-8 decodable text files
- LF line endings only (no CRLF/CR)
- No UTF-8 BOM
- No trailing whitespace
- No merge conflict markers
- No obvious secret/private-key patterns

This script intentionally reports file paths and rule names only (never secret values).
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SKIP_DIRS = {
    ".git",
    "node_modules",
    ".next",
    "dist",
    "build",
    "out",
    "__pycache__",
    ".venv",
    "venv",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",
}

TEXT_EXTENSIONS = {
    ".ts",
    ".tsx",
    ".js",
    ".mjs",
    ".cjs",
    ".jsx",
    ".json",
    ".md",
    ".css",
    ".scss",
    ".html",
    ".svg",
    ".yml",
    ".yaml",
    ".toml",
    ".py",
    ".txt",
    ".xml",
    ".env",
    ".example",
    ".gitignore",
    ".gitattributes",
    ".editorconfig",
    ".ini",
    ".cfg",
    ".sh",
    ".ps1",
    ".sql",
}

TEXT_NAMES = {
    ".gitignore",
    ".gitattributes",
    ".editorconfig",
    "LICENSE",
    "README.md",
    ".env.example",
    "requirements.txt",
    "requirements-dev.txt",
    "pyproject.toml",
    "pytest.ini",
}

# Build patterns without embedding full secret-like literals in one place.
SECRET_PATTERNS = [
    "AKIA" + "IOSFODNN7EXAMPLE",  # AWS-style key shape marker (prefix check below is real)
]
SECRET_PREFIXES = [
    "AKIA",  # AWS access key id prefix
    "ghp_",
    "github_pat_",
    "xoxb-",
    "xoxp-",
    "sk_live_",
    "sk_test_",
    "-----BEGIN " + "PRIVATE KEY-----",
    "-----BEGIN " + "RSA PRIVATE KEY-----",
    "-----BEGIN " + "EC PRIVATE KEY-----",
    "-----BEGIN " + "OPENSSH PRIVATE KEY-----",
]


def is_text_file(path: Path) -> bool:
    name = path.name
    if name in TEXT_NAMES or name.startswith(".env"):
        return True
    return path.suffix.lower() in TEXT_EXTENSIONS


def iter_files(root: Path) -> list[Path]:
    files: list[Path] = []
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        files.append(path)
    return files


def has_conflict_marker(line: str) -> bool:
    # Exact merge-conflict marker forms.
    if line == "<<<<<<< HEAD":
        return True
    if line == "=======":
        return True
    if line.startswith(">>>>>>> "):
        return True
    if line.startswith("<<<<<<< ") and len(line) > 8:
        return True
    return False


def scan_secret_patterns(text: str, path: Path) -> list[str]:
    issues: list[str] = []
    # Skip this script itself (it contains pattern definitions).
    if path.as_posix().endswith("scripts/ci_hygiene.py"):
        return issues
    # Skip lockfiles/package manifests where false positives are common.
    if path.name in {"package-lock.json", "pnpm-lock.yaml", "yarn.lock"}:
        return issues

    for i, line in enumerate(text.split("\n"), start=1):
        stripped = line.strip()
        # Ignore common placeholders/examples.
        lower = stripped.lower()
        if "change-me" in lower or "your-secret" in lower or "replace-with" in lower:
            continue
        for prefix in SECRET_PREFIXES:
            if prefix in line:
                issues.append(f"{path.relative_to(ROOT)}:{i}: contains forbidden secret/key pattern ({prefix[:8]}...)")
                break
    return issues


def main() -> int:
    issues: list[str] = []
    checked = 0

    for path in iter_files(ROOT):
        if not is_text_file(path):
            continue
        rel = path.relative_to(ROOT)
        data = path.read_bytes()
        if not data:
            continue
        # Skip binary-like files.
        if b"\x00" in data[:4096]:
            continue

        checked += 1

        if data.startswith(b"\xef\xbb\xbf"):
            issues.append(f"{rel}: contains UTF-8 BOM")

        try:
            text = data.decode("utf-8")
        except UnicodeDecodeError:
            issues.append(f"{rel}: not valid UTF-8")
            continue

        if "\r" in text:
            issues.append(f"{rel}: contains CRLF/CR line endings")

        lines = text.split("\n")
        for i, line in enumerate(lines, start=1):
            if line != line.rstrip(" \t"):
                issues.append(f"{rel}:{i}: trailing whitespace")
            if has_conflict_marker(line):
                issues.append(f"{rel}:{i}: merge conflict marker")

        issues.extend(scan_secret_patterns(text, path))

    if issues:
        print(f"Hygiene check failed ({len(issues)} issue(s), {checked} text file(s) checked):")
        for issue in issues[:200]:
            print(f"- {issue}")
        if len(issues) > 200:
            print(f"- ... and {len(issues) - 200} more")
        return 1

    print(f"Hygiene check passed ({checked} text file(s) checked).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
