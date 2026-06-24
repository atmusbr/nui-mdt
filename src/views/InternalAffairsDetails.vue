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
const affair = ref({
  Title: "",
  Applicant: { Passport: 0, Name: "" },
  Accused: { Passport: 0, Name: "" },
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
  if (!settings.permissions.InternalAffairs.View)
    return router.push({ name: "Home" });
  fetchNui("GetInternalAffairs", { Id: id })
    .then((res) => {
      if (!res) return router.push({ name: "InternalAffairs" });
      affair.value.Title = res.Title;
      affair.value.Applicant = res.Applicant;
      affair.value.Accused = res.Accused;
      affair.value.Description = res.Description;
      affair.value.Date = res.Date;
      affair.value.Archive = res.Archive;
      affair.value.Creator = res.Creator;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Eye"
      title="Detalhes da denúncia"
      description="Consulte todas as informações da denúncia, incluindo envolvidos, descrição e status da apuração."
      back="InternalAffairs"
    />
    <Loading v-if="loading" text="Buscando os dados do registro..." />
    <div
      v-else
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText
          label="Oficial"
          :value="affair.Creator.Name || ''"
          truncate
        />
        <InputText
          label="Data"
          :value="affair.Date ? formatDate(affair.Date) : ''"
          truncate
        />
      </div>
      <InputText label="Título" :value="affair.Title || ''" />
      <InputText label="Requerente" :value="affair.Applicant.Name || ''" />
      <InputText
        label="Oficial denunciado"
        :value="affair.Accused.Name || ''"
      />
      <InputText label="Descrição" :value="affair.Description || ''" />
    </div>
  </div>
</template>
