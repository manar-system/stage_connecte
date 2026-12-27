import React from 'react';
import { AppDataProvider, AuthProvider } from '@/domain';
import { AppRouter } from '@/presentation/router/AppRouter';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppDataProvider>
        <AppRouter />
      </AppDataProvider>
    </AuthProvider>
  );
};

export default App;
