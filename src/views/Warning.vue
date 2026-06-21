<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import InputText from "@components/InputText.vue";
import Select from "@components/Select.vue";
import Textarea from "@components/Textarea.vue";
import Button from "@components/Button.vue";
import Warning from "@icons/Warning.vue";

const router = useRouter();
const settings = useSettingsStore();
let interval = null;
const date = ref(formatDate(new Date()));
const loading = ref(false);
const individual = ref(null);
const description = ref("");
const containerRef = ref(null);

const apply = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "Indivíduo", value: individual.value },
      { label: "Descrição", value: description.value, textarea: true },
    ])
  )
    return;
  if (!individual.value) return;
  loading.value = true;
  fetchNui("Warning", {
    Passport: individual.value,
    Description: description.value,
  })
    .then((res) => {
      if (res) {
        individual.value = null;
        description.value = "";
        if (containerRef.value)
          containerRef.value.scrollTo({ top: 0, behavior: "smooth" });
      }
    })
    .finally(() => (loading.value = false));
};

onMounted(() => {
  loading.value = false;
  if (!settings.permissions.Warning) router.push({ name: "Home" });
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
      :icon="Warning"
      title="Advertência"
      description="Registre advertências formais a indivíduos, notificando sobre infrações menores para evitar penalidades futuras."
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
      ref="containerRef"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText label="Oficial" :value="settings.player.Name" truncate />
        <InputText label="Data" :value="date" truncate />
      </div>
      <Select
        label="Indivíduo"
        placeholder="Nenhum indivíduo selecionado"
        search-placeholder="Nome ou Passporte..."
        v-model="individual"
        :disabled="loading"
      />
      <Textarea
        label="Descrição"
        placeholder="Insira a descrição do ocorrido"
        v-model="description"
        :disabled="loading"
      />
    </div>
    <Button label="Registrar advertência" @click="apply" :disabled="loading" />
  </div>
</template>
