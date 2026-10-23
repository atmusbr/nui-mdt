<script setup>
import { ref, markRaw, watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Button from "@components/Button.vue";
import Select from "@components/Select.vue";
import Permissions from "@icons/Permissions.vue";
import Home from "@icons/Home.vue";
import User from "@icons/User.vue";
import Patrol from "@icons/Patrol.vue";
import Operations from "@icons/Operations.vue";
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
import Bank from "@icons/Bank.vue";
import Management from "@icons/Management.vue";
import Uniform from "@icons/Uniform.vue";
import Chest from "@icons/Chest.vue";

const router = useRouter();
const settings = useSettingsStore();
const selectedRole = ref("");
const loading = ref(true);
const saving = ref(false);
const permissionsData = ref({});
const categories = ref([
  {
    label: "Página inicial",
    icon: markRaw(Home),
    items: [
      {
        name: "Board",
        label: "Alterar quadro",
        description: "Permite alterar o quadro principal",
        enabled: false,
      },
    ],
  },
  {
    label: "Ficha do indivíduo",
    icon: markRaw(User),
    items: [
      {
        name: "Firearms",
        label: "Porte de armas",
        description: "Permite gerenciar porte de armas",
        enabled: false,
      },
      {
        name: "Flyingarms",
        label: "Gerenciar licença de aviação",
        description: "Permite gerenciar licença de aviação",
        enabled: false,
      },
      {
        name: "ClearRecord",
        label: "Limpar ficha criminal",
        description: "Permite limpar fichas criminais",
        enabled: false,
      },
    ],
  },
  {
    label: "Patrulha",
    icon: markRaw(Patrol),
    items: [
      {
        name: "Patrol.View",
        label: "Ver patrulhas",
        description: "Permite visualizar registros de patrulha",
        enabled: false,
      },
      {
        name: "Patrol.Create",
        label: "Criar patrulhas",
        description: "Permite criar novos registros de patrulha",
        enabled: false,
      },
      {
        name: "Patrol.Edit",
        label: "Editar patrulhas",
        description: "Permite editar registros de patrulha",
        enabled: false,
      },
      {
        name: "Patrol.Delete",
        label: "Deletar patrulhas",
        description: "Permite deletar registros de patrulha",
        enabled: false,
      },
    ],
  },
  {
    label: "Operações",
    icon: markRaw(Operations),
    items: [
      {
        name: "Operations.View",
        label: "Ver operações",
        description: "Permite visualizar operações",
        enabled: false,
      },
      {
        name: "Operations.Create",
        label: "Criar operações",
        description: "Permite criar novas operações",
        enabled: false,
      },
      {
        name: "Operations.Edit",
        label: "Editar operações",
        description: "Permite editar operações existentes",
        enabled: false,
      },
      {
        name: "Operations.Delete",
        label: "Deletar operações",
        description: "Permite deletar operações",
        enabled: false,
      },
    ],
  },
  {
    label: "Prisão",
    icon: markRaw(Arrest),
    items: [
      {
        name: "Arrest",
        label: "Prender cidadãos",
        description: "Permite realizar prisões",
        enabled: false,
      },
    ],
  },
  {
    label: "Multa",
    icon: markRaw(Fine),
    items: [
      {
        name: "Fine",
        label: "Multar cidadãos",
        description: "Permite aplicar multas",
        enabled: false,
      },
    ],
  },
  {
    label: "Advertência",
    icon: markRaw(Warning),
    items: [
      {
        name: "Warning",
        label: "Advertir cidadãos",
        description: "Permite dar advertências",
        enabled: false,
      },
    ],
  },
  {
    label: "Boletins de ocorrência",
    icon: markRaw(PoliceReport),
    items: [
      {
        name: "PoliceReports.View",
        label: "Ver boletins",
        description: "Permite visualizar boletins policiais",
        enabled: false,
      },
      {
        name: "PoliceReports.Create",
        label: "Criar boletins",
        description: "Permite criar novos boletins policiais",
        enabled: false,
      },
      {
        name: "PoliceReports.Edit",
        label: "Editar boletins",
        description: "Permite editar boletins policiais",
        enabled: false,
      },
      {
        name: "PoliceReports.Archive",
        label: "Arquivar boletins",
        description: "Permite arquivar boletins policiais",
        enabled: false,
      },
    ],
  },
  {
    label: "Corregedoria",
    icon: markRaw(InternalAffairs),
    items: [
      {
        name: "InternalAffairs.View",
        label: "Ver denúncias",
        description: "Permite visualizar denúncias da corregedoria",
        enabled: false,
      },
      {
        name: "InternalAffairs.Create",
        label: "Criar denúncias",
        description: "Permite criar novas denúncias",
        enabled: false,
      },
      {
        name: "InternalAffairs.Edit",
        label: "Editar denúncias",
        description: "Permite editar denúncias existentes",
        enabled: false,
      },
      {
        name: "InternalAffairs.Archive",
        label: "Arquivar denúncias",
        description: "Permite arquivar denúncias",
        enabled: false,
      },
    ],
  },
  {
    label: "Procurados",
    icon: markRaw(Wanted),
    items: [
      {
        name: "Wanted.View",
        label: "Ver procurados",
        description: "Permite visualizar lista de procurados",
        enabled: false,
      },
      {
        name: "Wanted.Create",
        label: "Adicionar procurados",
        description: "Permite adicionar cidadãos à lista de procurados",
        enabled: false,
      },
      {
        name: "Wanted.Edit",
        label: "Editar procurados",
        description: "Permite editar informações de procurados",
        enabled: false,
      },
      {
        name: "Wanted.Delete",
        label: "Remover procurados",
        description: "Permite remover cidadãos da lista de procurados",
        enabled: false,
      },
    ],
  },
  {
    label: "Veículos Apreendidos",
    icon: markRaw(SeizedVehicles),
    items: [
      {
        name: "SeizedVehicles",
        label: "Ver apreensões",
        description: "Permite visualizar veículos apreendidos",
        enabled: false,
      },
    ],
  },
  {
    label: "Código Penal",
    icon: markRaw(PenalCode),
    items: [
      {
        name: "EditPenalCode",
        label: "Editar código penal",
        description: "Permite editar o código penal",
        enabled: false,
      },
    ],
  },
  {
    label: "Medalhas",
    icon: markRaw(Medals),
    items: [
      {
        name: "Medals.View",
        label: "Ver medalhas",
        description: "Permite visualizar medalhas",
        enabled: false,
      },
      {
        name: "Medals.Create",
        label: "Criar medalhas",
        description: "Permite criar novas medalhas",
        enabled: false,
      },
      {
        name: "Medals.Assign",
        label: "Atribuir medalhas",
        description: "Permite atribuir medalhas aos oficiais",
        enabled: false,
      },
      {
        name: "Medals.Edit",
        label: "Editar medalhas",
        description: "Permite editar medalhas existentes",
        enabled: false,
      },
      {
        name: "Medals.Delete",
        label: "Deletar medalhas",
        description: "Permite deletar medalhas",
        enabled: false,
      },
    ],
  },
  {
    label: "Unidades",
    icon: markRaw(Units),
    items: [
      {
        name: "Units.View",
        label: "Ver unidades",
        description: "Permite visualizar unidades",
        enabled: false,
      },
      {
        name: "Units.Create",
        label: "Criar unidades",
        description: "Permite criar novas unidades",
        enabled: false,
      },
      {
        name: "Units.Assign",
        label: "Atribuir unidades",
        description: "Permite atribuir unidades aos oficiais",
        enabled: false,
      },
      {
        name: "Units.Edit",
        label: "Editar unidades",
        description: "Permite editar unidades existentes",
        enabled: false,
      },
      {
        name: "Units.Delete",
        label: "Deletar unidades",
        description: "Permite deletar unidades",
        enabled: false,
      },
    ],
  },
  {
    label: "Banco",
    icon: markRaw(Bank),
    items: [
      {
        name: "Bank.View",
        label: "Ver banco",
        description: "Permite visualizar informações do banco",
        enabled: false,
      },
      {
        name: "Bank.Deposit",
        label: "Depositar",
        description: "Permite realizar depósitos no banco",
        enabled: false,
      },
      {
        name: "Bank.Withdraw",
        label: "Sacar",
        description: "Permite realizar saques do banco",
        enabled: false,
      },
      {
        name: "Bank.Transfer",
        label: "Transferir",
        description: "Permite realizar transferências bancárias",
        enabled: false,
      },
    ],
  },{
    label: "Uniformes",
    icon: markRaw(Uniform),
    items: [
      {
        name: "Presets.View",
        label: "Ver uniformes",
        description: "Permite ver a lista de uniformes",
        enabled: false,
      },
      {
        name: "Presets.Create",
        label: "Adicionar uniformes",
        description: "Permite adicionar novos uniformes",
        enabled: false,
      },
      {
        name: "Presets.Delete",
        label: "Excluir uniformes",
        description: "Permite excluir uniformes",
        enabled: false,
      },
    ],
  },
  {
    label: "Gerenciamento",
    icon: markRaw(Management),
    items: [
      {
        name: "Management.View",
        label: "Ver membros",
        description: "Permite ver a lista de membros",
        enabled: false,
      },
      {
        name: "Management.Create",
        label: "Adicionar membros",
        description: "Permite adicionar novos membros",
        enabled: false,
      },
      {
        name: "Management.Edit",
        label: "Trocar membro de cargo",
        description: "Permite trocar o cargo de um membro",
        enabled: false,
      },
      {
        name: "Management.Dismiss",
        label: "Demitir membros",
        description: "Permite demitir membros",
        enabled: false,
      },
      {
        name: "Management.RemoveService",
        label: "Remover de serviço",
        description: "Permite remover um membro de serviço",
        enabled: false,
      },
    ],
  },
  {
    label: "Registros do Baú",
    icon: markRaw(Chest),
    items: [
      {
        name: "Webhooks.View",
        label: "Ver registros",
        description: "Permite ver os registros do baú",
        enabled: false,
      },
      {
        name: "Webhooks.Edit",
        label: "Editar webhooks",
        description: "Permite editar os links dos registros",
        enabled: false,
      },
    ],
  },
  {
    label: "Perímetros",
    icon: markRaw(Operations),
    items: [
      { name: "Perimeters.View", label: "Ver perímetros", description: "Permite consultar áreas e restrições ativas", enabled: false },
      { name: "Perimeters.Create", label: "Criar e ativar perímetros", description: "Permite criar áreas e ativar locais predefinidos", enabled: false },
      { name: "Perimeters.Delete", label: "Encerrar perímetros", description: "Permite liberar áreas e encerrar restrições", enabled: false },
    ],
  }
]);

watch(selectedRole, (role) => {
  if (!role) return;
  categories.value.forEach((category) => {
    category.items.forEach((item) => {
      if (permissionsData.value[role]) {
        const parts = item.name.split(".");
        const data = permissionsData.value[role];
        if (parts.length === 1) {
          const key = parts[0];
          item.enabled = (key && key in data && data[key]) || false;
        } else if (parts.length === 2) {
          const [parent, child] = parts;
          if (!parent || !child) return void (item.enabled = false);
          const branch = data[parent];
          item.enabled =
            (branch &&
              typeof branch === "object" &&
              child in branch &&
              branch[child]) ||
            false;
        } else item.enabled = false;
      } else item.enabled = false;
    });
  });
});

const toggle = (categoryIndex, itemIndex) => {
  if (
    categories.value[categoryIndex] &&
    categories.value[categoryIndex].items[itemIndex]
  ) {
    const enabled = !categories.value[categoryIndex].items[itemIndex].enabled;
    categories.value[categoryIndex].items[itemIndex].enabled = enabled;
    const parts =
      categories.value[categoryIndex].items[itemIndex].name.split(".");
    const data = permissionsData.value[selectedRole.value];
    if (data)
      if (parts.length === 1) {
        const key = parts[0];
        if (key) data[key] = enabled;
      } else if (parts.length === 2) {
        const [parent, child] = parts;
        if (parent && child) {
          const branch = data[parent];
          if (branch && typeof branch === "object") branch[child] = enabled;
        }
      }
  }
};

const save = () => {
  saving.value = true;
  const out = {};
  if (settings.groupData && settings.groupData.Hierarchy)
    settings.groupData.Hierarchy.forEach((_, index) => {
      const role = (index + 1).toString();
      out[role] = permissionsData.value[role]
        ? permissionsData.value[role]
        : {
            Board: false,
            Firearms: false,
            Flyingarms: false,
            ClearRecord: false,
            Patrol: { View: false, Create: false, Edit: false, Delete: false },
            Operations: {
              View: false,
              Create: false,
              Edit: false,
              Delete: false,
            },
            Arrest: false,
            Fine: false,
            Warning: false,
            PoliceReports: {
              View: false,
              Create: false,
              Edit: false,
              Archive: false,
            },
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
            Bank: {
              View: false,
              Deposit: false,
              Withdraw: false,
              Transfer: false,
            },
            Management: {
              View: false,
              Create: false,
              Edit: false,
              Dismiss: false,
              RemoveService: false,
            },
            Perimeters: { View: false, Create: false, Delete: false },
          };
    });
  fetchNui("SavePermissions", { Permissions: out }).finally(
    () => (saving.value = false),
  );
};

onMounted(() => {
  loading.value = true;
  if (settings.player.Level !== 1) return router.push({ name: "Home" });
  fetchNui("Permissions")
    .then((res) => {
      if (res) permissionsData.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Permissions"
      title="Permissões"
      description="Gerencie as permissões dos membros da organização, o que cada um pode ou não fazer."
    />
    <Loading v-if="loading" text="Buscando permissões no sistema..." />
    <template v-else>
      <Select
        label="Cargo"
        :options="settings.hierarchyOptions.slice(1)"
        :sort="() => 1"
        hide-search
        v-model="selectedRole"
      />
      <template v-if="selectedRole">
        <div
          class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-4"
        >
          <Container
            v-for="(category, categoryIndex) in categories"
            :key="`category-${categoryIndex}`"
            class="p-4"
          >
            <div
              class="font-light flex items-center gap-2 mb-4 pb-4 border-b border-white/10"
            >
              <component :is="category.icon" class="size-5 min-w-5 text-main" />
              <p class="font-medium">{{ category.label }}</p>
            </div>
            <div class="grid grid-cols-4 auto-rows-min gap-4">
              <Container
                v-for="(item, itemIndex) in category.items"
                :key="itemIndex"
                class="p-4 flex items-center justify-between gap-4"
              >
                <div class="font-light">
                  <p class="text-sm">{{ item.label }}</p>
                  <p class="text-xs text-white/50">{{ item.description }}</p>
                </div>
                <label
                  class="relative inline-block w-11 h-6 min-w-11 cursor-pointer"
                  @click="toggle(categoryIndex, itemIndex)"
                >
                  <span
                    :class="[
                      'absolute inset-0 transition-colors duration-200 ease-in-out rounded-full',
                      item.enabled ? 'bg-main' : 'bg-white/20',
                    ]"
                  ></span>
                  <span
                    :class="[
                      'absolute top-1/2 start-0.5 -translate-y-1/2 size-5 rounded-full shadow-xs transition duration-200 ease-in-out',
                      item.enabled ? 'translate-x-full bg-mainText' : 'bg-main',
                    ]"
                  ></span>
                </label>
              </Container>
            </div>
          </Container>
        </div>
        <Button label="Salvar alterações" @click="save" :disabled="saving" />
      </template>
      <Empty
        v-else
        text="Selecione um cargo acima para editar as permissões."
      />
    </template>
  </div>
</template>
