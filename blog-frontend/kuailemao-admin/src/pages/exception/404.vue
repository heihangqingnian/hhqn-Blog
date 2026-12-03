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
    text="Sorry, the page you visited does not exist."
  >
    <v-btn color="primary" @click="back"> Back Home </v-btn>
  </v-empty-state>
</template>
