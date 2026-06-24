<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import ButtonNew from "@components/ButtonNew.vue";
import ActionButton from "@components/ActionButton.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import Wanted from "@icons/Wanted.vue";
import Trash from "@icons/Trash.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const removing = ref(false);
const wanteds = ref([]);
const selected = ref(null);
const current = computed(() =>
  wanteds.value.find((item) => item.Id === selected.value),
);
const showDialog = ref(false);

const toggleDialog = (show, id) => {
  if (show) {
    removing.value = false;
    selected.value = id || null;
  }
  showDialog.value = show;
};

const destroy = () => {
  if (removing.value || !selected.value) return;
  removing.value = true;
  fetchNui("DestroyWanted", { Id: selected.value })
    .then((res) => {
      if (!res) return;
      const index = wanteds.value.findIndex(
        (item) => item.Id === selected.value,
      );
      if (index > -1) wanteds.value.splice(index, 1);
    })
    .finally(() => toggleDialog(false));
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Wanted.View) router.push({ name: "Home" });
  fetchNui("Wanted")
    .then((res) => {
      if (res) wanteds.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Wanted"
      title="Procurados"
      description="Veja a lista atualizada dos indivíduos procurados pela justiça e suas informações."
    >
      <template v-if="settings.permissions.Wanted.Create" #append>
        <ButtonNew text="Novo procurado" to="WantedCreate" />
      </template>
    </PageTitle>
    <Loading v-if="loading" text="Buscando procurados no sistema..." />
    <Empty
      v-else-if="wanteds.length <= 0"
      text="Nenhum procurado registrado."
    />
    <div v-else class="flex-1 flex flex-col overflow-hidden">
      <div class="flex items-center w-full text-white/50">
        <div class="p-3 text-center w-[7.5%] min-w-[7.5%]">#</div>
        <div class="p-3 text-left flex-1">Indivíduo</div>
        <div class="p-3 text-center w-[20%] min-w-[20%]">Procurado hà</div>
        <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
      </div>
      <div
        class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <div
          v-for="(item, index) in wanteds"
          :key="index"
          class="flex items-center w-full odd:bg-white/5 odd:rounded"
        >
          <div class="p-3 text-center w-[7.5%] min-w-[7.5%] truncate">
            {{ item.Id }}
          </div>
          <div class="p-3 text-left flex-1 truncate">
            {{ item.Citizen.Name }}
          </div>
          <div class="p-3 text-center w-[20%] min-w-[20%] truncate">
            {{ formatDate(item.Date) }}
          </div>
          <div
            class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
          >
            <ActionButton
              type="show"
              to="WantedDetails"
              :params="{ id: item.Id }"
            />
            <ActionButton
              v-if="settings.permissions.Wanted.Edit"
              type="edit"
              to="WantedEdit"
              :params="{ id: item.Id }"
            />
            <ActionButton
              v-if="settings.permissions.Wanted.Delete"
              type="destroy"
              @click="(e) => toggleDialog(true, item.Id)"
            />
          </div>
        </div>
      </div>
    </div>
    <Dialog
      :show="!(!showDialog || !current)"
      @close="toggleDialog(false)"
      @confirm="destroy"
      title="Remover procurado"
      :icon="Trash"
      confirm-text="Sim"
      :loading="removing"
    >
      <div v-if="current" class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja remover
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >#{{ current.Citizen.Passport }} -
            {{ current.Citizen.Name }}</strong
          >
          da lista de procurados?
        </p>
      </div>
    </Dialog>
  </div>
</template>
