# Lycana skills

Agent skills for [Lycana](https://lycana.ai), the system-design diagram app. A skill is a folder of instructions that a coding agent loads when a task calls for it.

## Skills

- `lycana`: makes a coding agent check architecture work and new features against the diagrams in Lycana, and map the parts of a repository that no diagram covers yet. New mappings are proposals that a person approves before they change a diagram.

## Install

One command:

```sh
npx -y lycana@latest setup
```

It installs the `lycana` command-line tool, signs it in, and installs the `lycana` skill. It asks whether the skill is for this repository or for all your projects; `--repo` or `--global` answers that up front. It needs Node 20 or later.

If the `lycana` tool is already installed:

```sh
lycana skill install
```

Or install only the skill:

```sh
npx skills add LycanaAI/skills --skill lycana
```

## Layout

```
skills/<name>/SKILL.md      the skill's instructions, with name, description and metadata.version in its frontmatter
skills/<name>/references/   longer guides the skill loads when it needs them
scripts/validate-skills.mjs checks every skill's frontmatter and reference links
scripts/check-version.mjs   fails when skills/lycana/ changes without its version rising
```

Run `node scripts/validate-skills.mjs` before committing a change to a skill. CI runs it on every push and pull request.

## Versions

The `lycana` skill has a version in its frontmatter, `metadata.version`. Raise it with every change under `skills/lycana/`; CI fails a push to `main` or a pull request that changes the skill without raising it. Lycana's release notes show the new version.

- Patch: wording fixes and corrections.
- Minor: something new the skill can do, or a new reference.
- Major: a change people must act on, such as needing a newer `lycana` command-line tool, or a removed or renamed workflow.

Check a change locally with `node scripts/check-version.mjs origin/main`.

## Licence

MIT. See [LICENSE](LICENSE).
