<script setup lang="ts">
const router = useRouter();
function back() {
  router.replace({
    path: "/",
  });
}
</script>

<template>
  <v-empty-state
    icon="mdi-alert-circle-outline"
    title="404"
    text="对不起，当前访问的页面不存在！"
  >
    <v-btn color="primary" @click="back"> 返回首页 </v-btn>
  </v-empty-state>
</template>
