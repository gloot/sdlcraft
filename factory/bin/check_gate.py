#!/usr/bin/env python3
"""Check a factory gate described in factory/gates.md."""

from __future__ import annotations

import argparse
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GATES = ROOT / "factory" / "gates.md"
KEPT = {"prior-tasks-passed: true", "all-tasks-passed: true", "detail-links: true"}


def load_phases(text: str) -> dict:
    phases = {}
    current = None
    for raw in text.splitlines():
        line = raw.strip()
        if line.startswith("## "):
            current = line[3:].strip()
            phases[current] = {"files": [], "needles": [], "flags": []}
            continue
        if not current or not line or line.startswith("#"):
            continue
        bucket = phases[current]
        if line.startswith("file: "):
            bucket["files"].append(line[6:])
        elif line.startswith("needle: "):
            rel, needle = line[8:].split(" :: ", 1)
            bucket["needles"].append((rel, needle))
        else:
            bucket["flags"].append(line)
    return phases


def pointer(root: Path) -> str:
    path = root / "openspec" / "current-track.yaml"
    if not path.is_file():
        return ""
    match = re.search(r"^active_track:\s*(\S+)\s*$", path.read_text(encoding="utf-8"), re.M)
    if not match or match.group(1) in {"null", '""', "''"}:
        return ""
    return match.group(1)


<<<<<<< HEAD
def project_kind(track: Path) -> str:
    path = track / "state" / "project.md"
    if not path.is_file():
        return ""
    match = re.search(r"判定:\s*(\S+)", path.read_text(encoding="utf-8"))
    return match.group(1).strip() if match else ""


def other_stack_files(track: Path, errors: list[str]) -> None:
    for rel in ["existing/stack.md", "existing/structure.md", "existing/capabilities.md", "existing/spec.md", "existing/data-model.md", "existing/openapi.yaml"]:
        path = track / rel
        if not path.is_file() or not path.read_text(encoding="utf-8").strip():
            errors.append("missing or empty: " + rel)


=======
>>>>>>> origin/main
def impl_packages(track: Path, errors: list[str]) -> None:
    project = track.parent.parent
    modules = track / "design" / "modules.md"
    if not modules.is_file() or not project.is_dir():
        return
    text = modules.read_text(encoding="utf-8")
    part = re.search(r"^## 模块名\s*$([\s\S]*?)(?=^## |\Z)", text, re.M)
    codes = []
    for line in (part.group(1) if part else "").splitlines():
        stripped = line.strip()
        if not stripped.startswith("|"):
            continue
        cells = [cell.strip() for cell in stripped.strip("|").split("|")]
        if not cells or not cells[0] or cells[0] == "模块" or re.fullmatch(r":?-{3,}:?", cells[0]):
            continue
        codes.append(cells[0])
    seen = set()

    def check_root(root: Path, segment: str) -> None:
        if not root.is_dir():
            return
        for mod in root.iterdir():
            if not mod.is_dir():
                continue
            code = next((item for item in codes if mod.name == item or mod.name.endswith("-" + item)), "")
            key = segment + ":" + code
            if not code or key in seen:
                continue
            java_root = mod / "src" / "main" / "java"
            if not java_root.is_dir():
                continue
            for file in java_root.rglob("*.java"):
                pkg = ""
                match = re.search(r"^package\s+([\w.]+)\s*;", file.read_text(encoding="utf-8"), re.M)
                if match:
                    pkg = match.group(1)
                if pkg.endswith("." + segment + "." + code) or ("." + segment + "." + code + ".") in pkg:
                    continue
                seen.add(key)
                errors.append(segment + " package must be {basePackage}." + segment + "." + code + ", found " + (pkg or str(file)))
                break

    for business in project.glob("*-business"):
        app = business.name[: -len("-business")]
        check_root(business / (app + "-modules"), "modules")
        check_root(business / (app + "-api"), "api")


def check(track: Path, spec: dict, task: str) -> list[str]:
    errors = []

    def expand(value: str) -> str:
        return value.replace("{task}", task)

    texts = {}

    def read(rel: str) -> str:
        rel = expand(rel)
        if rel not in texts:
            path = track / rel
            texts[rel] = path.read_text(encoding="utf-8") if path.is_file() else ""
        return texts[rel]

<<<<<<< HEAD
    kind = project_kind(track)
    if not kind:
        errors.append("missing or empty: state/project.md")
    elif kind not in {"新项目", "工作流栈", "其他栈"}:
        errors.append("state/project.md 判定 invalid")
    if kind == "其他栈":
        other_stack_files(track, errors)
    skip_needles = {"BaseEntity", ".env", "check_env.mjs"} if kind == "其他栈" else set()
=======
>>>>>>> origin/main
    for rel in spec["files"]:
        if not read(rel).strip():
            errors.append("missing or empty: " + expand(rel))
    for rel, needle in spec["needles"]:
<<<<<<< HEAD
        if needle in skip_needles:
            continue
        if needle not in read(rel):
            errors.append(expand(rel) + " missing marker: " + needle)
    flags = [flag for flag in spec["flags"] if flag in KEPT]
    if "prior-tasks-passed: true" in flags and kind != "其他栈":
=======
        if needle not in read(rel):
            errors.append(expand(rel) + " missing marker: " + needle)
    flags = [flag for flag in spec["flags"] if flag in KEPT]
    if "prior-tasks-passed: true" in flags:
>>>>>>> origin/main
        impl_packages(track, errors)
    if "detail-links: true" in flags and read("tasks/task-plan.md"):
        seen = set(re.findall(r"task_detail_T\d+\.md", read("tasks/task-plan.md")))
        for name in seen:
            if not (track / "tasks" / name).is_file():
                errors.append("missing detail: tasks/" + name)
    if "all-tasks-passed: true" in flags:
        for status in re.findall(r"\|\s*(pending|in_progress|blocked)\s*\|", read("tasks/task-plan.md")):
            errors.append("task still open: | " + status + " |")
    if "prior-tasks-passed: true" in flags:
        current = int(re.sub(r"^T", "", task or "0") or "0")
        for match in re.finditer(r"^\|\s*(T\d+)\s*\|[^|\n]*\|\s*(pending|in_progress|passed|blocked)\s*\|", read("tasks/task-plan.md"), re.M):
            task_id, status = match.group(1), match.group(2)
            if int(task_id[1:]) < current and status != "passed":
                errors.append("earlier task " + task_id + " is " + status + "; refuse later task " + task)
    return errors


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--phase", required=True)
    parser.add_argument("--track", default="")
    parser.add_argument("--task", default="")
    parser.add_argument("--root", default=str(ROOT))
    args = parser.parse_args()
    root = Path(args.root).resolve()
    phases = load_phases(GATES.read_text(encoding="utf-8"))
    if args.phase not in phases:
        print("FAIL unknown phase")
        return 1
    if args.phase == "task" and not re.fullmatch(r"T\d+", args.task):
        print("FAIL task gate needs --task T1")
        return 1
    track_name = args.track or pointer(root)
    if not track_name:
        print("FAIL no active_track")
        return 1
    track = root / "openspec" / track_name
    if not track.is_dir():
        print("FAIL missing track dir")
        return 1
    errors = check(track, phases[args.phase], args.task)
    out = track / "state" / "gates"
    out.mkdir(parents=True, exist_ok=True)
    name = f"{args.phase}-{args.task}.yaml" if args.task else f"{args.phase}.yaml"
    result = "PASS" if not errors else "FAIL"
    lines = [f"phase: {args.phase}", f"task: {args.task or 'none'}", f"result: {result}", f"checked_at: {date.today().isoformat()}", "errors:"]
    lines.extend([f"  - {item}" for item in errors] or ["  []"])
    (out / name).write_text("\n".join(lines) + "\n", encoding="utf-8")
    (out / "stamp.yaml").write_text(
        "\n".join([f"phase: {args.phase}", f"task: {args.task or 'none'}", f"result: {result}", f"checked_at: {date.today().isoformat()}", ""]) + "\n",
        encoding="utf-8",
    )
    if errors:
        print("FAIL " + args.phase)
        for item in errors:
            print("- " + item)
        return 1
    print(("PASS " + args.phase + " " + args.task).rstrip())
    return 0


if __name__ == "__main__":
    sys.exit(main())
