import React, { createContext, useCallback, useContext, useState } from 'react';

import { addMeses, mesAtual } from '@/src/utils/dateLogic';

interface FinanceContextData {
  mesSelecionado: string;
  setMesSelecionado: (mes: string) => void;
  irParaMesAnterior: () => void;
  irParaProximoMes: () => void;
  refreshKey: number;
  triggerRefresh: () => void;
}

const FinanceContext = createContext<FinanceContextData | undefined>(undefined);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [mesSelecionado, setMesSelecionado] = useState<string>(() => mesAtual());
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const irParaMesAnterior = useCallback(() => {
    setMesSelecionado((atual) => addMeses(atual, -1));
  }, []);

  const irParaProximoMes = useCallback(() => {
    setMesSelecionado((atual) => addMeses(atual, 1));
  }, []);

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  return (
    <FinanceContext.Provider
      value={{
        mesSelecionado,
        setMesSelecionado,
        irParaMesAnterior,
        irParaProximoMes,
        refreshKey,
        triggerRefresh,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance(): FinanceContextData {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance deve ser utilizado dentro de FinanceProvider.');
  }
  return ctx;
}
