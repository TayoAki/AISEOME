---
title: "Use HireSheblySEO with ChatGPT"
description: "Install the HireSheblySEO plugin in ChatGPT, or add a custom connection, and check that it works."
---

Install the [HireSheblySEO plugin for ChatGPT](https://hiresheblyseo.example/docs/chatgpt#custom-connection) to use HireSheblySEO on chatgpt.com and in the ChatGPT desktop app. It adds the HireSheblySEO tools and SEO skills, and you sign in with your HireSheblySEO account.

If you paste the setup prompt into a regular ChatGPT chat, it sends you to the plugin. ChatGPT cannot install it by itself.

## Choose your setup path

| Where you want to work                   | How to connect                                                     |
| ---------------------------------------- | ------------------------------------------------------------------ |
| ChatGPT on the web or in the desktop app | [Install the HireSheblySEO plugin](#install-the-hiresheblyseo-plugin)          |
| Plugin unavailable, or self-hosted       | [Add a custom connection](#custom-connection)                      |
| Codex in the ChatGPT desktop app         | [Paste the agent setup prompt in Codex](#codex-in-the-desktop-app) |

HireSheblySEO billing is separate from your ChatGPT subscription. See [OpenAI's plan support](https://learn.chatgpt.com/docs/pricing) for Codex access.

## Install the HireSheblySEO plugin

1. Open the [HireSheblySEO plugin in ChatGPT](https://hiresheblyseo.example/docs/chatgpt#custom-connection).
2. Select **Install plugin**, then sign in to HireSheblySEO in the window that opens and approve the connection. No account yet? Create one from that sign-in page.
3. Start a **new chat**. Type `@` and select HireSheblySEO, or open the **+** menu and choose HireSheblySEO.
4. Send the [connection check](#check-that-hiresheblyseo-is-connected) below.

You do not need a HireSheblySEO API key. The plugin connects to hosted HireSheblySEO.

## Custom connection

Use a custom connection if the plugin isn't available for your account, or to connect a self-hosted instance. It works on ChatGPT Free and paid plans. It gives ChatGPT the HireSheblySEO tools but not the SEO skills. To use it in the ChatGPT desktop app, add it on chatgpt.com first.

1. Sign in to [chatgpt.com](https://chatgpt.com).
2. If your version shows it, open **Settings → Security and login** and enable **Developer mode**. Some versions expose the custom connection flow directly in Plugins.
3. Open **Plugins**, select **+**, then **Create MCP App**. In versions with the older interface, look for **Settings → Apps → Advanced settings → Developer mode**, then **Create** or **Add custom app**.
4. Enter these details:

   | Field          | Value                        |
   | -------------- | ---------------------------- |
   | Name           | `HireSheblySEO`                    |
   | Server URL     | `https://app.hiresheblyseo.example/mcp` |
   | Authentication | `OAuth`                      |

   Type the full URL, including `https://`. These settings apply to hosted HireSheblySEO. For a self-hosted instance, use a publicly reachable HTTPS endpoint with authentication supported by ChatGPT; localhost URLs cannot work from ChatGPT web. Follow the [self-hosting guide](/docs/self-hosting) or use a local Codex connection instead.

5. Review the custom connection notice and create the connection. Sign in to HireSheblySEO in the window that opens and approve the connection. Return to ChatGPT. If the new plugin needs installation, open it under **Personal** and select **Install** or **+**.
6. Start a **new chat**. Open the **+ / tools** menu and select HireSheblySEO. In versions that show **Developer mode** in that menu, choose it and enable HireSheblySEO there. If the composer offers plugin mentions, you can also type `@` and select HireSheblySEO.
7. Send the connection-check request below.

Use OAuth for this flow. You do not need to create a HireSheblySEO API key or paste one into ChatGPT. Without the skills, you can still ask for keyword research, audits, or competitor research in plain language.

See [OpenAI's connection guide](https://developers.openai.com/plugins/deploy/connect-chatgpt) for its current interface.

## Codex in the desktop app

If you already use Codex in the desktop app, start a new **Codex** chat, then copy the [agent setup prompt](/docs/agent-setup#set-up-your-agent) into that chat. Codex can configure its own connection and guide you through sign-in. Approve the HireSheblySEO login when prompted.

If you prefer manual setup, follow the [Codex plugin guide](/docs/codex-plugin#desktop-app), or add the [MCP connection alone](/docs/codex-plugin#mcp-only-in-the-desktop-app). Start a new Codex chat after installation if needed, then run the connection check below.

Codex and ChatGPT chats use separate connections. Run the connection check in the chat where you want to use HireSheblySEO. For the current mode controls, see [OpenAI's desktop guide](https://learn.chatgpt.com/docs/app).

## Check that HireSheblySEO is connected

Send this in a new chat with HireSheblySEO selected:

```text
Use HireSheblySEO to check my connection and list my projects. Do not run SEO research or create anything.
```

ChatGPT should call HireSheblySEO and return your connection status and project list. An empty project list is a successful connection check too. These reads use no HireSheblySEO credits.

If it says it cannot access HireSheblySEO, or only describes how to connect, setup is still incomplete. Check that HireSheblySEO is installed, signed in, and selected in this chat. Start a new chat after changing the connection.

Once the check succeeds, try:

```text
Use HireSheblySEO to help me choose one SEO task for my website. Ask about my goal before starting paid research.
```

The HireSheblySEO plugin also includes SEO skills, such as SEO Audit. The `@` menu shows HireSheblySEO itself, not its skills. Select HireSheblySEO and ask for a workflow by name, for example: "Use the HireSheblySEO SEO Audit skill on example.com."

## Troubleshooting

| What you see                                            | What to do                                                                                                                                                                                                   |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The HireSheblySEO plugin isn't available                      | Availability depends on your ChatGPT plan, workspace, and region. On a workspace plan, ask your admin to allow it. Otherwise, add a [custom connection](#custom-connection).                                 |
| No Developer mode or Create MCP App option              | Check **Settings → Security and login** and **Settings → Plugins → Developer mode**. On a workspace plan, ask your admin whether custom connections are allowed.                                             |
| "Error fetching OAuth configuration: Unsafe URL"        | Enter the server URL in full as `https://app.hiresheblyseo.example/mcp`, with no spaces. A URL without `https://` is rejected.                                                                                          |
| ChatGPT asks for a client ID or secret                  | Keep OAuth selected and wait for discovery. Open Advanced OAuth settings and use Dynamic Client Registration (DCR) if offered. You should not need to supply your own client credentials for hosted HireSheblySEO. |
| The login window never appears                          | Allow the sign-in window to open, then retry authentication from the HireSheblySEO connection's details.                                                                                                           |
| Login succeeds but tools are unavailable                | Finish installing the plugin if prompted, start a new chat, and select HireSheblySEO from the tools menu.                                                                                                          |
| ChatGPT gives general advice instead of calling HireSheblySEO | Select HireSheblySEO and resend the connection-check request. Check that ChatGPT calls a HireSheblySEO tool.                                                                                                            |
| Codex works, but chatgpt.com cannot find HireSheblySEO        | Connect ChatGPT web separately. It does not read your desktop Codex configuration.                                                                                                                           |
| You have no projects                                    | An empty project list still confirms the connection. Create a project in HireSheblySEO when you are ready to start research.                                                                                       |

If setup still fails, contact [support@hiresheblyseo.example](mailto:support@hiresheblyseo.example) with your ChatGPT plan, web or desktop version, the step that failed, and the error message. Do not include passwords, API keys, or sign-in codes.

## Update HireSheblySEO

For the HireSheblySEO plugin, start a new chat to load the latest tools. The plugin's skills update when HireSheblySEO publishes a new version of the plugin. Reconnect if ChatGPT reports that sign-in needs attention. Local Codex update commands do not update ChatGPT web.

For a custom MCP connection, open its details under **Plugins**, select **Refresh** to reload the tools, and start a new chat. Refresh updates tool definitions; it does not add repository skills. If sign-in has expired, authenticate again.

For Codex, use the [agent update prompt or plugin commands](/docs/agent-setup#update-your-skills) in your Codex environment.
