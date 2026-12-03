import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '@/src/components/ActionButton';
import { StartupSplash } from '@/src/components/StartupSplash';
import { FinanceProvider } from '@/src/context/FinanceContext';
import { initDatabase } from '@/src/database/db';
import { colors, component, interFamilies, spacing, typography } from '@/src/theme/theme';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 0, fade: false });

const fonts = {
  [interFamilies[400]]: require('../assets/fonts/Inter-Regular.ttf'),
  [interFamilies[500]]: require('../assets/fonts/Inter-Medium.ttf'),
  [interFamilies[600]]: require('../assets/fonts/Inter-SemiBold.ttf'),
  [interFamilies[700]]: require('../assets/fonts/Inter-Bold.ttf'),
};

function hideNativeSplash() {
  SplashScreen.hideAsync().catch(() => {});
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fonts);
  const [aberturaApresentada, setAberturaApresentada] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    initDatabase()
      .then(() => {
        if (ativo) setPronto(true);
      })
      .catch((e) => {
        if (ativo) {
          setErro(e instanceof Error ? e.message : 'Erro ao inicializar o banco de dados.');
        }
      });

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const handleTentarNovamente = useCallback(() => {
    setErro(null);
    setTentativa((t) => t + 1);
  }, []);

  const handleAberturaApresentada = useCallback(() => setAberturaApresentada(true), []);

  if (erro) {
    return (
      <View style={styles.center} onLayout={hideNativeSplash}>
        <StatusBar style="dark" />
        <Text style={styles.errorTitle}>Não foi possível abrir o banco de dados</Text>
        <Text style={styles.errorDetail}>{erro}</Text>
        <ActionButton label="Tentar novamente" onPress={handleTentarNovamente} />
      </View>
    );
  }

  if (!aberturaApresentada || !pronto || (!fontsLoaded && !fontError)) {
    return (
      <>
        <StatusBar style="dark" />
        <StartupSplash onPresented={handleAberturaApresentada} />
      </>
    );
  }

  return (
    <View style={styles.app}>
      <FinanceProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: component.header.background },
            headerShadowVisible: false,
            headerTintColor: component.header.titleColor,
            headerTitleStyle: {
              fontFamily: fontsLoaded ? typography.screenTitle.fontFamily : undefined,
              fontSize: typography.screenTitle.fontSize,
              fontWeight: fontsLoaded ? undefined : '600',
            },
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="modal-transacao"
            options={{ presentation: 'modal', title: 'Lançamento' }}
          />
          <Stack.Screen
            name="modal-cartao"
            options={{ presentation: 'modal', title: 'Conta / Cartão' }}
          />
        </Stack>
      </FinanceProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl,
    gap: spacing.md,
  },
  errorTitle: {
    ...typography.subtitle,
    color: colors.danger,
    textAlign: 'center',
  },
  errorDetail: {
    ...typography.secondary,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
