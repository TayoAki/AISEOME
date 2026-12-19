---
title: "Install HireShelbySEO skills"
description: "Which ways of adding HireShelbySEO include the SEO skills, how to check what your agent has, and how to add the skills where they're missing."
---

**The HireShelbySEO plugins include the skills. Connectors and MCP connections don't.**

Skills are instruction files that walk your agent through a complete SEO workflow, such as an audit or keyword research, and save the result as a report in your project. Every way of adding HireShelbySEO gives your agent the tools. Without the skills, it can still research what you ask for in plain language, but it won't follow HireShelbySEO's workflows.

| How you added HireShelbySEO                                                                                                                     | Skills included |
| ----------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| HireShelbySEO plugin for [Claude](/docs/claude-code-plugin), [ChatGPT](/docs/chatgpt#install-the-hireshelbyseo-plugin) or [Codex](/docs/codex-plugin) | Yes             |
| [Claude connector](https://seo.hireshelby.com/docs/claude-code-plugin#custom-connector) from Claude's directory                                                | No              |
| Custom connector, custom connection, or MCP server added by hand                                                                          | No              |

The Claude connector is tools-only in every Claude app, including Claude Code and Cowork.

## Check what your agent has

| Agent        | How to check                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------- |
| Claude       | Type `/` and look for HireShelbySEO skills such as `seo-coach` or `hireshelbyseo:seo-coach`.                   |
| ChatGPT      | Select HireShelbySEO with `@`, then ask which HireShelbySEO skills it can use. The `@` menu doesn't list them. |
| Codex        | Type `$` and look for HireShelbySEO skills such as `seo-coach`.                                          |
| Other agents | Look in the agent's skill list or skills folder for `seo-coach`.                                   |

If your agent can list your HireShelbySEO projects but has no HireShelbySEO skills, it has the tools only. Add the skills below.

## Add the skills

### Claude

On a paid Claude plan, install the HireShelbySEO plugin. It includes the same tools as the connector.

- In the Claude app, claude.ai or Cowork: follow the [Customize → Plugins steps](/docs/claude-code-plugin#install-in-claude-cowork).
- In Claude Code: run the [two plugin commands](/docs/claude-code-plugin#install-in-claude-code).

On the Free plan, or with a self-hosted instance, upload the skills instead. The plugin needs a paid plan and connects only to hosted HireShelbySEO. Keep the connector, or use a [custom connector](/docs/claude-code-plugin#custom-connector) for a self-hosted instance, then:

1. Download the [HireShelbySEO repository](https://github.com/TayoAki/AISEOME) as a ZIP (**Code → Download ZIP**) and unzip it.
2. Open `plugins/hireshelbyseo/skills` and compress each skill folder you want into its own ZIP. Compress the folder itself, not the files inside it.
3. Upload each ZIP under **Customize → Skills**, then turn the skill on.

Skills in Claude chat and Cowork need **Code execution and file creation** turned on under **Settings → Capabilities**. On Team and Enterprise plans, an Owner controls this setting.

### ChatGPT

Install the [HireShelbySEO plugin for ChatGPT](/docs/chatgpt#install-the-hireshelbyseo-plugin). A custom connection, including one to a self-hosted instance, has the tools only.

### Codex

Install the [HireShelbySEO plugin for Codex](/docs/codex-plugin), in the desktop app or the CLI.

### Cursor, Hermes, Grok Bot and other agents

Connect [HireShelbySEO MCP](/docs/mcp), then install the skills with the skills CLI:

```bash
npx skills add https://github.com/TayoAki/AISEOME/tree/main/plugins/hireshelbyseo/skills
```

It asks which skills to install and for which agent. To skip the questions, add `--skill '*'` for every skill and `--agent` with your agent's name, such as `--agent cursor`.

For Hermes, install each skill through its skills hub instead, so Hermes can check for updates:

```bash
hermes skills install TayoAki/AISEOME/plugins/hireshelbyseo/skills/seo-coach
```

For Grok Bot, paste the [setup prompt](/docs/agent-setup#grok-bot) into your Bot.

To copy the files yourself, clone the [HireShelbySEO repository](https://github.com/TayoAki/AISEOME) and copy the folders in `plugins/hireshelbyseo/skills` into your agent's skills folder, such as `~/.claude/skills` or `~/.codex/skills`.

## Keep the skills up to date

HireShelbySEO updates the tools on its server. Skills are files in your agent, so they update through whatever installed them:

- ChatGPT plugin: nothing to do. The skills update when HireShelbySEO publishes a new version of the plugin.
- Claude plugin added under Customize: in **Customize → Plugins**, select **Check for updates**, or turn on **Sync automatically** for the HireShelbySEO marketplace.
- Everything else: use the [update prompt or commands](/docs/agent-setup#update-your-skills) on Agent setup.

## Next step

Start with [SEO Project Setup](/docs/skills/seo-project-setup) for a new SEO project, or [SEO Coach](/docs/skills/seo-coach) if you're not sure which workflow to run first.
