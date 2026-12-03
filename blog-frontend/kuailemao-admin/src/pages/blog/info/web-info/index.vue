<script setup lang="ts">
import { ref } from "vue";
import { message } from "~/composables/feedback";
import dayjs from "dayjs";
import Banners from "./banners/index.vue";
import { updateWebInfo } from "~/api/blog/webInfo";

const props = defineProps({
  info: {
    type: Object,
  },
});

const emit = defineEmits(["reset:web:info"]);

interface WebsiteInfoType {
  websiteName: string;
  headerNotification: string;
  sidebarAnnouncement: string;
  recordInfo: string;
  startTime: string;
  lastUpdateTime: string;
  articleCount: number;
  wordCount: number;
  visitCount: number;
  runTime: string;
}

const formData: Partial<WebsiteInfoType> = reactive(props.info as object);
const runTime = ref(formData.runTime);

// 运行时间输入框（datetime-local 字符串 <-> Dayjs）
const startTimeInput = computed({
  get: () => {
    const value = formData.startTime;
    if (!value) return undefined;

    return dayjs(value).format("YYYY-MM-DDTHH:mm");
  },
  set: (value: string | undefined) => {
    formData.startTime = value ? dayjs(value) : undefined;
  },
});

// 每秒
setInterval(() => {
  const formattedString = dayjs(formData.startTime).format(
    "YYYY-MM-DD HH:mm:ss"
  ); // 将Dayjs对象转换为指定格式的字符串
  runTime.value = getRunTime(formattedString as string);
}, 1000);

// 获取运行时长
function getRunTime(startTime: string) {
  // 将时间字符串转换为 Date 对象
  const date = new Date(startTime);
  // 获取当前时间
  const now = new Date();
  // 计算时间差（以毫秒为单位）
  const timeDiff = date.getTime() - now.getTime();
  // 将时间差转换为天数、小时数、分钟数和秒数
  const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
  );
  const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

  return `${days + 1} 天 ${
    hours + 1
  } 小时 ${minutes} 分钟 ${seconds} 秒`.replace(/-/g, "");
}

function resetWebsiteInfo() {
  emit("reset:web:info");
}

function updateWebsiteInfo() {
  console.log();
  const startTime = dayjs(formData.startTime).format("YYYY-MM-DD HH:mm:ss");
  const form = Object.assign({}, formData);
  form.startTime = startTime;

  updateWebInfo(form).then((res) => {
    if (res.code === 200) message.success("保存成功");
  });
}
</script>

<template>
  <div class="info">
    <v-form>
      <v-text-field
        v-model="formData.websiteName"
        label="网站名称"
        variant="outlined"
        density="compact"
      />
      <v-text-field
        v-model="formData.headerNotification"
        label="头部通知"
        variant="outlined"
        density="compact"
      />
      <v-textarea
        v-model="formData.sidebarAnnouncement"
        label="侧面公告"
        variant="outlined"
        counter
        :maxlength="1000"
      />
      <v-divider class="my-3"> 网站资讯 </v-divider>
      <v-text-field
        v-model="startTimeInput"
        label="运行时间"
        type="datetime-local"
        variant="outlined"
        density="compact"
      />
      <div style="display: flex; justify-content: space-between">
        <v-text-field
          v-model="runTime"
          label="运行时长"
          disabled
          variant="outlined"
          density="compact"
          style="width: 12.2rem"
        />
        <v-text-field
          v-model="formData.lastUpdateTime"
          label="最后更新"
          disabled
          variant="outlined"
          density="compact"
          class="ml-4"
        />
      </div>
      <div style="display: flex">
        <v-text-field
          v-model="formData.articleCount"
          label="文章数目"
          disabled
          variant="outlined"
          density="compact"
        />
        <v-text-field
          v-model="formData.wordCount"
          label="文章总字数"
          disabled
          variant="outlined"
          density="compact"
          class="ml-4"
        />
        <v-text-field
          v-model="formData.visitCount"
          label="访问次数"
          disabled
          variant="outlined"
          density="compact"
          class="ml-4"
        />
      </div>
      <v-text-field
        v-model="formData.recordInfo"
        label="备案信息"
        variant="outlined"
        density="compact"
      />
      <div style="display: flex; justify-content: center">
        <v-btn color="primary" class="mr-4" @click="updateWebsiteInfo">
          保存
        </v-btn>
        <v-btn @click="resetWebsiteInfo"> 重置 </v-btn>
      </div>
    </v-form>
    <Banners />
  </div>
</template>

<style scoped lang="scss">
.info {
  width: 50%;
}
</style>
