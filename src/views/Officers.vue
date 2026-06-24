<script setup>
import { ref, computed, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import vTooltip from "@directives/tooltip";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dropdown from "@components/Dropdown.vue";
import Officers from "@icons/Officers.vue";
import Consult from "@icons/Consult.vue";
import ChevronDown from "@icons/ChevronDown.vue";

const settings = useSettingsStore();
const loading = ref(true);
const officers = ref([]);
const units = ref([]);
const search = ref("");
const filterUnit = ref(null);
const filterHierarchy = ref(null);

const selectedUnit = computed(() =>
  units.value.find((u) => u.Value === filterUnit.value),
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

onMounted(() => {
  loading.value = true;
  Promise.all([
    fetchNui("Officers").then((res) => {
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
      :icon="Officers"
      title="Oficiais"
      description="Consulte a tabela detalhada dos oficiais, incluindo nomes, distintivos, medalhas, patentes e unidades de lotação."
    />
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
        <div class="p-3 text-left flex-1">Nome</div>
        <div class="p-3 text-center w-[10%] min-w-[10%]">Medalhas</div>
        <div class="p-3 text-center w-[20%] min-w-[20%]">Patente</div>
        <div class="p-3 text-center w-[10%] min-w-[10%]">Em serviço</div>
        <div class="p-3 text-center w-[15%] min-w-[15%]">Unidades</div>
      </div>
      <Empty v-if="filtered.length <= 0" text="Nenhum oficial encontrado." />
      <div
        v-else
        class="flex-1 flex flex-col gap-1 overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <div
          v-for="(officer, index) in filtered.sort(
            (a, b) => a.Patent - b.Patent || a.Passport - b.Passport,
          )"
          :key="index"
          class="flex items-center w-full odd:bg-white/5 odd:rounded"
        >
          <div class="p-3 text-center w-[12%] min-w-[12%] truncate">
            {{ officer.Passport }}
          </div>
          <div class="p-3 text-left flex-1 truncate">{{ officer.Name }}</div>
          <div
            class="p-3 text-center w-[10%] min-w-[10%] flex items-center justify-center flex-wrap gap-1.5"
          >
            <template v-if="officer.Medals.length <= 0">-</template>
            <template v-else>
              <div v-for="(medal, i) in officer.Medals" :key="i">
                <img
                  :src="medal.Image"
                  loading="lazy"
                  class="size-7 min-w-7 min-h-7 object-contain object-center"
                  v-tooltip="medal.Name"
                />
              </div>
            </template>
          </div>
          <div class="p-3 text-center w-[20%] min-w-[20%] truncate">
            {{ settings.groupData?.Hierarchy?.[officer.Patent - 1] }}
          </div>
          <div
            class="p-3 text-center w-[10%] min-w-[10%] flex items-center justify-center"
          >
            <div
              :class="[
                'size-2 min-w-2 rounded-full',
                officer.Service ? 'bg-green-500' : 'bg-red-500',
              ]"
            ></div>
          </div>
          <div
            class="p-3 text-center w-[15%] min-w-[15%] flex items-center justify-center flex-wrap gap-1.5"
          >
            <p v-if="officer.Units.length <= 0">-</p>
            <template v-else>
              <div
                v-for="(unit, i) in [...officer.Units].sort((a, b) =>
                  a.Name.localeCompare(b.Name),
                )"
                :key="i"
              >
                <img
                  :src="unit.Image"
                  loading="lazy"
                  class="size-7 min-w-7 min-h-7 object-contain object-center"
                  v-tooltip="unit.Name"
                />
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
