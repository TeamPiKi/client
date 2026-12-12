import BottomCta from '@/components/bottom-cta';
import ButtonLink from '@/components/button/ButtonLink';
import { QUERY_ACTION } from '@/consts/queryAction';
import { ROUTES } from '@/consts/route';

function PlayTournamentCta() {
  return (
    <BottomCta className="bg-bg-layer-default">
      <ButtonLink
        href={`${ROUTES.HOME}?${QUERY_ACTION.KEY}=${QUERY_ACTION.VALUE.OPEN_CREATE_TOURNAMENT_DIALOG}`}
        size="lg"
      >
        토너먼트 플레이하기
      </ButtonLink>
    </BottomCta>
  );
}

export default PlayTournamentCta;
