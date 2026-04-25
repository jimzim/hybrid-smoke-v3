import { useCallback, useState } from 'react';

export interface UseCounterResult {
  count: number;
  increment: () => void;
  decrement: () => void;
  reset: () => void;
  canDecrement: boolean;
}

export function useCounter(initialValue = 0): UseCounterResult {
  const [count, setCount] = useState<number>(initialValue);

  const increment = useCallback(() => {
    setCount((c) => c + 1);
  }, []);

  const decrement = useCallback(() => {
    setCount((c) => Math.max(0, c - 1));
  }, []);

  const reset = useCallback(() => {
    setCount(0);
  }, []);

  return {
    count,
    increment,
    decrement,
    reset,
    canDecrement: count > 0,
  };
}
