<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import InputText from "@components/InputText.vue";
import Input from "@components/Input.vue";
import Select from "@components/Select.vue";
import Textarea from "@components/Textarea.vue";
import Button from "@components/Button.vue";
import Plus from "@icons/Plus.vue";

const router = useRouter();
const settings = useSettingsStore();
let interval = null;
const date = ref(formatDate(new Date()));
const loading = ref(false);
const title = ref("");
const applicant = ref(null);
const accused = ref(null);
const description = ref("");

const submit = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "Título", value: title.value },
      { label: "Requerente", value: applicant.value },
      { label: "Oficial denunciado", value: accused.value },
      { label: "Descrição", value: description.value },
    ])
  )
    return;
  if (!applicant.value || !accused.value) return;
  loading.value = true;
  fetchNui("CreateInternalAffairs", {
    Title: title.value,
    Applicant: applicant.value,
    Accused: accused.value,
    Description: description.value,
  })
    .then((res) => {
      if (res) router.push({ name: "InternalAffairs" });
    })
    .finally(() => (loading.value = false));
};

onMounted(() => {
  loading.value = false;
  if (!settings.permissions.InternalAffairs.Create)
    router.push({ name: "Home" });
  interval = setInterval(() => {
    date.value = formatDate(new Date());
  }, 1000);
});

onUnmounted(() => {
  if (interval) clearInterval(interval);
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Plus"
      title="Registrar nova denúncia"
      description="Cadastre uma nova denúncia na corregedoria, iniciando o processo de investigação interna."
      back="InternalAffairs"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText label="Oficial" :value="settings.player.Name" truncate />
        <InputText label="Data" :value="date" truncate />
      </div>
      <Input
        label="Título"
        placeholder="Digite o título da denúncia"
        v-model="title"
        :disabled="loading"
      />
      <Select
        label="Requerente"
        placeholder="Nenhum requerente selecionado"
        search-placeholder="Nome ou Passporte..."
        v-model="applicant"
        :disabled="loading"
      />
      <Select
        label="Oficial denunciado"
        placeholder="Nenhum oficial selecionado"
        search-placeholder="Nome ou Passporte..."
        v-model="accused"
        :disabled="loading"
      />
      <Textarea
        label="Descrição"
        placeholder="Insira a descrição do ocorrido"
        v-model="description"
        :disabled="loading"
      />
      <Button
        label="Registrar denúncia"
        @click="submit"
        :disabled="loading"
      />
    </div>
  </div>
</template>
