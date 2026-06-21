<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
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
import Plus from "@icons/Plus.vue";

let interval = null;
const router = useRouter();
const settings = useSettingsStore();
const date = ref(formatDate(new Date()));
const loading = ref(false);
const penalCode = ref([]);
const image = ref("");
const citizen = ref(null);
const accusations = ref([]);
const howLong = ref(null);
const description = ref("");

const accusationsOptions = computed(() =>
  formatString(penalCode.value, "{{Id}}", "{{Article}} - {{Contravention}}"),
);

const submit = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "Indivíduo", value: citizen.value },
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
  if (typeof howLong.value !== "number" || !citizen.value) return;
  loading.value = true;
  fetchNui("CreateWanted", {
    Image: image.value,
    Citizen: citizen.value,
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
  loading.value = false;
  if (!settings.permissions.Wanted.Create) router.push({ name: "Home" });
  interval = setInterval(() => {
    date.value = formatDate(new Date());
  }, 1000);
  fetchNui("PenalCode", { Mode: "Arrest" }).then((res) => {
    if (res) penalCode.value = res;
  });
});

onUnmounted(() => {
  if (interval) clearInterval(interval);
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Plus"
      title="Registrar novo procurado"
      description="Registre um novo procurado, incluindo detalhes sobre as acusações e informações relevantes para busca."
      back="Wanted"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText label="Oficial" :value="settings.player.Name" truncate />
        <InputText label="Data" :value="date" truncate />
      </div>
      <Input
        label="URL da imagem"
        placeholder="Digite o url da imagem"
        v-model="image"
        :disabled="loading"
      />
      <Select
        label="Indivíduo"
        placeholder="Nenhum indivíduo selecionado"
        search-placeholder="Nome ou Passporte..."
        v-model="citizen"
        :disabled="loading"
      />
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
    <Button label="Registrar procurado" @click="submit" :disabled="loading" />
  </div>
</template>
