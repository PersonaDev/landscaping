export function Rows({
  items,
}: {
  items: { href: string; name: string; line?: string }[];
}) {
  return (
    <ul className={items[0]?.line ? "rows" : "rows rows-short"}>
      {items.map(({ href, name, line }) => (
        <li key={href}>
          <a href={href}>
            <strong>{name}</strong>
            {line && <span>{line}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
