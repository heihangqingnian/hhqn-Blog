<script setup lang="ts">
import { nextTick, reactive, ref } from "vue";
import rightContent from "./components/right-content.vue";

const { t } = useI18n();

const inputRef = ref();
const state = reactive({
  tags: ["专注", "坚持", "很有想法", "执行力强", "乐观"],
  inputVisible: false,
  inputValue: "",
});

function handleClose(removedTag: string) {
  const tags = state.tags.filter((tag) => tag !== removedTag);
  state.tags = tags;
}

function showInput() {
  state.inputVisible = true;
  nextTick(() => {
    inputRef.value.focus();
  });
}

function handleInputConfirm() {
  const inputValue = state.inputValue;
  let tags = state.tags;
  if (inputValue && !tags.includes(inputValue)) tags = [...tags, inputValue];

  Object.assign(state, {
    tags,
    inputVisible: false,
    inputValue: "",
  });
}

interface ITeamDataItem {
  name: string;
  link: string;
}

const teamData = ref<ITeamDataItem[]>([
  {
    name: "Antdv Pro",
    link: "/logo.svg",
  },
  {
    name: "学习小组",
    link: "https://gw.alipayobjects.com/zos/rmsportal/WdGqmHpayyMjiEhcKoVE.png",
  },
  {
    name: "工作小组",
    link: "https://gw.alipayobjects.com/zos/rmsportal/ComBAopevLwENQdKWiIn.png",
  },
  {
    name: "设计团队",
    link: "https://gw.alipayobjects.com/zos/rmsportal/kZzEzemZyKLKFsojXItE.png",
  },
]);
</script>

<template>
  <div class="gutter-example">
    <v-row :gutter="24">
      <v-col cols="12" lg="7">
        <v-card>
          <v-card-text>
            <div class="flex justify-center">
              <v-avatar size="86">
                <img
                  src="https://gw.alipayobjects.com/zos/rmsportal/BiazfanxmamNRoxxVxka.png"
                  alt=""
                />
              </v-avatar>
            </div>
            <div class="flex flex-col items-center justify-center mt-5">
              <span class="font-bold text-16px">超级管理员</span>
              <span>好好学习, 天天向上</span>
            </div>
            <div class="p-8">
              <p>
                <span class="mr-2">
                  <v-icon size="16">mdi-badge-account-outline</v-icon>
                </span>
                <span> 程序员 </span>
              </p>
              <p>
                <span class="mr-2">
                  <v-icon size="16">mdi-office-building-outline</v-icon>
                </span>
                <span>
                  蚂蚁金服－某某某事业群－某某平台部－某某技术部－UED
                </span>
              </p>
              <p>
                <span class="mr-2">
                  <v-icon size="16">mdi-home-outline</v-icon>
                </span>
                <span> 广东省广州市 </span>
              </p>
            </div>
            <div>
              <p>{{ t("account.center.tags") }}</p>
              <template v-for="(tag, index) in state.tags" :key="tag">
                <v-tooltip v-if="tag.length > 20" :text="tag" location="top">
                  <template #activator="{ props }">
                    <v-chip
                      v-bind="props"
                      class="mr-1 mb-1"
                      size="small"
                      :closable="index !== 0"
                      @click:close="handleClose(tag)"
                    >
                      {{ `${tag.slice(0, 20)}...` }}
                    </v-chip>
                  </template>
                </v-tooltip>
                <v-chip
                  v-else
                  class="mr-1 mb-1"
                  size="small"
                  :closable="index !== 0"
                  @click:close="handleClose(tag)"
                >
                  {{ tag }}
                </v-chip>
              </template>
              <v-text-field
                v-if="state.inputVisible"
                ref="inputRef"
                v-model="state.inputValue"
                type="text"
                density="compact"
                hide-details
                style="width: 78px"
                @blur="handleInputConfirm"
                @keyup.enter="handleInputConfirm"
              />
              <v-chip
                v-else
                variant="outlined"
                class="mr-1 mb-1"
                size="small"
                @click="showInput"
              >
                <v-icon size="14">mdi-plus</v-icon>
              </v-chip>
            </div>
            <div class="mt-10">
              <p>{{ t("account.cneter.team") }}</p>
              <div class="flex flex-wrap justify-between">
                <span
                  v-for="(item, index) in teamData"
                  :key="index"
                  class="flex items-center w-120px mb-5"
                >
                  <v-avatar size="26" class="mr-2">
                    <img :src="item.link" alt="" />
                  </v-avatar>
                  <span>{{ item.name }}</span>
                </span>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <!-- right-content -->
      <v-col cols="12" lg="17">
        <right-content />
      </v-col>
    </v-row>
  </div>
</template>

<style scoped lang="less"></style>
