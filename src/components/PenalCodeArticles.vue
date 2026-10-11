<script setup>
import { computed } from "vue";
import { formatNumber } from "@utils/formatNumber";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import ActionButton from "@components/ActionButton.vue";
import Edit from "@icons/Edit.vue";
import Trash from "@icons/Trash.vue";
import ArrowUp from "@icons/ArrowUp.vue";
import ArrowDown from "@icons/ArrowDown.vue";

const props = defineProps({
  section: { type: Object, required: true },
});

const emit = defineEmits(["order", "edit", "delete"]);

const settings = useSettingsStore();
const orderedInfractions = computed(() =>
  [...(props.section.Infractions || [])].sort((a, b) => a.Order - b.Order),
);

const isFirst = (index) => index === 0;
const isLast = (index) => index === orderedInfractions.value.length - 1;
</script>

<template>
  <div class="overflow-hidden">
    <div
      v-for="(infraction, index) in orderedInfractions"
      :key="infraction.Id"
      class="flex items-center w-full odd:bg-white/5 odd:rounded [content-visibility:auto]"
      :style="{ containIntrinsicSize: '56px' }"
    >
      <div class="p-3 text-center w-[17%] min-w-[17%] truncate">
        {{ infraction.Article }}
      </div>
      <div class="p-3 text-center flex-1 truncate">
        {{ infraction.Contravention }}
      </div>
      <div class="p-3 text-center w-[14%] min-w-[14%] truncate">
        {{
          infraction.Fine && infraction.Fine > 0
            ? `${theme.currency}${formatNumber(infraction.Fine)}`
            : "-"
        }}
      </div>
      <div class="p-3 text-center w-[14%] min-w-[14%] truncate">
        {{
          infraction.Arrest && infraction.Arrest > 0
            ? `${formatNumber(infraction.Arrest)} ${1 === infraction.Arrest ? "serviço" : "serviços"}`
            : "-"
        }}
      </div>
      <div class="p-3 text-center w-[14%] min-w-[14%] truncate">
        {{
          infraction.Bail && infraction.Bail > 0
            ? `${theme.currency}${formatNumber(infraction.Bail)}`
            : "-"
        }}
      </div>
      <div
        v-if="settings.permissions.EditPenalCode"
        class="p-3 text-center w-[13%] min-w-[13%] flex items-center justify-center gap-1.5"
      >
        <ActionButton
          type="secondary"
          :icon="ArrowUp"
          tooltip="Subir artigo"
          @click="emit('order', 'Up', infraction.Id)"
          :disabled="isFirst(index)"
        />
        <ActionButton
          type="show"
          :icon="ArrowDown"
          tooltip="Descer artigo"
          @click="emit('order', 'Down', infraction.Id)"
          :disabled="isLast(index)"
        />
        <ActionButton
          type="edit"
          tooltip="Editar artigo"
          @click="emit('edit', infraction.Id)"
        />
        <ActionButton
          type="destroy"
          tooltip="Excluir artigo"
          @click="emit('delete', infraction.Id)"
        />
      </div>
    </div>
  </div>
</template>
