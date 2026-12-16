/** 공유 이미지에서 상품 사진이 차지하는 최대 크기(약 170px)보다 조금 크게 */
export const RECEIPT_IMAGE_SIZE_PX = 180;

export const getReceiptImageProxyPath = (imageUrl: string) =>
  `/api/receipt-image?url=${encodeURIComponent(imageUrl)}`;
