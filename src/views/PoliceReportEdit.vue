<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import formatDate from "@utils/formatDate";
import formatString from "@utils/formatString";
import PageTitle from "@components/PageTitle.vue";
import InputText from "@components/InputText.vue";
import Input from "@components/Input.vue";
import Select from "@components/Select.vue";
import Textarea from "@components/Textarea.vue";
import Button from "@components/Button.vue";
import Edit from "@icons/Edit.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const creator = ref(null);
const reportDate = ref(null);
const title = ref("");
const applicant = ref(null);
const suspects = ref([]);
const description = ref("");
const applicantOptions = ref(undefined);
const suspectsOptions = ref([]);
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);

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
  fetchNui("UpdatePoliceReport", {
    Id: id,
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
  loading.value = true;
  fetchNui("GetPoliceReport", { Id: id })
    .then((res) => {
      if (
        !res ||
        (res.Creator?.["Passport"] !== settings.player.Passport &&
          !settings.permissions.PoliceReports.Edit)
      )
        return router.push({ name: "PoliceReport" });
      creator.value = res.Creator;
      reportDate.value = res.Date;
      title.value = res.Title;
      applicantOptions.value = formatString(
        res.Applicant,
        "{{Passport}}",
        "#{{Passport}} - {{Name}}",
      );
      applicant.value = res.Applicant.Passport;
      suspectsOptions.value = formatString(
        res.Suspects,
        "{{Passport}}",
        "#{{Passport}} - {{Name}}",
      );
      suspects.value = res.Suspects.map((e) => e.Passport);
      description.value = res.Description;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Edit"
      title="Editar boletim de ocorrência"
      description="Modifique as informações de um boletim de ocorrência já registrado para garantir precisão nos registros."
      back="PoliceReport"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText label="Oficial" :value="creator?.['Name'] || ''" truncate />
        <InputText
          label="Data"
          :value="reportDate ? formatDate(reportDate) : reportDate || ''"
          truncate
        />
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
        :initial-options="applicantOptions"
      />
      <Select
        label="Suspeitos"
        multiple
        placeholder="Nenhum suspeito selecionado"
        search-placeholder="Nome ou Passporte..."
        v-model="suspects"
        :disabled="loading"
        :initial-options="suspectsOptions"
      />
      <Textarea
        label="Descrição"
        placeholder="Insira a descrição do ocorrido"
        v-model="description"
        :disabled="loading"
      />
    </div>
    <Button label="Salvar alterações" @click="submit" :disabled="loading" />
  </div>
</template>
