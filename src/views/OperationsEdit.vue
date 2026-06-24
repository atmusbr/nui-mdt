<script setup>
import { ref, watch, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import PageTitle from "@components/PageTitle.vue";
import Select from "@components/Select.vue";
import Input from "@components/Input.vue";
import Button from "@components/Button.vue";
import Edit from "@icons/Edit.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const location = ref(null);
const customLocation = ref("");
const radio = ref("");
const id =
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
  "0";

const submit = () => {
  if (loading.value) return;
  const fields = [
    { label: "Local", value: location.value },
    { label: "Rádio", value: radio.value },
  ];
  if (location.value === "custom")
    fields.unshift({ label: "Localização", value: customLocation.value });
  if (
    validateFields(fields) ||
    (location.value !== "custom" && typeof location.value !== "number")
  )
    return;
  loading.value = true;
  fetchNui("UpdateOperation", {
    Id: id,
    Location:
      location.value === "custom" ? customLocation.value : location.value,
    Radio: parseInt(radio.value),
  })
    .then((res) => {
      if (res) router.push({ name: "Operations" });
    })
    .finally(() => (loading.value = false));
};

watch(location, (value) => {
  if (value !== "custom") customLocation.value = "";
});

onMounted(() => {
  loading.value = true;
  fetchNui("GetOperation", { Id: id })
    .then((res) => {
      if (
        !res ||
        (res.Creator?.Passport !== settings.player.Passport &&
          !settings.permissions.Operations.Edit)
      )
        return router.push({ name: "Operations" });
      location.value =
        typeof res.Location === "number" ? res.Location : "custom";
      if (location.value === "custom") customLocation.value = res.Location;
      radio.value = res.Radio.toString();
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Edit"
      title="Editar operação"
      description="Atualize os dados de uma operação existente, ajustando o local e o canal de rádio conforme necessário."
      back="Operations"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Select
        label="Local"
        :options="[
          ...settings.selectOperationsLocations,
          { Value: 'custom', Label: 'Personalizado' },
        ]"
        :sort="() => 0"
        placeholder="Nenhuma local selecionado"
        search-placeholder="Pesquisar..."
        v-model="location"
        :disabled="loading"
      />
      <Input
        v-if="location === 'custom'"
        label="Localização"
        placeholder="Digite a localização da operação"
        v-model="customLocation"
        :disabled="loading"
      />
      <Input
        label="Rádio"
        placeholder="Digite o número da frequência do rádio"
        v-model="radio"
        number
        :disabled="loading"
      />
    </div>
    <Button label="Editar operação" @click="submit" :disabled="loading" />
  </div>
</template>
