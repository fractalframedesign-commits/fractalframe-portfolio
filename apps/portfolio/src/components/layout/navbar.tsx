'use client';

import { usePathname } from 'next/navigation';

import AppearancePanel from '@/components/layout/appearance-panel';
import { SiteHeader } from '@/components/layout/site-header';
import { ThemeToggle } from '@/components/theme-toggle';

const Navbar = () => {
  const pathname = usePathname();

  return (
    <SiteHeader
      activePath={pathname}
      // Palette opens the Appearance panel; sun/moon switches light and dark
      themeToggle={
        <div className="flex items-center gap-1">
          <AppearancePanel />
          <ThemeToggle />
        </div>
      }
      className="fixed top-0 right-0 left-0"
    />
  );
};

export default Navbar;
