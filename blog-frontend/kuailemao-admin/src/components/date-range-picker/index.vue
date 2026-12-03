<script setup lang="ts">
import dayjs from "dayjs";

const props = defineProps<{
  modelValue?: any[] | null;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: any[] | undefined): void;
}>();

const menu = ref(false);

function toDayjs(value: any) {
  return dayjs.isDayjs(value) ? value : dayjs(value);
}

const display = computed(() => {
  const value = props.modelValue;
  if (!value || value.length < 2 || !value[0] || !value[1]) return "";
  return `${toDayjs(value[0]).format("YYYY-MM-DD")} ~ ${toDayjs(
    value[1]
  ).format("YYYY-MM-DD")}`;
});

const dates = computed<string[]>({
  get() {
    const value = props.modelValue;
    if (!value || value.length < 2 || !value[0] || !value[1]) return [];
    return [
      toDayjs(value[0]).format("YYYY-MM-DD"),
      toDayjs(value[1]).format("YYYY-MM-DD"),
    ];
  },
  set(val: string[]) {
    if (!val || val.length < 2) {
      emit("update:modelValue", undefined);
      return;
    }
    emit("update:modelValue", [dayjs(val[0]), dayjs(val[1])]);
    menu.value = false;
  },
});
</script>

<template>
  <v-menu v-model="menu" :close-on-content-click="false" location="bottom">
    <template #activator="{ props }">
      <v-text-field
        v-bind="props"
        :model-value="display"
        readonly
        placeholder="开始时间 ~ 结束时间"
        density="compact"
        variant="outlined"
        hide-details
        clearable
        style="width: 250px"
        @click:clear="emit('update:modelValue', undefined)"
      />
    </template>
    <v-date-picker v-model="dates" multiple="range" />
  </v-menu>
</template>
