<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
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
const creator = ref(null);
const date = ref(null);
const title = ref("");
const applicant = ref(null);
const accused = ref(null);
const description = ref("");
const applicantOptions = ref(undefined);
const accusedOptions = ref(undefined);
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);

const formatOption = (user) => [
  {
    Value: user.Passport,
    Label: `#${user.Passport} - ${user.Name}`,
  },
];

const submit = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "Título", value: title.value },
      { label: "Requerente", value: applicant.value },
      { label: "Oficial denunciado", value: accused.value },
      { label: "Descrição", value: description.value },
    ])
  )
    return;
  if (!applicant.value || !accused.value) return;
  loading.value = true;
  fetchNui("UpdateInternalAffairs", {
    Id: id,
    Title: title.value,
    Applicant: applicant.value,
    Accused: accused.value,
    Description: description.value,
  })
    .then((res) => {
      if (res) router.push({ name: "InternalAffairs" });
    })
    .finally(() => (loading.value = false));
};

onMounted(() => {
  loading.value = true;
  fetchNui("GetInternalAffairs", { Id: id })
    .then((res) => {
      if (
        !res ||
        (res.Creator?.Passport !== settings.player.Passport &&
          !settings.permissions.InternalAffairs.Edit)
      )
        return router.push({ name: "InternalAffairs" });
      creator.value = res.Creator;
      date.value = res.Date;
      title.value = res.Title;
      applicantOptions.value = formatOption(res.Applicant);
      applicant.value = res.Applicant.Passport;
      accusedOptions.value = formatOption(res.Accused);
      accused.value = res.Accused.Passport;
      description.value = res.Description;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Edit"
      title="Editar denúncia"
      description="Atualize as informações de uma denúncia registrada, ajustando dados durante a apuração."
      back="InternalAffairs"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText label="Oficial" :value="creator?.Name || ''" truncate />
        <InputText
          label="Data"
          :value="date ? formatDate(date) : date || ''"
          truncate
        />
      </div>
      <Input
        label="Título"
        placeholder="Digite o título do boletim"
        v-model="title"
        :disabled="loading"
      />
      <Select
        label="Requerente"
        placeholder="Nenhum requerente selecionado"
        search-placeholder="Nome ou Passporte..."
        v-model="applicant"
        :disabled="loading"
        :initial-options="applicantOptions"
      />
      <Select
        label="Oficial denunciado"
        placeholder="Nenhum oficial selecionado"
        search-placeholder="Nome ou Passporte..."
        v-model="accused"
        :disabled="loading"
        :initial-options="accusedOptions"
      />
      <Textarea
        label="Descrição"
        placeholder="Insira a descrição do ocorrido"
        v-model="description"
        :disabled="loading"
      />
      <Button label="Salvar alterações" @click="submit" :disabled="loading" />
    </div>
  </div>
</template>
