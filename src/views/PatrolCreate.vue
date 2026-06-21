<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import PageTitle from "@components/PageTitle.vue";
import Input from "@components/Input.vue";
import Select from "@components/Select.vue";
import Button from "@components/Button.vue";
import Plus from "@icons/Plus.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const units = ref([]);
const car = ref("");
const unit = ref(null);
const officers = ref([]);

const submit = () => {
  if (
    loading.value ||
    validateFields([
      { label: "Nome da viatura", value: car.value },
      { label: "Unidade policial", value: unit.value },
    ])
  )
    return;
  const selectedUnit = units.value.find((u) => u.Value === unit.value);
  if (selectedUnit) {
    loading.value = true;
    fetchNui("CreatePatrol", {
      Car: car.value,
      Unit: selectedUnit,
      Officers: officers.value,
    })
      .then((res) => {
        if (res) router.push({ name: "Patrol" });
      })
      .finally(() => (loading.value = false));
  }
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Patrol.Create)
    return router.push({ name: "Home" });
  fetchNui("Units", { Select: true })
    .then((res) => {
      if (!res || res.length <= 0) return;
      units.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Plus"
      title="Nova patrulha"
      description="Registre uma nova patrulha, incluindo viatura, unidade policial e os oficiais designados à operação."
      back="Patrol"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Input
        label="Nome da viatura"
        placeholder="Digite o nome da sua viatura"
        v-model="car"
        :disabled="loading"
      />
      <Select
        label="Unidade policial"
        :options="units"
        placeholder="Nenhuma unidade policial selecionada"
        v-model="unit"
        hide-search
        :disabled="loading"
      />
      <Select
        label="Oficiais"
        multiple
        placeholder="Nenhum oficial selecionado"
        search-placeholder="Nome ou Passporte..."
        :search="settings.searchOfficer"
        v-model="officers"
        :disabled="loading"
      />
    </div>
    <Button label="Criar patrulha" @click="submit" :disabled="loading" />
  </div>
</template>
