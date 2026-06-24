<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import ButtonNew from "@components/ButtonNew.vue";
import ActionButton from "@components/ActionButton.vue";
import InternalAffairs from "@icons/InternalAffairs.vue";
import Archive from "@icons/Archive.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const archiving = ref(false);
const list = ref([]);
const selectedId = ref(null);

const selected = computed(() =>
  list.value.find((e) => e.Id === selectedId.value),
);

const archiveShow = ref(false);
const openArchive = (show, id) => {
  if (show) {
    archiving.value = false;
    selectedId.value = id || null;
  }
  archiveShow.value = show;
};

const archive = () => {
  if (!archiving.value && selectedId.value) {
    archiving.value = true;
    fetchNui("ArchiveInternalAffairs", { Id: selectedId.value })
      .then((res) => {
        if (!res) return;
        const i = list.value.findIndex((e) => e.Id === selectedId.value);
        if (i > -1) {
          const item = list.value[i];
          if (!item) return;
          item.Archive = !item.Archive;
        }
      })
      .finally(() => openArchive(false));
  }
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.InternalAffairs.View)
    return router.push({ name: "Home" });
  fetchNui("InternalAffairs")
    .then((res) => {
      if (res) list.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="InternalAffairs"
      title="Corregedoria"
      description="Gerencie denúncias internas da corporação, acompanhando registros e apurações em andamento."
    >
      <template v-if="settings.permissions.InternalAffairs.Create" #append>
        <ButtonNew text="Nova denúncia" to="InternalAffairsCreate" />
      </template>
    </PageTitle>
    <Loading
      v-if="loading"
      text="Buscando denúncias no sistema da corregedoria..."
    />
    <Empty
      v-else-if="list.length <= 0"
      text="Nenhuma denúncia registrada na corregedoria."
    />
    <div v-else class="flex-1 flex flex-col overflow-hidden">
      <div class="flex items-center w-full text-white/50">
        <div class="p-3 text-center w-[7.5%] min-w-[7.5%]">#</div>
        <div class="p-3 text-left flex-1">Título</div>
        <div class="p-3 text-left w-[22.5%] min-w-[22.5%]">Requerente</div>
        <div class="p-3 text-center w-[10%] min-w-[10%]">Status</div>
        <div class="p-3 text-center w-[20%] min-w-[20%]">Data</div>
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
          <div class="p-3 text-center w-[7.5%] min-w-[7.5%] truncate">
            {{ item.Id }}
          </div>
          <div class="p-3 text-left flex-1 truncate">{{ item.Title }}</div>
          <div class="p-3 text-left w-[22.5%] min-w-[22.5%] truncate">
            {{ item.Applicant.Name }}
          </div>
          <div
            class="p-3 text-center w-[10%] min-w-[10%] truncate flex items-center justify-center"
          >
            <div
              :class="[
                'size-2 rounded-full',
                item.Archive ? 'bg-red-500' : 'bg-green-500',
              ]"
            />
          </div>
          <div class="p-3 text-center w-[20%] min-w-[20%] truncate">
            {{ formatDate(item.Date) }}
          </div>
          <div
            class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
          >
            <ActionButton
              type="show"
              to="InternalAffairsDetails"
              :params="{ id: item.Id }"
            />
            <ActionButton
              v-if="
                item.Creator.Passport === settings.player.Passport ||
                settings.permissions.InternalAffairs.Edit
              "
              type="edit"
              to="InternalAffairsEdit"
              :params="{ id: item.Id }"
            />
            <ActionButton
              v-if="
                item.Creator.Passport === settings.player.Passport ||
                settings.permissions.InternalAffairs.Archive
              "
              type="destroy"
              :tooltip="item.Archive ? 'Desarquivar' : 'Arquivar'"
              :icon="Archive"
              @click="openArchive(true, item.Id)"
            />
          </div>
        </div>
      </div>
    </div>
    <Dialog
      :show="archiveShow"
      @close="openArchive(false)"
      @confirm="archive"
      :title="
        (selected && selected.Archive ? 'Desarquivar' : 'Arquivar') +
        ' denúncia'
      "
      :icon="Archive"
      confirm-text="Sim"
      :loading="archiving"
    >
      <div class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja
          {{ selected && selected.Archive ? "desarquivar" : "arquivar" }} a
          denúncia
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >#{{ selectedId }}</strong
          >?
        </p>
      </div>
    </Dialog>
  </div>
</template>
