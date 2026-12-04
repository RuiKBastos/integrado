import { useEffect, useState } from "react";

// useState que se mantém salvo no localStorage (persistência após atualizar a página)
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* localStorage indisponível: segue só em memória */
    }
  }, [key, value]);

  return [value, setValue];
}
