<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { sendEmail } from "@/apis/email";
import { resetPasswordStepOne, resetPasswordStepTwo } from "@/apis/user";

const router = useRouter();
const active = ref(1);
const coldTime = ref(0);
const formRef = ref();
const loading = ref(false);
const sendingCode = ref(false);
const showPassword = ref(false);
const showRepeatPassword = ref(false);
let countdownTimer: ReturnType<typeof setInterval> | undefined;

const form = reactive({
  email: "",
  code: "",
  password: "",
  password_repeat: "",
});

const rules = {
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
    const res = await sendEmail(form.email, "reset");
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

async function confirmReset() {
  const { valid } = await formRef.value.validate();
  if (!valid || loading.value) return;

  loading.value = true;
  try {
    const res = await resetPasswordStepOne(form);
    if (res.code === 200) {
      active.value = 2;
    } else {
      ElMessage.warning(res.msg);
    }
  } finally {
    loading.value = false;
  }
}

async function doReset() {
  const { valid } = await formRef.value.validate();
  if (!valid || loading.value) return;

  loading.value = true;
  try {
    const res = await resetPasswordStepTwo(form);
    if (res.code === 200) {
      ElMessage.success("密码重置成功，请重新登录");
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
    <v-stepper :model-value="active" class="auth-stepper" alt-labels>
      <v-stepper-header>
        <v-stepper-item :complete="active > 1" title="验证邮箱" :value="1" />
        <v-divider />
        <v-stepper-item title="设置新密码" :value="2" />
      </v-stepper-header>
    </v-stepper>

    <template v-if="active === 1">
      <div class="auth-eyebrow">Account recovery</div>
      <h2 class="auth-title">找回你的账号</h2>
      <p class="auth-subtitle">输入注册邮箱并完成验证，我们将帮助你安全重置密码。</p>

      <v-form ref="formRef" class="auth-form" @submit.prevent="confirmReset">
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
          验证并继续
        </v-btn>
      </v-form>
    </template>

    <template v-else>
      <div class="auth-eyebrow">Create a new password</div>
      <h2 class="auth-title">设置新密码</h2>
      <p class="auth-subtitle">新密码需包含 6-20 个字符，请妥善保存。</p>

      <v-form ref="formRef" class="auth-form" @submit.prevent="doReset">
        <v-text-field
          v-model="form.password"
          :rules="rules.password"
          :type="showPassword ? 'text' : 'password'"
          :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
          maxlength="20"
          label="新密码"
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
          label="确认新密码"
          prepend-inner-icon="mdi-lock-check-outline"
          autocomplete="new-password"
          @click:append-inner="showRepeatPassword = !showRepeatPassword"
        />

        <v-btn
          class="mt-3"
          type="submit"
          color="primary"
          size="large"
          block
          :loading="loading"
        >
          完成密码重置
        </v-btn>
      </v-form>
    </template>

    <div class="auth-footer">
      <span>想起密码了？</span>
      <v-btn variant="text" color="primary" size="small" to="/login">
        返回登录
      </v-btn>
    </div>
  </v-card>
</template>
