import { useContext } from 'react';
import { AppDataContext, AppDataContextValue } from '@/domain/context/AppDataContext';

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData doit être utilisé à l’intérieur de AppDataProvider.');
  }
  return ctx;
}
