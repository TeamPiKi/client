'use client';

import { useQueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';

import { QUERY_KEYS } from '@/consts/queryKeys';
import { ROUTES } from '@/consts/route';
import { useBackWithFallback } from '@/hooks/useBackWithFallback';

import DeleteSavedWishButton from '../../../_common/_components/DeleteSavedWishButton';
import ExploreDetailFrame from '../../../_common/_components/ExploreDetailFrame';
import ExploreDetailView from '../../../_common/_components/ExploreDetailView';
import SaveToMyWishCta from '../../../_common/_components/SaveToMyWishCta';
import { usePostExploreWish } from '../../../_common/_hooks/usePostExploreWish';
import { useGetExploreWish } from '../_hooks/useGetExploreWish';

type ExploreWishContentProps = {
  wishId: number;
};

function ExploreWishContent({ wishId }: ExploreWishContentProps) {
  const queryClient = useQueryClient();
  const backWithFallback = useBackWithFallback();

  const { exploreWishData } = useGetExploreWish(wishId);
  const { postExploreWishMutation, isPostExploreWishPending } = usePostExploreWish();

  /** 페이지가 없는 위시를 걸러 내지만 타입상 null 이 남아 한 번 더 막음 */
  if (!exploreWishData) notFound();

  const refetchDetail = () =>
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EXPLORE.WISH(wishId) });

  const handleDeleteSuccess = (savedWishId: number) => {
    if (savedWishId === wishId) {
      backWithFallback(ROUTES.EXPLORE);
      return;
    }

    refetchDetail();
  };

  return (
    <ExploreDetailFrame
      headerRight={
        <DeleteSavedWishButton
          isInMyWish={exploreWishData.isInMyWish}
          savedWishId={exploreWishData.savedWishId}
          onDeleteSuccess={handleDeleteSuccess}
        />
      }
    >
      <ExploreDetailView
        detail={exploreWishData}
        cta={
          <SaveToMyWishCta
            isInMyWish={exploreWishData.isInMyWish}
            isPending={isPostExploreWishPending}
            onSave={() => postExploreWishMutation(wishId, { onSuccess: refetchDetail })}
            redirectPath={ROUTES.EXPLORE_WISH(wishId)}
          />
        }
      />
    </ExploreDetailFrame>
  );
}

export default ExploreWishContent;
