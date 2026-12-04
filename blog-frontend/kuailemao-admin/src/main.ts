import { createPinia } from "pinia";
import { createApp } from "vue";
import type { App } from "vue";
import Root from "./App.vue";
import vuetify from "./plugins/vuetify";
import { registerAntdIcons } from "./plugins/antd-icons";
import { setupI18n } from "./locales";
import {
  setupAccessDirectiveHasPermi,
  setupAccessDirectiveHasRole,
  setupLoadingDirective,
} from "./directive";
import router from "~/router";
import "~/router/router-guard";
import "@mdi/font/css/materialdesignicons.css";
import "vuetify/styles";
import "~/assets/styles/reset.css";
import "~/assets/styles/vuetify-fix.css";
import "uno.css";

const pinia = createPinia();

async function start() {
  const app: App = createApp(Root);
  app.use(pinia);
  await setupI18n(app);
  setupDirective(app);
  registerAntdIcons(app);
  app.use(vuetify);
  app.use(router);
  app.mount("#app");
  app.config.performance = true;
}

function setupDirective(app: App) {
  // 注册loading自定义指令
  setupLoadingDirective(app);
  setupAccessDirectiveHasRole(app);
  setupAccessDirectiveHasPermi(app);
}
start().then((r) => r);
