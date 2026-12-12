'use client';

import { AlertIconFill } from '@/assets/icons/fill';
import Button from '@/components/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/dialog';

type LeaveConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLeave: () => void;
};

function LeaveConfirmDialog({ open, onOpenChange, onLeave }: LeaveConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="items-center gap-5">
        <div className="flex flex-col items-center gap-3">
          <AlertIconFill className="size-10 text-icon-neutral-secondary" aria-hidden />

          <div className="flex flex-col items-center gap-1">
            <DialogTitle className="text-center heading-2-semibold text-text-neutral-primary">
              응모를 그만둘까요?
            </DialogTitle>
            <DialogDescription className="text-center body-2-medium text-text-neutral-tertiary">
              지금 그만두면 입력한 정보는 저장되지 않아요.
            </DialogDescription>
          </div>
        </div>

        <div className="flex w-full gap-2.5">
          <Button variant="secondary" size="lg" onClick={onLeave}>
            그만두기
          </Button>
          <Button variant="primary" size="lg" onClick={() => onOpenChange(false)}>
            계속하기
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default LeaveConfirmDialog;
