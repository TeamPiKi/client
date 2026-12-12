import { EVENT_NOTES } from '../_consts/eventGuide';

function EventNotes() {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="heading-1-bold text-text-neutral-primary">유의사항</h2>
      <ul className="flex flex-col gap-2 caption-1-regular text-text-neutral-secondary">
        {EVENT_NOTES.map(note => (
          <li key={note} className="flex gap-1">
            <span aria-hidden>·</span>
            <span>{note}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default EventNotes;
