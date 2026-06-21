<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import ButtonNew from "@components/ButtonNew.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dropdown from "@components/Dropdown.vue";
import Container from "@components/Container.vue";
import ActionButton from "@components/ActionButton.vue";
import Dialog from "@components/Dialog.vue";
import Operations from "@icons/Operations.vue";
import ChevronDown from "@icons/ChevronDown.vue";
import Archive from "@icons/Archive.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const removing = ref(false);
const selectedId = ref("");
const operations = ref({});
const selectedOperation = computed(
  () => operations.value[selectedId.value] || null,
);
const showDialog = ref(false);
const filterGroup = ref(null);
const filteredOperations = computed(() =>
  filterGroup.value
    ? Object.fromEntries(
        Object.entries(operations.value).filter(
          ([, value]) => value.Group === filterGroup.value,
        ),
      )
    : operations.value,
);

const toggleDialog = (show, id) => {
  if (show) {
    removing.value = false;
    selectedId.value = id || "";
  }
  showDialog.value = show;
};

const destroy = () => {
  if (!removing.value && selectedId.value) {
    removing.value = true;
    fetchNui("DestroyOperation", { Id: selectedId.value })
      .then((res) => {
        if (res && operations.value[selectedId.value])
          delete operations.value[selectedId.value];
      })
      .finally(() => toggleDialog(false));
  }
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Operations.View)
    return router.push({ name: "Home" });
  fetchNui("Operations")
    .then((res) => {
      if (!res || typeof res !== "object" || res === null || Array.isArray(res))
        return;
      const data = {};
      for (const [key, value] of Object.entries(res)) {
        const location =
          typeof value.Location === "number"
            ? settings.operationsLocations[value.Location - 1]
            : null;
        data[key] = {
          Location: value.Location,
          Limit: location ? location.Max : settings.maxParticipantsOperation,
          Radio: value.Radio,
          Creator: value.Creator,
          Escalates: value.Escalates,
          Group: value.Group,
        };
      }
      operations.value = data;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Operations"
      title="Operações"
      description="Monitore e gerencie todas as operações em tempo real, garantindo maior controle e eficiência."
    >
      <template v-if="settings.permissions.Operations.Create" #append>
        <ButtonNew text="Nova operação" to="OperationsCreate" />
      </template>
    </PageTitle>
    <Loading v-if="loading" text="Buscando operações no sistema..." />
    <Empty
      v-else-if="Object.values(operations).length <= 0"
      text="Nenhuma operação ativa."
    />
    <div v-else class="flex-1 flex flex-col overflow-hidden">
      <div class="flex items-center gap-2 mb-4">
        <p class="text-white/50 text-sm whitespace-nowrap">
          Filtrar departamento policial:
        </p>
        <Dropdown>
          <template #trigger="{ isOpen }">
            <Container
              :class="[
                'w-full flex items-center transition py-2 px-4',
                isOpen
                  ? theme.grayscale
                    ? '!ring-white'
                    : '!ring-main'
                  : '',
              ]"
            >
              <p class="flex-1 truncate">{{ filterGroup || "Todas" }}</p>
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
                  filterGroup
                    ? theme.grayscale
                      ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                      : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white'
                    : theme.grayscale
                      ? 'bg-white text-from ring-white'
                      : 'bg-main text-mainText ring-main',
                ]"
                @click="
                  close();
                  filterGroup = null;
                "
              >
                Todas
              </button>
              <button
                v-for="(group, index) in settings.selectGroups"
                :class="[
                  'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 truncate transition',
                  filterGroup === group.Value
                    ? theme.grayscale
                      ? 'bg-white text-from ring-white'
                      : 'bg-main text-mainText ring-main'
                    : theme.grayscale
                      ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                      : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white',
                ]"
                :key="`group-${index}`"
                @click="
                  close();
                  filterGroup = group.Value;
                "
              >
                {{ group.Label }}
              </button>
            </div>
          </template>
        </Dropdown>
      </div>
      <div class="flex items-center w-full text-white/50">
        <div class="p-3 text-center w-[7.5%] min-w-[7.5%]">#</div>
        <div class="p-3 text-left flex-1">Local</div>
        <div class="p-3 text-center w-[15%] min-w-[15%]">Rádio</div>
        <div class="p-3 text-center w-[15%] min-w-[15%]">Capacidade</div>
        <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
      </div>
      <div
        class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <Empty
          v-if="Object.values(filteredOperations).length <= 0"
          text="Nenhuma operação ativa para esse departamento."
        />
        <template v-else>
          <div
            v-for="(operation, key) in filteredOperations"
            class="flex items-center w-full odd:bg-white/5 odd:rounded"
            :key="key"
          >
            <div class="p-3 text-center w-[7.5%] min-w-[7.5%] truncate">
              {{ key }}
            </div>
            <div class="p-3 text-left flex-1 truncate">
              {{
                typeof operation.Location === "number"
                  ? settings.operationsLocations[operation.Location - 1]?.[
                      "Name"
                    ] || "Desconhecido"
                  : operation.Location
              }}
            </div>
            <div class="p-3 text-center w-[15%] min-w-[15%] truncate">
              {{ operation.Radio }}
            </div>
            <div class="p-3 text-center w-[15%] min-w-[15%] truncate">
              {{ operation.Escalates.length }} / {{ operation.Limit }}
            </div>
            <div
              class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
            >
              <ActionButton
                type="show"
                to="OperationsDetails"
                :params="{ id: key }"
              />
              <ActionButton
                v-if="
                  operation.Creator.Passport === settings.player.Passport ||
                  settings.permissions.Operations.Edit
                "
                type="edit"
                to="OperationsEdit"
                :params="{ id: key }"
              />
              <ActionButton
                v-if="
                  operation.Creator.Passport === settings.player.Passport ||
                  settings.permissions.Operations.Delete
                "
                type="destroy"
                tooltip="Encerrar"
                :icon="Archive"
                @click="toggleDialog(true, key)"
              />
            </div>
          </div>
        </template>
      </div>
    </div>
    <Dialog
      :show="
        !(
          !showDialog ||
          !selectedOperation ||
          (selectedOperation.Creator.Passport !== settings.player.Passport &&
            !settings.permissions.Operations.Delete)
        )
      "
      @close="toggleDialog(false)"
      @confirm="destroy"
      title="Encerrar operação"
      :icon="Archive"
      confirm-text="Sim"
      :loading="removing"
    >
      <div
        v-if="selectedOperation"
        class="w-full flex flex-col items-center text-center"
      >
        <p class="text-white/50">
          Você tem certeza que deseja encerrar a ação realizada em
          <strong
            :class="['font-extrabold', theme.grayscale ? 'text-white' : 'text-main']"
            >{{
              typeof selectedOperation.Location === "number"
                ? settings.operationsLocations[
                    selectedOperation.Location - 1
                  ]?.["Name"] || "Local desconhecido"
                : selectedOperation.Location
            }}</strong
          >?
        </p>
      </div>
    </Dialog>
  </div>
</template>
