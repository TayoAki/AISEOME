import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRightIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { CopyButton, Panel } from "@/client/components/optic";
import { WorkspacePage } from "@/client/features/settings/optic/layout";
import { SUPPORT_EMAIL } from "@/client/lib/support";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute("/_app/support")({
  head: () => pageHead("Help & Community"),
  component: SupportPage,
});

function SupportPage() {
  return (
    <WorkspacePage
      title="Help & Community"
      description="We're super open to feedback and want to learn how you work, so we can make AISEOME better."
    >
      <div className="o-ws-channels">
        <Channel
          icon={<EnvelopeSimpleIcon aria-hidden />}
          title="Email"
          description="Send ideas, problems, questions, or feedback directly."
          action={
            <CopyButton
              value={SUPPORT_EMAIL}
              label={SUPPORT_EMAIL}
              successMessage="Email copied to clipboard"
              size="md"
            />
          }
        />
      </div>
    </WorkspacePage>
  );
}

/** One way to reach us: what it's for, then the one action. */
function Channel({
  icon,
  title,
  description,
  action,
  href,
  cta,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  href?: string;
  cta?: string;
}) {
  return (
    <Panel className="o-ws-channel" as="article">
      <span className="o-ws-channel-ic">{icon}</span>
      <h2 className="o-panel-title">{title}</h2>
      <p>{description}</p>
      <div className="o-ws-channel-act">
        {href ? (
          <a
            className="o-btn o-btn-secondary"
            href={href}
            target="_blank"
            rel="noreferrer"
          >
            {cta}
            <ArrowUpRightIcon aria-hidden />
          </a>
        ) : (
          action
        )}
      </div>
    </Panel>
  );
}
