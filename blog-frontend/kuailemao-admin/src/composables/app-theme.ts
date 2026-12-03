import { useTheme } from "vuetify";

/**
 * 基于 Vuetify 主题 + 应用设置的主题 token。
 * 替代原 antd 的 theme.useToken()。
 */
export const useAppToken = createSharedComposable(() => {
  const appStore = useAppStore();
  const vuetifyTheme = useTheme();

  const token = computed(() => ({
    colorPrimary:
      appStore.layoutSetting.colorPrimary ??
      vuetifyTheme.current.value.colors.primary,
    borderRadius: 6,
    colorBgContainer: vuetifyTheme.current.value.colors.surface,
    colorText: vuetifyTheme.current.value.colors["on-surface"],
  }));

  return {
    token,
  };
});
