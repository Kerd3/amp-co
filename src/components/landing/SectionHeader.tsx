import Link from "next/link";

type SectionHeaderProps = {
  id: string;
  title: string;
  description?: string;
  link?: { href: string; label: string };
};

export function SectionHeader({ id, title, description, link }: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        <h2
          id={id}
          className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          {title}
        </h2>
        {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      </div>
      {link && (
        <Link
          href={link.href}
          className="inline-flex min-h-11 items-center rounded-md text-sm font-medium text-foreground underline decoration-1 underline-offset-4 transition-colors duration-150 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {link.label}
        </Link>
      )}
    </div>
  );
}
