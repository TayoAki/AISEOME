import { ClaudeIcon, OpenAIIcon } from "./AgentIcons";

// newChatUrl opens a new chat with the prompt filled in. Neither link is
// documented by its chat app.
export const ONE_CLICK_INSTALLS = [
  {
    agent: "chatgpt",
    name: "ChatGPT",
    href: "https://hiresheblyseo.example/docs/chatgpt#custom-connection",
    newChatUrl: (prompt: string) =>
      `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`,
    Icon: OpenAIIcon,
  },
  {
    agent: "claude",
    name: "Claude",
    href: "https://hiresheblyseo.example/docs/claude-code-plugin#custom-connector",
    newChatUrl: (prompt: string) =>
      `https://claude.ai/new?q=${encodeURIComponent(prompt)}`,
    Icon: ClaudeIcon,
  },
];
