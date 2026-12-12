import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { notFound, redirect } from 'next/navigation';

import { ROUTES } from '@/consts/route';
import { TOURNAMENT_STATUS } from '@/consts/tournament';
import { getIsGuest } from '@/utils/auth';
import { getIsApp } from '@/utils/getIsApp';
import { getLoginPath } from '@/utils/loginRedirect';
import { parseIdParam } from '@/utils/parseIdParam';
import { getQueryClient } from '@/utils/queryClient';

import { getTournament } from '../../_common/_apis/getTournament';
import GiveawayClient from './_components/GiveawayClient';

type GiveawayPageProps = {
  params: Promise<{ id: string }>;
};

async function GiveawayContent({ tournamentId }: { tournamentId: number }) {
  const queryClient = getQueryClient();

  const tournamentData = await queryClient.ensureQueryData({
    queryKey: ['tournament', tournamentId],
    queryFn: () => getTournament(tournamentId),
  });

  if (tournamentData.status !== TOURNAMENT_STATUS.COMPLETED)
    redirect(ROUTES.TOURNAMENT_MATCH(tournamentId));

  const isApp = await getIsApp();

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <GiveawayClient tournamentId={tournamentId} isApp={isApp} />
    </HydrationBoundary>
  );
}

async function GiveawayPage({ params }: GiveawayPageProps) {
  const tournamentId = parseIdParam((await params).id);
  if (tournamentId === null) notFound();

  if (await getIsGuest()) redirect(getLoginPath(ROUTES.TOURNAMENT_GIVEAWAY(tournamentId)));

  return <GiveawayContent tournamentId={tournamentId} />;
}

export default GiveawayPage;
