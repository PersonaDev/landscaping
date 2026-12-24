import { Plus } from "lucide-react";
import type { QA } from "../lib/site";

export function Faq({ items }: { items: QA[] }) {
  return (
    <div className="faq">
      {items.map((item) => (
        <details key={item.q}>
          <summary>
            {item.q}
            <Plus size={20} aria-hidden="true" />
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}
