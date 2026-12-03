import "@mdi/font/css/materialdesignicons.css";
import "vuetify/styles";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: "blogLight",
    themes: {
      blogLight: {
        dark: false,
        colors: {
          background: "#f4f6ee",
          surface: "#ffffff",
          primary: "#5c8a3c",
          secondary: "#a67f1e",
          error: "#c94e4e",
          success: "#5c8a3c",
        },
      },
      blogDark: {
        dark: true,
        colors: {
          background: "#11130e",
          surface: "#1e2217",
          primary: "#8aa868",
          secondary: "#ebd07a",
          error: "#e07a7a",
          success: "#738f54",
        },
      },
    },
  },
  defaults: {
    VTextField: {
      variant: "outlined",
      density: "comfortable",
      color: "primary",
      hideDetails: "auto",
    },
    VBtn: {
      rounded: "lg",
    },
  },
});
