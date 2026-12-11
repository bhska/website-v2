import Link, { type LinkProps } from 'next/link';
import type React from 'react';
import type { ReactNode } from 'react';

type CustomLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement & LinkProps> & {
  href: string;
  children: ReactNode;
};

export function CustomLink({ href, children, ...props }: CustomLinkProps) {
  // `//host/path` is protocol-relative: another site, not an internal route.
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }

  if (href.startsWith('#')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}
