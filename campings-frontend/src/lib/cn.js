import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combina clases condicionales (clsx) y resuelve conflictos de Tailwind
 * (tailwind-merge). Permite componer variantes sin duplicar strings de 8
 * clases por toda la app.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
