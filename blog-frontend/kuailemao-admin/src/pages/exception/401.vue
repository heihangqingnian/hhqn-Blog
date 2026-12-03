<script setup lang="ts">
const router = useRouter();
function login() {
  router.replace({
    path: "/login",
  });
}
</script>

<template>
  <v-empty-state
    icon="mdi-lock-clock"
    title="401"
    text="登录已过期，请重新登陆"
  >
    <v-btn color="primary" @click="login"> 跳转登录 </v-btn>
  </v-empty-state>
</template>
