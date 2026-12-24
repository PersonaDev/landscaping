import type { AreaInfo } from "../lib/site";

export function LocalNotes({ notes }: { notes: AreaInfo["notes"] }) {
  return (
    <dl className="notes">
      {notes.map((note) => (
        <div key={note.heading}>
          <dt>{note.heading}</dt>
          <dd>
            {note.body}
            {note.source && (
              <a href={note.source.href} target="_blank" rel="noopener noreferrer">
                {note.source.label}
              </a>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
