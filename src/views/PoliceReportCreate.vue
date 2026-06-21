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
const suspects = ref([]);
const description = ref("");

const submit = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "Título", value: title.value },
      { label: "Requerente", value: applicant.value },
      { label: "Suspeitos", value: suspects.value.length },
      { label: "Descrição", value: description.value },
    ])
  )
    return;
  if (!applicant.value) return;
  loading.value = true;
  fetchNui("CreatePoliceReport", {
    Title: title.value,
    Applicant: applicant.value,
    Suspects: suspects.value,
    Description: description.value,
  })
    .then((res) => {
      if (res) router.push({ name: "PoliceReport" });
    })
    .finally(() => (loading.value = false));
};

onMounted(() => {
  loading.value = false;
  if (!settings.permissions.PoliceReports.Create)
    return router.push({ name: "Home" });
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
      title="Registrar novo boletim de ocorrência"
      description="Preencha os detalhes do incidente para registrar um novo boletim de ocorrência no sistema."
      back="PoliceReport"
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
        placeholder="Digite o título do boletim"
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
        label="Suspeitos"
        multiple
        placeholder="Nenhum suspeito selecionado"
        search-placeholder="Nome ou Passporte..."
        v-model="suspects"
        :disabled="loading"
      />
      <Textarea
        label="Descrição"
        placeholder="Insira a descrição do ocorrido"
        v-model="description"
        :disabled="loading"
      />
    </div>
    <Button
      label="Registrar boletim"
      @click="submit"
      :disabled="loading"
    />
  </div>
</template>
