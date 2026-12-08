'use client';

import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';

type ActiveLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & {
  href: string;
};

export const ActiveLink = ({ href, children, className, ...props }: ActiveLinkProps) => {
  const pathname = usePathname();
  const active = href === '/' ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      {...props}
      href={href}
      className={cn(
        'text-muted-foreground text-sm transition-colors',
        'hover:text-foreground',
        active && 'text-foreground font-medium',
        className,
      )}
    >
      {children}
    </Link>
  );
};
