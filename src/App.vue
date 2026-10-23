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
import MapsLocation01 from "@icons/MapsLocation01.vue";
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
import Scribble from "@icons/Scribble.vue";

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
      settings.maxParticipantsOperation = config.Operations?.MaxParticipants || 0;
      settings.operationsLocations = config.Operations?.Locations || [];
      settings.perimeters = config.Perimeters || settings.perimeters;
      settings.maxReductionFine =
        config.MaxReductionFine > 100 ? 100 : config.MaxReductionFine;
      settings.maxReductionArrest =
        config.MaxReductionArrest > 100 ? 100 : config.MaxReductionArrest;
    }
  });
});
</script>

<template>
  <div class="relative flex size-full items-center justify-center">
    <Transition name="fade">
      <div v-if="settings.display" class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none">
        <div class="opacity-50">
          <Scribble :class="[
            'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
            theme.grayscale ? 'text-white' : 'text-main',
          ]" />
          <div :class="[
            'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
          <Scribble :class="[
            'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
            theme.grayscale ? 'text-white opacity-50' : 'text-main',
          ]" />
          <div :class="[
            'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
          <Scribble :class="[
            'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
            theme.grayscale ? 'text-white' : 'text-main',
          ]" />
          <div :class="[
            'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
          <Scribble :class="[
            'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
            theme.grayscale ? 'text-white opacity-50' : 'text-main',
          ]" />
          <div :class="[
            'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
        </div>
      </div>
    </Transition>

    <Transition name="zoom">
      <div v-if="settings.display"
        class="relative z-10 flex h-[51rem] w-[87rem] items-stretch gap-10 rounded-2xl bg-from/90 p-10 ring-1 ring-white/10">
        <aside class="relative z-10 flex w-64 min-w-64 flex-col gap-4">
          <div class="flex items-center gap-4 px-1">
            <div
              :class="['flex size-11 min-w-11 items-center justify-center rounded-lg ring-1', theme.grayscale ? 'bg-white/10 text-white ring-white/20' : 'bg-main/15 text-main ring-main/30']">
              <Home class="size-5" />
            </div>
            <div class="min-w-0">
              <p class="truncate text-lg font-bold text-white">MDT</p>
              <p class="truncate text-xs font-semibold uppercase text-white/35">GESTÃO OPERACIONAL</p>
            </div>
          </div>
          <nav class="flex-1 space-y-1.5 overflow-y-auto scrollbar-hide">
            <p class="px-3 pt-2 text-[0.65rem] font-bold uppercase tracking-widest text-white/30">Visão geral</p>
            <MenuLink show-label :icon="Home" title="Página Inicial" name="Home" />
            <MenuLink show-label :icon="Consult" title="Consultar" name="Consult" />
            <MenuLink v-if="settings.permissions.Patrol.View" show-label :icon="Patrol" title="Patrulhamento"
              name="Patrol" />
            <MenuLink v-if="settings.permissions.Operations.View" show-label :icon="Operations" title="Operações"
              name="Operations" />
            <MenuLink v-if="settings.permissions.Perimeters.View" show-label :icon="MapsLocation01" title="Perímetros" name="Perimeters" />
            <MenuLink show-label :icon="ArrestRecords" title="Registro de Prisões" name="ArrestRecords" />
            <p class="px-3 pt-4 text-[0.65rem] font-bold uppercase tracking-widest text-white/30">Operações</p>
            <MenuLink v-if="settings.permissions.Arrest" show-label :icon="Arrest" title="Prender" name="Arrest" />
            <MenuLink v-if="settings.permissions.Fine" show-label :icon="Fine" title="Multar" name="Fine" />
            <MenuLink v-if="settings.permissions.Warning" show-label :icon="Warning" title="Advertência"
              name="Warning" />
            <MenuLink v-if="settings.permissions.PoliceReports.View" show-label :icon="PoliceReport"
              title="Boletins de Ocorrência" name="PoliceReport" />
            <MenuLink v-if="settings.permissions.InternalAffairs.View" show-label :icon="InternalAffairs"
              title="Corregedoria" name="InternalAffairs" />
            <MenuLink v-if="settings.permissions.Wanted.View" show-label :icon="Wanted" title="Procurados"
              name="Wanted" />
            <MenuLink v-if="settings.permissions.SeizedVehicles" show-label :icon="SeizedVehicles"
              title="Veículos Apreendidos" name="SeizedVehicles" />
            <MenuLink show-label :icon="PenalCode" title="Código Penal" name="PenalCode" />
            <p class="px-3 pt-4 text-[0.65rem] font-bold uppercase tracking-widest text-white/30">Organização</p>
            <MenuLink v-if="settings.permissions.Medals.View" show-label :icon="Medals" title="Medalhas"
              name="Medals" />
            <MenuLink v-if="settings.permissions.Units.View" show-label :icon="Units" title="Unidades" name="Units" />
            <MenuLink show-label :icon="Officers" title="Oficiais" name="Officers" />
            <MenuLink v-if="settings.permissions.Presets.View" show-label :icon="Uniform" title="Uniformes"
              name="Presets" />
            <MenuLink show-label :icon="Ranking" title="Ranking" name="Ranking" />
            <MenuLink v-if="settings.permissions.Bank.View" show-label :icon="Bank" title="Banco" name="Bank" />
            <MenuLink v-if="settings.permissions.Management.View" show-label :icon="Management" title="Gerenciamento"
              name="Management" />
            <MenuLink v-if="settings.permissions.Webhooks.View" show-label :icon="Chest" title="Registros do Baú"
              name="Webhooks" />
            <MenuLink v-if="settings.player.Level === 1" show-label :icon="Permissions" title="Permissões"
              name="Permissions" />
          </nav>
          <div class="flex items-center gap-3 border-t border-white/10 pt-4">
            <div class="size-11 shrink-0"><img :src="settings.player.Avatar ?? './images/user.svg'"
                class="size-full rounded-full object-contain" @error="avatarError" /></div>
            <div class="min-w-0 flex-1 overflow-hidden">
              <p class="truncate text-xs text-white/45">Olá, seja bem-vindo(a)</p>
              <p class="truncate text-sm font-semibold text-white">{{ settings.player.Name }}</p>
            </div>
            <MenuLink as="button" :icon="Logout" title="Sair" :onClick="settings.close" />
          </div>
        </aside>
        <main class="relative z-10 min-w-0 flex-1 overflow-hidden"><router-view v-slot="{ Component }">
            <Transition name="fade">
              <component :is="Component"
                class="absolute inset-0 flex h-full w-full flex-col items-stretch gap-10 overflow-y-auto p-0 scrollbar-hide" />
            </Transition>
          </router-view></main>
        <Toasts />
      </div>
    </Transition>
  </div>
</template>
-->
-->
<!--
<!--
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
-->
