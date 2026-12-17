'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './Header.module.css';
import { Button } from '../Button/Button';
import { buildWhatsAppUrl, NAV_LINKS, SALON_INFO } from '@/data/salon';

export const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const bookingUrl = buildWhatsAppUrl(
    'Hola, me gustaría reservar una cita en DB Hair Salon.'
  );

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the close button when drawer opens
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
    // Restore focus to hamburger trigger on next frame
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  return (
    <>
      <header className={styles.header}>
        <div className={styles.container}>
          <div className={styles.logo}>
            <Link href="/" aria-label={`${SALON_INFO.name} — Inicio`}>
              <Image
                src="/images/logo.png"
                alt={SALON_INFO.name}
                width={74}
                height={56}
                className={styles.logoImage}
                priority
              />
            </Link>
          </div>

          <nav className={styles.nav} aria-label="Navegación principal">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <div className={styles.actions}>
            <Button
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ctaButton}
            >
              Reservar Ahora
            </Button>

            <button
              ref={triggerRef}
              type="button"
              className={styles.menuButton}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                menuOpen
                  ? 'Cerrar menú de navegación'
                  : 'Abrir menú de navegación'
              }
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className={styles.menuIcon} aria-hidden="true">
                <span className={styles.menuBar} />
                <span className={styles.menuBar} />
                <span className={styles.menuBar} />
              </span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          className={styles.backdrop}
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      <div
        ref={drawerRef}
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menú de navegación móvil"
        aria-hidden={!menuOpen}
        className={`${styles.drawer} ${menuOpen ? styles.drawerOpen : ''}`}
      >
        <div className={styles.drawerHeader}>
          <span className={styles.drawerEyebrow}>{SALON_INFO.name}</span>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeButton}
            onClick={closeMenu}
            aria-label="Cerrar menú de navegación"
            tabIndex={menuOpen ? 0 : -1}
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </div>

        <nav className={styles.drawerNav} aria-label="Navegación móvil">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={styles.drawerLink}
              onClick={closeMenu}
              tabIndex={menuOpen ? 0 : -1}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className={styles.drawerFooter}>
          <Button
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.drawerCta}
            tabIndex={menuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            Reservar Ahora
          </Button>
          <a
            href={SALON_INFO.phoneHref}
            className={styles.drawerPhone}
            tabIndex={menuOpen ? 0 : -1}
          >
            {SALON_INFO.phoneDisplay}
          </a>
        </div>
      </div>
    </>
  );
};
