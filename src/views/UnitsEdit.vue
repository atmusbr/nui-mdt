<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import PageTitle from "@components/PageTitle.vue";
import Input from "@components/Input.vue";
import Button from "@components/Button.vue";
import Edit from "@icons/Edit.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const image = ref("");
const name = ref("");
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);

const submit = () => {
  if (loading.value) return;
  if (
    !validateFields([
      { label: "URL da Imagem", value: image.value },
      { label: "Nome", value: name.value },
    ])
  ) {
    loading.value = true;
    fetchNui("UpdateUnit", { Id: id, Image: image.value, Name: name.value })
      .then((res) => {
        if (res) router.push({ name: "Units" });
      })
      .finally(() => (loading.value = false));
  }
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Units.Edit) return router.push({ name: "Home" });
  fetchNui("GetUnit", { Id: id })
    .then((res) => {
      if (!res || !settings.permissions.Units.Edit)
        return router.push({ name: "Units" });
      image.value = res.Image;
      name.value = res.Name;
      loading.value = false;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Edit"
      title="Editar unidade policial"
      description="Atualize as informações de uma unidade policial existente, ajustando detalhes conforme necessário."
      back="Units"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Input
        label="URL da Imagem"
        placeholder="Digite o url da imagem"
        v-model="image"
        :disabled="loading"
      />
      <Input
        label="Nome"
        placeholder="Digite o nome da unidade policial"
        v-model="name"
        :disabled="loading"
      />
    </div>
    <Button label="Editar unidade" @click="submit" :disabled="loading" />
  </div>
</template>
