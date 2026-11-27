import type { ReactNode } from "react";
import { ButtonLink } from "./Button";

type NotFoundViewProps = {
  title: string;
  message: ReactNode;
};

/** Friendly 404 body with a way back to the shop (spec edge case). */
export function NotFoundView({ title, message }: NotFoundViewProps) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-20 text-center sm:py-28">
      <p className="font-heading text-sm font-semibold tracking-wide text-accent">404</p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="mt-4 text-pretty text-muted-foreground">{message}</p>
      <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
        <ButtonLink href="/shop" size="lg">
          Shop all products
        </ButtonLink>
        <ButtonLink href="/" size="lg" variant="secondary">
          Go to the home page
        </ButtonLink>
      </div>
    </div>
  );
}
