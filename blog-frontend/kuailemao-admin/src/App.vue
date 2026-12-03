<script setup lang="ts">
import { useTheme } from "vuetify";
import FeedbackProvider from "~/components/feedback-provider/index.vue";

const appStore = useAppStore();
const { layoutSetting } = storeToRefs(appStore);
const { vuetify } = useI18nLocale();
const vuetifyInstance = useTheme();

// 同步应用主题与 Vuetify 主题
watch(
  () => layoutSetting.value.theme,
  (theme) => {
    vuetifyInstance.global.name.value = theme === "dark" ? "dark" : "light";
  },
  { immediate: true }
);
</script>

<template>
  <v-app>
    <v-locale-provider :locale="vuetify">
      <FeedbackProvider />
      <RouterView />
    </v-locale-provider>
  </v-app>
</template>
