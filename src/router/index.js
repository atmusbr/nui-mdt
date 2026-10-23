import { createRouter, createWebHashHistory } from "vue-router";

import Home from "@views/Home.vue";
import Consult from "@views/Consult.vue";
import Individual from "@views/Individual.vue";
import Record from "@views/Record.vue";
import Patrol from "@views/Patrol.vue";
import PatrolCreate from "@views/PatrolCreate.vue";
import PatrolEdit from "@views/PatrolEdit.vue";
import Operations from "@views/Operations.vue";
import OperationsCreate from "@views/OperationsCreate.vue";
import OperationsEdit from "@views/OperationsEdit.vue";
import OperationsDetails from "@views/OperationsDetails.vue";
import ArrestRecords from "@views/ArrestRecords.vue";
import Arrest from "@views/Arrest.vue";
import Fine from "@views/Fine.vue";
import Warning from "@views/Warning.vue";
import PoliceReport from "@views/PoliceReport.vue";
import PoliceReportCreate from "@views/PoliceReportCreate.vue";
import PoliceReportEdit from "@views/PoliceReportEdit.vue";
import PoliceReportDetails from "@views/PoliceReportDetails.vue";
import InternalAffairs from "@views/InternalAffairs.vue";
import InternalAffairsCreate from "@views/InternalAffairsCreate.vue";
import InternalAffairsEdit from "@views/InternalAffairsEdit.vue";
import InternalAffairsDetails from "@views/InternalAffairsDetails.vue";
import Wanted from "@views/Wanted.vue";
import WantedCreate from "@views/WantedCreate.vue";
import WantedEdit from "@views/WantedEdit.vue";
import WantedDetails from "@views/WantedDetails.vue";
import SeizedVehicles from "@views/SeizedVehicles.vue";
import SeizedVehiclesCreate from "@views/SeizedVehiclesCreate.vue";
import Officers from "@views/Officers.vue";
import PenalCode from "@views/PenalCode.vue";
import Medals from "@views/Medals.vue";
import MedalsCreate from "@views/MedalsCreate.vue";
import MedalsEdit from "@views/MedalsEdit.vue";
import MedalsAssign from "@views/MedalsAssign.vue";
import Units from "@views/Units.vue";
import UnitsCreate from "@views/UnitsCreate.vue";
import UnitsEdit from "@views/UnitsEdit.vue";
import UnitsAssign from "@views/UnitsAssign.vue";
import Ranking from "@views/Ranking.vue";
import Bank from "@views/Bank.vue";
import Management from "@views/Management.vue";
import Permissions from "@views/Permissions.vue";
import Presets from "@/views/Presets.vue";
import Webhooks from "@/views/Webhooks.vue";

import Perimeters from "@views/Perimeters.vue";

const routes = [
  { path: "/Perimeters", name: "Perimeters", component: Perimeters },
  { path: "/", name: "Home", component: Home },
  { path: "/Consult", name: "Consult", component: Consult },
  { path: "/Individual/:id", name: "Individual", component: Individual },
  {
    path: "/Record/:type(arrest|fine|warning)/:id/:passport?",
    name: "Record",
    component: Record,
  },
  { path: "/Patrol", name: "Patrol", component: Patrol },
  { path: "/PatrolCreate", name: "PatrolCreate", component: PatrolCreate },
  { path: "/PatrolEdit/:id", name: "PatrolEdit", component: PatrolEdit },
  { path: "/Operations", name: "Operations", component: Operations },
  {
    path: "/OperationsCreate",
    name: "OperationsCreate",
    component: OperationsCreate,
  },
  {
    path: "/OperationsEdit/:id",
    name: "OperationsEdit",
    component: OperationsEdit,
  },
  {
    path: "/OperationsDetails/:id",
    name: "OperationsDetails",
    component: OperationsDetails,
  },
  { path: "/ArrestRecords", name: "ArrestRecords", component: ArrestRecords },
  { path: "/Arrest", name: "Arrest", component: Arrest },
  { path: "/Fine", name: "Fine", component: Fine },
  { path: "/Warning", name: "Warning", component: Warning },
  { path: "/PoliceReport", name: "PoliceReport", component: PoliceReport },
  {
    path: "/PoliceReportCreate",
    name: "PoliceReportCreate",
    component: PoliceReportCreate,
  },
  {
    path: "/PoliceReportEdit/:id",
    name: "PoliceReportEdit",
    component: PoliceReportEdit,
  },
  {
    path: "/PoliceReportDetails/:id",
    name: "PoliceReportDetails",
    component: PoliceReportDetails,
  },
  {
    path: "/InternalAffairs",
    name: "InternalAffairs",
    component: InternalAffairs,
  },
  {
    path: "/InternalAffairsCreate",
    name: "InternalAffairsCreate",
    component: InternalAffairsCreate,
  },
  {
    path: "/InternalAffairsEdit/:id",
    name: "InternalAffairsEdit",
    component: InternalAffairsEdit,
  },
  {
    path: "/InternalAffairsDetails/:id",
    name: "InternalAffairsDetails",
    component: InternalAffairsDetails,
  },
  { path: "/Wanted", name: "Wanted", component: Wanted },
  { path: "/WantedCreate", name: "WantedCreate", component: WantedCreate },
  { path: "/WantedEdit/:id", name: "WantedEdit", component: WantedEdit },
  {
    path: "/WantedDetails/:id",
    name: "WantedDetails",
    component: WantedDetails,
  },
  {
    path: "/SeizedVehicles",
    name: "SeizedVehicles",
    component: SeizedVehicles,
  },
  {
    path: "/SeizedVehiclesCreate",
    name: "SeizedVehiclesCreate",
    component: SeizedVehiclesCreate,
  },
  { path: "/Officers", name: "Officers", component: Officers },
  { path: "/PenalCode", name: "PenalCode", component: PenalCode },
  { path: "/Medals", name: "Medals", component: Medals },
  { path: "/MedalsCreate", name: "MedalsCreate", component: MedalsCreate },
  { path: "/MedalsEdit/:id", name: "MedalsEdit", component: MedalsEdit },
  { path: "/MedalsAssign/:id", name: "MedalsAssign", component: MedalsAssign },
  { path: "/Units", name: "Units", component: Units },
  { path: "/UnitsCreate", name: "UnitsCreate", component: UnitsCreate },
  { path: "/UnitsEdit/:id", name: "UnitsEdit", component: UnitsEdit },
  { path: "/UnitsAssign/:id", name: "UnitsAssign", component: UnitsAssign },
  { path: "/Ranking", name: "Ranking", component: Ranking },
  { path: "/Bank", name: "Bank", component: Bank },
  { path: "/Management", name: "Management", component: Management },
  { path: "/Permissions", name: "Permissions", component: Permissions },
  { path: "/Presets", name: "Presets", component: Presets },
  { path: "/Webhooks", name: "Webhooks", component: Webhooks },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
