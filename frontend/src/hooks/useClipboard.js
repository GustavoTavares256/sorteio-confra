import { useCallback } from 'react';
import { useToast } from './useToast.jsx';

export function useClipboard() {
  const toast = useToast();
  return useCallback(async (text, msg = 'Link copiado!') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback para navegadores/contextos sem a Clipboard API
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast(msg);
  }, [toast]);
}
