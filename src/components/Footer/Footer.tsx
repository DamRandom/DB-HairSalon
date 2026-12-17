import React from 'react';
import Image from 'next/image';
import styles from './Footer.module.css';
import { FOOTER_NAV_LINKS, SALON_INFO } from '@/data/salon';

export const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <div className={styles.brandLogo}>
              <Image
                src="/images/whitelogo.png"
                alt={SALON_INFO.name}
                width={120}
                height={89}
                className={styles.logoImage}
              />
            </div>

            <p>
              El destino en Tampa para el cuidado premium del cabello, color moderno y
              estilo personalizado.
            </p>
          </div>

          <nav className={styles.links} aria-label="Navegación del pie de página">
            <span className={styles.columnTitle}>Navegar</span>
            {FOOTER_NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <div className={styles.social}>
            <span className={styles.columnTitle}>Síguenos</span>
            {SALON_INFO.social.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>

        <div className={styles.bottom}>
          <p>
            &copy; {new Date().getFullYear()} {SALON_INFO.name}. Todos los derechos
            reservados.
          </p>
          <span className={styles.bottomTagline}>{SALON_INFO.tagline}</span>
        </div>
      </div>
    </footer>
  );
};
