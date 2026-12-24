import { Check } from "lucide-react";

export function Included({ items }: { items: string[] }) {
  return (
    <ul className="included">
      {items.map((item) => (
        <li key={item}>
          <Check size={20} aria-hidden="true" /> {item}
        </li>
      ))}
    </ul>
  );
}
