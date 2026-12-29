import { ExternalLink } from "@/components/external-link";
import Markdown, { type Components } from "react-markdown";
import { Link } from "react-router-dom";
import remarkGfm from "remark-gfm";

const LINK_CLASS = "text-primary break-words underline underline-offset-2";

const components: Components = {
  a: ({ href, children }) =>
    href?.startsWith("/") ? (
      <Link to={href} className={LINK_CLASS}>
        {children}
      </Link>
    ) : (
      <ExternalLink href={href ?? "#"} className={LINK_CLASS}>
        {children}
      </ExternalLink>
    ),
  // Agents can write notes too, so an image URL is never fetched; show its alt text.
  img: ({ alt }) => <span>{alt}</span>,
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

interface AssetNotesProps {
  notes?: string | null;
  /** Shown when there are no notes. */
  emptyText: string;
}

/** An asset's notes, rendered as Markdown. */
export function AssetNotes({ notes, emptyText }: AssetNotesProps) {
  if (!notes?.trim()) {
    return <p className="text-muted-foreground text-sm">{emptyText}</p>;
  }
  return (
    <div className="prose prose-sm dark:prose-invert text-muted-foreground max-w-none">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {notes}
      </Markdown>
    </div>
  );
}
