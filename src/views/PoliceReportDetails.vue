<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import InputText from "@components/InputText.vue";
import Eye from "@icons/Eye.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const report = ref({
  Title: "",
  Applicant: { Passport: 0, Name: "" },
  Suspects: [],
  Description: "",
  Date: 0,
  Archive: false,
  Creator: { Passport: 0, Name: "" },
});
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.PoliceReports.View)
    return router.push({ name: "Home" });
  fetchNui("GetPoliceReport", { Id: id })
    .then((res) => {
      if (!res) return router.push({ name: "PoliceReport" });
      report.value.Title = res.Title;
      report.value.Applicant = res.Applicant;
      report.value.Suspects = res.Suspects;
      report.value.Description = res.Description;
      report.value.Date = res.Date;
      report.value.Archive = res.Archive;
      report.value.Creator = res.Creator;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Eye"
      title="Detalhes do boletim de ocorrência"
      description="Visualize todas as informações detalhadas de um boletim de ocorrência, incluindo relatos e evidências."
      back="PoliceReport"
    />
    <Loading v-if="loading" text="Buscando os dados do registro..." />
    <div
      v-else
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText
          label="Oficial"
          :value="report.Creator.Name || ''"
          truncate
        />
        <InputText
          label="Data"
          :value="report.Date ? formatDate(report.Date) : ''"
          truncate
        />
      </div>
      <InputText label="Título" :value="report.Title || ''" />
      <InputText label="Requerente" :value="report.Applicant.Name || ''" />
      <InputText
        label="Suspeitos"
        :value="report.Suspects.map((e) => e.Name).join(', ') || ''"
      />
      <InputText label="Descrição" :value="report.Description || ''" />
    </div>
  </div>
</template>
