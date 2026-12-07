import { EditIconFill, TagIconFill } from '@/assets/icons';
import Spacing from '@/components/spacing';
import CircularSpinner from '@/components/spinner/CircularSpinner';
import { cn } from '@/utils/cn';
import formatPrice from '@/utils/formatPrice';

import type { PriceRefreshT } from './itemInfoScreen.type';

type ItemInfoCardProps = {
  name: string;
  price: number;
  originalPrice: number | null;
  discountRate?: number | null;
  /** 링크로 담은 상품에만 전달 — 없으면 새로고침 버튼을 노출하지 않는다 */
  priceRefresh?: PriceRefreshT;
  /** 없으면 조회 전용 — 수정 버튼을 노출하지 않는다 */
  onEdit?: () => void;
};

/** 상품명·가격과 액션 버튼을 담은 카드. 가격 정보를 불러오는 동안에는 로딩만 보여준다 */
function ItemInfoCard({
  name,
  price,
  originalPrice,
  discountRate,
  priceRefresh,
  onEdit,
}: ItemInfoCardProps) {
  const isRefreshing = priceRefresh?.isPending ?? false;

  return (
    <div className="relative rounded-xl bg-bg-layer-floating p-4">
      {/* 카드 높이가 흔들리지 않도록 갱신 중에도 기존 내용이 자리를 지킨다 */}
      <div className={cn(isRefreshing && 'invisible')}>
        <h2 className="line-clamp-2 body-1-medium break-keep text-text-neutral-primary">{name}</h2>

        <Spacing size={8} />

        <div className="flex flex-col gap-1">
          {!!discountRate && !!originalPrice && originalPrice > price && (
            <del className="body-2-medium text-text-neutral-tertiary">
              {formatPrice(String(originalPrice))}
            </del>
          )}
          <p className="flex gap-1 heading-2-semibold">
            {!!discountRate && <span className="text-bg-accent">{discountRate}%</span>}
            <span className="text-text-neutral-primary">{formatPrice(String(price))}</span>
          </p>
        </div>

        {(priceRefresh || onEdit) && (
          <>
            <Spacing size={16} />

            <div className="flex gap-2">
              {priceRefresh && (
                <button
                  type="button"
                  onClick={priceRefresh.refresh}
                  className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-bg-accent/8 body-2-medium text-text-neutral-primary"
                >
                  <TagIconFill className="size-4 text-icon-accent" />
                  가격 정보 새로고침
                </button>
              )}

              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-gray-50 body-2-medium text-text-neutral-primary"
                >
                  <EditIconFill className="size-4 text-icon-neutral-primary" />
                  상품 정보 수정
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {isRefreshing && (
        <div className="absolute inset-0 flex items-center justify-center">
          <CircularSpinner />
        </div>
      )}
    </div>
  );
}

export default ItemInfoCard;
