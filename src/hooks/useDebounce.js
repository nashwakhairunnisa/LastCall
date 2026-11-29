import { useState, useEffect } from 'react';

/**
 * Custom hook that debounces a given value by a specified delay.
 * Useful for fast-typing search inputs to avoid triggering unnecessary re-filters.
 *
 * @template T
 * @param {T} value - The input value to debounce
 * @param {number} [delay=150] - Debounce delay in milliseconds
 * @returns {T} The debounced value
 */
export default function useDebounce(value, delay = 150) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
