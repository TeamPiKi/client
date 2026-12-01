'use client';

import Link from 'next/link';

import NextPageStatus from '@/components/common/next-page-status';
import { ROUTES } from '@/consts/route';
import useIntersectionObserver from '@/hooks/useIntersectionObserver';
import { useScrollRestoration } from '@/hooks/useScrollRestoration';
import { SCROLL_NAMESPACE, saveScrollAnchor } from '@/utils/scrollRestoration';

import WishHeartButton from '../_common/_components/WishHeartButton';
import { useGetRecentWishes } from '../_hooks/useGetRecentWishes';
import ExploreSectionHeader from './ExploreSectionHeader';
import RecentWishGridCard from './RecentWishGridCard';

const MINUTE_MS = 60 * 1000;

const formatUpdatedAgo = (updatedAt: string) => {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(updatedAt).getTime()) / MINUTE_MS));
  if (minutes < 1) return '방금 전 업데이트';
  if (minutes < 60) return `${minutes}분 전 업데이트`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간 전 업데이트`;
  return `${Math.floor(minutes / (60 * 24))}일 전 업데이트`;
};

function RecentWishSection() {
  const {
    recentWishesData,
    recentUpdatedAt,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGetRecentWishes();
  const bottomRef = useIntersectionObserver(
    fetchNextPage,
    hasNextPage && !isFetching && !isFetchNextPageError
  );
  useScrollRestoration({ namespace: SCROLL_NAMESPACE.EXPLORE });
  const latestWish = recentWishesData[0];

  if (!latestWish) return null;

  return (
    <section className="flex flex-col gap-4">
      <ExploreSectionHeader
        title="방금 담긴 위시"
        description={formatUpdatedAgo(recentUpdatedAt ?? latestWish.savedAt)}
      />
      <ul className="grid grid-cols-2">
        {recentWishesData.map(({ wishId, item, isInMyWish, savedWishId }) => (
          <li key={wishId} className="relative">
            <Link
              href={ROUTES.EXPLORE_WISH(wishId)}
              data-scroll-anchor-id={`recent-${wishId}`}
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                saveScrollAnchor(
                  { namespace: SCROLL_NAMESPACE.EXPLORE },
                  event.currentTarget,
                  `recent-${wishId}`
                );
              }}
              className="block"
            >
              <RecentWishGridCard item={item} />
            </Link>
            <WishHeartButton wishId={wishId} isInMyWish={isInMyWish} savedWishId={savedWishId} />
          </li>
        ))}
      </ul>
      <NextPageStatus
        ref={bottomRef}
        isFetching={isFetchingNextPage}
        isError={isFetchNextPageError}
        onRetry={fetchNextPage}
      />
    </section>
  );
}

export default RecentWishSection;
