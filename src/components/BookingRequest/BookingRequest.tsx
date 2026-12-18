'use client';

import React, { useMemo, useState } from 'react';
import styles from './BookingRequest.module.css';
import { Button } from '../Button/Button';
import { openWhatsApp, SALON_INFO, SERVICES } from '@/data/salon';
import {
  buildBookingWhatsAppMessage,
  formatDateForInput,
  formatMonthYear,
  getAvailableTimeSlots,
  getFirstSelectableDateKey,
  getMaxBookableDateKey,
  getWeekdayForDateKey,
  isDateSelectable,
  parseDateKey,
  toDateKey,
} from '@/lib/bookingSchedule';

const WEEKDAY_HEADERS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'] as const;

interface CalendarDayCell {
  dateKey: string;
  dayNumber: number;
  selectable: boolean;
  isSunday: boolean;
}

function buildMonthGrid(
  year: number,
  month: number,
  now: Date
): (CalendarDayCell | null)[] {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstWeekdaySun0 = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const leadingBlanks = (firstWeekdaySun0 + 6) % 7;

  const cells: (CalendarDayCell | null)[] = Array.from(
    { length: leadingBlanks },
    () => null
  );

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = toDateKey(year, month, day);
    const weekday = getWeekdayForDateKey(dateKey);
    cells.push({
      dateKey,
      dayNumber: day,
      selectable: isDateSelectable(dateKey, now),
      isSunday: weekday === 0,
    });
  }

  return cells;
}

export const BookingRequest = () => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [note, setNote] = useState<string>('');

  const [calendarOpen, setCalendarOpen] = useState<boolean>(false);
  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(
    () => {
      const firstKey = getFirstSelectableDateKey(new Date());
      if (firstKey) {
        const { year, month } = parseDateKey(firstKey);
        return { year, month };
      }
      const d = new Date();
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
    }
  );

  const [nameTouched, setNameTouched] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');
  const [requestOpened, setRequestOpened] = useState<boolean>(false);

  const firstSelectableKey = useMemo(
    () => getFirstSelectableDateKey(now),
    [now]
  );
  const maxBookableKey = useMemo(() => getMaxBookableDateKey(now), [now]);

  const minMonth = useMemo(() => {
    if (!firstSelectableKey) return viewMonth;
    const { year, month } = parseDateKey(firstSelectableKey);
    return { year, month };
  }, [firstSelectableKey, viewMonth]);

  const maxMonth = useMemo(() => {
    const { year, month } = parseDateKey(maxBookableKey);
    return { year, month };
  }, [maxBookableKey]);

  const canGoPrevMonth =
    viewMonth.year > minMonth.year ||
    (viewMonth.year === minMonth.year && viewMonth.month > minMonth.month);

  const canGoNextMonth =
    viewMonth.year < maxMonth.year ||
    (viewMonth.year === maxMonth.year && viewMonth.month < maxMonth.month);

  const monthCells = useMemo(
    () => buildMonthGrid(viewMonth.year, viewMonth.month, now),
    [viewMonth.year, viewMonth.month, now]
  );

  const timeSlots = useMemo(() => {
    if (!selectedDate) return [];
    return getAvailableTimeSlots(selectedDate, now);
  }, [selectedDate, now]);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === selectedServiceId) ?? null,
    [selectedServiceId]
  );

  const selectedSlot = useMemo(
    () => timeSlots.find((slot) => slot.value === selectedTime) ?? null,
    [timeSlots, selectedTime]
  );

  const nameError =
    nameTouched && !customerName.trim()
      ? 'Por favor ingresa tu nombre.'
      : '';

  const isFormComplete = Boolean(
    selectedService &&
      selectedDate &&
      selectedSlot &&
      customerName.trim().length > 0
  );

  const refreshEligibility = () => {
    const freshNow = new Date();
    setNow(freshNow);

    if (selectedDate && !isDateSelectable(selectedDate, freshNow)) {
      setSelectedDate('');
      setSelectedTime('');
    } else if (selectedDate && selectedTime) {
      const freshSlots = getAvailableTimeSlots(selectedDate, freshNow);
      if (!freshSlots.some((slot) => slot.value === selectedTime)) {
        setSelectedTime('');
      }
    }

    return freshNow;
  };

  const handleToggleCalendar = () => {
    const nextOpen = !calendarOpen;
    const freshNow = refreshEligibility();

    if (nextOpen) {
      const anchorKey =
        selectedDate && isDateSelectable(selectedDate, freshNow)
          ? selectedDate
          : getFirstSelectableDateKey(freshNow);
      if (anchorKey) {
        const { year, month } = parseDateKey(anchorKey);
        setViewMonth({ year, month });
      }
    }

    setCalendarOpen(nextOpen);
  };

  const handleSelectDate = (dateKey: string) => {
    const freshNow = new Date();
    setNow(freshNow);
    if (!isDateSelectable(dateKey, freshNow)) return;

    setSelectedDate(dateKey);
    // Always clear previous time selection when date changes
    setSelectedTime('');
    setCalendarOpen(false);
    setFormError('');
    setRequestOpened(false);
  };

  const handleMonthStep = (delta: -1 | 1) => {
    refreshEligibility();
    setViewMonth((prev) => {
      const d = new Date(Date.UTC(prev.year, prev.month - 1 + delta, 1));
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
    });
  };

  const handleCalendarKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      setCalendarOpen(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNameTouched(true);

    const freshNow = refreshEligibility();

    if (!selectedService) {
      setFormError('Selecciona un servicio para continuar.');
      return;
    }

    if (!selectedDate || !isDateSelectable(selectedDate, freshNow)) {
      setFormError(
        'La fecha seleccionada ya no cumple con las 48 horas de anticipación. Elige otra fecha.'
      );
      setSelectedDate('');
      setSelectedTime('');
      return;
    }

    const freshSlots = getAvailableTimeSlots(selectedDate, freshNow);
    const validSlot = freshSlots.find((slot) => slot.value === selectedTime);
    if (!validSlot) {
      setFormError('Selecciona un horario disponible para la fecha elegida.');
      setSelectedTime('');
      return;
    }

    if (!customerName.trim()) {
      setFormError('Ingresa tu nombre para enviar la solicitud.');
      return;
    }

    setFormError('');

    const message = buildBookingWhatsAppMessage({
      customerName: customerName.trim(),
      serviceTitle: selectedService.title,
      dateKey: selectedDate,
      timeLabel: validSlot.label,
      note: note.trim() || undefined,
    });

    openWhatsApp(message);
    setRequestOpened(true);
  };

  return (
    <section className={styles.booking} id="booking">
      <div className={styles.container}>
        <div className={styles.intro}>
          <span className={styles.eyebrow}>Solicitud de Cita</span>
          <h2 className={styles.title}>
            Solicita tu<br />
            <em>Cita</em>
          </h2>
          <div className={styles.accentLine} aria-hidden="true" />
          <p className={styles.desc}>
            Elige el servicio, fecha y horario que prefieras. Prepararemos tu
            solicitud lista para enviar por WhatsApp y confirmar disponibilidad
            directamente con el salón.
          </p>

          <div className={styles.scheduleMeta}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Horario de atención</span>
              <p className={styles.metaText}>
                {SALON_INFO.hours.map((entry, idx) => (
                  <React.Fragment key={entry.label}>
                    {entry.label}: {entry.time}
                    {idx < SALON_INFO.hours.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </p>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Anticipación</span>
              <p className={styles.metaText}>
                Solicitudes con al menos 48 horas de anticipación (hora local de
                Tampa, FL).
              </p>
            </div>
          </div>
        </div>

        <form className={styles.panel} onSubmit={handleSubmit} noValidate>
          {/* Step 1: Service */}
          <fieldset className={styles.step}>
            <legend className={styles.stepLabel}>
              <span className={styles.stepNumber}>01</span> Servicio
            </legend>
            <div className={styles.serviceGrid}>
              {SERVICES.map((service) => {
                const active = selectedServiceId === service.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    aria-pressed={active}
                    className={`${styles.serviceOption} ${
                      active ? styles.optionActive : ''
                    }`}
                    onClick={() => {
                      setSelectedServiceId(service.id);
                      setFormError('');
                      setRequestOpened(false);
                    }}
                  >
                    {service.title}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Step 2: Date */}
          <div className={styles.step}>
            <span id="booking-date-label" className={styles.stepLabel}>
              <span className={styles.stepNumber}>02</span> Fecha
            </span>

            <button
              type="button"
              id="booking-date-trigger"
              className={`${styles.dateTrigger} ${
                selectedDate ? styles.dateTriggerSelected : ''
              }`}
              aria-labelledby="booking-date-label booking-date-trigger"
              aria-expanded={calendarOpen}
              aria-controls="booking-calendar-panel"
              onClick={handleToggleCalendar}
            >
              <span>
                {selectedDate
                  ? formatDateForInput(selectedDate)
                  : 'Seleccionar fecha disponible'}
              </span>
              <span className={styles.chevron} aria-hidden="true">
                {calendarOpen ? '−' : '+'}
              </span>
            </button>

            {calendarOpen && (
              <div
                id="booking-calendar-panel"
                className={styles.calendar}
                role="region"
                aria-label="Calendario de fechas disponibles"
                onKeyDown={handleCalendarKeyDown}
              >
                <div className={styles.calendarHeader}>
                  <button
                    type="button"
                    className={styles.monthNav}
                    disabled={!canGoPrevMonth}
                    onClick={() => handleMonthStep(-1)}
                    aria-label="Mes anterior"
                  >
                    &lsaquo;
                  </button>
                  <span className={styles.monthTitle} aria-live="polite">
                    {formatMonthYear(viewMonth.year, viewMonth.month)}
                  </span>
                  <button
                    type="button"
                    className={styles.monthNav}
                    disabled={!canGoNextMonth}
                    onClick={() => handleMonthStep(1)}
                    aria-label="Mes siguiente"
                  >
                    &rsaquo;
                  </button>
                </div>

                <div className={styles.weekdayRow} aria-hidden="true">
                  {WEEKDAY_HEADERS.map((label) => (
                    <span key={label} className={styles.weekdayCell}>
                      {label}
                    </span>
                  ))}
                </div>

                <div className={styles.dayGrid}>
                  {monthCells.map((cell, idx) => {
                    if (!cell) {
                      return (
                        <span
                          key={`empty-${idx}`}
                          className={styles.emptyCell}
                          aria-hidden="true"
                        />
                      );
                    }

                    const isSelected = selectedDate === cell.dateKey;
                    return (
                      <button
                        key={cell.dateKey}
                        type="button"
                        disabled={!cell.selectable}
                        aria-pressed={isSelected}
                        aria-label={`${formatDateForInput(cell.dateKey)}${
                          !cell.selectable
                            ? cell.isSunday
                              ? ', cerrado'
                              : ', no disponible'
                            : ''
                        }`}
                        className={`${styles.dayCell} ${
                          isSelected ? styles.dayCellSelected : ''
                        }`}
                        onClick={() => handleSelectDate(cell.dateKey)}
                      >
                        {cell.dayNumber}
                      </button>
                    );
                  })}
                </div>

                <p className={styles.calendarHint}>
                  Mínimo 48 horas de anticipación · Domingos cerrado.
                </p>
              </div>
            )}
          </div>

          {/* Step 3: Time Slot */}
          <div className={styles.step}>
            <span className={styles.stepLabel}>
              <span className={styles.stepNumber}>03</span> Hora preferida
            </span>

            {!selectedDate ? (
              <p className={styles.helperText}>
                Selecciona primero una fecha para ver los horarios sugeridos.
              </p>
            ) : timeSlots.length === 0 ? (
              <p className={styles.helperText}>
                No hay horarios disponibles para esta fecha. Elige otro día.
              </p>
            ) : (
              <>
                <div
                  className={styles.slotGrid}
                  role="group"
                  aria-label="Horarios sugeridos"
                >
                  {timeSlots.map((slot) => {
                    const active = selectedTime === slot.value;
                    return (
                      <button
                        key={slot.value}
                        type="button"
                        aria-pressed={active}
                        className={`${styles.slotOption} ${
                          active ? styles.optionActive : ''
                        }`}
                        onClick={() => {
                          setSelectedTime(slot.value);
                          setFormError('');
                          setRequestOpened(false);
                        }}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
                <p className={styles.slotNote}>
                  Horarios sugeridos sujetos a disponibilidad del salón.
                </p>
              </>
            )}
          </div>

          {/* Step 4: Customer Info */}
          <div className={styles.step}>
            <span className={styles.stepLabel}>
              <span className={styles.stepNumber}>04</span> Tus datos
            </span>

            <div className={styles.fieldGroup}>
              <label htmlFor="booking-name" className={styles.fieldLabel}>
                Nombre
              </label>
              <input
                id="booking-name"
                name="customerName"
                type="text"
                autoComplete="name"
                placeholder="Tu nombre"
                maxLength={100}
                required
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? 'booking-name-error' : undefined}
                className={`${styles.input} ${
                  nameError ? styles.inputError : ''
                }`}
                value={customerName}
                onBlur={() => setNameTouched(true)}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (formError) setFormError('');
                  if (requestOpened) setRequestOpened(false);
                }}
              />
              {nameError && (
                <span
                  id="booking-name-error"
                  className={styles.errorText}
                  role="alert"
                >
                  {nameError}
                </span>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="booking-note" className={styles.fieldLabel}>
                Nota breve{' '}
                <span className={styles.optionalTag}>(opcional)</span>
              </label>
              <textarea
                id="booking-note"
                name="note"
                rows={2}
                maxLength={300}
                placeholder="Ej. largo del cabello, referencia o preferencia..."
                className={styles.textarea}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (requestOpened) setRequestOpened(false);
                }}
              />
            </div>
          </div>

          {formError && (
            <p className={styles.formError} role="alert">
              {formError}
            </p>
          )}

          {requestOpened && (
            <div className={styles.statusBanner} role="status" aria-live="polite">
              Abrimos WhatsApp con tu solicitud preparada. Envía el mensaje para
              que el salón revise y confirme tu turno.
            </div>
          )}

          {/* Step 5: Submit */}
          <div className={styles.submitArea}>
            <Button
              type="submit"
              disabled={!isFormComplete}
              className={styles.submitButton}
            >
              Solicitar Cita por WhatsApp
            </Button>
            <p className={styles.disclaimer}>
              Tu solicitud quedará pendiente de confirmación por parte del
              salón.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
};
