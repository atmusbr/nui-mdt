<script setup>
import { ref, watch } from "vue";
import { useDebounceFn } from "@vueuse/core";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import ActionButton from "@components/ActionButton.vue";
import Consult from "@icons/Consult.vue";

const settings = useSettingsStore();
const users = ref([]);
const loading = ref(false);
const query = ref("");

const debouncedSearch = useDebounceFn(async (value) => {
  loading.value = true;
  if (!value) {
    users.value = [];
    loading.value = false;
    return;
  }
  const result = await settings.searchUser(value);
  users.value = result;
  loading.value = false;
}, 250);

watch(query, (value) => {
  debouncedSearch(value);
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Consult"
      title="Consultar"
      description="Acesse fichas criminais, verifique antecedentes e agilize investigações com eficiência e segurança."
    />
    <div class="flex-1 flex flex-col overflow-hidden">
      <div class="relative mb-6">
        <input
          :class="[
            'rounded-md bg-white/[0.025] ring-1 ring-white/5 w-full py-2 pr-4 pl-10 placeholder:text-white/50 transition',
            theme.grayscale ? 'focus:ring-white' : 'focus:ring-main',
          ]"
          placeholder="Nome ou Passaporte..."
          v-model="query"
        />
        <Consult
          class="size-4 absolute top-1/2 left-4 -translate-y-1/2 pointer-events-none text-white/50"
        />
      </div>
      <div v-if="query" class="flex-1 flex flex-col overflow-hidden">
        <Loading v-if="loading" text="Procurando fichas no sistema..." />
        <Empty
          v-else-if="users.length === 0"
          text="Nenhuma ficha encontrada."
        />
        <template v-else>
          <div class="flex items-center w-full text-white/50">
            <div class="p-3 text-center w-[15%] min-w-[15%]">Passaporte</div>
            <div class="p-3 text-left flex-1">Nome</div>
            <div class="p-3 text-center w-[20%] min-w-[20%]">Procurado</div>
            <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
          </div>
          <div
            class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
          >
            <div
              v-for="user in users"
              :key="user.Passport"
              class="flex items-center w-full odd:bg-white/5 odd:rounded"
            >
              <div class="p-3 text-center w-[15%] min-w-[15%] truncate">
                {{ user.Passport }}
              </div>
              <div class="p-3 text-left flex-1 truncate">{{ user.Name }}</div>
              <div class="p-3 text-center w-[20%] min-w-[20%] truncate">
                {{ user.Wanted ? "Sim" : "Não" }}
              </div>
              <div
                class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
              >
                <ActionButton
                  to="Individual"
                  :params="{ id: user.Passport }"
                  type="show"
                />
              </div>
            </div>
          </div>
        </template>
      </div>
      <div
        v-else
        class="size-full flex flex-col items-center justify-center gap-4 text-white/50"
      >
        <Consult class="size-10" />
        <p>Digite um nome ou passaporte para buscar.</p>
      </div>
    </div>
  </div>
</template>
