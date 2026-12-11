'use client';

import NextPageStatus from '@/components/common/next-page-status';
import WishGrid from '@/components/common/wish-grid';
import { ITEM_STATUS } from '@/consts/item';
import { useGetWishes } from '@/hooks/useGetWishes';
import useIntersectionObserver from '@/hooks/useIntersectionObserver';
import { useSSEFallback } from '@/hooks/useSSEFallback';
import { useScrollRestoration } from '@/hooks/useScrollRestoration';
import { SCROLL_NAMESPACE } from '@/utils/scrollRestoration';

import { WISH_TAB } from '../_consts/wishTab';
import WishAddCard from './WishAddCard';

const SCROLL_RESTORATION = { namespace: SCROLL_NAMESPACE.WISHLIST, scope: WISH_TAB.ALL };

type AllWishTabContentProps = {
  isEditMode: boolean;
  selectedWishIds: Set<number>;
  onToggleSelect: (wishId: number) => void;
};

function AllWishTabContent({
  isEditMode,
  selectedWishIds,
  onToggleSelect,
}: AllWishTabContentProps) {
  const {
    wishesData,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGetWishes();
  const hasPendingItem = wishesData.some(
    ({ item }) => item.status === ITEM_STATUS.PARSING || item.refreshing
  );

  useSSEFallback(['wishlists'], hasPendingItem);
  useScrollRestoration(SCROLL_RESTORATION);
  const bottomRef = useIntersectionObserver(
    fetchNextPage,
    hasNextPage && !isFetching && !isFetchNextPageError
  );

  return (
    <>
      <WishGrid
        {...(isEditMode && { selectedWishIds, onToggleSelect })}
        wishes={wishesData}
        leadingItem={!isEditMode && <WishAddCard />}
        scrollRestoration={SCROLL_RESTORATION}
      />
      <NextPageStatus
        ref={bottomRef}
        isFetching={isFetchingNextPage}
        isError={isFetchNextPageError}
        onRetry={fetchNextPage}
      />
    </>
  );
}

export default AllWishTabContent;
