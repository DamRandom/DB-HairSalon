'use client';

import React, { useRef, useState } from 'react';
import styles from './Testimonials.module.css';
import { TESTIMONIALS } from '@/data/salon';

export const Testimonials = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    const el = gridRef.current;
    if (!el || el.children.length === 0) return;
    const firstCard = el.children[0] as HTMLElement;
    const cardStep = firstCard.offsetWidth + 16;
    if (cardStep <= 0) return;
    const idx = Math.round(el.scrollLeft / cardStep);
    setActiveIndex(Math.max(0, Math.min(TESTIMONIALS.length - 1, idx)));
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
    <section className={styles.testimonials} id="testimonials">
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <span className={styles.eyebrow}>Testimonios</span>
          <h2 className={styles.title}>
            Clientes <em>Felices</em>
          </h2>
        </div>

        <div
          ref={gridRef}
          className={styles.grid}
          onScroll={handleScroll}
        >
          {TESTIMONIALS.map((review) => (
            <article key={review.id} className={styles.card}>
              <span className={styles.quoteMark} aria-hidden="true">
                &ldquo;
              </span>
              <div
                className={styles.stars}
                aria-label={`${review.rating} de 5 estrellas`}
              >
                {Array.from({ length: review.rating }).map((_, j) => (
                  <span key={j} className={styles.star} aria-hidden="true">
                    &#9733;
                  </span>
                ))}
              </div>
              <p className={styles.text}>{review.text}</p>
              <div className={styles.divider} aria-hidden="true" />
              <h3 className={styles.name}>{review.name}</h3>
            </article>
          ))}
        </div>

        <div
          className={styles.carouselDots}
          role="tablist"
          aria-label="Indicadores de testimonios"
        >
          {TESTIMONIALS.map((review, index) => (
            <button
              key={review.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === index}
              aria-label={`Ver testimonio ${index + 1} de ${review.name}`}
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
