import { HydrationBoundary, dehydrate } from '@tanstack/react-query';

import { foldersQueryOptions } from '@/apis/getFolders';
import { wishesInfiniteQueryOptions } from '@/apis/getWishes';
import { wishesCountQueryOptions } from '@/apis/getWishesCount';
import { getQueryClient } from '@/utils/queryClient';

import WishListContent from './_components/WishListContent';

function WishPage() {
  const queryClient = getQueryClient();

  queryClient.prefetchQuery(foldersQueryOptions);
  queryClient.prefetchInfiniteQuery(wishesInfiniteQueryOptions());
  queryClient.prefetchQuery(wishesCountQueryOptions());

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <main className="flex min-h-dvh flex-col bg-bg-layer-basement pb-46">
        <WishListContent />
      </main>
    </HydrationBoundary>
  );
}

export default WishPage;
