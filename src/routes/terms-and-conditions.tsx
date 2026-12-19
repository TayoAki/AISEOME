import { createFileRoute } from "@tanstack/react-router";
import source from "../../web/content/legal/terms-and-conditions.md?raw";
import { wordmarkPreloadLinks } from "@/client/components/Wordmark";
import {
  LegalPage,
  parseLegalMarkdown,
} from "@/client/features/legal/LegalPage";
import { pageHead } from "@/client/lib/pageHead";

// Same path as the website's page, so links to seo.<domain>/terms-and-conditions
// still land here while REDIRECT_HOSTS sends that domain to the app.
const page = parseLegalMarkdown(source);

export const Route = createFileRoute("/terms-and-conditions")({
  head: () => ({ ...pageHead(page.title), links: wordmarkPreloadLinks }),
  component: () => <LegalPage title={page.title} body={page.body} />,
});
