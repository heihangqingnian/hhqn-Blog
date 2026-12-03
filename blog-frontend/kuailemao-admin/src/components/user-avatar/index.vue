<script setup lang="ts">
const message = useMessage();
const userStore = useUserStore();
const multiTabStore = useMultiTab();
const layoutMenuStore = useLayoutMenu();
const router = useRouter();
const { avatar, nickname } = storeToRefs(userStore);

async function handleLogout() {
  const hide = message.loading("退出登录...", 0);
  try {
    await userStore.logout();
  } finally {
    hide();
    message.success("退出登录成功", 3);
    router
      .push({
        path: "/login",
      })
      .then(() => {
        multiTabStore.clear();
        layoutMenuStore.clear();
      });
  }
}
</script>

<template>
  <v-menu location="bottom end">
    <template #activator="{ props }">
      <span
        v-bind="props"
        hover="bg-[var(--hover-color)]"
        flex
        items-center
        h-48px
        px-12px
        cursor-pointer
        class="transition-all-300"
      >
        <v-avatar :image="avatar" size="small" class="mr-8px" />
        <span class="anticon">{{ nickname }}</span>
      </span>
    </template>
    <v-list density="compact">
      <v-list-item value="logout" @click="handleLogout">
        <template #prepend>
          <LogoutOutlined />
        </template>
        <v-list-item-title>退出登录</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>
