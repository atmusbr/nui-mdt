<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import imageError from "@utils/imageError";
import vTooltip from "@directives/tooltip";
import Container from "@components/Container.vue";
import ActionButton from "@components/ActionButton.vue";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Eye from "@icons/Eye.vue";
import Info from "@icons/Info.vue";
import Spinner from "@icons/Spinner.vue";
import ChevronDoubleLeft from "@icons/ChevronDoubleLeft.vue";
import ChevronDoubleRight from "@icons/ChevronDoubleRight.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const updating = ref([]);
const operation = ref({
  Image: "",
  Location: 0,
  Limit: 0,
  Radio: 0,
  Creator: { Passport: 0, Name: "" },
  Candidates: [],
  Escalates: [],
});
const id =
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
  "0";

const canApply = computed(
  () =>
    operation.value.Candidates.findIndex(
      (c) => c.Passport === settings.player.Passport,
    ) === -1 &&
    operation.value.Escalates.findIndex(
      (e) => e.Passport === settings.player.Passport,
    ) === -1,
);

const apply = () => {
  fetchNui("EscalatedOperation", {
    Id: id,
    Passport: settings.player.Passport,
    Mode: "Apply",
  }).then((res) => {
    if (!res) return;
    if (
      operation.value.Candidates.findIndex(
        (c) => c.Passport === settings.player.Passport,
      ) === -1
    )
      operation.value.Candidates.push({
        Passport: settings.player.Passport,
        Name: settings.player.Name,
      });
  });
};

const connectRadio = () => {
  fetchNui("RadioConnect", { Frequency: operation.value.Radio }, "hud");
};

const addEscalate = (passport) => {
  let index = updating.value.findIndex((p) => p === passport);
  if (index > -1) return;
  fetchNui("EscalatedOperation", { Id: id, Passport: passport, Mode: "Add" })
    .then((res) => {
      if (!res) return;
      const candidateIndex = operation.value.Candidates.findIndex(
        (c) => c.Passport === passport,
      );
      if (candidateIndex > -1) {
        const candidate = operation.value.Candidates[candidateIndex];
        if (candidate) {
          operation.value.Escalates.push(candidate);
          operation.value.Candidates.splice(candidateIndex, 1);
        }
      }
    })
    .finally(() => {
      index = updating.value.findIndex((p) => p === passport);
      if (index > -1) updating.value.splice(index, 1);
    });
};

const removeEscalate = (passport) => {
  let index = updating.value.findIndex((p) => p === passport);
  if (index > -1) return;
  updating.value.push(passport);
  fetchNui("EscalatedOperation", { Id: id, Passport: passport, Mode: "Remove" })
    .then((res) => {
      if (!res) return;
      const escalateIndex = operation.value.Escalates.findIndex(
        (e) => e.Passport === passport,
      );
      if (escalateIndex > -1) {
        const escalate = operation.value.Escalates[escalateIndex];
        if (escalate) {
          operation.value.Candidates.push(escalate);
          operation.value.Escalates.splice(escalateIndex, 1);
        }
      }
    })
    .finally(() => {
      index = updating.value.findIndex((p) => p === passport);
      if (index > -1) updating.value.splice(index, 1);
    });
};

const fetch = () => {
  loading.value = true;
  fetchNui("GetOperation", { Id: id })
    .then((res) => {
      if (!res) return router.push({ name: "Operations" });
      const location =
        typeof res.Location === "number"
          ? settings.operationsLocations[res.Location - 1]
          : null;
      operation.value = {
        Image: location ? location.Image : "",
        Location: res.Location,
        Limit: location ? location.Max : settings.maxParticipantsOperation,
        Radio: res.Radio,
        Creator: res.Creator,
        Candidates: res.Candidates,
        Escalates: res.Escalates,
      };
    })
    .finally(() => (loading.value = false));
};

onMounted(() => {
  if (!settings.permissions.Operations.View)
    return router.push({ name: "Home" });
  fetch();
  window.addEventListener("message", (event) => {
    if (event.data.Action === "Operation" && route.name === "OperationDetails")
      fetch();
  });
});

onUnmounted(() => {
  window.removeEventListener("message", () => {});
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Eye"
      title="Detalhes da operação"
      description="Consulte informações completas da operação, como local, rádio, participantes, responsável e envolvidos."
      back="Operations"
    />
    <Loading
      v-if="loading"
      text="Buscando do dados da operação no sistema..."
    />
    <template v-else-if="operation.Location">
      <Container class="flex items-center gap-4 p-6">
        <div class="w-36 aspect-[4/3] rounded overflow-hidden">
          <img
            :src="operation.Image"
            @error="imageError"
            class="w-full h-full object-cover object-center"
          />
        </div>
        <div>
          <p class="text-xl font-semibold">
            {{
              typeof operation.Location === "number"
                ? settings.operationsLocations[operation.Location - 1]?.[
                    "Name"
                  ] || "Local desconhecido"
                : operation.Location
            }}
          </p>
          <p>
            <span class="text-white/50">Limite de participantes:</span>
            {{ operation.Limit }}
          </p>
          <p>
            <span class="text-white/50">Responsável:</span>
            {{ operation.Creator.Name }}
          </p>
          <div class="flex items-center gap-2">
            <span class="text-white/50">Rádio:</span>
            {{ operation.Radio }}
            <ActionButton
              type="primary"
              tooltip="Conectar Rádio"
              :icon="Info"
              @click="connectRadio"
            />
          </div>
        </div>
      </Container>
      <div class="flex-1 flex items-stretch gap-6 overflow-hidden">
        <Container class="flex-1 p-6 flex flex-col overflow-hidden">
          <div class="flex items-center justify-between">
            <p class="text-xl font-semibold">Candidatos</p>
            <button
              v-if="canApply"
              :class="[
                'py-1.5 px-3 rounded text-sm transition-colors cursor-pointer',
                theme.grayscale
                  ? 'bg-white text-from hover:bg-neutral-300'
                  : 'bg-main hover:bg-mainHover text-mainText',
              ]"
              @click="apply"
            >
              Candidatar
            </button>
          </div>
          <div class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide">
            <div
              v-for="candidate in [...operation.Candidates].sort(
                (a, b) => a.Passport - b.Passport,
              )"
              class="flex items-center gap-4 justify-between py-2 border-b border-white/10 border-dashed last:border-none last:pb-0"
              :key="`candidate-${candidate.Passport}`"
            >
              <p class="truncate"
                >#{{ candidate.Passport }} - {{ candidate.Name }}</p
              >
              <button
                v-if="operation.Creator.Passport === settings.player.Passport"
                v-tooltip="'Adicionar aos escalados'"
                class="rounded cursor-pointer bg-white/[0.025] ring1 ring-white/5 text-white/50 py-1 px-2 transition-colors hover:bg-white/5 hover:text-white/75 flex items-center justify-center gap-2 disabled:hover:bg-white/[0.025] disabled:hover:text-white/50"
                @click="addEscalate(candidate.Passport)"
                :disabled="updating.includes(candidate.Passport)"
              >
                <Spinner
                  v-if="updating.includes(candidate.Passport)"
                  class="size-4 min-w-4"
                />
                <ChevronDoubleRight v-else class="size-4 min-w-4" />
              </button>
            </div>
          </div>
        </Container>
        <Container class="flex-1 p-6 flex flex-col overflow-hidden">
          <p class="text-xl font-semibold">Escalados</p>
          <div class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide">
            <div
              v-for="escalate in [...operation.Escalates].sort(
                (a, b) => a.Passport - b.Passport,
              )"
              class="flex items-center gap-4 py-2 border-b border-white/10 border-dashed last:border-none last:pb-0"
              :key="`escalated-${escalate.Passport}`"
            >
              <button
                v-if="operation.Creator.Passport === settings.player.Passport"
                v-tooltip="'Remover dos escalados'"
                class="rounded cursor-pointer bg-white/[0.025] ring-1 ring-white/5 text-white/50 py-1 px-2 transition-colors hover:bg-white/5 hover:text-white/75 flex items-center justify-center gap-2"
                @click="removeEscalate(escalate.Passport)"
              >
                <ChevronDoubleLeft class="size-4 min-w-4" />
              </button>
              <p class="truncate"
                >#{{ escalate.Passport }} - {{ escalate.Name }}</p
              >
            </div>
          </div>
        </Container>
      </div>
    </template>
  </div>
</template>
