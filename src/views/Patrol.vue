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
import Dropdown from "@components/Dropdown.vue";
import Container from "@components/Container.vue";
import Patrol from "@icons/Patrol.vue";
import ChevronDown from "@icons/ChevronDown.vue";
import Trash from "@icons/Trash.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const deleting = ref(false);
const selectedId = ref("");
const patrols = ref({});
const deleteShow = ref(false);
const filterGroup = ref(null);

const filtered = computed(() =>
  filterGroup.value
    ? Object.fromEntries(
        Object.entries(patrols.value).filter(
          ([, item]) => item.Group === filterGroup.value,
        ),
      )
    : patrols.value,
);

const openDelete = (show, id) => {
  if (show) {
    deleting.value = false;
    selectedId.value = id || "";
  }
  deleteShow.value = show;
};

const destroy = () => {
  if (!deleting.value && selectedId.value) {
    deleting.value = true;
    fetchNui("DestroyPatrol", { Id: selectedId.value })
      .then((res) => {
        if (res && patrols.value[selectedId.value])
          delete patrols.value[selectedId.value];
      })
      .finally(() => openDelete(false));
  }
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Patrol.View) return router.push({ name: "Home" });
  fetchNui("Patrol")
    .then((res) => {
      if (!res || "object" != typeof res || null === res || Array.isArray(res))
        return;
      const map = {};
      for (const [id, item] of Object.entries(res))
        map[id] = {
          Car: item.Car,
          Unit: item.Unit,
          Officers: [
            item.Creator,
            ...item.Officers.filter(
              (officer) => officer.Passport !== item.Creator.Passport,
            ),
          ],
          Creator: item.Creator,
          Group: item.Group,
        };
      patrols.value = map;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Patrol"
      title="Patrulhamento"
      description="Monitore e gerencie todas as unidades de patrulhamento, garantindo maior controle e eficiência nas operações."
    >
      <template v-if="settings.permissions.Patrol.Create" #append>
        <ButtonNew text="Nova patrulha" to="PatrolCreate" />
      </template>
    </PageTitle>
    <Loading v-if="loading" text="Buscando patrulhas no sistema..." />
    <Empty
      v-else-if="Object.values(patrols).length <= 0"
      text="Nenhum patrulhamento ativo."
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
                isOpen ? (theme.grayscale ? '!ring-white' : '!ring-main') : '',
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
                  () => {
                    close();
                    filterGroup = null;
                  }
                "
              >
                Todas
              </button>
              <button
                v-for="(group, index) in settings.selectGroups"
                :key="`group-${index}`"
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
                @click="
                  () => {
                    close();
                    filterGroup = group.Value;
                  }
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
        <div class="p-3 text-center w-[22.5%] min-w-[22.5%]">Viatura</div>
        <div class="p-3 text-center w-[15%] min-w-[15%]">Unidade</div>
        <div class="p-3 text-center flex-1">Oficiais</div>
        <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
      </div>
      <div
        class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <Empty
          v-if="Object.values(filtered).length <= 0"
          text="Nenhuma operação ativa para esse departamento."
        />
        <template v-else>
          <div
            v-for="(item, id) in filtered"
            :key="id"
            class="flex items-center w-full odd:bg-white/5 odd:rounded"
          >
            <div class="p-3 text-center w-[7.5%] min-w-[7.5%] truncate">
              {{ id }}
            </div>
            <div class="p-3 text-center w-[22.5%] min-w-[22.5%] truncate">
              {{ item.Car }}
            </div>
            <div class="p-3 text-center w-[15%] min-w-[15%] truncate">
              {{ item.Unit.Label }}
            </div>
            <div class="p-3 text-center flex-1 truncate">
              {{ item.Officers.map((officer) => officer.Name).join(", ") }}
            </div>
            <div
              class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
            >
              <template
                v-if="
                  item.Creator.Passport === settings.player.Passport ||
                  settings.permissions.Patrol.Edit ||
                  settings.permissions.Patrol.Delete
                "
              >
                <ActionButton
                  v-if="
                    item.Creator.Passport === settings.player.Passport ||
                    settings.permissions.Patrol.Edit
                  "
                  type="edit"
                  to="PatrolEdit"
                  :params="{ id }"
                />
                <ActionButton
                  v-if="
                    item.Creator.Passport === settings.player.Passport ||
                    settings.permissions.Patrol.Delete
                  "
                  type="destroy"
                  tooltip="Excluir"
                  @click="openDelete(true, id)"
                />
              </template>
              <p v-else>-</p>
            </div>
          </div>
        </template>
      </div>
    </div>
    <Dialog
      :show="deleteShow"
      @close="openDelete(false)"
      @confirm="destroy"
      title="Excluir patrulha"
      :icon="Trash"
      confirm-text="Sim"
      :loading="deleting"
    >
      <div class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja excluir a patrulha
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
