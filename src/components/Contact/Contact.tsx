'use client';

import React, { useState } from 'react';
import styles from './Contact.module.css';
import { Button } from '../Button/Button';
import { openWhatsApp, SALON_INFO } from '@/data/salon';

export const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    let valid = true;
    const newErrors = { name: '', email: '', message: '' };

    if (!name.trim()) {
      newErrors.name = 'El nombre es obligatorio.';
      valid = false;
    }

    if (!email.trim()) {
      newErrors.email = 'El correo es obligatorio.';
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Ingresa un correo válido.';
      valid = false;
    }

    if (!message.trim()) {
      newErrors.message = 'El mensaje es obligatorio.';
      valid = false;
    } else if (message.trim().length < 10) {
      newErrors.message = 'El mensaje debe tener al menos 10 caracteres.';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(false);

    if (validate()) {
      const text = `Hola, mi nombre es ${name.trim()}. Mi email es ${email.trim()}. Mensaje: ${message.trim()}`;
      openWhatsApp(text);
      setName('');
      setEmail('');
      setMessage('');
      setErrors({ name: '', email: '', message: '' });
      setSubmitted(true);
    }
  };

  return (
    <section className={styles.contact} id="contact">
      <div className={styles.container}>
        <div className={styles.info}>
          <span className={styles.eyebrow}>Contáctanos</span>
          <h2 className={styles.title}>
            Visítan<em>os</em>
          </h2>
          <div className={styles.accentLine} aria-hidden="true" />
          <p className={styles.desc}>
            Estamos ubicados en el centro de Tampa. Ven sin cita o reserva en línea
            — nos encantaría verte.
          </p>

          <div className={styles.details}>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Teléfono</span>
              <a href={SALON_INFO.phoneHref} className={styles.phoneLink}>
                {SALON_INFO.phoneDisplay}
              </a>
            </div>

            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Horario</span>
              <p>
                {SALON_INFO.hours.map((entry, idx) => (
                  <React.Fragment key={entry.label}>
                    {entry.label}: {entry.time}
                    {idx < SALON_INFO.hours.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </p>
            </div>
          </div>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <h3 className={styles.formTitle}>Enviar un Mensaje</h3>

          {submitted && (
            <div
              className={styles.successBanner}
              role="status"
              aria-live="polite"
            >
              Abrimos WhatsApp con tu mensaje. Completa el envío allí para confirmar
              tu consulta con nuestro equipo.
            </div>
          )}

          <div className={styles.inputGroup}>
            <label htmlFor="contact-name">Nombre Completo</label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Jane Doe"
              maxLength={100}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'contact-name-error' : undefined}
              className={errors.name ? styles.inputError : ''}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                if (submitted) setSubmitted(false);
              }}
            />
            {errors.name && (
              <span
                id="contact-name-error"
                className={styles.errorMessage}
                role="alert"
              >
                {errors.name}
              </span>
            )}
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="contact-email">Correo Electrónico</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="jane@example.com"
              maxLength={150}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
              className={errors.email ? styles.inputError : ''}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                if (submitted) setSubmitted(false);
              }}
            />
            {errors.email && (
              <span
                id="contact-email-error"
                className={styles.errorMessage}
                role="alert"
              >
                {errors.email}
              </span>
            )}
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="contact-message">Mensaje</label>
            <textarea
              id="contact-message"
              name="message"
              placeholder="Cuéntanos sobre tu cita..."
              rows={4}
              maxLength={1000}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? 'contact-message-error' : undefined
              }
              className={errors.message ? styles.inputError : ''}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message)
                  setErrors((prev) => ({ ...prev, message: '' }));
                if (submitted) setSubmitted(false);
              }}
            />
            {errors.message && (
              <span
                id="contact-message-error"
                className={styles.errorMessage}
                role="alert"
              >
                {errors.message}
              </span>
            )}
          </div>

          <Button type="submit" className={styles.submitButton}>
            Enviar Mensaje
          </Button>
        </form>
      </div>
    </section>
  );
};
