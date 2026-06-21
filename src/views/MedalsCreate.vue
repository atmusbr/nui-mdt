<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import PageTitle from "@components/PageTitle.vue";
import Input from "@components/Input.vue";
import Button from "@components/Button.vue";
import Plus from "@icons/Plus.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const image = ref("");
const name = ref("");

const submit = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "URL da Imagem", value: image.value },
      { label: "Nome", value: name.value },
    ])
  )
    return;
  loading.value = true;
  fetchNui("CreateMedal", { Image: image.value, Name: name.value })
    .then((res) => {
      if (res) router.push({ name: "Medals" });
    })
    .finally(() => (loading.value = false));
};

onMounted(() => {
  if (!settings.permissions.Medals.Create) router.push({ name: "Home" });
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Plus"
      title="Nova medalha"
      description="Adicione uma nova medalha ao sistema, registrando o nome e a imagem que a representa."
      back="Medals"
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
        placeholder="Digite o nome da medalha"
        v-model="name"
        :disabled="loading"
      />
    </div>
    <Button label="Criar medalha" @click="submit" :disabled="loading" />
  </div>
</template>
