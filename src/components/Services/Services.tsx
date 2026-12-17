'use client';

import React, { useRef, useState } from 'react';
import styles from './Services.module.css';
import { buildWhatsAppUrl, SERVICES } from '@/data/salon';

export const Services = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    const el = gridRef.current;
    if (!el || el.children.length === 0) return;
    const firstCard = el.children[0] as HTMLElement;
    const cardStep = firstCard.offsetWidth + 16;
    if (cardStep <= 0) return;
    const idx = Math.round(el.scrollLeft / cardStep);
    setActiveIndex(Math.max(0, Math.min(SERVICES.length - 1, idx)));
  };

  const scrollToCard = (index: number) => {
    const el = gridRef.current;
    if (!el || !el.children[index]) return;
    (el.children[index] as HTMLElement).scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
    setActiveIndex(index);
  };

  return (
    <section className={styles.services} id="services">
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.eyebrow}>Lo que ofrecemos</span>
            <h2 className={styles.title}>
              Servicios<br /><em>Premium</em>
            </h2>
          </div>

          <p className={styles.subtitle}>
            Cada servicio está diseñado pensando en ti: tu cabello, tu estilo de vida,
            tu visión.
          </p>
        </div>

        <div
          ref={gridRef}
          className={styles.grid}
          onScroll={handleScroll}
        >
          {SERVICES.map((service) => {
            const inquiryUrl = buildWhatsAppUrl(
              `Hola, me gustaría consultar sobre el servicio de ${service.title} en DB Hair Salon.`
            );

            return (
              <a
                key={service.id}
                href={inquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.card}
                aria-label={`Consultar sobre ${service.title} por WhatsApp`}
              >
                <div className={styles.cardHeader}>
                  <h3 className={styles.cardTitle}>{service.title}</h3>
                  <span className={styles.price}>{service.price}</span>
                </div>

                <p className={styles.cardDesc}>{service.desc}</p>
                <span className={styles.cardAction} aria-hidden="true">
                  Consultar por WhatsApp &rarr;
                </span>
              </a>
            );
          })}
        </div>

        <div
          className={styles.carouselDots}
          role="tablist"
          aria-label="Indicadores de servicios"
        >
          {SERVICES.map((service, index) => (
            <button
              key={service.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === index}
              aria-label={`Ver servicio ${index + 1}: ${service.title}`}
              className={`${styles.dot} ${
                activeIndex === index ? styles.dotActive : ''
              }`}
              onClick={() => scrollToCard(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
