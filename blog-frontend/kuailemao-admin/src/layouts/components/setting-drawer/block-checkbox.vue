<script setup lang="ts">
const props = defineProps<{
  theme?: "light" | "dark" | "inverted" | "top" | "side" | "mix";
  isDark?: boolean;
  checked?: boolean;
  t?: (key: string, ...args: any[]) => string;
}>();
const prefixCls = shallowRef("ant-pro-drawer-setting-block-checkbox");
const cls = computed(() => {
  return {
    [`${prefixCls.value}-item`]: true,
    [`${prefixCls.value}-theme-item`]: props.isDark,
    [`${prefixCls.value}-item-${props.theme}`]: !!props.theme,
    [`${prefixCls.value}-theme-item-${props.theme}`]: props.isDark,
  };
});

const { token } = useAppToken();
</script>

<template>
  <v-tooltip :text="t?.(`app.setting.pagestyle.${theme}` ?? '')">
    <template #activator="{ props: activatorProps }">
      <div v-bind="activatorProps" :class="cls">
        <CheckOutlined
          v-show="checked"
          :style="{ color: token?.colorPrimary }"
          :class="`${prefixCls}-selectIcon`"
        />
      </div>
    </template>
  </v-tooltip>
</template>
