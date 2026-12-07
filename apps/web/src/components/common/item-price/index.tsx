import formatPrice from '@/utils/formatPrice';

type ItemPriceProps = {
  price: number;
  originalPrice: number | null;
  discountRate: number | null;
};

function ItemPrice({ price, originalPrice, discountRate }: ItemPriceProps) {
  return (
    <div className="flex flex-col gap-1">
      {discountRate !== null && originalPrice !== null && originalPrice > price && (
        <del className="body-2-medium text-text-neutral-tertiary">
          {formatPrice(String(originalPrice))}
        </del>
      )}
      <p className="flex gap-1 heading-2-semibold">
        {!!discountRate && <span className="text-text-accent">{discountRate}%</span>}
        <span className="text-text-neutral-primary">{formatPrice(String(price))}</span>
      </p>
    </div>
  );
}

export default ItemPrice;
