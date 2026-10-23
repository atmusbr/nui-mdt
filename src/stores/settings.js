import { defineStore } from "pinia";
import { ref, computed } from "vue";
import fetchNui from "@utils/fetchNui";
import { theme } from "@stores/theme";

/** Aplica um template `{{key}}` sobre um objeto, convertendo número quando pedido. */
const applyTemplate = (template, data, asNumber = false) => {
  const result = template.replace(/{{(.*?)}}/g, (_, key) => {
    const value = data[key.trim()];
    return value != null ? String(value) : "";
  });
  const isNumeric = /^\d+$/.test(result);
  const parsed = isNumeric ? parseInt(result, 10) : result;
  return asNumber && isNumeric ? parsed : result;
};

/** Transforma uma lista (`{Value,Label}[]`) ou item único via templates `{{key}}`. */
export const formatString = (items, valueTemplate, labelTemplate) => {
  if (Array.isArray(items)) {
    const out = [];
    for (const item of items)
      out.push({
        Value: applyTemplate(valueTemplate, item, true),
        Label: applyTemplate(labelTemplate, item),
      });
    return out;
  }
  return {
    Value: applyTemplate(valueTemplate, items, true),
    Label: applyTemplate(labelTemplate, items),
  };
};

/**
 * Store do MDT policial: player, grupo, permissões granulares por módulo,
 * config da operação e busca de oficiais/cidadãos usada pelas views.
 */
export const useSettingsStore = defineStore("settings", () => {
  const display = ref(false);
  const groups = ref([]);
  const group = ref({ Max: 0, Name: "" });
  const maxParticipantsOperation = ref(0);
  const loadingPlayer = ref(false);
  const permissions = ref({
    Board: false,
    Firearms: false,
    Flyingarms: false,
    ClearRecord: false,
    Patrol: { View: false, Create: false, Edit: false, Delete: false },
    Operations: { View: false, Create: false, Edit: false, Delete: false },
    Arrest: false,
    Fine: false,
    Warning: false,
    PoliceReports: { View: false, Create: false, Edit: false, Archive: false },
    InternalAffairs: {
      View: false,
      Create: false,
      Edit: false,
      Archive: false,
    },
    Wanted: { View: false, Create: false, Edit: false, Delete: false },
    SeizedVehicles: false,
    EditPenalCode: false,
    Medals: {
      View: false,
      Create: false,
      Assign: false,
      Edit: false,
      Delete: false,
    },
    Units: {
      View: false,
      Create: false,
      Assign: false,
      Edit: false,
      Delete: false,
    },
    Bank: { View: false, Deposit: false, Withdraw: false, Transfer: false },
    Management: {
      View: false,
      Create: false,
      Edit: false,
      Dismiss: false,
      RemoveService: false,
    },
    Presets: { View: false, Create: false, Delete: false },
    Webhooks: { View: false, Edit: false },
    Perimeters: { View: false, Create: false, Delete: false },
  });
  const player = ref({ Name: "", Level: 0, Avatar: "", Passport: 0 });
  const services = ref([]);
  const maxReductionArrest = ref(0);
  const maxReductionFine = ref(0);
  const operationsLocations = ref([]);
  const perimeters = ref({ MinRadius: 10, MaxRadius: 1000 });
  const seizedVehicle = ref({
    vehicle: "",
    plate: "",
    passport: 0,
    name: "",
    location: "",
    image: "",
  });
  const howLong = ref([
    { Value: 1, Label: "1 dia" },
    { Value: 7, Label: "7 dias" },
    { Value: 15, Label: "15 dias" },
    { Value: 30, Label: "30 dias" },
    { Value: 0, Label: "Sempre" },
  ]);

  const selectGroups = computed(() =>
    groups.value
      .map((name) => {
        const data = theme.value.groups?.[name];
        return data ? { Value: name, Label: data.Name || name } : null;
      })
      .filter((item) => !!item),
  );

  const selectOperationsLocations = computed(() =>
    operationsLocations.value
      .map((item, i) => ({ Value: i + 1, Label: item.Name }))
      .sort((a, b) => a.Label.localeCompare(b.Label)),
  );

  const groupData = computed(() => {
    const data = theme.value.groups;
    return data?.[group.value.Name];
  });

  const hierarchyOptions = computed(() =>
    groupData.value
      ? groupData.value.Hierarchy.map((label, i) => ({
          Label: label,
          Value: (i + 1).toString(),
        }))
      : [],
  );

  return {
    display,
    groups,
    group,
    maxParticipantsOperation,
    loadingPlayer,
    permissions,
    player,
    services,
    maxReductionArrest,
    maxReductionFine,
    operationsLocations,
    perimeters,
    seizedVehicle,
    howLong,
    selectGroups,
    selectOperationsLocations,
    groupData,
    hierarchyOptions,
    requestPlayer: () => {
      if (loadingPlayer.value) return;
      loadingPlayer.value = true;
      fetchNui("Player")
        .then((res) => {
          if (res) {
            group.value.Max = res.Group.Max;
            group.value.Name = res.Group.Name;
            player.value.Passport = res.Player.Passport;
            player.value.Name = res.Player.Name;
            player.value.Level = res.Player.Level;
            permissions.value = {
              ...permissions.value,
              ...res.Permissions,
              Perimeters: {
                ...permissions.value.Perimeters,
                ...(res.Permissions?.Perimeters || {}),
              },
            };
          }
        })
        .finally(() => (loadingPlayer.value = false));
      fetchNui("Avatar", undefined, "mugshot").then((res) => {
        if (res) player.value.Avatar = res;
      });
    },
    searchOfficer: async (search, division = false) => {
      const trimmed = search.trim();
      const value =
        trimmed !== "" && /^\d+$/.test(trimmed) ? Number(trimmed) : trimmed;
      return await fetchNui("SearchOfficer", {
        Search: value,
        Division: division,
      }).then((res) =>
        res
          ? formatString(res, "{{Passport}}", "#{{Passport}} - {{Name}}")
          : [],
      );
    },
    searchUser: async function (search, select = false) {
      const trimmed = search.trim();
      const value =
        trimmed !== "" && /^\d+$/.test(trimmed) ? Number(trimmed) : trimmed;
      return await fetchNui("SearchUser", {
        Search: value,
        Select: select,
      }).then((res) =>
        res
          ? select
            ? formatString(res, "{{Passport}}", "#{{Passport}} - {{Name}}")
            : res
          : [],
      );
    },
    close: () => {
      fetchNui("Close");
      display.value = false;
    },
  };
});
