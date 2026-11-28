import { useCallback, useEffect, useRef, useState } from "react";

export function useTransientLabel(defaultLabel: string, durationMs = 1800) {
  const [label, setLabel] = useState(defaultLabel);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const flashLabel = useCallback(
    (temporaryLabel: string) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setLabel(temporaryLabel);
      timerRef.current = window.setTimeout(() => {
        setLabel(defaultLabel);
        timerRef.current = null;
      }, durationMs);
    },
    [defaultLabel, durationMs]
  );

  return [label, flashLabel] as const;
}
