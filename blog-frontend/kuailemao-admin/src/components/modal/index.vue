<script setup lang="ts">
const props = defineProps({
  modalOpen: Boolean,
  modalTitle: String,
  width: String,
});

const emit = defineEmits(["update:modalOpen"]);

function handleClose() {
  emit("update:modalOpen", false);
}

async function handleOpen() {
  emit("update:modalOpen", false);
}
</script>

<template>
  <div>
    <v-dialog
      :model-value="props.modalOpen"
      :max-width="props.width || '520px'"
      @update:model-value="(val: boolean) => !val && handleClose()"
    >
      <v-card>
        <v-card-title>{{ modalTitle }}</v-card-title>
        <v-card-text>
          <slot />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="handleClose"> Cancel </v-btn>
          <v-btn color="primary" @click="handleOpen"> OK </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped lang="scss"></style>
