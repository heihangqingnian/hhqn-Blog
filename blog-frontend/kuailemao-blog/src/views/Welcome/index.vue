<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import { useTheme } from "vuetify";

const theme = useTheme();
let themeObserver: MutationObserver | undefined;

const syncTheme = () => {
  theme.global.name.value = document.documentElement.classList.contains("dark")
    ? "blogDark"
    : "blogLight";
};

onMounted(() => {
  syncTheme();
  themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
});

onBeforeUnmount(() => themeObserver?.disconnect());
</script>

<template>
  <v-app class="welcome-app">
    <Header />
    <main class="welcome-shell">
      <section class="welcome-panel">
        <router-view v-slot="{ Component }">
          <transition name="auth-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </section>
    </main>
  </v-app>
</template>

<style lang="scss">
@import "./auth.scss";
</style>
