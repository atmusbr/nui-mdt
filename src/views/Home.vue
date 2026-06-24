<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Dialog from "@components/Dialog.vue";
import Input from "@components/Input.vue";
import Textarea from "@components/Textarea.vue";
import Home from "@icons/Home.vue";
import Edit from "@icons/Edit.vue";

const settings = useSettingsStore();
const title = ref("");
const description = ref("");
const loading = ref(false);
const show = ref(false);
const currentTitle = ref("");
const currentDescription = ref("");
const divisions = ref([]);

const total = computed(() =>
  divisions.value && divisions.value.length > 0
    ? divisions.value.reduce((acc, item) => acc + item.Amount, 0)
    : 0,
);

const open = (value) => {
  if (value) {
    loading.value = false;
    title.value = currentTitle.value;
    description.value = currentDescription.value;
  }
  show.value = value;
};

const save = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "Título", value: title.value },
      { label: "Descrição", value: description.value, textarea: true },
    ])
  )
    return;
  if (
    title.value === currentTitle.value &&
    description.value === currentDescription.value
  )
    return open(false);
  loading.value = true;
  fetchNui("UpdateBoard", {
    Title: title.value,
    Description: description.value,
  })
    .then((res) => {
      if (res) {
        currentTitle.value = title.value;
        currentDescription.value = description.value;
      }
    })
    .finally(() => open(false));
};

watch(
  () => settings.display,
  () => {
    open(false);
  },
);

onMounted(() => {
  fetchNui("Home").then((res) => {
    if (!res) {
      currentTitle.value = "";
      currentDescription.value = "";
      return void (divisions.value = []);
    }
    currentTitle.value = res.Title;
    currentDescription.value = res.Description;
    divisions.value = res.Divisions;
  });
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Home"
      title="Página Inicial"
      description="Bem-vindo ao computador policial! Acesse dados, ferramentas de gestão e recursos operacionais para otimizar seu trabalho."
    />
    <div class="flex-1 flex flex-col gap-4 overflow-hidden">
      <Container
        class="py-4 px-6 max-h-[50%] flex flex-col items-stretch overflow-hidden"
      >
        <div class="flex items-center justify-between gap-4">
          <h2 class="text-lg font-semibold">{{ currentTitle }}</h2>
          <button
            v-if="settings.permissions.Board"
            class="opacity-50 transition-opacity hover:opacity-100 cursor-pointer"
            @click="open(true)"
          >
            <Edit class="size-4 min-w-4" />
          </button>
        </div>
        <p
          class="flex-1 text-white/50 overflow-hidden overflow-y-auto scrollbar-hide text-description"
          v-html="currentDescription"
        ></p>
      </Container>
      <Container class="flex-1 py-4 px-6 overflow-hidden flex flex-col gap-2">
        <h2 class="text-lg font-semibold">Oficiais em serviço ({{ total }})</h2>
        <div
          :class="[
            'grid gap-2 overflow-hidden overflow-y-auto scrollbar-hide',
            divisions.length <= 4
              ? 'grid-cols-2'
              : divisions.length <= 6
                ? 'grid-cols-3'
                : 'grid-cols-4',
          ]"
        >
          <Container
            v-for="(division, index) in divisions"
            :key="index"
            class="p-6 flex flex-col items-center justify-center"
          >
            <p class="text-6xl">{{ division.Amount }}</p>
            <p class="text-white/50">{{ division.Name }}</p>
          </Container>
        </div>
      </Container>
    </div>
    <Dialog
      :show="!(!show || !settings.permissions.Board)"
      title="Editar quadro"
      :icon="Edit"
      @close="open(false)"
      confirmText="Salvar Alterações"
      @confirm="save"
      :loading="loading"
    >
      <div class="space-y-4">
        <Input
          label="Título"
          placeholder="Digite o título"
          v-model="title"
          :disabled="loading"
        />
        <Textarea
          label="Descrição"
          placeholder="Digite a descrição"
          v-model="description"
          :disabled="loading"
        />
      </div>
    </Dialog>
  </div>
</template>
