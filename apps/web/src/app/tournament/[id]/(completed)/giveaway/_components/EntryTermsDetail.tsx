import BottomCta from '@/components/bottom-cta';
import Button from '@/components/button';
import { Header, HeaderIcon } from '@/components/header';
import { Z_INDEX } from '@/consts/zIndex';

import { ENTRY_TERMS, type EntryTermsKeyT } from '../_consts/entryTerms';

type EntryTermsDetailProps = {
  termsKey: EntryTermsKeyT;
  onBack: () => void;
  onAgree: () => void;
};

function EntryTermsDetail({ termsKey, onBack, onAgree }: EntryTermsDetailProps) {
  const { badge, title, description, rows, notes } = ENTRY_TERMS[termsKey];

  return (
    <div
      role="dialog"
      aria-modal
      aria-label={title}
      className="fixed inset-0 mx-auto flex max-w-120 animate-in flex-col bg-bg-layer-default pt-padding-top pb-25 duration-300 slide-in-from-right"
      style={{ zIndex: Z_INDEX.DIALOG }}
    >
      <div className="px-5">
        <Header
          left={<HeaderIcon name="BACK" onClick={onBack} />}
          center={
            <h1 className="heading-1-bold whitespace-nowrap text-text-neutral-primary">{title}</h1>
          }
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-6 pb-6">
        <div className="flex flex-col gap-2">
          <p className="body-2-semibold text-text-accent">{badge}</p>
          <h2 className="heading-2-semibold text-text-neutral-primary">{title}</h2>
          <p className="body-2-regular text-text-neutral-secondary">
            {description.map(line => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </div>

        <dl className="flex flex-col gap-5 rounded-2xl bg-bg-layer-basement p-5">
          {rows.map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="caption-1-semibold text-text-neutral-secondary">{label}</dt>
              <dd className="body-2-semibold text-text-neutral-primary">
                {value.map(line => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>

        <ul className="flex flex-col gap-1 caption-1-regular text-text-neutral-secondary">
          {notes.map(note => (
            <li key={note}>· {note}</li>
          ))}
        </ul>
      </div>

      <BottomCta className="bg-bg-layer-default pb-8.5">
        <Button variant="primary" size="lg" onClick={onAgree}>
          동의하기
        </Button>
      </BottomCta>
    </div>
  );
}

export default EntryTermsDetail;
