/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#111111';
const tintColorDark = '#FFFFFF';

export const Colors = {
  light: {
    text: '#1A1A1A',
    background: '#FFFFFF',
    secondaryBackground: '#F7F7F7',
    tint: tintColorLight,
    icon: '#707070',
    border: '#E8E8E8',
    tabIconDefault: '#8A8A8A',
    tabIconSelected: tintColorLight,
    accent: '#B45309', // Subtle amber/gold for active ingredients or ratings
  },
  dark: {
    text: '#F5F5F5',
    background: '#0D0D0D',
    secondaryBackground: '#161616',
    tint: tintColorDark,
    icon: '#999999',
    border: '#2A2A2A',
    tabIconDefault: '#666666',
    tabIconSelected: tintColorDark,
    accent: '#F59E0B',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
