import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex h-11 items-center rounded-md font-heading text-xl font-bold tracking-tight whitespace-nowrap text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      Amp &amp; Co.
      <span className="sr-only">, home</span>
    </Link>
  );
}
