import '@expo/metro-runtime';

import { registerRootComponent } from 'expo';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

void LoadSkiaWeb({
  locateFile: (file) => `/${file}`,
}).then(async () => {
  const App = (await import('./App')).default;
  registerRootComponent(App);
});
