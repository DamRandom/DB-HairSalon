'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import styles from './Gallery.module.css';
import { GALLERY_ITEMS } from '@/data/salon';

export const Gallery = () => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedItem =
    selectedIndex !== null ? GALLERY_ITEMS[selectedIndex] : null;

  useEffect(() => {
    if (selectedIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const idx = selectedIndex;
        setSelectedIndex(null);
        requestAnimationFrame(() => triggerRefs.current[idx]?.focus());
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? 0 : (prev + 1) % GALLERY_ITEMS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedIndex]);

  const closeLightbox = () => {
    const idx = selectedIndex;
    setSelectedIndex(null);
    if (idx !== null) {
      requestAnimationFrame(() => triggerRefs.current[idx]?.focus());
    }
  };

  const showPrev = () => {
    setSelectedIndex((prev) =>
      prev === null
        ? 0
        : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  };

  const showNext = () => {
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev + 1) % GALLERY_ITEMS.length
    );
  };

  return (
    <section className={styles.gallery} id="gallery">
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <span className={styles.eyebrow}>Portafolio</span>
          <h2 className={styles.title}>
            Nuestro <em>Trabajo</em>
          </h2>
        </div>

        <div className={styles.grid}>
          {GALLERY_ITEMS.map((item, index) => (
            <button
              key={item.id}
              ref={(el) => {
                triggerRefs.current[index] = el;
              }}
              type="button"
              className={styles.imageWrapper}
              onClick={() => setSelectedIndex(index)}
              aria-label={`Ampliar imagen: ${item.alt}`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                className={styles.image}
                sizes={item.sizes}
              />
            </button>
          ))}
        </div>
      </div>

      {selectedItem && selectedIndex !== null && (
        <div
          className={styles.lightboxBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada: ${selectedItem.alt}`}
          onClick={closeLightbox}
        >
          <div
            className={styles.lightboxDialog}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.lightboxTopBar}>
              <span className={styles.lightboxCounter}>
                {selectedIndex + 1} / {GALLERY_ITEMS.length}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                className={styles.lightboxClose}
                onClick={closeLightbox}
                aria-label="Cerrar galería"
              >
                <span aria-hidden="true">&times;</span>
              </button>
            </div>

            <div className={styles.lightboxStage}>
              <button
                type="button"
                className={styles.lightboxNav}
                onClick={showPrev}
                aria-label="Imagen anterior"
              >
                <span aria-hidden="true">&lsaquo;</span>
              </button>

              <div className={styles.lightboxImageContainer}>
                <Image
                  src={selectedItem.src}
                  alt={selectedItem.alt}
                  fill
                  priority
                  sizes="(max-width: 768px) 92vw, 70vw"
                  className={styles.lightboxImage}
                />
              </div>

              <button
                type="button"
                className={styles.lightboxNav}
                onClick={showNext}
                aria-label="Imagen siguiente"
              >
                <span aria-hidden="true">&rsaquo;</span>
              </button>
            </div>

            <p className={styles.lightboxCaption}>{selectedItem.caption}</p>
          </div>
        </div>
      )}
    </section>
  );
};
