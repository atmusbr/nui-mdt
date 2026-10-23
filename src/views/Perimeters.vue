<script setup>
import { ref, computed, onMounted } from "vue";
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
import MapsLocation01 from "@icons/MapsLocation01.vue";
import Consult from "@icons/Consult.vue";
import ChevronDown from "@icons/ChevronDown.vue";
import Power from "@/icons/Power.vue";
import PowerOff from "@/icons/PowerOff.vue";

const settings = useSettingsStore();
const loading = ref(true);
const busy = ref(false);
const error = ref("");
const search = ref("");
const filter = ref("active");
const name = ref("");
const radius = ref("100");
const createShow = ref(false);
const selected = ref(null);
const data = ref({ Predefined: [], Custom: [] });

const areas = computed(() => [
  ...data.value.Predefined.map((area) => ({ ...area, Kind: "predefined" })),
  ...data.value.Custom.map((area) => ({ ...area, Kind: "custom", Active: true })),
].filter((area) => {
  const query = search.value.trim().toLocaleLowerCase();
  return (filter.value === "all" || area.Active) && (!query || area.Name.toLocaleLowerCase().includes(query));
}));

async function load() {
  loading.value = true;
  error.value = "";

  try {
    const response = await fetchNui("Perimeters");
    if (!response || !Array.isArray(response.Predefined) || !Array.isArray(response.Custom))
      throw new Error("Não foi possível carregar os perímetros.");

    data.value = response;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function perform(method, payload) {
  if (busy.value) return;
  busy.value = true;

  try {
    if (!await fetchNui(method, payload)) return;

    createShow.value = false;
    selected.value = null;
    await load();
  } finally {
    busy.value = false;
  }
}

function create() {
  const value = name.value.trim();
  const distance = Number(radius.value);
  const validName = value.length >= 3 && value.length <= 80 && !/[<>\x00-\x1f]/.test(value);
  const validDistance = Number.isInteger(distance) && distance >= settings.perimeters.MinRadius && distance <= settings.perimeters.MaxRadius;

  if (!validName || !validDistance) {
    notify({ type: "amarelo", title: "Confira os dados", text: `Informe um nome de 3 a 80 caracteres e um raio inteiro de ${settings.perimeters.MinRadius} a ${settings.perimeters.MaxRadius} metros.` });
    return;
  }

  perform("CreatePerimeter", { Name: value, Distance: distance });
}

function confirm() {
  if (!selected.value) return;
  if (selected.value.Kind === "custom") {
    perform("RemovePerimeter", { Id: selected.value.Id });
  } else {
    perform("SetPredefinedPerimeter", { Id: selected.value.Id, Active: !selected.value.Active });
  }
}

onMounted(() => {
  if (settings.permissions.Perimeters.View) load();
});
</script>

<template>
  <div>
    <PageTitle :icon="MapsLocation01" title="Perímetros" description="Consulte e gerencie as áreas de circulação restrita.">
      <template #append>
        <ButtonNew v-if="settings.permissions.Perimeters.Create" text="Novo perímetro" :disabled="busy || loading || !!error" @click="name = ''; radius = '100'; createShow = true" />
      </template>
    </PageTitle>
    <p v-if="!settings.permissions.Perimeters.View" class="text-white/50">Você não possui permissão para consultar perímetros.</p>
    <Loading v-else-if="loading" text="Buscando perímetros no sistema..." />
    <div v-else-if="error" class="flex flex-col items-start gap-4 text-white/60">
      <p>{{ error }}</p>
      <button class="rounded-lg bg-white/10 px-4 py-2" @click="load">Tentar novamente</button>
    </div>
    <div v-else class="flex-1 flex flex-col overflow-hidden">
      <div class="flex items-center gap-4 mb-4">
        <div class="relative flex-1">
          <Consult class="absolute top-1/2 right-4 -translate-y-1/2 size-4 text-white/50 pointer-events-none" />
          <input v-model="search" type="text" placeholder="Pesquisar por nome..." :class="['relative z-10 w-full bg-white/[0.025] ring-1 ring-white/5 rounded-md py-2 pl-4 pr-12 transition', theme.grayscale ? 'focus:ring-white' : 'focus:ring-main']" />
        </div>
        <div class="w-48 shrink-0">
          <Dropdown>
            <template #trigger="{ isOpen }">
              <Container :class="['w-full flex items-center transition py-2 px-4', isOpen ? (theme.grayscale ? '!ring-white' : '!ring-main') : '']">
                <p class="flex-1 truncate">{{ filter === "active" ? "Ativas" : "Todas" }}</p>
                <ChevronDown class="text-white/50 size-4 min-w-4" />
              </Container>
            </template>
            <template #content="{ close }">
              <div class="bg-from ring-1 p-2 ring-white/5 after:absolute after:top-0 after:left-0 after:w-full after:h-full after:bg-white/[0.025] after:z-0 space-y-0.5 rounded-lg mt-1 overflow-hidden">
                <button v-for="option in [{ Value: 'active', Label: 'Ativas' }, { Value: 'all', Label: 'Todas' }]" :key="option.Value" :class="['relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 transition', filter === option.Value ? (theme.grayscale ? 'bg-white text-from ring-white' : 'bg-main text-mainText ring-main') : (theme.grayscale ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white' : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white')]" @click="close(); filter = option.Value">
                {{ option.Label }}
                </button>
              </div>
            </template>
          </Dropdown>
        </div>
      </div>
      <div class="flex items-center w-full text-white/50">
        <div class="p-3 text-left flex-1">Perímetro</div>
        <div class="p-3 text-left w-[22%] min-w-[22%]">Tipo</div>
        <div class="p-3 text-center w-[15%] min-w-[15%]">Status</div>
        <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
      </div>
      <Empty v-if="!areas.length" :text="search ? 'Nenhum perímetro corresponde à busca.' : 'Nenhum perímetro encontrado.'" />
      <div v-else class="flex-1 flex flex-col gap-1 overflow-hidden overflow-y-auto scrollbar-hide">
        <div v-for="area in areas" :key="`${area.Kind}-${area.Id}`" class="flex items-center w-full odd:bg-white/5 odd:rounded">
          <div class="p-3 text-left flex-1 min-w-0 flex items-center gap-3">
            <MapsLocation01 :class="['size-5 shrink-0', area.Active ? (theme.grayscale ? 'text-white' : 'text-main') : 'text-white/25']" />
            <div class="min-w-0">
              <p class="truncate">{{ area.Name }}</p>
              <p v-if="area.Officer" class="truncate text-xs text-white/40">Responsável: {{ area.Officer }}</p>
            </div>
          </div>
          <div class="p-3 text-left w-[22%] min-w-[22%] truncate text-white/50">{{ area.Kind === "custom" ? `Personalizado · ${area.Distance} m` : "Área predefinida" }}</div>
          <div class="p-3 text-center w-[15%] min-w-[15%] truncate text-white/50">{{ area.Active ? "Restrito" : "Liberado" }}</div>
          <div class="p-3 text-center w-[15%] min-w-[15%] flex items-center justify-center gap-1.5">
            <ActionButton v-if="area.Active ? settings.permissions.Perimeters.Delete : settings.permissions.Perimeters.Create" :type="area.Active ? 'destroy' : 'edit'" :tooltip="area.Active ? 'Encerrar' : 'Ativar'" :disabled="busy" :icon="area.Active ? PowerOff : Power" @click="selected = area" />
          </div>
        </div>
      </div>
    </div>
    <Dialog :show="createShow && settings.display" :icon="MapsLocation01" title="Novo perímetro" confirm-text="Criar perímetro" :loading="busy" @close="createShow = false" @confirm="create">
      <div class="space-y-4">
        <p class="text-sm text-white/50">O centro será a sua posição atual no jogo. A criação envia um aviso à cidade.</p>
        <Input v-model="name" label="Nome do perímetro" placeholder="Ex.: Ocorrência na Praça" :max="80" :disabled="busy" />
        <Input v-model="radius" label="Raio em metros" :placeholder="`${settings.perimeters.MinRadius} a ${settings.perimeters.MaxRadius} metros`" number :max="4" :disabled="busy" />
      </div>
    </Dialog>
    <Dialog :show="!!selected && settings.display" :icon="MapsLocation01" :title="selected?.Active ? 'Encerrar perímetro' : 'Ativar perímetro'" :confirm-text="selected?.Active ? 'Encerrar e liberar área' : 'Ativar restrição'" :loading="busy" @close="selected = null" @confirm="confirm">
      <p class="text-white/60 break-words">{{ selected?.Active ? 'Liberar a circulação em' : 'Restringir a circulação em' }} <b class="text-white">{{ selected?.Name }}</b>? Todos os jogadores receberão um comunicado.</p>
    </Dialog>
  </div>
</template>
