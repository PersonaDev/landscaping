import type { ReactNode } from "react";

export function Section({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <section className="section wrap" id={id}>
      {children}
    </section>
  );
}
