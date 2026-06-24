<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore, formatString } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import PageTitle from "@components/PageTitle.vue";
import Input from "@components/Input.vue";
import Select from "@components/Select.vue";
import Button from "@components/Button.vue";
import Edit from "@icons/Edit.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const units = ref([]);
const car = ref("");
const unit = ref(null);
const officers = ref([]);
const officersInitial = ref([]);
const unitInitial = ref(undefined);
const id =
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
  "0";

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
    fetchNui("UpdatePatrol", {
      Id: id,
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
  fetchNui("GetPatrol", { Id: id })
    .then(async (res) => {
      if (
        !res ||
        (res.Creator?.["Passport"] !== settings.player.Passport &&
          !settings.permissions.Patrol.Edit)
      )
        return router.push({ name: "Patrol" });
      car.value = res.Car;
      unitInitial.value = res.Unit;
      unit.value = res.Unit.Value;
      officersInitial.value = formatString(
        res.Officers,
        "{{Passport}}",
        "#{{Passport}} - {{Name}}",
      );
      officers.value = res.Officers.map((officer) => officer.Passport);
      const list = await fetchNui("Units", { Select: true });
      if (list) {
        units.value = list;
        unit.value = res.Unit.Value;
      } else {
        units.value = [];
        unit.value = null;
      }
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Edit"
      title="Editar patrulha"
      description="Atualize os dados de uma patrulha, ajustando viatura, unidade policial e oficiais participantes."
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
        :initial-options="unitInitial"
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
        :initial-options="officersInitial"
        :disabled="loading"
      />
    </div>
    <Button label="Editar patrulha" @click="submit" :disabled="loading" />
  </div>
</template>
