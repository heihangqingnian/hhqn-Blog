<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { sendEmail } from "@/apis/email";
import { register } from "@/apis/user";

const coldTime = ref(0);
const formRef = ref();
const loading = ref(false);
const sendingCode = ref(false);
const showPassword = ref(false);
const showRepeatPassword = ref(false);
const router = useRouter();
let countdownTimer: ReturnType<typeof setInterval> | undefined;

const form = reactive({
  username: "",
  password: "",
  password_repeat: "",
  email: "",
  code: "",
});

const rules = {
  username: [
    (value: string) => Boolean(value) || "请输入用户名",
    (value: string) =>
      /^[a-zA-Z0-9\u4e00-\u9fa5]+$/.test(value) ||
      "用户名只能包含中英文或数字",
  ],
  password: [
    (value: string) => Boolean(value) || "请输入密码",
    (value: string) =>
      (value.length >= 6 && value.length <= 20) || "密码长度必须为 6-20 个字符",
  ],
  passwordRepeat: [
    (value: string) => Boolean(value) || "请再次输入密码",
    (value: string) => value === form.password || "两次输入的密码不一致",
  ],
  email: [
    (value: string) => Boolean(value) || "请输入邮件地址",
    (value: string) =>
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value) ||
      "请输入合法的电子邮件地址",
  ],
  code: [(value: string) => Boolean(value) || "请输入获取的验证码"],
};

const isEmailValid = computed(() =>
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(form.email),
);

function startCountdown() {
  coldTime.value = 60;
  countdownTimer = setInterval(() => {
    coldTime.value--;
    if (coldTime.value <= 0 && countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = undefined;
    }
  }, 1000);
}

async function askCode() {
  if (!isEmailValid.value || sendingCode.value) {
    ElMessage.warning("请输入正确的电子邮件");
    return;
  }

  sendingCode.value = true;
  try {
    const res = await sendEmail(form.email, "register");
    if (res.code === 200) {
      ElMessage.success(`验证码已发送到邮箱：${form.email}，请注意查收`);
      startCountdown();
    } else {
      ElMessage.warning(res.msg);
    }
  } finally {
    sendingCode.value = false;
  }
}

async function registerBtn() {
  const { valid } = await formRef.value.validate();
  if (!valid || loading.value) {
    if (!valid) ElMessage.warning("请完整填写注册表单内容");
    return;
  }

  loading.value = true;
  try {
    const res = await register(form);
    if (res.code === 200) {
      ElMessage.success("注册成功，欢迎加入我们");
      await router.push("/login");
    } else {
      ElMessage.warning(res.msg);
    }
  } finally {
    loading.value = false;
  }
}

onBeforeUnmount(() => {
  if (countdownTimer) clearInterval(countdownTimer);
});
</script>

<template>
  <v-card class="auth-card" elevation="0">
    <div class="auth-eyebrow">Join the community</div>
    <h2 class="auth-title">创建新账号</h2>
    <p class="auth-subtitle">填写下方信息，开启你的博客探索之旅。</p>

    <v-form ref="formRef" class="auth-form" @submit.prevent="registerBtn">
      <v-text-field
        v-model="form.username"
        :rules="rules.username"
        maxlength="10"
        label="用户名"
        prepend-inner-icon="mdi-account-outline"
        autocomplete="username"
      />
      <v-text-field
        v-model="form.password"
        :rules="rules.password"
        :type="showPassword ? 'text' : 'password'"
        :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
        maxlength="20"
        label="密码"
        prepend-inner-icon="mdi-lock-outline"
        autocomplete="new-password"
        @click:append-inner="showPassword = !showPassword"
      />
      <v-text-field
        v-model="form.password_repeat"
        :rules="rules.passwordRepeat"
        :type="showRepeatPassword ? 'text' : 'password'"
        :append-inner-icon="showRepeatPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
        maxlength="20"
        label="确认密码"
        prepend-inner-icon="mdi-lock-check-outline"
        autocomplete="new-password"
        @click:append-inner="showRepeatPassword = !showRepeatPassword"
      />
      <v-text-field
        v-model="form.email"
        :rules="rules.email"
        type="email"
        label="电子邮件地址"
        prepend-inner-icon="mdi-email-outline"
        autocomplete="email"
      />
      <div class="auth-code-row">
        <v-text-field
          v-model="form.code"
          :rules="rules.code"
          maxlength="6"
          label="邮箱验证码"
          prepend-inner-icon="mdi-shield-key-outline"
          autocomplete="one-time-code"
        />
        <v-btn
          color="primary"
          variant="tonal"
          :disabled="!isEmailValid || coldTime > 0"
          :loading="sendingCode"
          @click="askCode"
        >
          {{ coldTime > 0 ? `${coldTime} 秒` : "获取验证码" }}
        </v-btn>
      </div>

      <v-btn
        class="mt-3"
        type="submit"
        color="primary"
        size="large"
        block
        :loading="loading"
      >
        立即注册
      </v-btn>
    </v-form>

    <div class="auth-footer">
      <span>已有账号？</span>
      <v-btn variant="text" color="primary" size="small" to="/login">
        返回登录
      </v-btn>
    </div>
  </v-card>
</template>
