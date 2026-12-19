import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Panel } from "@/client/components/optic";
import { AuthPageShell, BrandLockup } from "@/client/features/auth/AuthPage";

/**
 * Splits a legal page's front matter `title` from its
 * Markdown body. The pages live in web/content/legal for the website; the app
 * serves the same files so its sign-up links work without the website.
 */
export function parseLegalMarkdown(source: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(source);
  const fields = new Map<string, string>();
  for (const line of match?.[1]?.split(/\r?\n/) ?? []) {
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    const value = line.slice(separator + 1).trim();
    fields.set(
      line.slice(0, separator).trim(),
      value.replace(/^"(.*)"$/, "$1"),
    );
  }
  return {
    title: fields.get("title") ?? "",
    body: match ? source.slice(match[0].length) : source,
  };
}

/** A public, signed-out page of our own trusted Markdown (Terms, Privacy). */
export function LegalPage({ title, body }: { title: string; body: string }) {
  return (
    <AuthPageShell>
      <div className="o-auth-stack">
        <BrandLockup />
        <Panel as="main" className="o-auth-panel o-legal-panel">
          <article className="o-legal">
            <h1>{title}</h1>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
          </article>
        </Panel>
      </div>
    </AuthPageShell>
  );
}
