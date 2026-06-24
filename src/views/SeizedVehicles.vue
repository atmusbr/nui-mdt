<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import SeizedVehicles from "@icons/SeizedVehicles.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const vehicles = ref([]);

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.SeizedVehicles)
    return router.push({ name: "Home" });
  fetchNui("SeizedVehicles")
    .then((res) => {
      if (res) vehicles.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="SeizedVehicles"
      title="Veículos Apreendidos"
      description="Consulte a lista de veículos apreendidos, com informações detalhadas sobre suas condições e localização."
    />
    <Loading
      v-if="loading"
      text="Buscando veículos apreendidos no sistema..."
    />
    <Empty
      v-else-if="vehicles.length <= 0"
      text="Nenhum veículo apreendido registrado."
    />
    <div
      v-else
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Container
        v-for="(vehicle, index) in vehicles"
        :key="index"
        class="p-6 flex items-center gap-4"
      >
        <div class="aspect-square w-40 min-w-40 rounded overflow-hidden">
          <img
            :src="vehicle.Image"
            class="w-full h-full object-cover object-center"
            loading="lazy"
          />
        </div>
        <div class="flex-1 overflow-hidden space-y-1">
          <p class="font-semibold text-xl truncate">{{ vehicle.Vehicle }}</p>
          <div v-html="vehicle.Description"></div>
          <p> <span class="text-white/50">Placa:</span> {{ vehicle.Plate }} </p>
          <p>
            <span class="text-white/50">Proprietário:</span> {{ vehicle.Name }}
          </p>
          <p>
            <span class="text-white/50">Localização:</span>
            {{ vehicle.Location }}
          </p>
          <div class="flex items-center justify-between">
            <p>
              <span class="text-white/50">Oficial que apreendeu:</span>
              {{ vehicle.Officer.Name }}
            </p>
            <p class="text-white/50">
              {{
                vehicle.Date ? formatDate(vehicle.Date) : vehicle.Date || "-"
              }}
            </p>
          </div>
        </div>
      </Container>
    </div>
  </div>
</template>
