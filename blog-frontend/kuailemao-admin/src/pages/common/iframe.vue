<script setup lang="ts">
const route = useRoute();
const url = computed(() => route?.meta?.url);
const loading = ref(true);
function finishLoading() {
  loading.value = false;
}
</script>

<template>
  <div
    class="bg-[var(--bg-color)] iframe-wrap"
    w-full
    h-full
    b-rd-8px
    of-hidden
    flex
    flex-col
    flex-1
    relative
  >
    <iframe
      w-full
      h-full
      flex
      flex-col
      flex-1
      :src="url"
      style="border: none"
      @load="finishLoading"
    />
    <div
      v-if="loading"
      class="absolute inset-0 flex items-center justify-center bg-[var(--bg-color)]"
    >
      <v-progress-circular indeterminate color="primary" />
    </div>
  </div>
</template>

<style>
.iframe-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  flex: 1;
}
</style>
