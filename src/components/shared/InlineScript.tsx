"use client";

/**
 * Renders a script that runs during HTML parsing on full page loads. On the
 * client the type switches to text/plain so React does not warn about
 * rendering scripts (pattern from the Next.js "preventing flash" guide). It
 * must be a Client Component, or the client never sees the text/plain type.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
