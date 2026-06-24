<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { formatNumber } from "@utils/formatNumber";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { notify } from "@stores/notifications";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Dialog from "@components/Dialog.vue";
import Input from "@components/Input.vue";
import Textarea from "@components/Textarea.vue";
import ActionButton from "@components/ActionButton.vue";
import PenalCode from "@icons/PenalCode.vue";
import Edit from "@icons/Edit.vue";
import Plus from "@icons/Plus.vue";
import Trash from "@icons/Trash.vue";
import ArrowUp from "@icons/ArrowUp.vue";
import ArrowDown from "@icons/ArrowDown.vue";

const pluralize = (value) => (1 === value ? "serviço" : "serviços");

const settings = useSettingsStore();
const sections = ref([]);
const editMode = ref(null);
const editShow = ref(false);
const loading = ref(false);
const editLoading = ref(false);
const orderLoading = ref(false);
const deleteShow = ref(false);
const deleteLoading = ref(false);
const title = ref("");
const description = ref("");
const type = ref("");
const article = ref("");
const contravention = ref("");
const fine = ref("");
const arrest = ref("");
const bailType = ref("");
const bail = ref("");
const targetId = ref(0);
const sectionId = ref(0);
const target = ref(null);

const selected = computed(() =>
  targetId.value && "Section" === target.value
    ? sections.value.find((s) => s.Id === targetId.value)
    : targetId.value && sectionId.value && "Article" === target.value
      ? sections.value
          .find((s) => s.Id === sectionId.value)
          ?.Infractions?.find?.((i) => i.Id === targetId.value)
      : void 0,
);

const openEdit = (show, mode, kind, id, section) => {
  if (show) {
    editLoading.value = false;
    editMode.value = mode || null;
    if ("Edit" === mode) {
      if ("Article" === kind) {
        const found = sections.value
          .find((s) => s.Id === section)
          ?.Infractions?.find?.((i) => i.Id === id);
        if (found) {
          article.value = found.Article;
          contravention.value = found.Contravention;
          fine.value = found.Fine.toString();
          arrest.value = found.Arrest.toString();
          bailType.value = 0 === found.Bail ? "Without" : "Bailable";
          bail.value = found.Bail.toString();
        }
      } else {
        const found = sections.value.find((s) => s.Id === id);
        if (found) {
          title.value = found.Title;
          description.value = found.Description;
          type.value = found.Type;
        }
      }
    } else if ("Create" === mode)
      "Article" === kind
        ? ((article.value = ""),
          (contravention.value = ""),
          (fine.value = ""),
          (arrest.value = ""),
          (bailType.value = ""),
          (bail.value = ""))
        : ((title.value = ""), (description.value = ""), (type.value = ""));
  }
  target.value = kind || null;
  targetId.value = id || 0;
  sectionId.value = section || 0;
  editShow.value = show;
};

const saveEdit = async () => {
  if (editLoading.value) return;
  if ("Edit" === editMode.value) {
    if ("Article" === target.value) {
      const fields = [
        { label: "Artigo", value: article.value },
        { label: "Contravenção", value: contravention.value },
        { label: "Tipo da Fiança", value: bailType.value },
      ];
      if ("Bailable" === bailType.value && !parseInt(bail.value))
        fields.push({ label: "Fiança", value: bail.value });
      if (validateFields(fields)) return;
      if (!parseInt(fine.value) && !parseInt(arrest.value))
        return notify({
          type: "vermelho",
          title: "Erro",
          text: 'Você precisa preencher um valor de <b class="text-white">Multa</b> ou quantidade da <b class="text-white">Pena</b>.',
        });
      const data = {
        Article: article.value,
        Contravention: contravention.value,
        Fine: parseInt(fine.value),
        Arrest: parseInt(arrest.value),
        Bail: parseInt(bail.value),
      };
      const id = targetId.value;
      editLoading.value = true;
      await fetchNui("UpdatePenalCode", {
        Id: id,
        Mode: target.value,
        Data: data,
      }).then((res) => {
        if (!res) return;
        const si = sections.value.findIndex((s) => s.Id === sectionId.value);
        if (si > -1) {
          const section = sections.value[si];
          if (!section) return;
          const ii = section.Infractions.findIndex((i) => i.Id === id);
          if (ii > -1 && section.Infractions[ii])
            section.Infractions[ii] = { ...section.Infractions[ii], ...data };
        }
      });
    } else if ("Section" === target.value) {
      if (
        validateFields([
          { label: "Título", value: title.value },
          { label: "Descrição", value: description.value, textarea: true },
          { label: "Tipo", value: type.value },
        ])
      )
        return;
      if (!type.value) return;
      const data = { Title: title.value, Description: description.value };
      const id = targetId.value;
      editLoading.value = true;
      await fetchNui("UpdatePenalCode", {
        Id: id,
        Mode: target.value,
        Data: data,
      }).then((res) => {
        if (!res) return;
        const i = sections.value.findIndex((s) => s.Id === id);
        if (i > -1 && sections.value[i])
          sections.value[i] = { ...sections.value[i], ...data };
      });
    }
  } else if ("Create" === editMode.value) {
    if ("Article" === target.value) {
      const fields = [
        { label: "Artigo", value: article.value },
        { label: "Contravenção", value: contravention.value },
        { label: "Tipo da Fiança", value: bailType.value },
      ];
      if ("Bailable" === bailType.value && !parseInt(bail.value))
        fields.push({ label: "Fiança", value: bail.value });
      if (validateFields(fields)) return;
      if (!parseInt(fine.value) && !parseInt(arrest.value))
        return notify({
          type: "vermelho",
          title: "Erro",
          text: 'Você precisa preencher um valor de <b class="text-white">Multa</b> ou quantidade da <b class="text-white">Pena</b>.',
        });
      const data = {
        Article: article.value,
        Contravention: contravention.value,
        Fine: parseInt(fine.value),
        Arrest: parseInt(arrest.value),
        Bail: parseInt(bail.value),
      };
      editLoading.value = true;
      await fetchNui("CreatePenalCode", {
        Mode: target.value,
        Data: { Section: sectionId.value, ...data },
      }).then((res) => {
        if (!res || "number" != typeof res) return;
        const si = sections.value.findIndex((s) => s.Id === sectionId.value);
        if (si > -1) {
          const section = sections.value[si];
          if (!section) return;
          const last = section.Infractions[section.Infractions.length - 1];
          const order =
            0 !== section.Infractions.length && last ? last.Order + 1 : 1;
          section.Infractions.push({ Id: res, ...data, Order: order });
        }
      });
    } else if ("Section" === target.value) {
      if (
        validateFields([
          { label: "Título", value: title.value },
          { label: "Descrição", value: description.value, textarea: true },
          { label: "Tipo", value: type.value },
        ])
      )
        return;
      if (!type.value) return;
      const data = {
        Title: title.value,
        Description: description.value,
        Type: type.value,
      };
      editLoading.value = true;
      await fetchNui("CreatePenalCode", {
        Mode: target.value,
        Data: data,
      }).then((res) => {
        if (!res || "number" != typeof res) return;
        const last = sections.value[sections.value.length - 1];
        const order = 0 !== sections.value.length && last ? last.Order + 1 : 1;
        sections.value.push({
          Id: res,
          ...data,
          Infractions: [],
          Order: order,
        });
      });
    }
  }
  openEdit(false);
};

watch(bailType, (value) => {
  bail.value =
    "Without" === value
      ? "0"
      : (selected.value && "Article" === target.value
          ? selected.value.Bail.toString()
          : "") || "1";
});

const openDelete = (show, kind, id, section) => {
  if (show) {
    deleteLoading.value = false;
    "Article" === kind
      ? ((target.value = kind),
        (targetId.value = id || 0),
        (sectionId.value = section || 0))
      : ((target.value = kind || null), (targetId.value = id || 0));
  }
  deleteShow.value = show;
};

const destroy = () => {
  if (!deleteLoading.value && target.value) {
    deleteLoading.value = true;
    fetchNui("DestroyPenalCode", { Id: targetId.value, Mode: target.value })
      .then((res) => {
        if (!res) return;
        if ("Article" === target.value) {
          const si = sections.value.findIndex((s) => s.Id === sectionId.value);
          if (si > -1) {
            const section = sections.value[si];
            if (!section) return;
            const ii = section.Infractions.findIndex(
              (i) => i.Id === targetId.value,
            );
            if (ii > -1) {
              const infraction = section.Infractions[ii];
              if (!infraction) return;
              const order = infraction.Order;
              section.Infractions.splice(ii, 1);
              for (let item of section.Infractions)
                item.Order > order && item.Order--;
            }
          }
        } else {
          const i = sections.value.findIndex((s) => s.Id === targetId.value);
          if (i > -1) {
            const section = sections.value[i];
            if (!section) return;
            const order = section.Order;
            sections.value.splice(i, 1);
            for (let item of sections.value) item.Order > order && item.Order--;
          }
        }
      })
      .finally(() => openDelete(false));
  }
};

const swapOrder = (list, index, direction) => {
  const target = "Up" === direction ? index - 1 : index + 1;
  if (target < 0 || target >= list.length) return;
  [list[index].Order, list[target].Order] = [
    list[target].Order,
    list[index].Order,
  ];
};

const order = (direction, mode, id, section) => {
  if (orderLoading.value) return;
  orderLoading.value = true;
  fetchNui("OrderPenalCode", {
    Id: id,
    Mode: mode,
    Direction: direction,
    Section: section,
  })
    .then((res) => {
      if (!res) return;
      if ("Up" === direction) {
        if ("Section" === mode) {
          const i = sections.value.findIndex((s) => s.Id === id);
          if (i > -1) swapOrder(sections.value, i, direction);
        } else {
          const si = sections.value.findIndex((s) => s.Id === section);
          if (si > -1) {
            const sec = sections.value[si];
            if (!sec) return;
            const ii = sec.Infractions.findIndex((inf) => inf.Id === id);
            if (ii > -1) swapOrder(sec.Infractions, ii, direction);
          }
        }
      } else {
        if ("Section" === mode) {
          const i = sections.value.findIndex((s) => s.Id === id);
          if (i < sections.value.length - 1)
            swapOrder(sections.value, i, direction);
        } else {
          const si = sections.value.findIndex((s) => s.Id === section);
          if (si > -1) {
            const sec = sections.value[si];
            if (!sec) return;
            const ii = sec.Infractions.findIndex((inf) => inf.Id === id);
            if (ii < sec.Infractions.length - 1)
              swapOrder(sec.Infractions, ii, direction);
          }
        }
      }
    })
    .finally(() => (orderLoading.value = false));
};

onMounted(() => {
  loading.value = true;
  fetchNui("PenalCode")
    .then((res) => {
      if (res) sections.value = Object.values(res);
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="PenalCode"
      title="Código Penal"
      description="Consulte o código penal para acessar rapidamente artigos e leis relevantes para suas operações."
    />
    <Loading v-if="loading" text="Buscando código penal no sistema..." />
    <div
      v-else
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <div
        v-for="section in sections.sort((a, b) => a.Order - b.Order)"
        :key="section.Id"
      >
        <template v-if="'Articles' === section.Type">
          <div class="flex items-center justify-between">
            <div
              :class="[
                'flex-1',
                settings.permissions.EditPenalCode
                  ? 'text-left'
                  : 'text-center',
              ]"
            >
              <h1 class="text-xl font-extrabold">{{ section.Title }}</h1>
              <div class="mb-4" v-html="section.Description"></div>
            </div>
            <div
              v-if="settings.permissions.EditPenalCode"
              class="flex items-center justify-center gap-1.5"
            >
              <ActionButton
                type="secondary"
                :icon="ArrowUp"
                tooltip="Subir seção"
                @click="order('Up', 'Section', section.Id)"
                :disabled="0 === sections.indexOf(section)"
              />
              <ActionButton
                type="show"
                :icon="ArrowDown"
                tooltip="Descer seção"
                @click="order('Down', 'Section', section.Id)"
                :disabled="sections.indexOf(section) === sections.length - 1"
              />
              <ActionButton
                type="edit"
                tooltip="Editar seção"
                @click="openEdit(true, 'Edit', 'Section', section.Id)"
              />
              <ActionButton
                type="destroy"
                tooltip="Excluir seção"
                @click="openDelete(true, 'Section', section.Id)"
              />
            </div>
          </div>
          <div class="flex items-center w-full text-white/50">
            <div class="p-3 text-center w-[17%] min-w-[17%]">Artigo</div>
            <div class="p-3 text-center flex-1">Contravenção</div>
            <div class="p-3 text-center w-[14%] min-w-[14%]">Multa</div>
            <div class="p-3 text-center w-[14%] min-w-[14%]">Pena</div>
            <div class="p-3 text-center w-[14%] min-w-[14%]">Fiança</div>
            <div
              v-if="settings.permissions.EditPenalCode"
              class="p-3 text-center w-[13%] min-w-[13%]"
            >
              Ações
            </div>
          </div>
          <div class="overflow-hidden">
            <div
              v-for="(infraction, index) in section.Infractions.sort(
                (a, b) => a.Order - b.Order,
              )"
              :key="index"
              class="flex items-center w-full odd:bg-white/5 odd:rounded"
            >
              <div class="p-3 text-center w-[17%] min-w-[17%] truncate">
                {{ infraction.Article }}
              </div>
              <div class="p-3 text-center flex-1">{{
                infraction.Contravention
              }}</div>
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
                    ? `${formatNumber(infraction.Arrest)} ${pluralize(infraction.Arrest)}`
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
                  @click="order('Up', 'Article', infraction.Id, section.Id)"
                  :disabled="0 === section.Infractions.indexOf(infraction)"
                />
                <ActionButton
                  type="show"
                  :icon="ArrowDown"
                  tooltip="Descer artigo"
                  @click="order('Down', 'Article', infraction.Id, section.Id)"
                  :disabled="
                    section.Infractions.indexOf(infraction) ===
                    section.Infractions.length - 1
                  "
                />
                <ActionButton
                  type="edit"
                  tooltip="Editar artigo"
                  @click="
                    openEdit(true, 'Edit', 'Article', infraction.Id, section.Id)
                  "
                />
                <ActionButton
                  type="destroy"
                  tooltip="Excluir artigo"
                  @click="
                    openDelete(true, 'Article', infraction.Id, section.Id)
                  "
                />
              </div>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="flex items-center justify-between">
            <h1
              :class="[
                'text-xl font-extrabold',
                settings.permissions.EditPenalCode
                  ? 'text-left'
                  : 'text-center',
              ]"
            >
              {{ section.Title }}
            </h1>
            <div
              v-if="settings.permissions.EditPenalCode"
              class="flex items-center justify-center gap-1.5"
            >
              <ActionButton
                type="secondary"
                :icon="ArrowUp"
                tooltip="Subir seção"
                @click="order('Up', 'Section', section.Id)"
                :disabled="0 === sections.indexOf(section)"
              />
              <ActionButton
                type="show"
                :icon="ArrowDown"
                tooltip="Descer seção"
                @click="order('Down', 'Section', section.Id)"
                :disabled="sections.indexOf(section) === sections.length - 1"
              />
              <ActionButton
                type="edit"
                tooltip="Editar seção"
                @click="openEdit(true, 'Edit', 'Section', section.Id)"
              />
              <ActionButton
                type="destroy"
                tooltip="Excluir seção"
                @click="openDelete(true, 'Section', section.Id)"
              />
            </div>
          </div>
          <div v-html="section.Description" class="description"></div>
        </template>
        <div
          v-if="
            settings.permissions.EditPenalCode && 'Articles' === section.Type
          "
          class="flex items-center justify-center mt-6"
        >
          <button
            :class="[
              'flex items-center gap-2 py-1.5 px-3 rounded transition-colors text-sm whitespace-nowrap cursor-pointer',
              theme.grayscale
                ? 'bg-white text-from hover:bg-neutral-300'
                : 'bg-main hover:bg-mainHover text-mainText',
            ]"
            @click="openEdit(true, 'Create', 'Article', undefined, section.Id)"
          >
            <Plus class="size-4 min-w-4" />
            Adicionar artigo
          </button>
        </div>
      </div>
      <div
        v-if="settings.permissions.EditPenalCode"
        class="flex items-center justify-center py-6 rounded border border-dashed border-white/20"
      >
        <button
          :class="[
            'flex items-center gap-2 py-1.5 px-3 rounded transition-colors text-sm whitespace-nowrap cursor-pointer',
            theme.grayscale
              ? 'bg-white text-from hover:bg-neutral-300'
              : 'bg-main hover:bg-mainHover text-mainText',
          ]"
          @click="openEdit(true, 'Create', 'Section')"
        >
          <Plus class="size-4 min-w-4" />
          Adicionar seção
        </button>
      </div>
    </div>
    <Dialog
      :show="!(!editShow || !settings.permissions.EditPenalCode)"
      :title="`${'Create' === editMode ? 'Criar' : 'Editar'} ${'Article' === target ? 'artigo' : 'seção'}`"
      :icon="'Create' === editMode ? Plus : Edit"
      @close="openEdit(false)"
      :confirmText="'Create' === editMode ? 'Criar' : 'Salvar Alterações'"
      @confirm="saveEdit"
      :loading="editLoading"
    >
      <div class="space-y-4">
        <template v-if="'Article' === target">
          <Input
            label="Artigo"
            placeholder="Digite o artigo"
            v-model="article"
            :disabled="editLoading"
          />
          <Input
            label="Contravenção"
            placeholder="Digite a contravenção"
            v-model="contravention"
            :disabled="editLoading"
          />
          <Input
            label="Multa"
            placeholder="Digite o valor da multa"
            v-model="fine"
            :disabled="editLoading"
            number
          />
          <Input
            label="Pena"
            placeholder="Digite a quantidade de serviços da pena"
            v-model="arrest"
            :disabled="editLoading"
            number
          />
          <Container class="py-3 px-5">
            <p class="text-white/50 text-xs">Tipo da Fiança</p>
            <div class="flex items-stretch gap-2 mt-2">
              <Container
                :class="[
                  'flex-1 text-center p-1 cursor-pointer transition',
                  'Bailable' === bailType
                    ? theme.grayscale
                      ? '!bg-white !text-from !ring-white'
                      : '!bg-main !text-mainText !ring-main'
                    : '',
                ]"
                @click="bailType = 'Bailable'"
              >
                Com fiança
              </Container>
              <Container
                :class="[
                  'flex-1 text-center p-1 cursor-pointer transition',
                  'Without' === bailType
                    ? theme.grayscale
                      ? '!bg-white !text-from !ring-white'
                      : '!bg-main !text-mainText !ring-main'
                    : '',
                ]"
                @click="bailType = 'Without'"
              >
                Sem fiança
              </Container>
            </div>
          </Container>
          <Input
            v-if="'Bailable' === bailType"
            label="Fiança"
            placeholder="Digite o valor da fiança"
            v-model="bail"
            :disabled="editLoading"
            number
          />
        </template>
        <template v-else>
          <Input
            label="Título"
            placeholder="Digite o título"
            v-model="title"
            :disabled="editLoading"
          />
          <Textarea
            label="Descrição"
            placeholder="Digite a descrição"
            v-model="description"
            :disabled="editLoading"
          />
          <Container v-if="'Create' === editMode" class="py-3 px-5">
            <p class="text-white/50 text-xs">Tipo</p>
            <div class="flex items-stretch gap-2 mt-2">
              <Container
                :class="[
                  'flex-1 text-center p-1 cursor-pointer transition',
                  'Articles' === type
                    ? theme.grayscale
                      ? '!bg-white !text-from !ring-white'
                      : '!bg-main !text-mainText !ring-main'
                    : '',
                ]"
                @click="type = 'Articles'"
              >
                Artigos
              </Container>
              <Container
                :class="[
                  'flex-1 text-center p-1 cursor-pointer transition',
                  'Text' === type
                    ? theme.grayscale
                      ? '!bg-white !text-from !ring-white'
                      : '!bg-main !text-mainText !ring-main'
                    : '',
                ]"
                @click="type = 'Text'"
              >
                Texto
              </Container>
            </div>
          </Container>
        </template>
      </div>
    </Dialog>
    <Dialog
      :show="!!(deleteShow && selected && settings.permissions.EditPenalCode)"
      @close="openDelete(false)"
      @confirm="destroy"
      :title="'Excluir ' + ('Article' === target ? 'artigo' : 'seção')"
      :icon="Trash"
      confirm-text="Sim"
      :loading="deleteLoading"
    >
      <div
        v-if="selected"
        class="w-full flex flex-col items-center text-center"
      >
        <p class="text-white/50">
          Você tem certeza que deseja excluir
          {{ "Article" === target ? "o artigo" : "a seção" }}
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{
              "Article" === target
                ? `${selected.Article} - ${selected.Contravention}`
                : selected.Title
            }}</strong
          >?
        </p>
      </div>
    </Dialog>
  </div>
</template>
