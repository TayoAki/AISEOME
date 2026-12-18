import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <span className="font-semibold">YourBrand</span>,
    },
    searchToggle: {
      enabled: false,
    },
    links: [
      {
        text: "Resources",
        url: "/docs/mcp",
        items: [
          {
            text: "MCP",
            description: "Connect YourBrand to AI clients.",
            url: "/docs/mcp",
          },
          {
            text: "Skills",
            description: "Focused YourBrand workflows.",
            url: "/docs/skills",
          },
        ],
      },
      {
        text: "GitHub",
        url: "https://github.com/TayoAki/AISEOME",
        external: true,
      },
    ],
  };
}
