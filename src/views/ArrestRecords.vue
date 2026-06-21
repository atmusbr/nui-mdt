<script setup>
import { ref, onMounted } from "vue";
import { formatNumber } from "@utils/formatNumber";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import ActionButton from "@components/ActionButton.vue";
import ArrestRecords from "@icons/ArrestRecords.vue";

const serviceLabel = (count) => (1 === count ? "serviço" : "serviços");

const loading = ref(true);
const records = ref([]);

onMounted(() => {
  loading.value = true;
  fetchNui("ArrestRecords")
    .then((res) => {
      if (res) records.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="ArrestRecords"
      title="Registro de Prisões"
      description="Acompanhe e gerencie o histórico de prisões realizadas, com acesso a detalhes sobre cada caso registrado."
    />
    <Loading v-if="loading" text="Buscando registros no sistema..." />
    <Empty
      v-else-if="Object.values(records).length <= 0"
      text="Nenhuma prisão foi registrada."
    />
    <div
      v-else
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Container
        v-for="(record, index) in records"
        :key="index"
        class="p-6 flex items-center gap-4"
      >
        <div class="aspect-square w-32 min-w-32 rounded overflow-hidden">
          <img
            :src="record.Avatar ? record.Avatar : 'images/user.svg'"
            class="w-full h-full object-cover object-center"
            loading="lazy"
          />
        </div>
        <div class="flex-1 overflow-hidden space-y-1">
          <div class="flex items-center justify-between gap-3">
            <p class="font-semibold text-xl truncate">
              #{{ record.Passport }} - {{ record.Name }}
            </p>
            <ActionButton
              type="show"
              to="Record"
              :params="{ id: record.Id, type: 'arrest' }"
            />
          </div>
          <p>
            <span class="text-white/50">Oficiais envolvidos:</span>
            {{ record.Officers }}
          </p>
          <p>
            <span class="text-white/50">Pena:</span>
            {{ formatNumber(record.Arrest) }}
            {{ serviceLabel(record.Arrest) }}
          </p>
          <div class="flex items-start justify-between">
            <p>
              <span class="text-white/50">Multa:</span>
              {{ theme.currency
              }}{{ formatNumber(record.Fine) }}
            </p>
            <p class="text-white/50">
              {{ record.Date ? formatDate(record.Date) : record.Date }}
            </p>
          </div>
        </div>
      </Container>
    </div>
  </div>
</template>
