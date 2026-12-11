'use client';

import { cn } from '@/lib/utils';
import { atom, useAtom } from 'jotai';
import Link from 'next/link';
import { ActiveLink } from '../common/active-link';

import type { NavigationLink } from '@/lib/content/types';
import { Button } from '../ui/button';

export const mobileMenuOpen = atom(false);

type MobileMenuProps = {
  navigation: NavigationLink[];
};

export const MobileMenu = ({ navigation }: MobileMenuProps) => {
  const [isOpen, setIsOpen] = useAtom(mobileMenuOpen);

  return (
    <div
      className={cn(
        'fixed top-[53px] right-0 left-0 z-50 flex h-[calc(100vh-53px)] flex-col gap-4 p-4 md:p-8',
        'bg-backdrop/90 border-b px-4 py-2 backdrop-blur-md sm:top-[73px] sm:h-[calc(100vh-69px)]',
        isOpen ? 'flex' : 'hidden',
      )}
    >
      {navigation.map((link) => (
        <ActiveLink
          key={link.href}
          href={link.href}
          className="py-2 text-base"
          onClick={() => setIsOpen(false)}
        >
          {link.label}
        </ActiveLink>
      ))}
      <Button variant="outline" asChild onClick={() => setIsOpen(false)}>
        <Link href="/contact">Get in touch</Link>
      </Button>
    </div>
  );
};
