<script setup lang="ts">
defineProps<{
  colorWeak?: boolean;
  t?: (key: string, ...args: any[]) => string;
}>();
const emit = defineEmits(["changeSetting"]);
const list = computed(() => [
  {
    title: "色弱模式",
    key: "colorWeak",
    disabled: false,
    disabledReason: "",
  },
]);
function handleChangeWeak(value: boolean) {
  emit("changeSetting", "colorWeak", value);

  const dom = document.querySelector("body");
  if (dom) {
    if (value) {
      dom.dataset.prosettingdrawer = dom.style.filter;
      dom.style.filter = "invert(80%)";
    } else {
      dom.style.filter = dom.dataset.prosettingdrawer || "none";
      delete dom.dataset.prosettingdrawer;
    }
  }
}
</script>

<template>
  <v-list density="compact" nav class="ant-pro-drawer-setting-list">
    <v-list-item v-for="item in list" :key="item.key">
      <template #append>
        <v-switch
          :model-value="colorWeak"
          :disabled="item.disabled"
          color="primary"
          hide-details
          density="compact"
          @update:model-value="handleChangeWeak"
        />
      </template>
      <v-list-item-title>
        <span :style="{ opacity: item.disabled ? '0.5' : '1' }">
          {{ t?.("app.setting.weakmode", item.title) ?? item.title }}
        </span>
      </v-list-item-title>
    </v-list-item>
  </v-list>
</template>
