import * as SplashScreen from 'expo-splash-screen';
import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { component } from '@/src/theme/theme';

const splash = component.splash;
const artwork = require('../../MyFin-Brand/artwork/splash-background.png');
const logo = require('../../assets/images/myfin-splash-logo.png');
const logoRatio = 1112 / 524;

export function StartupSplash({ onPresented }: { onPresented: () => void }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [artReady, setArtReady] = useState(false);
  const [logoReady, setLogoReady] = useState(false);
  const width = Math.min(size.width * splash.logoWidthFraction, size.height * logoRatio * 0.3);
  const height = width / logoRatio;

  React.useEffect(() => {
    if (size.width === 0 || !artReady || !logoReady) return;

    SplashScreen.hide();
    // Mantém a composição montada durante o primeiro quadro após liberar a tela nativa.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(onPresented);
    });
    return () => cancelAnimationFrame(frame);
  }, [size.width, artReady, logoReady, onPresented]);

  return (
    <View
      style={styles.screen}
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
    >
      <Image
        source={artwork}
        resizeMode={splash.imageFit === 'cover' ? 'cover' : 'contain'}
        fadeDuration={0}
        style={StyleSheet.absoluteFill}
        onLoadEnd={() => setArtReady(true)}
        accessible={false}
      />
      <Image
        source={logo}
        resizeMode="contain"
        fadeDuration={0}
        accessible
        accessibilityLabel="MyFin"
        onLoadEnd={() => setLogoReady(true)}
        style={{
          position: 'absolute',
          left: size.width * splash.logoCenterXFraction - width / 2,
          top: size.height * splash.logoCenterYFraction - height / 2,
          width,
          height,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: splash.background },
});
