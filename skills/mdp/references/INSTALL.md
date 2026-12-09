# Installation

## Requirements

- [Bun](https://bun.sh) v1.0.0 or higher

## Install

```bash
bun install -g github:hallb/markdown-projects
```

This installs the `mdp` command globally. Bun runs TypeScript directly — no build step needed.

`hallb/markdown-projects` is a fork of `varunpandey0502/markdown-projects`.
Install from the fork, not upstream. Upstream's `issue update`,
`milestone update` and `milestone create` accept `-c -` but never read stdin,
so they write the literal string `-` as the whole body and discard the
previous one without warning. The fork fixes all three and has regression
tests for them. Upstream has been dormant since February 2026.

## Verify

```bash
mdp --version
```

## Update

```bash
bun remove -g markdown-projects
bun install -g github:hallb/markdown-projects
```

Remove first. Re-running the install command alone does not update: Bun's
global lockfile (`~/.bun/install/global/bun.lock`) pins the commit from the
first install and keeps reinstalling it. `mdp --version` does not change
between commits, so check the installed commit instead:

```bash
bun pm ls -g    # markdown-projects@github:hallb/markdown-projects#<commit>
```

It should match `git ls-remote https://github.com/hallb/markdown-projects main`.

## Uninstall

```bash
bun remove -g markdown-projects
```

