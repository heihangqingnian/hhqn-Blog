<script setup lang="ts">
import { useFeedback } from "~/composables/feedback";

const { snackbars, confirmState } = useFeedback();

async function onConfirm() {
  const { onOk } = confirmState.options;
  try {
    if (onOk) await onOk();
  } finally {
    confirmState.visible = false;
  }
}

function onCancel() {
  confirmState.visible = false;
  confirmState.options.onCancel?.();
}
</script>

<template>
  <div>
    <v-snackbar
      v-for="item in snackbars"
      :key="item.id"
      v-model="item.visible"
      :color="item.type"
      :timeout="-1"
      location="top"
      variant="elevated"
    >
      <template v-if="item.description">
        <div class="font-weight-bold">
          {{ item.message }}
        </div>
        <div class="text-body-2 opacity-80">
          {{ item.description }}
        </div>
      </template>
      <template v-else>
        {{ item.message }}
      </template>
    </v-snackbar>

    <v-dialog v-model="confirmState.visible" max-width="420">
      <v-card>
        <v-card-title class="text-h6">
          {{ confirmState.options.title }}
        </v-card-title>
        <v-card-text v-if="confirmState.options.content">
          {{ confirmState.options.content }}
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="onCancel">
            {{ confirmState.options.cancelText || "取消" }}
          </v-btn>
          <v-btn
            :color="
              confirmState.options.okType === 'danger' ? 'error' : 'primary'
            "
            variant="flat"
            @click="onConfirm"
          >
            {{ confirmState.options.okText || "确定" }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
