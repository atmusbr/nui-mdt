<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore, formatString } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import formatDate from "@utils/formatDate";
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
const officer = ref(null);
const date = ref(null);
const penalCode = ref([]);
const image = ref("");
const citizen = ref(null);
const accusations = ref([]);
const howLong = ref(null);
const description = ref("");
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);

const accusationsOptions = computed(() =>
  formatString(penalCode.value, "{{Id}}", "{{Article}} - {{Contravention}}"),
);

const submit = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "Acusações", value: accusations.value.length },
      {
        label: "Ficar procurado por quanto tempo",
        value:
          typeof howLong.value !== "number" ? null : howLong.value.toString(),
      },
      { label: "Descrição", value: description.value, textarea: true },
    ])
  )
    return;
  if (typeof howLong.value !== "number") return;
  loading.value = true;
  fetchNui("UpdateWanted", {
    Id: id,
    Image: image.value,
    Accusations: accusations.value,
    HowLong: howLong.value,
    Description: description.value,
  })
    .then((res) => {
      if (res) router.push({ name: "Wanted" });
    })
    .finally(() => (loading.value = false));
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Wanted.Edit) router.push({ name: "Home" });
  fetchNui("GetWanted", { Id: id })
    .then(async (res) => {
      if (!res || !settings.permissions.Wanted.Edit)
        return router.push({ name: "Wanted" });
      const penal = await fetchNui("PenalCode", { Mode: "Arrest" });
      if (penal) penalCode.value = penal;
      officer.value = res.Officer;
      date.value = res.Date;
      image.value = res.Image;
      citizen.value = res.Citizen.Passport;
      accusations.value = res.Accusations;
      const found = settings.howLong.find((item) => item.Value === res.HowLong);
      howLong.value = found ? found.Value : null;
      description.value = res.Description;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Edit"
      title="Editar procurado"
      description="Atualize informações de um procurado existente, ajustando dados e detalhes conforme necessário."
      back="Wanted"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText label="Oficial" :value="officer?.['Name'] || '-'" truncate />
        <InputText
          label="Data"
          :value="date ? formatDate(date) : date || '-'"
          truncate
        />
      </div>
      <Input
        label="URL da imagem"
        placeholder="Digite o url da imagem"
        v-model="image"
        :disabled="loading"
      />
      <InputText label="Indivíduo" :value="officer?.['Name'] || '-'" />
      <Select
        label="Acusações"
        multiple
        :options="accusationsOptions"
        placeholder="Nenhuma acusação selecionada"
        search-placeholder="Pesquisar..."
        v-model="accusations"
        :disabled="loading"
      />
      <Select
        label="Ficar procurado por quanto tempo"
        :options="settings.howLong"
        placeholder="Nenhuma opção selecionada"
        hide-search
        :sort="() => 1"
        v-model="howLong"
        :disabled="loading"
      />
      <Textarea
        label="Descrição"
        placeholder="Insira a descrição do ocorrido"
        v-model="description"
        :disabled="loading"
      />
    </div>
    <Button label="Editar procurado" @click="submit" :disabled="loading" />
  </div>
</template>
