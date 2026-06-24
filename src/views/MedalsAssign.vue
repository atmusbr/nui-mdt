<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import PageTitle from "@components/PageTitle.vue";
import InputText from "@components/InputText.vue";
import Select from "@components/Select.vue";
import Button from "@components/Button.vue";
import ActionButton from "@components/ActionButton.vue";
import Dialog from "@components/Dialog.vue";
import UserAdd from "@icons/UserAdd.vue";
import Close from "@icons/Close.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const removing = ref(false);
const medalName = ref("");
const selectedOfficer = ref(null);
const selectedPassport = ref(null);
const officers = ref([]);
const selected = computed(() =>
  officers.value.find((e) => e.Passport === selectedPassport.value),
);
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);

const assign = () => {
  if (loading.value) return;
  if (validateFields([{ label: "Oficial", value: selectedOfficer.value }]))
    return;
  if (selectedOfficer.value) {
    loading.value = true;
    fetchNui("AssignMedal", { Id: id, Officer: selectedOfficer.value })
      .then((res) => {
        if (res) {
          officers.value.push({ Passport: res.Passport, Name: res.Name });
          selectedOfficer.value = null;
        }
      })
      .finally(() => (loading.value = false));
  }
};

const removeShow = ref(false);
const openRemove = (show, passport) => {
  if (show) {
    removing.value = false;
    selectedPassport.value = passport || null;
  }
  removeShow.value = show;
};
const remove = () => {
  if (!removing.value && selectedPassport.value) {
    removing.value = true;
    fetchNui("RemoveMedal", { Id: id, Officer: selectedPassport.value })
      .then((res) => {
        if (!res) return;
        const i = officers.value.findIndex(
          (e) => e.Passport === selectedPassport.value,
        );
        if (i > -1) officers.value.splice(i, 1);
      })
      .finally(() => openRemove(false));
  }
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Medals.Assign) return router.push({ name: "Home" });
  fetchNui("GetMedal", { Id: id, Officers: true })
    .then((res) => {
      if (!res || !settings.permissions.Medals.Assign || !("Officers" in res))
        return router.push({ name: "Medals" });
      officers.value = res.Officers.sort((a, b) => a.Passport - b.Passport);
      selectedOfficer.value = null;
      medalName.value = res.Name;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="UserAdd"
      title="Atribuir medalha"
      description="Atribua medalhas a oficiais, reconhecendo suas conquistas e contribuições para a corporação."
      back="Medals"
    />
    <div class="flex flex-col gap-6">
      <InputText label="Medalha" :value="medalName || '-'" />
      <Select
        label="Oficial"
        placeholder="Nenhum oficial selecionado"
        search-placeholder="Nome ou Passporte..."
        :search="settings.searchOfficer"
        v-model="selectedOfficer"
        :disabled="loading"
      />
      <Button label="Atribuir medalha" @click="assign" :disabled="loading" />
    </div>
    <div class="flex-1 flex flex-col overflow-hidden">
      <h2 class="font-semibold text-xl">Oficiais com a medalha</h2>
      <div class="flex items-center w-full text-white/50 mt-4">
        <div class="p-3 text-center w-[12%] min-w-[12%]">Passaporte</div>
        <div class="p-3 text-center w-[73%] min-w-[73%]">Nome</div>
        <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
      </div>
      <div
        class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <div
          v-for="(officer, index) in [...officers].sort(
            (a, b) => a.Passport - b.Passport,
          )"
          :key="index"
          class="flex items-center w-full odd:bg-white/5 odd:rounded"
        >
          <div class="p-3 text-center w-[12%] min-w-[12%] truncate">
            {{ officer.Passport }}
          </div>
          <div class="p-3 text-center w-[73%] min-w-[73%] truncate">
            {{ officer.Name }}
          </div>
          <div
            class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
          >
            <ActionButton
              type="destroy"
              tooltip="Remover"
              :icon="Close"
              @click="openRemove(true, officer.Passport)"
            />
          </div>
        </div>
      </div>
    </div>
    <Dialog
      :show="!(!removeShow || !selected)"
      @close="openRemove(false)"
      @confirm="remove"
      title="Remover medalha"
      :icon="Close"
      confirm-text="Sim"
      :loading="removing"
    >
      <div
        v-if="selected"
        class="w-full flex flex-col items-center text-center"
      >
        <p class="text-white/50">
          Você tem certeza que deseja remover a medalha do oficial
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ selected.Name }}</strong
          >?
        </p>
      </div>
    </Dialog>
  </div>
</template>
