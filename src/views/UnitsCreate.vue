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
    !validateFields([
      { label: "URL da Imagem", value: image.value },
      { label: "Nome", value: name.value },
    ])
  ) {
    loading.value = true;
    fetchNui("CreateUnit", { Image: image.value, Name: name.value })
      .then((res) => {
        if (res) router.push({ name: "Units" });
      })
      .finally(() => (loading.value = false));
  }
};

onMounted(() => {
  if (!settings.permissions.Units.Create) return router.push({ name: "Home" });
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Plus"
      title="Nova unidade policial"
      description="Registre uma nova unidade policial, definindo sua identificação e integrando-a ao sistema."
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
    <Button label="Criar unidade" @click="submit" :disabled="loading" />
  </div>
</template>
