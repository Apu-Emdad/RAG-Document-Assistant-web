import {
  Badge,
  Button,
  createTheme,
  type CSSVariablesResolver,
  type MantineColorsTuple,
} from '@mantine/core';

/** Ink blue. Shade 6 is the light-mode accent, shade 4 the dark-mode accent. */
const brand: MantineColorsTuple = [
  '#EEF2FA',
  '#DFE6F3',
  '#C5D3F5',
  '#A9C1FF',
  '#8FB0FF',
  '#4F6FB0',
  '#23407A',
  '#1C3366',
  '#152753',
  '#0F1C3B',
];

/** Warm charcoal surfaces, lightest text (0) to page background (9). */
const dark: MantineColorsTuple = [
  '#ECE5D6',
  '#CFC7B5',
  '#9A917E',
  '#7C7464',
  '#4A433A',
  '#332D26',
  '#2A2520',
  '#231F1B',
  '#1C1A17',
  '#151311',
];

const SERIF = '"Source Serif 4", Georgia, "Times New Roman", serif';
const DISPLAY = 'Fraunces, Georgia, serif';

export const theme = createTheme({
  primaryColor: 'brand',
  primaryShade: { light: 6, dark: 4 },
  autoContrast: true,
  colors: { brand, dark },
  black: '#2A2620',
  fontFamily: SERIF,
  headings: { fontFamily: DISPLAY, fontWeight: '700' },
  defaultRadius: 'md',
  radius: { md: '8px', lg: '12px' },
  components: {
    Badge: Badge.extend({ styles: { root: { textTransform: 'none' } } }),
    Button: Button.extend({ defaultProps: { radius: 'xl' } }),
  },
});

/** Paper and ink colors. Light first, with a warm dark version. */
export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {
    '--app-sans': 'Inter, system-ui, sans-serif',
  },
  light: {
    '--mantine-color-body': '#FFFDF8',
    '--mantine-color-text': '#2A2620',
    '--mantine-color-dimmed': '#7A705E',
    '--mantine-color-default-border': '#E2D8C1',
    '--mantine-color-default-hover': '#F3ECDD',
    '--app-bg': '#F6F1E7',
    '--app-shell-bg': '#EFE8D9',
    '--app-accent-text': '#23407A',
    '--app-accent-soft': '#DFE6F3',
    '--app-warn-bg': '#F5E6C3',
    '--app-warn-border': '#D9B65F',
    '--app-warn-text': '#7A4F00',
  },
  dark: {
    '--mantine-color-body': '#231F1B',
    '--mantine-color-text': '#ECE5D6',
    '--mantine-color-dimmed': '#9A917E',
    '--mantine-color-default-border': '#332D26',
    '--mantine-color-default-hover': '#2A2520',
    '--app-bg': '#1C1A17',
    '--app-shell-bg': '#151311',
    '--app-accent-text': '#A9C1FF',
    '--app-accent-soft': '#232A3D',
    '--app-warn-bg': '#2D2410',
    '--app-warn-border': '#6B5420',
    '--app-warn-text': '#E3B341',
  },
});
