<script setup>
import { ref, onMounted } from "vue";
import { formatNumber } from "@utils/formatNumber";
import { useRoute, useRouter } from "vue-router";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import InputText from "@components/InputText.vue";
import Loading from "@components/Loading.vue";
import Document from "@icons/Document.vue";

const serviceLabel = (count) => (1 === count ? "serviço" : "serviços");

const route = useRoute();
const router = useRouter();
const loading = ref(true);
const record = ref({ Officer: "", Date: 0, Description: "" });

const passport = parseInt(
  (Array.isArray(route.params.passport)
    ? route.params.passport[0]
    : route.params.passport) || "0",
);
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);
const rawType =
  (Array.isArray(route.params.type)
    ? route.params.type[0]
    : route.params.type) || "arrest";
const type =
  "arrest" === rawType || "fine" === rawType || "warning" === rawType
    ? rawType
    : "";

const typeLabel = (value) => {
  switch (value) {
    case "arrest":
      return "Prisão";
    case "fine":
      return "Multa";
    case "warning":
      return "Advertência";
    default:
      return "Indefinido";
  }
};

onMounted(() => {
  loading.value = true;
  if (!type) return router.push({ name: "Home" });
  fetchNui("Record", { Id: id, Type: type })
    .then((res) => {
      if (res) record.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Document"
      title="Registro"
      description="Veja o registro detalhado, com todas as informações relevantes sobre o ocorrido e suas circunstâncias."
      :back="passport ? 'Individual' : 'ArrestRecords'"
      :params="passport ? { id: passport } : undefined"
    />
    <Loading v-if="loading" text="Buscando os dados do registro..." />
    <div
      v-else
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText
          label="Oficial Responsável"
          :value="record.Officer"
          truncate
        />
        <InputText
          label="Data"
          :value="record.Date ? formatDate(record.Date) : record.Date"
          truncate
        />
      </div>
      <InputText
        v-if="'arrest' === type && record.Officers"
        label="Oficiais envolvidos"
        :value="record.Officers"
      />
      <InputText
        label="Tipo"
        :value="
          typeLabel(type) +
          ('arrest' === type || 'fine' === type
            ? ` - ${
                record.Arrest
                  ? `${formatNumber(record.Arrest)} ${serviceLabel(record.Arrest)}`
                  : ''
              }${record.Arrest && record.Fine ? ' / ' : ''}${
                record.Fine
                  ? `${theme.currency}${formatNumber(record.Fine)} (${record.Paid ? 'Paga' : 'Em aberto'})`
                  : ''
              }`
            : '')
        "
      />
      <InputText
        v-if="'arrest' === type || 'fine' === type"
        label="Infrações cometidas"
        :value="record.Infractions || ''"
      />
      <InputText label="Descrição" :value="record.Description" />
    </div>
  </div>
</template>
