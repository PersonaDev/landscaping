export function Included({ items }: { items: string[] }) {
  return (
    <ul className="included">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
