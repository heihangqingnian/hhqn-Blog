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
    icon="mdi-server-off"
    title="500"
    text="Sorry, the server is reporting an error."
  >
    <v-btn color="primary" @click="back"> Back Home </v-btn>
  </v-empty-state>
</template>
