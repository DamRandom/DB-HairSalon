import React from 'react';
import Image from 'next/image';
import styles from './Hero.module.css';
import { Button } from '../Button/Button';
import { buildWhatsAppUrl, SALON_INFO } from '@/data/salon';

export const Hero = () => {
  const bookingUrl = buildWhatsAppUrl(
    'Hola, me gustaría reservar una cita en DB Hair Salon.'
  );

  return (
    <section className={styles.hero} id="home">
      <div className={styles.bgWrapper} aria-hidden="true">
        <Image
          src="/images/hero.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.bgImage}
        />
      </div>
      <div className={styles.overlay} aria-hidden="true" />
      <div className={styles.content}>
        <span className={styles.eyebrow}>{SALON_INFO.locationDisplay}</span>
        <h1 className="animate-fade-in">
          Donde el Estilo<br />
          se une con el <em>Arte.</em>
        </h1>
        <p className="animate-fade-in">
          Un santuario de lujo para tu cabello en el corazón de Tampa. Estilistas expertos,
          productos premium y una experiencia creada exclusivamente para ti.
        </p>
        <div className={styles.actions}>
          <Button
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Reservar Cita
          </Button>
          <Button href="#services" variant="ghost">
            Nuestros Servicios
          </Button>
        </div>
      </div>
    </section>
  );
};
