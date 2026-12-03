# Installing the periodic skill (instructions for AI agents)

You are an AI coding agent and the user asked you to install **periodic**, a skill that turns anything into a periodic table. Follow these steps. Ask the user only if a step fails.

## 1. Check Node.js

Run `node --version`. The skill needs Node 18 or newer. If Node is missing or older, tell the user and offer to install it (for example `brew install node` on macOS, `winget install OpenJS.NodeJS` on Windows, or the package manager on Linux). Do not continue without Node.

## 2. Install

Pick the first option that applies:

1. **Claude Code** (you are Claude Code, or `claude` is on the PATH):
   ```bash
   claude plugin marketplace add zszdsze/periodic-anything
   claude plugin install periodic@periodic-anything
   ```
2. **Any other agent, with npx available:**
   ```bash
   npx -y skills add zszdsze/periodic-anything
   ```
   If the command asks which agents to set up, choose the one you are.
3. **Manual fallback:**
   ```bash
   git clone --depth 1 https://github.com/zszdsze/periodic-anything /tmp/periodic-anything
   ```
   Then copy `/tmp/periodic-anything/skills/periodic` into your skills folder:
   - Claude Code: `~/.claude/skills/periodic`
   - Codex and agents that use the shared folder: `~/.agents/skills/periodic`
   - Other agents: the folder where your agent loads `SKILL.md` skills from.

If the skill is already installed, leave it as it is and say so.

## 3. Verify

Find the installed `SKILL.md` for periodic and run its renderer on a starter table:

```bash
node <skill-folder>/scripts/periodic.mjs new ai > /tmp/periodic-test.ptable
node <skill-folder>/scripts/periodic.mjs check /tmp/periodic-test.ptable
```

`check` should end with `ok · 0 error(s), 0 warning(s)`.

## 4. Tell the user

Say that periodic is installed, that a new session may be needed for the agent to see it, and give two example prompts:

- `/periodic the building blocks of AI agents` (in Codex: `$periodic …`)
- `/periodic every tool in this repo's stack`
