import { cn } from '@/lib/utils';
import type { HTMLAttributes } from 'react';

type HeaderProviderProps = HTMLAttributes<HTMLDivElement>;

export const HeaderProvider = ({ children, className }: HeaderProviderProps) => {
  return <header className={cn(className)}>{children}</header>;
};
