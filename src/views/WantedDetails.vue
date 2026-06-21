<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import InputText from "@components/InputText.vue";
import Loading from "@components/Loading.vue";
import Eye from "@icons/Eye.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const penalCode = ref([]);
const wanted = ref({
  Image: "",
  Citizen: { Passport: 0, Name: "" },
  Officer: { Passport: 0, Name: "" },
  Accusations: [],
  HowLong: 0,
  Description: "",
  Date: 0,
});
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);

const accusations = computed(() =>
  penalCode.value.filter((item) => wanted.value.Accusations.includes(item.Id)),
);

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Wanted.View) router.push({ name: "Home" });
  fetchNui("GetWanted", { Id: id })
    .then(async (res) => {
      if (!res) return router.push({ name: "Wanted" });
      wanted.value = res;
      const penal = await fetchNui("PenalCode", { Mode: "Arrest" });
      if (penal) penalCode.value = penal;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Eye"
      title="Detalhes do procurado"
      description="Consulte informações completas do procurado, incluindo acusações, tempo de busca e observações dos oficiais."
      back="Wanted"
    />
    <Loading v-if="loading" text="Buscando os dados do registro..." />
    <div
      v-else
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div class="flex items-stretch gap-6 h-40">
        <div
          v-if="wanted.Image"
          class="size-40 min-w-40 rounded-md overflow-hidden"
        >
          <img
            :src="wanted.Image"
            class="size-full object-cover object-center"
          />
        </div>
        <div class="flex-1 grid gap-6">
          <InputText
            label="Passaporte"
            :value="wanted.Citizen.Passport"
            truncate
          />
          <InputText label="Nome" :value="wanted.Citizen.Name" truncate />
        </div>
      </div>
      <InputText
        label="Acusações"
        :value="
          accusations
            .map((item) => `${item.Article}${' - '}${item.Contravention}`)
            .join(', ')
        "
      />
      <InputText
        label="Oficial que registrou"
        :value="`${wanted.Officer.Passport}${' - '}${wanted.Officer.Name}`"
      />
      <InputText
        label="Procurado desde"
        :value="wanted.Date ? formatDate(wanted.Date) : wanted.Date || '-'"
      />
      <InputText label="Descrição" :value="wanted.Description" />
    </div>
  </div>
</template>
