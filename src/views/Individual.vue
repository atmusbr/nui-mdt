<script setup>
import { ref, computed, onMounted } from "vue";
import { formatNumber } from "@utils/formatNumber";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import ActionButton from "@components/ActionButton.vue";
import User from "@icons/User.vue";
import Camera from "@icons/Camera.vue";
import Warning from "@icons/Warning.vue";
import Star from "@icons/Star.vue";
import Scroll from "@icons/Scroll.vue";
import Document from "@icons/Document.vue";

const route = useRoute();
const settings = useSettingsStore();
const loading = ref(false);
const firearmsLoading = ref(false);
const flyingarmsLoading = ref(false);
const recordLoading = ref(false);
const recordsLoading = ref(false);
const warnings = computed(
  () => historical.value.filter((item) => "warning" === item.Type).length,
);
const user = ref({
  Avatar: "",
  Passport: 0,
  Name: "",
  Phone: "",
  Services: 0,
  Fines: 0,
  Wanted: false,
  Flyingarms: false,
  Firearms: false,
});
const historical = ref([]);
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);

const formatServices = (value) => (1 === value ? "serviço" : "serviços");

const firearmsShow = ref(false);
const openFirearms = (show) => {
  if (show) firearmsLoading.value = false;
  firearmsShow.value = show;
};
const toggleFirearms = () => {
  if (firearmsLoading.value) return;
  firearmsLoading.value = true;
  fetchNui("Firearms", { Passport: id })
    .then((res) => {
      if (res) user.value.Firearms = !user.value.Firearms;
    })
    .finally(() => openFirearms(false));
};

const flyingarmsShow = ref(false);
const openFlyingarms = (show) => {
  if (show) flyingarmsLoading.value = false;
  flyingarmsShow.value = show;
};
const toggleFlyingarms = () => {
  if (flyingarmsLoading.value) return;
  flyingarmsLoading.value = true;
  fetchNui("Flyingarms", { Passport: id })
    .then((res) => {
      if (res) user.value.Flyingarms = !user.value.Flyingarms;
    })
    .finally(() => openFlyingarms(false));
};

const recordId = ref(null);
const record = computed(() =>
  historical.value.find((item) => item.Id === recordId.value),
);
const recordShow = ref(false);
const openRecord = (show, value) => {
  if (show) {
    recordLoading.value = false;
    recordId.value = value || null;
  }
  recordShow.value = show;
};
const clearRecord = () => {
  if (recordLoading.value || !record.value) return;
  recordLoading.value = true;
  const target = record.value;
  fetchNui("ClearRecord", { Type: target.Type, Id: target.Id })
    .then((res) => {
      if (!res) return;
      const index = historical.value.findIndex((item) => item.Id === target.Id);
      if (index > -1) historical.value.splice(index, 1);
      recordId.value = null;
    })
    .finally(() => openRecord(false));
};

const recordsShow = ref(false);
const openRecords = (show) => {
  if (show) recordsLoading.value = false;
  recordsShow.value = show;
};
const clearRecords = () => {
  if (recordsLoading.value) return;
  recordsLoading.value = true;
  fetchNui("ClearRecords", { Passport: id })
    .then((res) => {
      if (res) historical.value = [];
    })
    .finally(() => openRecords(false));
};

const changeAvatar = () => {
  fetchNui("Avatar", { Passport: id }).finally(
    () => (settings.display = false),
  );
};

const typeLabel = (type) =>
  ({ arrest: "Prisão", fine: "Multa", warning: "Advertência" })[type] ||
  "Indefinido";

onMounted(() => {
  loading.value = true;
  fetchNui("User", { Passport: id })
    .then((res) => {
      if (!res) return;
      const { User, Historical } = res;
      user.value = User;
      historical.value = Historical;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="User"
      title="Informações"
      description="Examine os dados completos do indivíduo, incluindo histórico criminal, registros pessoais e outras informações relevantes."
      back="Consult"
    />
    <div class="flex-1 flex flex-col gap-6 overflow-hidden">
      <Loading v-if="loading" text="Buscando os dados do paciente..." />
      <template v-else>
        <div class="h-52 flex items-stretch gap-6">
          <Container class="h-full p-3 aspect-square">
            <div class="w-full h-full relative rounded overflow-hidden">
              <div
                class="opacity-0 transition-opacity hover:opacity-100 bg-from/50 absolute top-0 left-0 w-full h-full cursor-pointer flex items-center justify-center"
                @click="changeAvatar"
              >
                <Camera class="size-10" />
              </div>
              <img
                :src="user.Avatar ? user.Avatar : 'images/user.svg'"
                class="w-full h-full object-cover object-center"
              />
            </div>
          </Container>
          <div class="h-full flex-1 space-y-6 w-full">
            <div class="grid grid-cols-3 gap-6 h-full">
              <Container class="px-6 flex flex-col justify-center col-span-2">
                <p class="text-white/50 text-xs">Nome</p>
                <p class="truncate">#{{ user.Passport }} - {{ user.Name }}</p>
              </Container>
              <Container class="px-6 flex flex-col justify-center">
                <p class="text-white/50 text-xs">Telefone</p>
                <p class="truncate">{{ user.Phone }}</p>
              </Container>
              <Container class="px-6 flex flex-col justify-center">
                <p class="text-white/50 text-xs">Serviços Pendentes</p>
                <p class="truncate">
                  {{ formatNumber(user.Services) }}
                </p>
              </Container>
              <Container class="px-6 flex flex-col justify-center">
                <p class="text-white/50 text-xs">Multas Pendentes</p>
                <p class="truncate">
                  {{ theme.currency }}{{ formatNumber(user.Fines) }}
                </p>
              </Container>
              <Container class="px-6 flex flex-col justify-center">
                <p class="text-white/50 text-xs">Advertências</p>
                <p class="truncate">{{ warnings }}</p>
              </Container>
              <Container
                :class="[
                  'px-6 flex items-center justify-between',
                  user.Wanted ? '!bg-red-500/10 !ring-red-500' : '',
                ]"
              >
                <div class="flex flex-col justify-center">
                  <p class="text-white/50 text-xs">Procurado</p>
                  <p class="truncate">{{ user.Wanted ? "Sim" : "Não" }}</p>
                </div>
                <Warning
                  v-if="user.Wanted"
                  class="size-5 min-w-5 text-red-500"
                />
              </Container>
              <Container class="px-6 flex items-center justify-between">
                <div class="flex flex-col justify-center">
                  <p class="text-white/50 text-xs">Licença de aviação</p>
                  <p class="truncate">{{ user.Flyingarms ? "Sim" : "Não" }}</p>
                </div>
                <ActionButton
                  v-if="settings.permissions.Flyingarms"
                  tooltip="Alterar status da licença de aviação"
                  type="primary"
                  :icon="Star"
                  @click="openFlyingarms(true)"
                />
              </Container>
              <Container class="px-6 flex items-center justify-between">
                <div class="flex flex-col justify-center">
                  <p class="text-white/50 text-xs">Porte de armas</p>
                  <p class="truncate">{{ user.Firearms ? "Sim" : "Não" }}</p>
                </div>
                <ActionButton
                  v-if="settings.permissions.Firearms"
                  tooltip="Alterar status do porte de armas"
                  type="primary"
                  :icon="Scroll"
                  @click="openFirearms(true)"
                />
              </Container>
            </div>
          </div>
        </div>
        <div class="flex-1 flex flex-col gap-2 overflow-hidden">
          <div class="flex items-center justify-between gap-4">
            <h2 class="font-semibold text-xl">Histórico</h2>
            <button
              v-if="historical.length > 0 && settings.permissions.ClearRecord"
              :class="[
                'py-1.5 px-3 rounded text-sm transition-colors cursor-pointer',
                theme.grayscale
                  ? 'bg-white text-from hover:bg-neutral-300'
                  : 'bg-main hover:bg-mainHover text-mainText',
              ]"
              @click="openRecords(true)"
            >
              Remover todos os registros
            </button>
          </div>
          <div class="flex-1 overflow-hidden relative flex flex-col">
            <Empty
              v-if="historical.length <= 0"
              text="A ficha desse indivíduo está limpa."
            />
            <template v-else>
              <div class="flex items-center w-full text-white/50">
                <div class="p-3 text-center w-[10%] min-w-[10%]">Tipo</div>
                <div class="p-3 text-center w-[20%] min-w-[20%]">Data</div>
                <div class="p-3 text-center flex-1">Oficial</div>
                <div class="p-3 text-center w-[25%] min-w-[25%]">Punição</div>
                <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
              </div>
              <div
                class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
              >
                <div
                  v-for="item in [...historical].sort(
                    (a, b) => b.Date - a.Date,
                  )"
                  :key="item.Id"
                  class="flex items-center w-full odd:bg-white/5 odd:rounded"
                >
                  <div class="p-3 text-center w-[10%] min-w-[10%] truncate">
                    {{ typeLabel(item.Type) }}
                  </div>
                  <div class="p-3 text-center w-[20%] min-w-[20%] truncate">
                    {{ formatDate(item.Date) }}
                  </div>
                  <div class="p-3 text-center w-[30%] min-w-[30%] truncate">
                    {{ item.Officer }}
                  </div>
                  <div class="p-3 text-center w-[25%] min-w-[25%] truncate">
                    <template v-if="item.Arrest || item.Fine">
                      <template v-if="item.Arrest"
                        >{{ formatNumber(item.Arrest) }}
                        {{ formatServices(item.Arrest) }}</template
                      >
                      <template v-if="item.Arrest && item.Fine"> / </template>
                      <template v-if="item.Fine"
                        >{{ theme.currency
                        }}{{ formatNumber(item.Fine) }}</template
                      >
                    </template>
                    <template v-else>-</template>
                  </div>
                  <div
                    class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
                  >
                    <ActionButton
                      to="Record"
                      :params="{
                        id: item.Id,
                        type: item.Type,
                        passport: user.Passport,
                      }"
                      tooltip="Mais detalhes"
                      type="show"
                      @click="openRecord(true, item.Id)"
                    />
                    <ActionButton
                      v-if="settings.permissions.ClearRecord"
                      tooltip="Remover"
                      type="destroy"
                      @click="openRecord(true, item.Id)"
                    />
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>
    <Dialog
      :show="!(!firearmsShow || !settings.permissions.Firearms)"
      @close="openFirearms(false)"
      @confirm="toggleFirearms"
      title="Porte de armas"
      :icon="Scroll"
      confirm-text="Sim"
      :loading="firearmsLoading"
    >
      <div class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja alterar o status do porte de armas de
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ user.Name }}</strong
          >
          para
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ user.Firearms ? "Não" : "Sim" }}</strong
          >?
        </p>
      </div>
    </Dialog>
    <Dialog
      :show="!(!flyingarmsShow || !settings.permissions.Flyingarms)"
      @close="openFlyingarms(false)"
      @confirm="toggleFlyingarms"
      title="Porte de armas"
      :icon="Star"
      confirm-text="Sim"
      :loading="flyingarmsLoading"
    >
      <div class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja alterar o status da licença de aviação de
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ user.Name }}</strong
          >
          para
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ user.Flyingarms ? "Não" : "Sim" }}</strong
          >?
        </p>
      </div>
    </Dialog>
    <Dialog
      :show="
        !!(
          recordShow &&
          record &&
          record.Id &&
          settings.permissions.ClearRecord
        )
      "
      @close="openRecord(false)"
      @confirm="clearRecord"
      :title="
        'Remover ' +
        (record && 'arrest' === record.Type
          ? 'prisão'
          : record && 'fine' === record.Type
            ? 'multa'
            : 'advertência')
      "
      :icon="Document"
      confirm-text="Sim"
      :loading="recordLoading"
    >
      <div v-if="record" class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja remover
          {{
            "arrest" === record.Type
              ? `a prisão de ${formatNumber(record.Arrest || 0)} ${formatServices(record.Arrest || 0)}`
              : "fine" === record.Type
                ? `a multa de ${theme.currency}${formatNumber(record.Fine || 0)}`
                : "a advertência"
          }}
          da data
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ formatDate(record.Date || 0) }}</strong
          >?
        </p>
      </div>
    </Dialog>
    <Dialog
      :show="!(!recordsShow || !settings.permissions.ClearRecord)"
      @close="openRecords(false)"
      @confirm="clearRecords"
      title="Remover todos os registros"
      :icon="Document"
      confirm-text="Sim"
      :loading="recordsLoading"
    >
      <div class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja remover todos os registros de
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ user.Name }}</strong
          >?
        </p>
      </div>
    </Dialog>
  </div>
</template>
