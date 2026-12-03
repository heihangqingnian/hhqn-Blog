<template>
  <BloomBackground />
  <div class="app-foreground">
    <router-view></router-view>
  </div>
  <!-- 全局loading -->
  <loading></loading>
  <Music v-if="musicEnabled" />
  <DevToolsBlocker :enableDevToolsBlocker="true" />
  <ContextMenu />
</template>

<script setup lang="ts">
import {useDark, useToggle} from "@vueuse/core";
import useWebsiteStore from "@/store/modules/website.ts";
import DevToolsBlocker from "@/components/DevToolsBlocker/index.vue";
import ContextMenu from "@/components/ContextMenu/index.vue";
import BloomBackground from "@/components/BloomBackground/index.vue";

const useWebsite = useWebsiteStore()
const musicEnabled = Boolean(import.meta.env.VITE_MUSIC_SERVE)

onMounted(() => {
  useWebsite.getInfo()
})

//  深色切换
useDark({
  selector: 'html',
  attribute: 'class',
  valueLight: 'light',
  valueDark: 'dark'
})

useDark({
  onChanged(dark) {
    useToggle(dark)
  }
})
</script>

<style scoped lang="scss">
.app-foreground {
  position: relative;
  z-index: 1;
  min-height: 100vh;
}
</style>
