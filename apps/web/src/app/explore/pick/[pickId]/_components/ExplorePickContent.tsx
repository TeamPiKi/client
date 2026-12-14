'use client';

import { useQueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';

import { QUERY_KEYS } from '@/consts/queryKeys';
import { ROUTES } from '@/consts/route';

import DeleteSavedWishButton from '../../../_common/_components/DeleteSavedWishButton';
import ExploreDetailFrame from '../../../_common/_components/ExploreDetailFrame';
import ExploreDetailView from '../../../_common/_components/ExploreDetailView';
import SaveToMyWishCta from '../../../_common/_components/SaveToMyWishCta';
import { usePostExplorePickCandidate } from '../../../_common/_hooks/usePostExplorePickCandidate';
import { useGetExplorePick } from '../_hooks/useGetExplorePick';

type ExplorePickContentProps = {
  pickId: number;
};

function ExplorePickContent({ pickId }: ExplorePickContentProps) {
  const queryClient = useQueryClient();

  const { explorePickData } = useGetExplorePick(pickId);
  const { postExplorePickCandidateMutation, isPostExplorePickCandidatePending } =
    usePostExplorePickCandidate();

  /** 페이지가 없는 1위를 걸러 내지만 타입상 null 이 남아 한 번 더 막음 */
  if (!explorePickData) notFound();

  const refetchDetail = () =>
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EXPLORE.PICK(pickId) });

  return (
    <ExploreDetailFrame
      headerRight={
        <DeleteSavedWishButton
          isInMyWish={explorePickData.isInMyWish}
          savedWishId={explorePickData.savedWishId}
          onDeleteSuccess={refetchDetail}
        />
      }
    >
      <ExploreDetailView
        detail={explorePickData}
        cta={
          <SaveToMyWishCta
            isInMyWish={explorePickData.isInMyWish}
            isPending={isPostExplorePickCandidatePending}
            onSave={() =>
              postExplorePickCandidateMutation(
                { pickId, candidateId: explorePickData.candidateId },
                { onSuccess: refetchDetail }
              )
            }
            redirectPath={ROUTES.EXPLORE_PICK(pickId)}
          />
        }
      />
    </ExploreDetailFrame>
  );
}

export default ExplorePickContent;
