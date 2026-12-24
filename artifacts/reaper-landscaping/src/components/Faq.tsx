import type { QA } from "../lib/site";

export function Faq({ items }: { items: QA[] }) {
  return (
    <dl className="notes">
      {items.map((item) => (
        <div key={item.q}>
          <dt>{item.q}</dt>
          <dd>{item.a}</dd>
        </div>
      ))}
    </dl>
  );
}
