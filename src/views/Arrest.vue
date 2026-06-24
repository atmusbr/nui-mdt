<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { formatNumber } from "@utils/formatNumber";
import { useRouter } from "vue-router";
import { useSettingsStore, formatString } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import InputText from "@components/InputText.vue";
import Select from "@components/Select.vue";
import Slider from "@components/Slider.vue";
import Textarea from "@components/Textarea.vue";
import Button from "@components/Button.vue";
import Arrest from "@icons/Arrest.vue";

const serviceLabel = (count) => (1 === count ? "serviço" : "serviços");

const router = useRouter();
const settings = useSettingsStore();
let interval = null;
const date = ref(formatDate(new Date()));
const loading = ref(false);
const penalCode = ref([]);
const officersInvolved = ref([]);
const offender = ref(null);
const infractions = ref([]);
const reductionFine = ref(0);
const reductionArrest = ref(0);
const description = ref("");
const containerRef = ref(null);

const infractionsOptions = computed(() =>
  formatString(penalCode.value, "{{Id}}", "{{Article}} - {{Contravention}}"),
);

const totalArrest = computed(() =>
  Math.floor(
    infractions.value.reduce(
      (acc, id) =>
        acc + (penalCode.value.find((i) => i.Id === id)?.["Arrest"] || 0),
      0,
    ) *
      (1 - reductionArrest.value / 100),
  ),
);

const totalFine = computed(() =>
  Math.floor(
    infractions.value.reduce(
      (acc, id) =>
        acc + (penalCode.value.find((i) => i.Id === id)?.["Fine"] || 0),
      0,
    ) *
      (1 - reductionFine.value / 100),
  ),
);

const totalBail = computed(() =>
  infractions.value.reduce((acc, id) => {
    const bail = penalCode.value.find((i) => i.Id === id)?.["Bail"] || 0;
    return bail > -1 ? acc + bail : acc;
  }, 0),
);

const apply = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "Infrator", value: offender.value },
      { label: "Infrações cometidas", value: infractions.value.length },
      { label: "Descrição", value: description.value, textarea: true },
    ])
  )
    return;
  if (!offender.value) return;
  loading.value = true;
  fetchNui("Arrest", {
    OfficersInvolved: officersInvolved.value,
    Offender: offender.value,
    Infractions: infractions.value,
    ReductionFine: reductionFine.value,
    ReductionArrest: reductionArrest.value,
    Description: description.value,
  })
    .then((res) => {
      if (res) {
        officersInvolved.value = [];
        offender.value = null;
        infractions.value = [];
        reductionFine.value = 0;
        reductionArrest.value = 0;
        description.value = "";
        if (containerRef.value)
          containerRef.value.scrollTo({ top: 0, behavior: "smooth" });
      }
    })
    .finally(() => (loading.value = false));
};

onMounted(() => {
  loading.value = false;
  if (!settings.permissions.Arrest) router.push({ name: "Home" });
  interval = setInterval(() => {
    date.value = formatDate(new Date());
  }, 1000);
  fetchNui("PenalCode", { Mode: "Arrest" }).then((res) => {
    if (res) penalCode.value = res;
  });
});

onUnmounted(() => {
  if (interval) clearInterval(interval);
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Arrest"
      title="Prender"
      description="Preencha os campos para registrar uma prisão, incluindo o infrator, as infrações cometidas e uma descrição detalhada do ocorrido."
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
      ref="containerRef"
    >
      <div class="w-full grid grid-cols-2 gap-6">
        <InputText label="Oficial" :value="settings.player.Name" truncate />
        <InputText label="Data" :value="date" truncate />
      </div>
      <Select
        label="Oficiais envolvidos"
        multiple
        placeholder="Nenhum oficial selecionado"
        search-placeholder="Nome ou Passporte..."
        :search="settings.searchOfficer"
        v-model="officersInvolved"
        :disabled="loading"
      />
      <Select
        label="Infrator"
        placeholder="Nenhum infrator selecionado"
        search-placeholder="Nome ou Passporte..."
        v-model="offender"
        :disabled="loading"
      />
      <Select
        label="Infrações cometidas"
        multiple
        :options="infractionsOptions"
        placeholder="Nenhuma infração selecionada"
        search-placeholder="Pesquisar..."
        v-model="infractions"
        :disabled="loading"
      />
      <div class="w-full grid grid-cols-3 gap-6">
        <InputText
          label="Serviços"
          :value="`${totalArrest} ${serviceLabel(totalArrest)}`"
        />
        <InputText
          label="Multas"
          :value="`${theme.currency}${formatNumber(totalFine)}`"
        />
        <InputText
          label="Fiança"
          :value="`${theme.currency}${formatNumber(totalBail)}`"
        />
      </div>
      <Slider
        label="Redução de Multa"
        v-model="reductionFine"
        :max="Math.min(100, settings.maxReductionFine)"
        :disabled="loading"
      />
      <Slider
        label="Redução de Prisão"
        v-model="reductionArrest"
        :max="Math.min(100, settings.maxReductionArrest)"
        :disabled="loading"
      />
      <Textarea
        label="Descrição"
        placeholder="Insira a descrição do ocorrido"
        v-model="description"
        :disabled="loading"
      />
    </div>
    <Button label="Realizar prisão" @click="apply" :disabled="loading" />
  </div>
</template>
