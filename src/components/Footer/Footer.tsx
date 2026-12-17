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
            <ul className={styles.navList}>
              {FOOTER_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.social}>
            <span className={styles.columnTitle}>Síguenos</span>
            <ul className={styles.socialList}>
              {SALON_INFO.social.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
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
