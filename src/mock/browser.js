/**
 * Mock de ambiente NUI (FiveM) para rodar o MDT no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://mdt/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-blur.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  const now = () => Math.floor(Date.now() / 1000);

  // 1) Stub do resource name usado por fetchNui e registerTheme.
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "mdt";
  }

  const NOW = Math.floor(Date.now() / 1000);
  const DAY = 86400;

  // Grupo policial injetado no theme (registerTheme lê theme.groups via variable).
  const GROUP_KEY = "PM";
  const GROUP = {
    Name: "Polícia Militar",
    Hierarchy: [
      "Recruta",
      "Soldado",
      "Cabo",
      "3º Sargento",
      "2º Sargento",
      "1º Sargento",
      "Subtenente",
      "Tenente",
      "Capitão",
      "Major",
      "Coronel",
      "Comandante",
    ],
  };

  // 2) Intercepta chamadas NUI (https://mdt/*, https://mugshot/*, https://vrp/*).
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    themeCache.groups = themeCache.groups || {};
    themeCache.groups[GROUP_KEY] = themeCache.groups[GROUP_KEY] || GROUP;
    themeCache.currency = themeCache.currency || "$";
    return themeCache;
  };

  const PERMISSIONS = {
    Board: true,
    Firearms: true,
    Flyingarms: true,
    ClearRecord: true,
    Patrol: { View: true, Create: true, Edit: true, Delete: true },
    Operations: { View: true, Create: true, Edit: true, Delete: true },
    Arrest: true,
    Fine: true,
    Warning: true,
    PoliceReports: { View: true, Create: true, Edit: true, Archive: true },
    InternalAffairs: { View: true, Create: true, Edit: true, Archive: true },
    Wanted: { View: true, Create: true, Edit: true, Delete: true },
    SeizedVehicles: true,
    EditPenalCode: true,
    Medals: {
      View: true,
      Create: true,
      Assign: true,
      Edit: true,
      Delete: true,
    },
    Units: { View: true, Create: true, Assign: true, Edit: true, Delete: true },
    Bank: { View: true, Deposit: true, Withdraw: true, Transfer: true },
    Management: {
      View: true,
      Create: true,
      Edit: true,
      Dismiss: true,
      RemoveService: true,
    },
    Presets: { View: true, Create: true, Delete: true },
    Webhooks: { View: true, Edit: true },
    Perimeters: { View: true, Create: true, Delete: true },
  };

  // Patent = posição 1-based na Hierarchy do grupo (a view mostra Hierarchy[Patent-1]).
  const OFFICERS = [
    {
      Passport: 10001,
      Name: "Cel. Dev Player",
      Patent: 11,
      Service: true,
      Medals: [],
      Units: [],
    },
    {
      Passport: 10002,
      Name: "Cap. Ana Costa",
      Patent: 9,
      Service: true,
      Medals: [],
      Units: [],
    },
    {
      Passport: 10003,
      Name: "Sgt. Bruno Lima",
      Patent: 6,
      Service: false,
      Medals: [],
      Units: [],
    },
    {
      Passport: 10004,
      Name: "Sd. Clara Souza",
      Patent: 2,
      Service: true,
      Medals: [],
      Units: [],
    },
    {
      Passport: 10005,
      Name: "Ten. Eduardo Reis",
      Patent: 8,
      Service: false,
      Medals: [],
      Units: [],
    },
  ];

  const PENAL = [
    {
      Title: "Crimes contra a pessoa",
      Infractions: [
        {
          Id: 1,
          Order: 1,
          Article: "Art. 121",
          Contravention: "Homicídio",
          Fine: 0,
          Arrest: 60,
          Bail: 0,
        },
        {
          Id: 2,
          Order: 2,
          Article: "Art. 129",
          Contravention: "Lesão corporal",
          Fine: 2500,
          Arrest: 15,
          Bail: 5000,
        },
      ],
    },
    {
      Title: "Crimes de trânsito",
      Infractions: [
        {
          Id: 3,
          Order: 1,
          Article: "Art. 306",
          Contravention: "Embriaguez ao volante",
          Fine: 3000,
          Arrest: 10,
          Bail: 4000,
        },
        {
          Id: 4,
          Order: 2,
          Article: "Art. 309",
          Contravention: "Dirigir sem habilitação",
          Fine: 1500,
          Arrest: 0,
          Bail: 0,
        },
      ],
    },
  ];

  const CITIZENS = [
    { Passport: 20001, Name: "João Silva", Wanted: false },
    { Passport: 20002, Name: "Maria Oliveira", Wanted: true },
    { Passport: 20003, Name: "Carlos Pereira", Wanted: false },
  ];

  const O = (p) => {
    const o = OFFICERS.find((x) => x.Passport === p);
    return { Passport: o.Passport, Name: o.Name };
  };
  const C = (p) => {
    const c = CITIZENS.find((x) => x.Passport === p);
    return { Passport: c.Passport, Name: c.Name };
  };

  const PATROLS = {
    1: {
      Car: "Caveirão",
      Unit: { Value: 1, Label: "Alpha" },
      Officers: [O(10001), O(10004)],
      Creator: O(10001),
      Group: GROUP_KEY,
    },
    2: {
      Car: "Interceptor",
      Unit: { Value: 2, Label: "Bravo" },
      Officers: [O(10002)],
      Creator: O(10002),
      Group: GROUP_KEY,
    },
  };
  const OPERATIONS = {
    1: {
      Location: 1,
      Radio: 100,
      Creator: O(10001),
      Escalates: [O(10001), O(10004)],
      Group: GROUP_KEY,
    },
    2: {
      Location: 2,
      Radio: 200,
      Creator: O(10002),
      Escalates: [O(10002)],
      Group: GROUP_KEY,
    },
  };
  const ARREST_RECORDS = [
    {
      Id: 1,
      Passport: 20001,
      Name: "João Silva",
      Avatar: "",
      Date: NOW - DAY,
      Officers: [O(10001)],
      Arrest: 10,
      Fine: 0,
    },
    {
      Id: 2,
      Passport: 20003,
      Name: "Carlos Pereira",
      Avatar: "",
      Date: NOW - 4 * DAY,
      Officers: [O(10002), O(10004)],
      Arrest: 0,
      Fine: 3000,
    },
  ];
  const POLICE_REPORTS = [
    {
      Id: 1,
      Title: "Assalto à mão armada na Legion Square",
      Applicant: C(20001),
      Archive: false,
      Creator: O(10001),
      Date: NOW - DAY,
    },
    {
      Id: 2,
      Title: "Perturbação do sossego público",
      Applicant: C(20003),
      Archive: true,
      Creator: O(10002),
      Date: NOW - 6 * DAY,
    },
  ];
  const INTERNAL_AFFAIRS = [
    {
      Id: 1,
      Title: "Abuso de autoridade em abordagem",
      Applicant: C(20002),
      Accused: O(10003),
      Archive: false,
      Creator: O(10001),
      Date: NOW - 2 * DAY,
    },
    {
      Id: 2,
      Title: "Uso indevido de viatura",
      Applicant: O(10004),
      Accused: O(10005),
      Archive: true,
      Creator: O(10001),
      Date: NOW - 8 * DAY,
    },
  ];
  const WANTEDS = [
    { Id: 1, Citizen: C(20002), Date: NOW - DAY },
    { Id: 2, Citizen: C(20003), Date: NOW - 5 * DAY },
  ];
  const SEIZED = [
    {
      Vehicle: "Adder",
      Plate: "POL-0001",
      Name: "João Silva",
      Officer: "Cel. Dev Player",
      Location: "Legion Square",
      Description: "<p>Apreendido em blitz por adulteração de placa.</p>",
      Date: NOW - DAY,
      Image: "",
    },
    {
      Vehicle: "Sultan RS",
      Plate: "ABC-9876",
      Name: "Carlos Pereira",
      Officer: "Cap. Ana Costa",
      Location: "Vinewood",
      Description: "<p>Veículo usado em fuga após assalto.</p>",
      Date: NOW - 3 * DAY,
      Image: "",
    },
  ];
  const MEDALS = [
    {
      Id: 1,
      Name: "Medalha de Honra ao Mérito",
      Image: "",
      Officers: [O(10001), O(10002)],
    },
    { Id: 2, Name: "Medalha de Bravura", Image: "", Officers: [O(10004)] },
  ];
  const UNITS = [
    { Id: 1, Name: "Alpha", Image: "", Officers: [O(10001), O(10004)] },
    { Id: 2, Name: "Bravo", Image: "", Officers: [O(10002)] },
  ];

  let presetId = 100;
  const ok = () => true;

  let perimeterError = false;
  const perimeterData = {
    Predefined: [{ Id: "Central", Name: "Banco Central", Active: true, Officer: "Cel. Dev Player" }, { Id: "Paleto", Name: "Paleto", Active: false }, { Id: "Joalheria", Name: "Joalheria", Active: false }],
    Custom: [{ Id: "mock-1", Name: "Ocorrência na Praça", Distance: 150, Officer: "Cel. Dev Player", Created: now() }],
  };
  const perimeterResult = () => perimeterError ? false : perimeterData;
  const callbacks = {
    vrp: { Theme: () => getTheme() },
    mugshot: { Avatar: () => null },
    mdt: {
      Close: (b) => {
        console.log("[mock] Close", b);
        return {};
      },

      Player: () => ({
        Group: { Max: GROUP.Hierarchy.length, Name: GROUP_KEY },
        Player: { Passport: 10001, Name: "Cel. Dev Player", Level: 1 },
        Permissions: PERMISSIONS,
      }),
      Perimeters: perimeterResult,
      CreatePerimeter: (body) => {
        if (perimeterError) return false;
        if (typeof body.Name !== "string" || body.Name.trim().length < 3 || !Number.isInteger(body.Distance) || body.Distance < 10 || body.Distance > 1000) return false;
        perimeterData.Custom.push({ Id: crypto.randomUUID(), Name: body.Name, Distance: body.Distance, Officer: "Cel. Dev Player", Created: now() });
        return true;
      },
      SetPredefinedPerimeter: (body) => {
        if (perimeterError) return false;
        const area = perimeterData.Predefined.find(a => a.Id === body.Id);
        if (!area) return false;
        area.Active = body.Active;
        area.Officer = body.Active ? "Cel. Dev Player" : undefined;
        return true;
      },
      RemovePerimeter: (body) => {
        if (perimeterError) return false;
        const index = perimeterData.Custom.findIndex(a => a.Id === body.Id);
        if (index < 0) return false;
        perimeterData.Custom.splice(index, 1);
        return true;
      },
      Avatar: () => null,
      Config: () => ({
        Groups: [GROUP_KEY],
        Operations: {
          MaxParticipants: 8,
          Locations: [
            { Name: "Banco Central", Max: 6 },
            { Name: "Joalheria", Max: 4 },
          ],
        },
        Perimeters: { MinRadius: 10, MaxRadius: 1000 },
        MaxReductionFine: 50,
        MaxReductionArrest: 50,
      }),

      Home: () => ({
        Title: "Bem-vindo ao MDT",
        Description:
          "<p>Sistema de mobilidade da <b>Polícia Militar</b>. Use o menu inferior para navegar.</p>",
        Divisions: [
          { Name: "Patrulhamento", Amount: 4 },
          { Name: "Operações", Amount: 2 },
          { Name: "Corregedoria", Amount: 1 },
        ],
      }),
      UpdateBoard: ok,

      Patrol: () => PATROLS,
      CreatePatrol: ok,
      GetPatrol: () => ({
        Car: "Caveirão",
        Unit: { Value: 1, Label: "Alpha" },
        Officers: [O(10004)],
        Creator: O(10001),
      }),
      UpdatePatrol: ok,
      DestroyPatrol: ok,

      Operations: () => OPERATIONS,
      CreateOperation: ok,
      GetOperation: () => ({
        Location: 1,
        Radio: 100,
        Creator: O(10001),
        Candidates: [O(10002), O(10005)],
        Escalates: [O(10001), O(10004)],
      }),
      UpdateOperation: ok,
      DestroyOperation: ok,
      EscalatedOperation: ok,
      RadioConnect: ok,

      ArrestRecords: () => ARREST_RECORDS,
      Record: () => ({
        Type: "arrest",
        Officer: "Cel. Dev Player",
        Officers: [O(10001)],
        Date: NOW - DAY,
        Services: 10,
        Value: 0,
        Paid: false,
        Infractions: [{ Article: "Art. 121", Contravention: "Homicídio" }],
        Description: "<p>Detido em flagrante.</p>",
      }),

      Arrest: ok,
      Fine: ok,
      Warning: ok,
      PenalCode: () => PENAL,
      UpdatePenalCode: ok,
      CreatePenalCode: ok,
      DestroyPenalCode: ok,
      OrderPenalCode: ok,

      PoliceReports: () => POLICE_REPORTS,
      CreatePoliceReport: ok,
      GetPoliceReport: () => ({
        Title: "Assalto à mão armada na Legion Square",
        Applicant: C(20001),
        Suspects: [C(20002), C(20003)],
        Description:
          "<p>Vítima relatou abordagem por dois indivíduos armados.</p>",
        Creator: O(10001),
        Date: NOW - DAY,
        Archive: false,
      }),
      UpdatePoliceReport: ok,
      ArchivePoliceReport: ok,

      InternalAffairs: () => INTERNAL_AFFAIRS,
      CreateInternalAffairs: ok,
      GetInternalAffairs: () => ({
        Title: "Abuso de autoridade em abordagem",
        Applicant: C(20002),
        Accused: O(10003),
        Description:
          "<p>Denúncia de uso excessivo de força durante abordagem.</p>",
        Creator: O(10001),
        Date: NOW - 2 * DAY,
        Archive: false,
      }),
      UpdateInternalAffairs: ok,
      ArchiveInternalAffairs: ok,

      Wanted: () => WANTEDS,
      CreateWanted: ok,
      GetWanted: () => ({
        Citizen: C(20002),
        Officer: O(10001),
        Image: "",
        Accusations: [1, 3],
        HowLong: 7,
        Description: "<p>Foragido após assalto à mão armada.</p>",
        Date: NOW - DAY,
        Creator: O(10001),
      }),
      UpdateWanted: ok,
      DestroyWanted: ok,

      SeizedVehicles: () => SEIZED,
      CreateSeizedVehicle: ok,

      Officers: (b) => {
        if (b?.Ranking)
          return OFFICERS.map((o, i) => ({
            ...o,
            Hours: (5 - i) * 3600 + 1800,
          }));
        return OFFICERS;
      },

      Medals: () => MEDALS,
      CreateMedal: ok,
      GetMedal: () => ({
        Name: "Medalha de Honra ao Mérito",
        Image: "",
        Officers: [O(10001), O(10002)],
      }),
      UpdateMedal: ok,
      AssignMedal: ok,
      DestroyMedal: ok,
      RemoveMedal: ok,

      Units: (b) => {
        if (b?.Select)
          return UNITS.map((u) => ({ Value: u.Id, Label: u.Name }));
        return UNITS;
      },
      CreateUnit: ok,
      GetUnit: () => ({
        Name: "Alpha",
        Image: "",
        Officers: [O(10001), O(10004)],
      }),
      UpdateUnit: ok,
      AssignUnit: ok,
      DestroyUnit: ok,
      RemoveUnit: ok,

      Ranking: () => ({
        Members: OFFICERS.map((o, i) => ({ ...o, Hours: (5 - i) * 3600 })),
      }),

      Bank: () => ({
        Balance: 250000,
        Historical: [
          {
            Type: "Deposit",
            Player: { Passport: 10001, Name: "Cel. Dev Player" },
            Value: 50000,
            Date: NOW - DAY,
          },
          {
            Type: "Withdraw",
            Player: { Passport: 10002, Name: "Cap. Ana Costa" },
            Value: 12000,
            Date: NOW - 2 * DAY,
          },
        ],
      }),
      DepositBank: ok,
      WithdrawBank: ok,
      TransferBank: (b) => {
        const c = CITIZENS.find((x) => x.Passport === b?.Passport);
        return c ? { Passport: c.Passport, Name: c.Name } : null;
      },

      Management: () => OFFICERS,
      CreateOfficer: ok,
      DismissOfficer: ok,
      RemoveService: ok,
      HierarchyOfficer: ok,

      Permissions: () =>
        OFFICERS.map((o) => ({ ...o, Permissions: PERMISSIONS })),
      SavePermissions: ok,

      User: (b) => {
        const c =
          CITIZENS.find((x) => x.Passport === b?.Passport) || CITIZENS[0];
        return {
          User: {
            Passport: c.Passport,
            Name: c.Name,
            Wanted: c.Wanted,
            Phone: "21999999999",
            Job: "Mecânico",
            Avatar: "",
          },
          Historical: [
            {
              Id: 1,
              Type: "arrest",
              Date: NOW - DAY,
              Officer: "Cel. Dev Player",
              Services: 10,
              Fine: 0,
            },
            {
              Id: 2,
              Type: "fine",
              Date: NOW - 3 * DAY,
              Officer: "Cap. Ana Costa",
              Services: 0,
              Fine: 2500,
            },
          ],
        };
      },
      Firearms: () => [],
      Flyingarms: () => [],
      ClearRecord: ok,
      ClearRecords: ok,

      SearchUser: (b) => {
        const q = String(b?.Search ?? "").toLowerCase();
        const list = !q
          ? CITIZENS
          : CITIZENS.filter(
              (c) =>
                c.Name.toLowerCase().includes(q) ||
                String(c.Passport).includes(q),
            );
        return list.map((c) => ({ Passport: c.Passport, Name: c.Name }));
      },
      SearchOfficer: (b) => {
        const q = String(b?.Search ?? "").toLowerCase();
        const list = !q
          ? OFFICERS
          : OFFICERS.filter(
              (o) =>
                o.Name.toLowerCase().includes(q) ||
                String(o.Passport).includes(q),
            );
        return list.map((o) => ({ Passport: o.Passport, Name: o.Name }));
      },


      // ---- Uniformes ----
      Presets: () => ({
        Clothing: {
          tshirt: { item: 12, texture: 0 },
          torso: { item: 34, texture: 2 },
          pants: { item: 24, texture: 1 },
          shoes: { item: 10, texture: 0 },
          vest: { item: 8, texture: 0 },
        },
        List: [
          {
            Id: 1,
            Name: "Patrulha Padrão",
            Data: {
              tshirt: { item: 12, texture: 0 },
              pants: { item: 24, texture: 1 },
              shoes: { item: 10, texture: 0 },
            },
          },
          {
            Id: 2,
            Name: "Operações Táticas",
            Data: {
              torso: { item: 34, texture: 2 },
              vest: { item: 8, texture: 0 },
              pants: { item: 24, texture: 3 },
            },
          },
        ],
      }),
      CreatePreset: (b) => (console.log("[mock] CreatePreset", b), ++presetId),
      DestroyPreset: (b) => (console.log("[mock] DestroyPreset", b), true),
      ApplyPreset: (b) => (console.log("[mock] ApplyPreset", b), true),

      Webhooks: () => ({
        Chests: [
          { Id: 1, Label: "Baú Principal", Value: "" },
          { Id: 2, Label: "Baú de Armas", Value: "" },
        ],
        Logs: [
          {
            Id: 1,
            Type: "Store",
            Player: { Passport: 1042, Name: "Ana Souza" },
            Amount: 10,
            Item: "Bandagem",
            Date: now() - 1800,
          },
          {
            Id: 2,
            Type: "Take",
            Player: { Passport: 1077, Name: "Carlos Lima" },
            Amount: 3,
            Item: "Rádio",
            Date: now() - 5400,
          },
          {
            Id: 3,
            Type: "Store",
            Player: { Passport: 1103, Name: "Bruna Castro" },
            Amount: 25,
            Item: "Água",
            Date: now() - 9000,
          },
        ],
      }),
      LoadWebhooks: (b) => (console.log("[mock] LoadWebhooks", b), []),
      UpdateWebhooks: (b) => (console.log("[mock] UpdateWebhooks", b), ok()),
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(mdt|mugshot|vrp)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const [, resource, method] = match;
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }

    const handler = callbacks[resource]?.[method];
    if (!handler)
      console.warn(`[mock] callback não mockado: ${resource}/${method}`);
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? null), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers para testar eventos pelo console do navegador (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    perimetersLong: () => {
      perimeterData.Custom = Array.from({ length: 30 }, (_, i) => ({ Id: 'long-' + i, Name: 'Operação policial com nome longo na região central - Setor ' + (i + 1), Distance: 1000, Officer: 'Oficial Responsável com Nome Completo', Created: now() }));
    },
    perimetersError: (enabled = true) => { perimeterError = enabled; },
    perimetersEmpty: () => { perimeterData.Custom = []; perimeterData.Predefined.forEach(a => { a.Active = false; a.Officer = undefined; }); },
    open: () => send("Open"),
    close: () => send("Close"),
    user: (passport = 20001) => send("User", passport),
    notify: (type, title, text) =>
      send("Notify", { Type: type, Title: title, Message: text }),
    seized: () =>
      send("SeizedVehicle", {
        Vehicle: "Adder",
        Plate: "POL-0001",
        Owner: { Passport: 20001, Name: "João Silva" },
        Location: "Legion Square",
        Image: "",
      }),
  };

  const seed = () => {
    send("Open");

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                                            // abre o MDT (push Home + carrega player)",
        "  nui.close()                                           // fecha",
        "  nui.user(20001)                                       // abre ficha de um cidadão",
        "  nui.seized()                                          // fluxo de veículo apreendido",
        "  nui.notify('verde', 'Título', 'Mensagem')             // toast verde",
        "  nui.notify('vermelho', 'Erro', 'Algo deu errado')     // toast vermelho",
        "  nui.notify('amarelo', 'Aviso', 'Atenção')             // toast amarelo",
        "  nui.send('MeuEvento', { chave: 'valor' })             // evento customizado",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/onMounted (useNuiEvent registra handlers no onMounted).
  setTimeout(seed, 50);
}
