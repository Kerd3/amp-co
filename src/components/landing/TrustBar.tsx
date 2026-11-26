import { PROMISES } from "@/components/shared/promises";

export function TrustBar() {
  return (
    <section aria-label="Our promise" className="border-y border-border bg-background">
      <ul className="mx-auto grid max-w-7xl grid-cols-1 gap-x-6 gap-y-5 px-4 py-8 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map(({ icon: Icon, title, detail }) => (
          <li key={title} className="flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-card ring-1 ring-border">
              <Icon className="size-5 text-foreground" />
            </span>
            <span className="flex flex-col">
              <span className="font-medium text-foreground">{title}</span>
              <span className="text-sm text-muted-foreground">{detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
