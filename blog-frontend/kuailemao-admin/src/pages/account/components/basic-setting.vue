<script setup lang="ts">
import type { UnwrapRef } from "vue";

interface FormState {
  eamil: string;
  name: string;
  phoneNumber: string;
  region: string | undefined;
  address: string;
  desc: string;
}

const { t } = useI18n();

const formRef = ref();
const formState: UnwrapRef<FormState> = reactive({
  eamil: "AntdvPro@abc.com",
  name: "AntdvPro",
  region: undefined,
  desc: "",
  address: "",
  phoneNumber: "",
});

function onSubmit() {
  formRef.value
    .validate()
    .then(() => {
      console.log("values", formState, toRaw(formState));
    })
    .catch((error: any) => {
      console.log("error", error);
    });
}

function handleChange() {
  console.log("change");
}
</script>

<template>
  <v-card :title="t('account.settings.basic-setting')" variant="outlined">
    <v-card-text>
      <v-row>
        <v-col cols="12" md="7">
          <v-form ref="formRef">
            <v-text-field
              v-model="formState.eamil"
              :rules="[(v) => !!v || t('account.settings.form-rule-email')]"
              :label="t('account.settings.form-email')"
              :placeholder="t('account.settings.form-input-plac')"
              variant="outlined"
              density="comfortable"
            />
            <v-text-field
              v-model="formState.name"
              :rules="[(v) => !!v || t('account.settings.form-rule-name')]"
              :label="t('account.settings.form-name')"
              :placeholder="t('account.settings.form-input-plac')"
              variant="outlined"
              density="comfortable"
            />
            <v-select
              v-model="formState.region"
              :rules="[(v) => !!v || t('account.settings.form-rule-region')]"
              :label="t('account.settings.form-region')"
              :placeholder="t('account.settings.form-select-plac')"
              :items="[
                {
                  title: t('account.settings.form-region-China'),
                  value: 'China',
                },
              ]"
              variant="outlined"
              density="comfortable"
            />
            <v-text-field
              v-model="formState.address"
              :rules="[(v) => !!v || t('account.settings.form-rule-address')]"
              :label="t('account.settings.form-address')"
              :placeholder="t('account.settings.form-input-plac')"
              variant="outlined"
              density="comfortable"
            />
            <v-text-field
              v-model="formState.phoneNumber"
              :rules="[
                (v) => !!v || t('account.settings.form-rule-phoneNumber'),
              ]"
              :label="t('account.settings.form-phoneNumber')"
              :placeholder="t('account.settings.form-input-plac')"
              variant="outlined"
              density="comfortable"
            />
            <v-textarea
              v-model="formState.desc"
              :rules="[(v) => !!v || t('account.settings.form-rule-desc')]"
              :label="t('account.settings.form-desc')"
              :placeholder="t('account.settings.form-input-plac')"
              variant="outlined"
              density="comfortable"
            />
            <v-btn color="primary" @click="onSubmit">
              {{ t("account.settings.form-submit") }}
            </v-btn>
          </v-form>
        </v-col>
        <v-col cols="12" md="4">
          <p>{{ t("account.settings.basic-avatar") }}</p>
          <div class="flex flex-col items-center">
            <v-avatar size="100">
              <img
                src="https://gw.alipayobjects.com/zos/rmsportal/BiazfanxmamNRoxxVxka.png"
                alt=""
              />
            </v-avatar>
            <v-file-input
              class="mt-4"
              hide-details
              density="compact"
              prepend-icon="mdi-upload"
              :label="t('account.settings.basic-avatar.upload')"
              @update:model-value="handleChange"
            />
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>
