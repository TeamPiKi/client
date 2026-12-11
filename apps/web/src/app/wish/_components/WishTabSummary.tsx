'use client';

import { useSearchParams } from 'next/navigation';

import { SearchIconOutline } from '@/assets/icons';
import { useGetFolders } from '@/hooks/useGetFolders';
import { useGetWishesCount } from '@/hooks/useGetWishesCount';

import { WISH_MODE } from '../_common/_consts/wishMode';
import type { WishModeT } from '../_common/_types/wishMode';
import { formatWishCount } from '../_common/_utils/formatWishCount';
import { WISH_TAB } from '../_consts/wishTab';
import { parseWishTabParam } from '../_utils/wishSearchParams';

type WishTabSummaryProps = {
  mode: WishModeT;
  onEdit: () => void;
  onSearch: () => void;
};

/** 폴더 탭에서만 폴더를 조회해 폴더 조회 실패가 전체 위시 탭에 번지지 않게 함 */
function FolderTabSummary() {
  const { foldersData } = useGetFolders();

  if (foldersData.length === 0) return null;

  return (
    <p className="pb-4 body-2-medium text-text-neutral-tertiary">폴더 {foldersData.length}개</p>
  );
}

function WishTabSummary({ mode, onEdit, onSearch }: WishTabSummaryProps) {
  const searchParams = useSearchParams();
  const isFolderTab = parseWishTabParam(searchParams.get('tab')) === WISH_TAB.FOLDER;

  if (isFolderTab) return <FolderTabSummary />;

  return <AllWishTabSummary mode={mode} onEdit={onEdit} onSearch={onSearch} />;
}

function AllWishTabSummary({ mode, onEdit, onSearch }: WishTabSummaryProps) {
  const { wishesCountData } = useGetWishesCount();

  return (
    <div className="flex items-center justify-between">
      <p className="body-2-medium text-text-neutral-tertiary">
        상품 {formatWishCount(wishesCountData)}
      </p>
      {mode === WISH_MODE.DEFAULT && (
        <div className="flex items-center gap-3 body-2-medium text-text-neutral-secondary">
          <button
            type="button"
            onClick={onSearch}
            className="flex cursor-pointer items-center gap-0.5"
          >
            <SearchIconOutline className="size-[18px] p-[1.8px] text-icon-neutral-primary" />
            검색
          </button>
          <span aria-hidden className="h-3.5 w-[1.4px] bg-gray-300" />
          <button type="button" onClick={onEdit} className="cursor-pointer">
            편집
          </button>
        </div>
      )}
    </div>
  );
}

export default WishTabSummary;
