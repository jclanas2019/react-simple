import { createContext, useContext } from 'react';

const Ctx = createContext<any>(null);

// Stub: no hace nada, solo evita el error de import
export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

// Si alguien llega a usarlo, que avise:
export function useAppStore() {
  throw new Error('useAppStore no implementado en este stub.');
}
