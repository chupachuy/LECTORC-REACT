import { useState, useCallback } from 'react';
import { getItem, setItem } from '../services/storage-service';

export function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => getItem(key, defaultValue));

  const setStoredValue = useCallback((newValue) => {
    setValue(newValue);
    setItem(key, newValue);
  }, [key]);

  return [value, setStoredValue];
}
