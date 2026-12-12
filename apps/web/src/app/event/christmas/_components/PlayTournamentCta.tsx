import BottomCta from '@/components/bottom-cta';
import Button from '@/components/button';
import ButtonLink from '@/components/button/ButtonLink';
import { QUERY_ACTION } from '@/consts/queryAction';
import { ROUTES } from '@/consts/route';

type PlayTournamentCtaProps = {
  isClosed: boolean;
};

function PlayTournamentCta({ isClosed }: PlayTournamentCtaProps) {
  return (
    <BottomCta className="bg-bg-layer-default">
      {isClosed ? (
        <Button size="lg" disabled>
          종료된 이벤트예요
        </Button>
      ) : (
        <ButtonLink
          href={`${ROUTES.HOME}?${QUERY_ACTION.KEY}=${QUERY_ACTION.VALUE.OPEN_CREATE_TOURNAMENT_DIALOG}`}
          size="lg"
        >
          토너먼트 플레이하기
        </ButtonLink>
      )}
    </BottomCta>
  );
}

export default PlayTournamentCta;
