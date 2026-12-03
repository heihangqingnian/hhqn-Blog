import { createVuetify } from "vuetify";
import "vuetify/styles";
import "@mdi/font/css/materialdesignicons.css";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import { aliases, mdi } from "vuetify/iconsets/mdi";
import { en, zhHans } from "vuetify/locale";

const lightColors = {
  background: "#f0f2f5",
  surface: "#ffffff",
  primary: "#1677FF",
  secondary: "#722ED1",
  error: "#F5222D",
  info: "#1677FF",
  success: "#52C41A",
  warning: "#FAAD14",
  "on-surface": "#000000",
  "on-background": "#000000",
};

const darkColors = {
  background: "#1a1b1b",
  surface: "#242525",
  primary: "#1677FF",
  secondary: "#722ED1",
  error: "#F5222D",
  info: "#1677FF",
  success: "#52C41A",
  warning: "#FAAD14",
  "on-surface": "#FFFFFF",
  "on-background": "#FFFFFF",
};

export default createVuetify({
  components,
  directives,
  icons: {
    defaultSet: "mdi",
    aliases,
    sets: {
      mdi,
    },
  },
  locale: {
    locale: "zhHans",
    fallback: "en",
    messages: { zhHans, en },
  },
  theme: {
    defaultTheme: "light",
    themes: {
      light: {
        dark: false,
        colors: lightColors,
      },
      dark: {
        dark: true,
        colors: darkColors,
      },
    },
  },
  defaults: {
    VTextField: {
      variant: "outlined",
      density: "comfortable",
      color: "primary",
    },
    VSelect: {
      variant: "outlined",
      density: "comfortable",
      color: "primary",
    },
    VTextarea: {
      variant: "outlined",
      density: "comfortable",
      color: "primary",
    },
    VBtn: {
      color: "primary",
    },
    VDataTable: {
      density: "comfortable",
    },
  },
});
