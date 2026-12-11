'use client';

import { useSearchParams } from 'next/navigation';
import { type ReactNode, Suspense, useEffect, useLayoutEffect, useRef } from 'react';

import Skeleton from '@/components/skeleton';
import { getScrollContainer } from '@/utils/scrollRestoration';

import { WISH_TAB, WISH_TAB_PANEL_ID } from '../_consts/wishTab';
import type { WishTabT } from '../_types/wishTab';
import { parseWishTabParam } from '../_utils/wishSearchParams';

type WishTabContentProps = {
  children: ReactNode;
};

function WishTabContent({ children }: WishTabContentProps) {
  const searchParams = useSearchParams();
  const activeTab = parseWishTabParam(searchParams.get('tab'));

  /** 탭별 스크롤 위치*/
  const scrollTopByTabRef = useRef<Partial<Record<WishTabT, number>>>({});
  const activeTabRef = useRef(activeTab);

  useEffect(() => {
    const scroller = getScrollContainer();
    if (!scroller) return;

    const handleScroll = () => {
      scrollTopByTabRef.current[activeTabRef.current] = scroller.scrollTop;
    };
    scroller.addEventListener('scroll', handleScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', handleScroll);
  }, []);

  /** 탭별 스크롤 위치 복원. 첫 진입 시에는 생략 */
  useLayoutEffect(() => {
    if (activeTabRef.current === activeTab) return;

    activeTabRef.current = activeTab;
    const scroller = getScrollContainer();
    if (scroller) scroller.scrollTop = scrollTopByTabRef.current[activeTab] ?? 0;
  }, [activeTab]);

  return (
    <div id={WISH_TAB_PANEL_ID} role="tabpanel" aria-labelledby={`wish-tab-${activeTab}`}>
      <Suspense fallback={<WishTabContentSkeleton tab={activeTab} />}>{children}</Suspense>
    </div>
  );
}

const WISH_SKELETON_COUNT = 9;
const FOLDER_SKELETON_COUNT = 4;

type WishTabContentSkeletonProps = {
  tab: WishTabT;
};

function WishTabContentSkeleton({ tab }: WishTabContentSkeletonProps) {
  if (tab === WISH_TAB.FOLDER) {
    return (
      <ul className="grid grid-cols-2 gap-y-8" aria-busy>
        {Array.from({ length: FOLDER_SKELETON_COUNT }).map((_, index) => (
          <li key={index} className="flex flex-col">
            <Skeleton className="aspect-[201/248] w-full rounded-none" />
            <div className="flex flex-col gap-1 p-3">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-4 w-12" />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid grid-cols-3 gap-x-[1.5px] gap-y-6" aria-busy>
      {Array.from({ length: WISH_SKELETON_COUNT }).map((_, index) => (
        <li key={index} className="flex flex-col">
          <Skeleton className="aspect-[133/140] w-full rounded-none" />
          <div className="flex h-[120px] flex-col gap-1 p-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-5 w-16" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default WishTabContent;
