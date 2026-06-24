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
import PoliceReport from "@icons/PoliceReport.vue";
import Archive from "@icons/Archive.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const archiving = ref(false);
const reports = ref([]);
const selectedId = ref(null);

const selected = computed(() =>
  reports.value.find((e) => e.Id === selectedId.value),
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
    fetchNui("ArchivePoliceReport", { Id: selectedId.value })
      .then((res) => {
        if (!res) return;
        const i = reports.value.findIndex((e) => e.Id === selectedId.value);
        if (i > -1) {
          const item = reports.value[i];
          if (!item) return;
          item.Archive = !item.Archive;
        }
      })
      .finally(() => openArchive(false));
  }
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.PoliceReports.View)
    return router.push({ name: "Home" });
  fetchNui("PoliceReports")
    .then((res) => {
      if (res) reports.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="PoliceReport"
      title="Boletins de Ocorrência"
      description="Acesse e revise boletins de ocorrência registrados, acompanhando os detalhes de cada caso."
    >
      <template v-if="settings.permissions.PoliceReports.Create" #append>
        <ButtonNew text="Registar boletim" to="PoliceReportCreate" />
      </template>
    </PageTitle>
    <Loading
      v-if="loading"
      text="Buscando boletins de ocorrência no sistema..."
    />
    <Empty
      v-else-if="reports.length <= 0"
      text="Nenhum boletim de ocorrência registrado."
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
          v-for="(item, index) in reports"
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
            ></div>
          </div>
          <div class="p-3 text-center w-[20%] min-w-[20%] truncate">
            {{ formatDate(item.Date) }}
          </div>
          <div
            class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
          >
            <ActionButton
              type="show"
              to="PoliceReportDetails"
              :params="{ id: item.Id }"
            />
            <ActionButton
              v-if="
                item.Creator.Passport === settings.player.Passport ||
                settings.permissions.PoliceReports.Edit
              "
              type="edit"
              to="PoliceReportEdit"
              :params="{ id: item.Id }"
            />
            <ActionButton
              v-if="
                item.Creator.Passport === settings.player.Passport ||
                settings.permissions.PoliceReports.Archive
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
      :show="!(!archiveShow || !selected)"
      @close="openArchive(false)"
      @confirm="archive"
      :title="
        (selected && selected.Archive ? 'Desarquivar' : 'Arquivar') + ' boletim'
      "
      :icon="Archive"
      confirm-text="Sim"
      :loading="archiving"
    >
      <div class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja
          {{ selected && selected.Archive ? "desarquivar" : "arquivar" }} o
          boletim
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
