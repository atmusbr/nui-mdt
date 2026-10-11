<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { notify } from "@stores/notifications";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import ButtonNew from "@components/ButtonNew.vue";
import ActionButton from "@components/ActionButton.vue";
import Dropdown from "@components/Dropdown.vue";
import Input from "@components/Input.vue";
import Management from "@icons/Management.vue";
import Consult from "@icons/Consult.vue";
import ChevronDown from "@icons/ChevronDown.vue";
import Plus from "@icons/Plus.vue";
import Close from "@icons/Close.vue";
import ArrowUp from "@icons/ArrowUp.vue";
import ArrowDown from "@icons/ArrowDown.vue";
import Refresh from "@icons/Refresh.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const inviting = ref(false);
const dismissing = ref(false);
const hierarchyLoading = ref(false);
const serviceLoading = ref(false);
const selectedPassport = ref(null);
const officers = ref([]);
const inviteShow = ref(false);
const search = ref("");
const units = ref([]);
const filterUnit = ref(null);
const filterHierarchy = ref(null);

const selectedUnit = computed(() =>
  units.value.find((u) => u.Value === filterUnit.value),
);
const selectedOfficer = computed(() =>
  officers.value.find((o) => o.Passport === selectedPassport.value),
);

const filtered = computed(() =>
  officers.value.filter((officer) => {
    const q = search.value.toLowerCase();
    const matchesSearch =
      !search.value ||
      officer.Name.toLowerCase().includes(q) ||
      officer.Passport.toString().includes(search.value);
    const matchesUnit =
      !filterUnit.value ||
      officer.Units.find((u) => u.Id === selectedUnit.value?.Value);
    const matchesHierarchy =
      !filterHierarchy.value ||
      settings.groupData?.Hierarchy?.[officer.Patent - 1] ===
        filterHierarchy.value;
    return matchesSearch && matchesUnit && matchesHierarchy;
  }),
);

const canDemote = (passport, patent) =>
  settings.permissions.Management.Edit &&
  settings.player.Passport != passport &&
  settings.player.Level < patent &&
  patent < (settings.groupData?.Hierarchy || []).length;

const canDismiss = (passport, patent) =>
  settings.permissions.Management.Dismiss &&
  settings.player.Passport != passport &&
  patent > settings.player.Level;

const canRemoveService = (passport) =>
  settings.permissions.Management.RemoveService &&
  settings.player.Passport != passport;

const inviteInputRef = ref(null);
const invitePassport = ref("");
const openInvite = (show) => {
  if (show) {
    if (settings.group.Max <= officers.value.length)
      return void notify({
        type: "amarelo",
        title: "Atenção",
        text: "Limite de oficiais atingido.",
      });
    inviting.value = false;
    invitePassport.value = "";
    setTimeout(() => inviteInputRef.value?.focus?.(), 100);
  }
  inviteShow.value = show;
};
const invite = () => {
  if (!inviting.value && invitePassport.value) {
    inviting.value = true;
    fetchNui("CreateOfficer", {
      Passport: parseInt(invitePassport.value),
    }).finally(() => openInvite(false));
  }
};

const dismissShow = ref(false);
const openDismiss = (show, passport) => {
  if (show) {
    dismissing.value = false;
    selectedPassport.value = passport || null;
  }
  dismissShow.value = show;
};
const dismiss = () => {
  if (!dismissing.value && selectedPassport.value) {
    dismissing.value = true;
    fetchNui("DismissOfficer", { Passport: selectedPassport.value })
      .then((res) => {
        if (!res) return;
        const i = officers.value.findIndex(
          (o) => o.Passport === selectedPassport.value,
        );
        if (i > -1) officers.value.splice(i, 1);
      })
      .finally(() => openDismiss(false));
  }
};

const serviceShow = ref(false);
const openService = (show, passport) => {
  if (show) {
    serviceLoading.value = false;
    selectedPassport.value = passport || null;
  }
  serviceShow.value = show;
};
const removeService = () => {
  if (serviceLoading.value || !selectedPassport.value) return;
  serviceLoading.value = true;
  fetchNui("RemoveService", { Passport: selectedPassport.value })
    .then((res) => {
      if (!res) return;
      const officer = officers.value.find(
        (o) => o.Passport === selectedPassport.value,
      );
      if (officer) officer.Service = false;
    })
    .finally(() => openService(false));
};

const changeHierarchy = (passport, mode) => {
  if (hierarchyLoading.value) return;
  hierarchyLoading.value = true;
  fetchNui("HierarchyOfficer", { Passport: passport, Mode: mode })
    .then((res) => {
      if (!res) return;
      const officer = officers.value.find((o) => o.Passport === passport);
      if (officer) "Promote" === mode ? officer.Patent-- : officer.Patent++;
    })
    .finally(() => (hierarchyLoading.value = false));
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Management.View)
    return router.push({ name: "Home" });
  Promise.all([
    fetchNui("Officers", { Management: true }).then((res) => {
      if (res) officers.value = res;
    }),
    fetchNui("Units", { Select: true }).then((res) => {
      if (res) units.value = res || [];
    }),
  ]).finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Management"
      title="Gerenciamento"
      description="Consulte e gerencie a lista de oficiais da corporação."
    >
      <template #append>
        <div class="flex items-center gap-2">
          <Container class="py-1.5 px-3 text-sm whitespace-nowrap">
            {{ officers.length }}
            <span class="text-white/50"> / {{ settings.group.Max }}</span>
          </Container>
          <ButtonNew
            v-if="settings.permissions.Management.Create"
            text="Novo oficial"
            @click="openInvite(true)"
          />
        </div>
      </template>
    </PageTitle>
    <Loading v-if="loading" text="Buscando oficiais no sistema..." />
    <Empty v-else-if="officers.length <= 0" text="Nenhum oficial encontrado." />
    <div v-else class="flex-1 flex flex-col overflow-hidden">
      <div class="flex items-center gap-4 mb-4">
        <div class="relative flex-1">
          <Consult
            class="absolute top-1/2 right-4 -translate-y-1/2 size-4 text-white/50 pointer-events-none"
          />
          <input
            type="text"
            :class="[
              'relative z-10 w-full bg-white/[0.025] ring-1 ring-white/5 rounded-md py-2 pl-4 pr-12 transition',
              theme.grayscale ? 'focus:ring-white' : 'focus:ring-main',
            ]"
            placeholder="Pesquisar por nome ou passaporte..."
            v-model="search"
          />
        </div>
        <div class="flex items-center gap-2">
          <p class="text-white/50 text-sm whitespace-nowrap"
            >Filtrar unidades:</p
          >
          <Dropdown>
            <template #trigger="{ isOpen }">
              <Container
                :class="[
                  'w-52 flex items-center transition py-2 px-4',
                  isOpen
                    ? theme.grayscale
                      ? '!ring-white'
                      : '!ring-main'
                    : '',
                ]"
              >
                <p class="flex-1 truncate">{{
                  selectedUnit?.Label || "Todas"
                }}</p>
                <ChevronDown class="text-white/50 size-4 min-w-4" />
              </Container>
            </template>
            <template #content="{ close }">
              <div
                class="bg-from ring-1 p-2 ring-white/5 after:absolute after:top-0 after:left-0 after:w-full after:h-full after:bg-white/[0.025] after:z-0 space-y-0.5 rounded-lg mt-1 max-h-64 overflow-hidden overflow-y-auto scrollbar-hide"
              >
                <button
                  :class="[
                    'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 transition',
                    filterUnit
                      ? theme.grayscale
                        ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                        : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white'
                      : theme.grayscale
                        ? 'bg-white text-from ring-white'
                        : 'bg-main text-mainText ring-main',
                  ]"
                  @click="
                    () => {
                      close();
                      filterUnit = null;
                    }
                  "
                >
                  Todas
                </button>
                <button
                  v-for="(unit, index) in units"
                  :key="`unit-${index}`"
                  :class="[
                    'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 truncate transition',
                    filterUnit === unit.Value
                      ? theme.grayscale
                        ? 'bg-white text-from ring-white'
                        : 'bg-main text-mainText ring-main'
                      : theme.grayscale
                        ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                        : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white',
                  ]"
                  @click="
                    () => {
                      close();
                      filterUnit = unit.Value;
                    }
                  "
                >
                  {{ unit.Label }}
                </button>
              </div>
            </template>
          </Dropdown>
        </div>
        <div class="flex items-center gap-2">
          <p class="text-white/50 text-sm whitespace-nowrap"
            >Filtrar patentes:</p
          >
          <Dropdown>
            <template #trigger="{ isOpen }">
              <Container
                :class="[
                  'w-52 flex items-center transition py-2 px-4',
                  isOpen
                    ? theme.grayscale
                      ? '!ring-white'
                      : '!ring-main'
                    : '',
                ]"
              >
                <p class="flex-1 truncate">{{ filterHierarchy || "Todos" }}</p>
                <ChevronDown class="text-white/50 size-4 min-w-4" />
              </Container>
            </template>
            <template #content="{ close }">
              <div
                class="bg-from ring-1 p-2 ring-white/5 after:absolute after:top-0 after:left-0 after:w-full after:h-full after:bg-white/[0.025] after:z-0 space-y-0.5 rounded-lg mt-1 max-h-64 overflow-hidden overflow-y-auto scrollbar-hide"
              >
                <button
                  :class="[
                    'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 transition',
                    filterHierarchy
                      ? theme.grayscale
                        ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                        : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white'
                      : theme.grayscale
                        ? 'bg-white text-from ring-white'
                        : 'bg-main text-mainText ring-main',
                  ]"
                  @click="
                    () => {
                      close();
                      filterHierarchy = null;
                    }
                  "
                >
                  Todos
                </button>
                <button
                  v-for="(hierarchy, index) in settings.groupData?.Hierarchy ??
                  []"
                  :key="`hierarchy-${index}`"
                  :class="[
                    'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 truncate transition',
                    filterHierarchy === hierarchy
                      ? theme.grayscale
                        ? 'bg-white text-from ring-white'
                        : 'bg-main text-mainText ring-main'
                      : theme.grayscale
                        ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                        : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white',
                  ]"
                  @click="
                    () => {
                      close();
                      filterHierarchy = hierarchy;
                    }
                  "
                >
                  {{ hierarchy }}
                </button>
              </div>
            </template>
          </Dropdown>
        </div>
      </div>
      <div class="flex items-center w-full text-white/50">
        <div class="p-3 text-center w-[12%] min-w-[12%]">Passaporte</div>
        <div class="p-3 text-left w-[28%] min-w-[28%]">Nome</div>
        <div class="p-3 text-center w-[23%] min-w-[23%]">Patente</div>
        <div class="p-3 text-center w-[20%] min-w-[20%]">Atividade</div>
        <div class="p-3 text-center w-[17%] min-w-[17%]">Ações</div>
      </div>
      <Empty v-if="filtered.length <= 0" text="Nenhum oficial encontrado." />
      <div
        v-else
        class="flex-1 flex flex-col gap-1 overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <div
          v-for="officer in filtered.sort(
            (a, b) => a.Patent - b.Patent || a.Passport - b.Passport,
          )"
          :key="`officer-${officer.Passport}`"
          class="flex items-center w-full odd:bg-white/5 odd:rounded"
        >
          <div class="p-3 text-center w-[12%] min-w-[12%] truncate">
            {{ officer.Passport }}
          </div>
          <div class="p-3 text-left w-[28%] min-w-[28%] truncate">
            {{ officer.Name }}
          </div>
          <div class="p-3 text-center w-[23%] min-w-[23%] truncate">
            {{ settings.groupData?.Hierarchy?.[officer.Patent - 1] }}
          </div>
          <div
            class="p-3 text-center w-[20%] min-w-[20%] truncate text-white/75"
          >
            {{ officer.Status }}
          </div>
          <div
            class="p-3 text-center w-[17%] min-w-[17%] flex items-center justify-center gap-1.5"
          >
            <ActionButton
              :class="[
                officer.Service && canRemoveService(officer.Passport)
                  ? 'cursor-pointer'
                  : 'cursor-default',
              ]"
              :tooltip="
                !officer.Service
                  ? 'Fora de serviço'
                  : canRemoveService(officer.Passport)
                    ? 'Remover de serviço'
                    : 'Em serviço'
              "
              :type="
                !officer.Service
                  ? 'destroy'
                  : canRemoveService(officer.Passport)
                    ? 'secondary'
                    : 'edit'
              "
              :icon="Refresh"
              @click="
                officer.Service && canRemoveService(officer.Passport)
                  ? openService(true, officer.Passport)
                  : null
              "
            />
            <ActionButton
              tooltip="Promover"
              type="edit"
              :icon="ArrowUp"
              @click="changeHierarchy(officer.Passport, 'Promote')"
              :disabled="
                !(
                  settings.permissions.Management.Edit &&
                  settings.player.Passport != officer.Passport &&
                  officer.Patent > settings.player.Level + 1
                )
              "
            />
            <ActionButton
              tooltip="Rebaixar"
              type="show"
              :icon="ArrowDown"
              @click="changeHierarchy(officer.Passport, 'Demote')"
              :disabled="!canDemote(officer.Passport, officer.Patent)"
            />
            <ActionButton
              tooltip="Demitir"
              type="destroy"
              :icon="Close"
              @click="openDismiss(true, officer.Passport)"
              :disabled="!canDismiss(officer.Passport, officer.Patent)"
            />
          </div>
        </div>
      </div>
    </div>
    <Dialog
      :show="inviteShow"
      @close="openInvite(false)"
      @confirm="invite"
      title="Novo oficial"
      :icon="Plus"
      confirm-text="Confirmar"
      :loading="inviting"
    >
      <Input
        ref="inviteInputRef"
        label="Passaporte"
        placeholder="Digite o passaporte"
        v-model="invitePassport"
        number
        :disabled="inviting"
      />
    </Dialog>
    <Dialog
      :show="!(!dismissShow || !selectedOfficer)"
      @close="openDismiss(false)"
      @confirm="dismiss"
      title="Demitir oficial"
      :icon="Close"
      confirm-text="Sim"
      :loading="dismissing"
    >
      <div
        v-if="selectedOfficer"
        class="w-full flex flex-col items-center text-center"
      >
        <p class="text-white/50">
          Você tem certeza que deseja demitir
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ selectedOfficer.Name }}</strong
          >?
        </p>
      </div>
    </Dialog>
    <Dialog
      :show="serviceShow && !!selectedOfficer"
      @close="openService(false)"
      @confirm="removeService"
      title="Remover do serviço"
      :icon="Refresh"
      confirm-text="Sim"
      :loading="serviceLoading"
    >
      <div v-if="selectedOfficer" class="w-full text-center">
        <p class="text-white/50">
          Você tem certeza que deseja remover
          <strong :class="['font-extrabold', theme.grayscale ? 'text-white' : 'text-main']">{{ selectedOfficer.Name }}</strong>
          do serviço?
        </p>
      </div>
    </Dialog>
  </div>
</template>
