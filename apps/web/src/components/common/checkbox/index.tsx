import type { ReactNode } from 'react';

import { CheckboxEmptyIconFill, CheckboxSelectedIconFill } from '@/assets/icons';
import { cn } from '@/utils/cn';

import { type CheckboxStyleProps, checkboxIconStyles } from './checkbox.style';

type CheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children?: ReactNode;
  className?: string;
} & CheckboxStyleProps;

function Checkbox({ checked, onCheckedChange, size, children, className }: CheckboxProps) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-3', className)}>
      <input
        type="checkbox"
        checked={checked}
        onChange={event => onCheckedChange(event.target.checked)}
        className="peer sr-only"
      />
      {checked ? (
        <CheckboxSelectedIconFill className={cn(checkboxIconStyles({ size }), 'text-bg-accent')} />
      ) : (
        <CheckboxEmptyIconFill className={cn(checkboxIconStyles({ size }), 'text-black/8')} />
      )}
      {children}
    </label>
  );
}

export default Checkbox;
