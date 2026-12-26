'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from './ThemeToggle';
import { QuoteLink } from './QuoteLink';
import { useEffect, useRef, useState } from 'react';
import { PreviewAction } from '@/components/ui/PreviewAction';
import { Icon } from '@/components/ui/Icon';

function NavigationItems() {
  const pathname = usePathname();
  const home = pathname === '/';
  return <>
    <li><Link href={!home ? "/#contenu" : "#contenu"} aria-current={!home ? undefined : "page"} className="nav-item">Accueil</Link></li>
    <li><Link href="/professionnels" aria-current={pathname === "/professionnels" ? "page" : undefined} className="nav-item nav-professional">Professionnels</Link></li>
    <li><PreviewAction destination="prestations" className="nav-item">Prestations <Icon name="chevron" /></PreviewAction></li>
    <li><Link href="/faq" aria-current={pathname === '/faq' ? 'page' : undefined} className="nav-item">FAQ</Link></li>
  </>;
}
export function Header() {
  const home = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      // Le dialogue natif gère Échap et restitue le focus avant de fermer le menu.
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) {
        setOpen(false); toggle.current?.focus();
      }
    }
    function onOutside(event: Event) {
      if (document.querySelector('dialog[open]')) return;
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    }
    function onResize() { if (window.innerWidth >= 1100) setOpen(false); }
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);
  return <header className="site-header" ref={header} onClick={(event) => {
    if ((event.target as HTMLElement).closest('a')) setOpen(false);
  }}>
    <div className="header-inner">
      <Link href={!home ? "/#contenu" : "#contenu"} className="wordmark" aria-label="Cleanic’All — accueil"><Image src="/images/brand/cleanicall-official.png" alt="" width={980} height={360} sizes="(max-width: 700px) 104px, 144px" /></Link>
      <nav aria-label="Navigation principale" className="desktop-nav"><ul><NavigationItems /></ul></nav>
      <div className="header-actions">
        <ThemeToggle />
        <QuoteLink className="action-primary action-quote header-quote"><span>Demander un devis</span></QuoteLink>
        <button ref={toggle} type="button" className="menu-toggle" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setOpen(!open)}><span /><span /></button>
      </div>
    </div>
    <div id="mobile-navigation" className="mobile-navigation" data-open={open} inert={!open}>
      <nav aria-label="Navigation principale mobile"><ul><NavigationItems /></ul></nav>
    </div>
  </header>;
}
