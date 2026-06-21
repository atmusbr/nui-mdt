<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import InputText from "@components/InputText.vue";
import Textarea from "@components/Textarea.vue";
import Button from "@components/Button.vue";
import Plus from "@icons/Plus.vue";

let interval = null;
const router = useRouter();
const settings = useSettingsStore();
const date = ref(formatDate(new Date()));
const loading = ref(false);
const description = ref("");

const create = () => {
  if (
    loading.value ||
    validateFields([
      { label: "Descrição", value: description.value, textarea: true },
    ])
  )
    return;
  loading.value = true;
  fetchNui("CreateSeizedVehicle", {
    Vehicle: settings.seizedVehicle.vehicle,
    Plate: settings.seizedVehicle.plate,
    Passport: settings.seizedVehicle.passport,
    Location: settings.seizedVehicle.location,
    Description: description.value,
    Image: settings.seizedVehicle.image,
  })
    .then((res) => {
      if (res) settings.display = false;
    })
    .finally(() => (loading.value = false));
};

onMounted(() => {
  loading.value = false;
  if (!settings.permissions.SeizedVehicles) return router.push({ name: "Home" });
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
      title="Novo registro de apreensão"
      description="Adicione um novo veículo apreendido, incluindo detalhes como proprietário, placa e motivo da apreensão."
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText label="Oficial" :value="settings.player.Name" truncate />
        <InputText label="Data" :value="date" truncate />
      </div>
      <InputText label="Veículo" :value="settings.seizedVehicle.vehicle" />
      <InputText label="Placa" :value="settings.seizedVehicle.plate" />
      <InputText label="Proprietário" :value="settings.seizedVehicle.name" />
      <InputText
        label="Localização"
        :value="settings.seizedVehicle.location"
      />
      <Textarea
        label="Descrição"
        placeholder="Insira a descrição do ocorrido"
        v-model="description"
      />
    </div>
    <Button label="Registrar apreensão" @click="create" :disabled="loading" />
  </div>
</template>
