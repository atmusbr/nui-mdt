<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import ButtonNew from "@components/ButtonNew.vue";
import ActionButton from "@components/ActionButton.vue";
import Units from "@icons/Units.vue";
import UserAdd from "@icons/UserAdd.vue";
import Trash from "@icons/Trash.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const deleting = ref(false);
const list = ref([]);
const selectedId = ref(null);
const selected = computed(() =>
  list.value.find((e) => e.Id === selectedId.value),
);

const deleteShow = ref(false);
const openDelete = (show, id) => {
  if (show) {
    deleting.value = false;
    selectedId.value = id || null;
  }
  deleteShow.value = show;
};
const destroy = () => {
  if (!deleting.value && selectedId.value) {
    deleting.value = true;
    fetchNui("DestroyUnit", { Id: selectedId.value })
      .then((res) => {
        if (!res) return;
        const i = list.value.findIndex((e) => e.Id === selectedId.value);
        if (i > -1) list.value.splice(i, 1);
      })
      .finally(() => openDelete(false));
  }
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Units.View) return router.push({ name: "Home" });
  fetchNui("Units")
    .then((res) => {
      if (res) list.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Units"
      title="Unidades policiais"
      description="Gerencie as unidades policiais, com opções para cadastro, edição e organização da corporação."
    >
      <template v-if="settings.permissions.Units.Create" #append>
        <ButtonNew text="Nova unidade" to="UnitsCreate" />
      </template>
    </PageTitle>
    <Loading v-if="loading" text="Buscando unidades policiais no sistema..." />
    <Empty
      v-else-if="list.length <= 0"
      text="Nenhuma unidade policial cadastrada."
    />
    <div v-else class="flex-1 flex flex-col overflow-hidden">
      <div class="flex items-center w-full text-white/50">
        <div class="p-3 text-center w-[7.5%] min-w-[7.5%]">#</div>
        <div class="p-3 text-left flex-1">Nome</div>
        <div class="p-3 text-center w-[20%] min-w-[20%]"
          >Oficiais nessa unidade</div
        >
        <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
      </div>
      <div
        class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <div
          v-for="(item, index) in list"
          :key="index"
          class="flex items-center w-full odd:bg-white/5 odd:rounded"
        >
          <div
            class="p-3 text-center w-[7.5%] min-w-[7.5%] truncate flex items-center justify-center"
          >
            <img
              :src="item.Image"
              loading="lazy"
              class="size-7 min-w-7 min-h-7 object-contain object-center"
            />
          </div>
          <div class="p-3 text-left flex-1 truncate">{{ item.Name }}</div>
          <div class="p-3 text-center w-[20%] min-w-[20%] truncate">
            {{ item.Officers }}
          </div>
          <div
            class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
          >
            <template
              v-if="
                settings.permissions.Units.Assign ||
                settings.permissions.Units.Edit ||
                settings.permissions.Units.Delete
              "
            >
              <ActionButton
                v-if="settings.permissions.Units.Assign"
                type="show"
                to="UnitsAssign"
                :params="{ id: item.Id }"
                tooltip="Atribuir"
                :icon="UserAdd"
              />
              <ActionButton
                v-if="settings.permissions.Units.Edit"
                type="edit"
                to="UnitsEdit"
                :params="{ id: item.Id }"
              />
              <ActionButton
                v-if="settings.permissions.Units.Delete"
                type="destroy"
                tooltip="Excluir"
                @click="openDelete(true, item.Id)"
              />
            </template>
            <p v-else>-</p>
          </div>
        </div>
      </div>
    </div>
    <Dialog
      :show="!(!deleteShow || !selected)"
      @close="openDelete(false)"
      @confirm="destroy"
      title="Excluir unidade policial"
      :icon="Trash"
      confirm-text="Sim"
      :loading="deleting"
    >
      <div
        v-if="selected"
        class="w-full flex flex-col items-center text-center"
      >
        <p class="text-white/50">
          Você tem certeza que deseja excluir a unidade policial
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
