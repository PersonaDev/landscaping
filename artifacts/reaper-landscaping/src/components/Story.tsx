export function Story({ sections }: { sections: { heading: string; body: string }[] }) {
  return (
    <div className="story">
      {sections.map((section) => (
        <div key={section.heading}>
          <h2>{section.heading}</h2>
          <p>{section.body}</p>
        </div>
      ))}
    </div>
  );
}
