export function Rows({ items }: { items: { href: string; name: string; line: string }[] }) {
  return (
    <ul className="rows">
      {items.map(({ href, name, line }) => (
        <li key={href}>
          <a href={href}>
            <strong>{name}</strong>
            <span>{line}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
