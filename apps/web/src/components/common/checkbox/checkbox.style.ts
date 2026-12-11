import { type VariantProps, cva } from 'class-variance-authority';

export const checkboxIconStyles = cva(
  'shrink-0 rounded-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bg-accent',
  {
    variants: {
      size: {
        sm: 'size-4.5',
        md: 'size-5',
        lg: 'size-5.5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export type CheckboxStyleProps = VariantProps<typeof checkboxIconStyles>;
