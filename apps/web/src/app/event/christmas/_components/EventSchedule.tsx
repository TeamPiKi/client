import { EVENT_SCHEDULE } from '../_consts/eventGuide';

function EventSchedule() {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-center title-1 text-text-neutral-primary">이벤트 일정</h2>
      <ul className="flex flex-col gap-2.5">
        {EVENT_SCHEDULE.map(({ label, description, date }) => (
          <li
            key={label}
            className="flex items-center justify-between gap-4 rounded-2xl bg-gray-50 p-5"
          >
            <div className="flex flex-col gap-1">
              <p className="body-1-semibold text-text-neutral-primary">{label}</p>
              <p className="body-2-regular text-text-neutral-secondary">{description}</p>
            </div>
            <p className="shrink-0 text-[18px] leading-6.5 font-bold text-sky-blue-500">{date}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default EventSchedule;
