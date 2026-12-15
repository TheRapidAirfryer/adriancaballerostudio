"use client";

import { useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const YEAR = 2026;
const MONTH = 11; // Diciembre (0-indexado)
const DAYS_IN_MONTH = new Date(YEAR, MONTH + 1, 0).getDate();
const WEEKDAY_LABELS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const UNAVAILABLE_DAYS = new Set([24, 26, 27, 31]);
const PAST_CUTOFF_DAY = 15; // Los días 1–15 ya pasaron.

const TIME_SLOTS = [
  "6:00 a.m.",
  "7:30 a.m.",
  "9:00 a.m.",
  "10:30 a.m.",
  "12:00 p.m.",
  "1:30 p.m.",
  "3:00 p.m.",
  "4:30 p.m.",
  "6:00 p.m.",
  "7:30 p.m.",
];

// Horarios ya apartados por un cliente — se muestran deshabilitados aunque
// el día siga teniendo otros espacios disponibles.
const RESERVED_SLOTS: Record<number, string[]> = {
  17: ["7:30 p.m."],
  22: ["7:30 p.m."],
  23: ["3:00 p.m."],
};

// Días con horario reducido: solo se ofrecen espacios dentro de este rango.
const DAY_TIME_LIMITS: Record<number, { from?: string; to?: string }> = {
  19: { to: "4:30 p.m." },
  22: { from: "4:30 p.m." },
};

function parseTimeToMinutes(label: string): number {
  const match = label.match(/^(\d+):(\d+)\s*(a\.m\.|p\.m\.)$/i);
  if (!match) return 0;
  const [, hourStr, minuteStr, meridiem] = match;
  let hour = Number(hourStr) % 12;
  if (meridiem.toLowerCase() === "p.m.") hour += 12;
  return hour * 60 + Number(minuteStr);
}

function slotsForDay(day: number): { time: string; disabled: boolean }[] {
  const reserved = RESERVED_SLOTS[day] ?? [];
  const limits = DAY_TIME_LIMITS[day];
  const allTimes = Array.from(new Set([...TIME_SLOTS, ...reserved])).sort(
    (a, b) => parseTimeToMinutes(a) - parseTimeToMinutes(b)
  );
  return allTimes.map((time) => {
    const minutes = parseTimeToMinutes(time);
    const outOfRange = Boolean(
      limits &&
        ((limits.from && minutes < parseTimeToMinutes(limits.from)) ||
          (limits.to && minutes > parseTimeToMinutes(limits.to)))
    );
    return { time, disabled: reserved.includes(time) || outOfRange };
  });
}

function dayStatus(day: number): "past" | "unavailable" | "available" {
  if (day <= PAST_CUTOFF_DAY) return "past";
  if (UNAVAILABLE_DAYS.has(day)) return "unavailable";
  return "available";
}

export function ChristmasBookingCalendar() {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const firstWeekday = new Date(YEAR, MONTH, 1).getDay();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1),
  ];

  const handleSelectDay = (day: number) => {
    if (dayStatus(day) !== "available") return;
    setSelectedDay(day);
    setSelectedTime(null);
  };

  const whatsappHref =
    selectedDay && selectedTime
      ? `${siteConfig.contact.whatsappLink}?text=${encodeURIComponent(
          `¡Hola! Me gustaría agendar una sesión de fotos navideñas para el ${selectedDay} de diciembre a las ${selectedTime}. ¿Confirmamos la cita?`
        )}`
      : null;

  return (
    <div className="flex flex-col gap-10">
      <div>
        <div className="mb-4 flex items-center gap-6 font-mono text-[11px] uppercase tracking-wide text-neutral-500">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-black" /> Disponible
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-200" /> No disponible
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center sm:gap-2">
          {WEEKDAY_LABELS.map((label) => (
            <div key={label} className="pb-2 font-mono text-[11px] uppercase tracking-wide text-neutral-500">
              {label}
            </div>
          ))}
          {cells.map((day, i) => {
            if (day === null) return <div key={`blank-${i}`} />;
            const status = dayStatus(day);
            const isSelected = selectedDay === day;
            return (
              <button
                key={day}
                type="button"
                disabled={status !== "available"}
                onClick={() => handleSelectDay(day)}
                aria-pressed={isSelected}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-full text-sm font-medium transition-colors",
                  status === "available" && !isSelected && "bg-neutral-100 text-black hover:bg-black hover:text-white",
                  status !== "available" && "cursor-not-allowed text-neutral-300",
                  isSelected && "bg-black text-white"
                )}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDay ? (
        <div>
          <p className="mb-4 font-mono text-[11px] uppercase tracking-wide text-neutral-500">
            Horarios para el {selectedDay} de diciembre
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {slotsForDay(selectedDay).map(({ time, disabled }) => (
              <button
                key={time}
                type="button"
                disabled={disabled}
                onClick={() => setSelectedTime(time)}
                aria-pressed={selectedTime === time}
                className={cn(
                  "rounded-full border px-4 py-2.5 text-sm font-medium transition-colors",
                  disabled && "cursor-not-allowed border-black/10 text-neutral-300 line-through",
                  !disabled && selectedTime === time && "border-black bg-black text-white",
                  !disabled && selectedTime !== time && "border-black/15 text-black hover:border-black"
                )}
              >
                {time}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {whatsappHref ? (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center rounded-full bg-black px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 sm:w-auto"
        >
          Agendar
        </a>
      ) : null}
    </div>
  );
}
