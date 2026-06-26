<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import registerTheme from "@utils/registerTheme";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { notify } from "@stores/notifications";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import fetchNui from "@utils/fetchNui";
import Toasts from "@components/Toasts.vue";
import MenuLink from "@components/MenuLink.vue";
import Home from "@icons/Home.vue";
import Consult from "@icons/Consult.vue";
import Patrol from "@icons/Patrol.vue";
import Operations from "@icons/Operations.vue";
import ArrestRecords from "@icons/ArrestRecords.vue";
import Arrest from "@icons/Arrest.vue";
import Fine from "@icons/Fine.vue";
import Warning from "@icons/Warning.vue";
import PoliceReport from "@icons/PoliceReport.vue";
import InternalAffairs from "@icons/InternalAffairs.vue";
import Wanted from "@icons/Wanted.vue";
import SeizedVehicles from "@icons/SeizedVehicles.vue";
import PenalCode from "@icons/PenalCode.vue";
import Medals from "@icons/Medals.vue";
import Units from "@icons/Units.vue";
import Officers from "@icons/Officers.vue";
import Ranking from "@icons/Ranking.vue";
import Bank from "@icons/Bank.vue";
import Management from "@icons/Management.vue";
import Permissions from "@icons/Permissions.vue";
import Logout from "@icons/Logout.vue";
import Uniform from "@icons/Uniform.vue";
import Chest from "@icons/Chest.vue";

const router = useRouter();
const settings = useSettingsStore();

const avatarError = (e) => {
  e.target.src = "./images/user.svg";
};

useNuiEvent("Open", () => {
  router.push({ name: "Home" });
  settings.requestPlayer();
  settings.display = true;
});

useNuiEvent("User", (passport) => {
  router.push({ name: "Individual", params: { id: passport } });
  settings.display = true;
});

useNuiEvent("Notify", (payload) => {
  const { Title, Message, Type } = payload;
  notify({ type: Type, title: Title, text: Message });
});

useNuiEvent("SeizedVehicle", (payload) => {
  settings.requestPlayer();
  router.push({ name: "SeizedVehiclesCreate" });
  const { Vehicle, Plate, Owner, Location, Image } = payload;
  settings.seizedVehicle.vehicle = Vehicle;
  settings.seizedVehicle.plate = Plate;
  settings.seizedVehicle.passport = Owner.Passport;
  settings.seizedVehicle.name = Owner.Name;
  settings.seizedVehicle.location = Location;
  settings.seizedVehicle.image = Image;
  settings.display = true;
  fetchNui("Avatar", undefined, "mugshot").then((avatar) => {
    if (avatar && typeof avatar === "string") settings.player.Avatar = avatar;
  });
});

useNuiEvent("Close", () => {
  settings.display = false;
});

useKeyboard("Escape", () => {
  if (settings.display) {
    fetchNui("Close");
    settings.display = false;
  }
});

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    currency: { variable: "currency", default: "$" },
    groups: { variable: "groups", default: {} },
  });

  fetchNui("Config").then((config) => {
    if (config) {
      settings.groups = config.Groups;
      settings.maxParticipantsOperation = config.MaxParticipantsOperation;
      settings.operationsLocations = config.OperationsLocations;
      settings.maxReductionFine =
        config.MaxReductionFine > 100 ? 100 : config.MaxReductionFine;
      settings.maxReductionArrest =
        config.MaxReductionArrest > 100 ? 100 : config.MaxReductionArrest;
    }
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="zoom">
      <div v-if="settings.display" class="relative w-[80rem] h-[52rem]">
        <div
          :class="[
            'rounded-[2.25rem] bg-neutral-950 size-full p-7',
            theme.grayscale ? 'shadow-tablet-grayscale' : 'shadow-tablet',
          ]"
        >
          <div
            class="relative rounded-xl ring-2 ring-white/5 size-full flex flex-col overflow-hidden bg-from"
          >
            <div
              class="absolute z-0 top-0 left-0 size-full pointer-events-none opacity-50"
            >
              <div
                :class="[
                  'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle',
                ]"
              ></div>
              <div
                :class="[
                  'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle',
                ]"
              ></div>
              <div
                :class="[
                  'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle',
                ]"
              ></div>
              <div
                :class="[
                  'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle',
                ]"
              ></div>
            </div>
            <div class="flex-1 relative overflow-hidden">
              <router-view v-slot="{ Component }">
                <Transition name="fade">
                  <component
                    :is="Component"
                    class="p-10 absolute top-0 left-0 w-full h-full flex flex-col items-stretch gap-6"
                  />
                </Transition>
              </router-view>
            </div>
            <div
              :class="[
                'h-20 min-h-20 max-h-20 flex items-center gap-4 justify-between px-8 border-t',
                theme.grayscale ? 'border-white/50' : 'border-main/50',
              ]"
            >
              <div class="flex items-center gap-4 overflow-hidden">
                <div class="size-12 min-w-12">
                  <img
                    :src="settings.player.Avatar ?? './images/user.svg'"
                    class="w-full h-full rounded-full object-contain object-center"
                    @error="avatarError"
                  />
                </div>
                <div class="flex flex-col overflow-hidden">
                  <p class="text-sm text-white/50">Olá, seja bem-vindo(a)</p>
                  <p class="font-semibold truncate">{{
                    settings.player.Name
                  }}</p>
                </div>
              </div>
              <div class="flex items-center gap-1">
                <MenuLink :icon="Home" title="Página Inicial" name="Home" />
                <MenuLink :icon="Consult" title="Consultar" name="Consult" />
                <MenuLink
                  v-if="settings.permissions.Patrol.View"
                  :icon="Patrol"
                  title="Patrulhamento"
                  name="Patrol"
                />
                <MenuLink
                  v-if="settings.permissions.Operations.View"
                  :icon="Operations"
                  title="Operações"
                  name="Operations"
                />
                <MenuLink
                  :icon="ArrestRecords"
                  title="Registro de Prisões"
                  name="ArrestRecords"
                />
                <MenuLink
                  v-if="settings.permissions.Arrest"
                  :icon="Arrest"
                  title="Prender"
                  name="Arrest"
                />
                <MenuLink
                  v-if="settings.permissions.Fine"
                  :icon="Fine"
                  title="Multar"
                  name="Fine"
                />
                <MenuLink
                  v-if="settings.permissions.Warning"
                  :icon="Warning"
                  title="Advertência"
                  name="Warning"
                />
                <MenuLink
                  v-if="settings.permissions.PoliceReports.View"
                  :icon="PoliceReport"
                  title="Boletins de Ocorrência"
                  name="PoliceReport"
                />
                <MenuLink
                  v-if="settings.permissions.InternalAffairs.View"
                  :icon="InternalAffairs"
                  title="Corregedoria"
                  name="InternalAffairs"
                />
                <MenuLink
                  v-if="settings.permissions.Wanted.View"
                  :icon="Wanted"
                  title="Procurados"
                  name="Wanted"
                />
                <MenuLink
                  v-if="settings.permissions.SeizedVehicles"
                  :icon="SeizedVehicles"
                  title="Veículos Apreendidos"
                  name="SeizedVehicles"
                />
                <MenuLink
                  :icon="PenalCode"
                  title="Código Penal"
                  name="PenalCode"
                />
                <MenuLink
                  v-if="settings.permissions.Medals.View"
                  :icon="Medals"
                  title="Medalhas"
                  name="Medals"
                />
                <MenuLink
                  v-if="settings.permissions.Units.View"
                  :icon="Units"
                  title="Unidades"
                  name="Units"
                />
                <MenuLink :icon="Officers" title="Oficiais" name="Officers" /><MenuLink
                  v-if="settings.permissions.Presets.View"
                  :icon="Uniform"
                  title="Uniformes"
                  name="Presets"
                />
                <MenuLink :icon="Ranking" title="Ranking" name="Ranking" />
                <MenuLink
                  v-if="settings.permissions.Bank.View"
                  :icon="Bank"
                  title="Banco"
                  name="Bank"
                />
                <MenuLink
                  v-if="settings.permissions.Management.View"
                  :icon="Management"
                  title="Gerenciamento"
                  name="Management"
                />
                <MenuLink
                  v-if="settings.permissions.Webhooks.View"
                  :icon="Chest"
                  title="Registros do Baú"
                  name="Webhooks"
                />
                <MenuLink
                  v-if="settings.player.Level === 1"
                  :icon="Permissions"
                  title="Permissões"
                  name="Permissions"
                />
                <MenuLink
                  as="button"
                  :icon="Logout"
                  title="Sair"
                  :onClick="settings.close"
                />
              </div>
            </div>
            <Toasts />
          </div>
        </div>
        <div
          class="before:absolute before: before:top-1/2 before:left-4 before:rounded-full before:size-1.5 before:-ml-[0.1875rem] before:bg-sensors before:shadow-sensors2 after:absolute after:top-1/2 after:left-3 after:-mt-10 after:bg-white/5 after:rounded-full after:size-2.5 after:shadow-sensors"
        ></div>
        <div
          class="before:absolute before:top-12 before:-left-0.5 before:w-0.5 before:h-8 before:bg-black/50 after:absolute after:-top-0.5 after:left-16 after:w-9 after:h-0.5 after:bg-black/50 after:shadow-btn"
        ></div>
      </div>
    </Transition>
  </div>
</template>
