import { 
  LayoutDashboard, Users, Building2, Wallet, 
  RefreshCcw, BarChart3, Bell, Settings 
} from "lucide-react";
import { ImPriceTags } from "react-icons/im";

import RapportsTableauAudits from "../audit/RapportsTableauAudits";
import RenduTarifs from "../tarif/RenduTarifs";

// On définit le type pour TypeScript (optionnel mais recommandé)
export interface SidebarTab {
  name: string;
  icon?: React.ReactNode;
  component: React.ReactNode | null;
  subTabs?: { name: string; component: React.ReactNode | null }[];
}

export const getSidebarConfig = (user: any): SidebarTab[] => {
  const isAdmin = user?.first_name?.toLowerCase().includes("admin") && 
                  user?.email?.toLowerCase().includes("admin");
  
  return [
    { name: "Tableau de bord", icon: <LayoutDashboard size={20} />, component: null },
    { name: "User Management", icon: <Users size={20} />, component: null },
    { name: "Property Management", icon: <Building2 size={20} />, component: null },
    { name: "Funds and Escrow", icon: <Wallet size={20} />, component: null },
    { name: "Secondary Market", icon: <RefreshCcw size={20} />, component: null },
    { 
      name: "Tarification", 
      icon: <ImPriceTags size={20} />, 
      component: <RenduTarifs />,
      subTabs: [
        { name: "Rendu Tarifs", component: <RenduTarifs /> },
        { name: "Simulation", component: null },
        { name: "Formulaire", component: null },
        { name: "Historique", component: null },
      ]
    },

    // Injection dynamique
    ...(isAdmin ? [{ 
      name: "Audit rapports & logs", 
      icon: <BarChart3 size={20} />, 
      component: <RapportsTableauAudits />,
      subTabs: [
        { name: "Rapports tableau", component: <RapportsTableauAudits /> },
        { name: "Investments", component: null },
        { name: "Payouts Distributions", component: null },
        { name: "Property Listings", component: null },
      ]
    }] : []),

    { name: "Notifications", icon: <Bell size={20} />, component: null },
    { name: "Paramètres", icon: <Settings size={20} />, component: null },
  ];
};