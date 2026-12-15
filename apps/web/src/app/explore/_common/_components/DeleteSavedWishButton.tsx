'use client';

import { useState } from 'react';

import { TrashIconOutline } from '@/assets/icons';
import ConfirmDialog from '@/components/common/confirm-dialog';
import { ITEM_INFO_SCREEN_CONFIG } from '@/components/common/item-info-screen/itemInfoScreen.const';

import { useDeleteExploreSavedWish } from '../_hooks/useDeleteExploreSavedWish';

type DeleteSavedWishButtonProps = {
  isInMyWish: boolean;
  savedWishId: number | null;
  onDeleteSuccess?: (savedWishId: number) => void;
};

function DeleteSavedWishButton({
  isInMyWish,
  savedWishId,
  onDeleteSuccess,
}: DeleteSavedWishButtonProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { deleteExploreSavedWishMutation, isDeleteExploreSavedWishPending } =
    useDeleteExploreSavedWish();

  const handleConfirm = () => {
    if (savedWishId === null) return;

    deleteExploreSavedWishMutation(savedWishId, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        onDeleteSuccess?.(savedWishId);
      },
    });
  };

  return (
    <>
      {isInMyWish && savedWishId !== null && (
        <button
          type="button"
          aria-label="삭제하기"
          className="cursor-pointer"
          onClick={() => setIsDeleteDialogOpen(true)}
        >
          <TrashIconOutline className="size-6 text-icon-neutral-secondary" />
        </button>
      )}

      <ConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title={ITEM_INFO_SCREEN_CONFIG.wish.deleteConfirmTitle}
        description="삭제 후에는 다시 복구할 수 없어요."
        confirmLabel="삭제하기"
        isPending={isDeleteExploreSavedWishPending}
        onConfirm={handleConfirm}
      />
    </>
  );
}

export default DeleteSavedWishButton;
