import React, { useState } from "react";
import { 
  LayoutDashboard, Users, Building2, Wallet, 
  BarChart3, RefreshCcw, Settings, Bell, 
  ChevronLeft, ChevronRight, LogOut 
} from "lucide-react";

// On importe RapportsTableau qui contient maintenant toute la logique de la table d'audit
import RapportsTableau from "./RapportsTableau";

import "./variables.css";
import "./layout.css";

const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  
  // On initialise sur l'onglet par défaut
  const [activeTab, setActiveTab] = useState("Dashboard");
  
  const sidebarTabs = [
    { name: "Dashboard", icon: <LayoutDashboard size={20} />, component: null },
    { name: "User Management", icon: <Users size={20} />, component: null },
    { name: "Property Management", icon: <Building2 size={20} />, component: null },
    { name: "Funds and Escrow", icon: <Wallet size={20} />, component: null },
    { name: "Secondary Market", icon: <RefreshCcw size={20} />, component: null },
    { name: "Client Management", icon: <Users size={20} />, component: null },
    { 
      name: "Audit rapports & logs", 
      icon: <BarChart3 size={20} />, 
      component: <RapportsTableau />,
      // Les sous-onglets sont rattachés ici
      subTabs: [
        { name: "Rapports tableau", component: <RapportsTableau /> },
        { name: "Investments", component: null },
        { name: "Payouts/Distributions", component: null },
        { name: "Property Listings", component: null },
      ]
    },
    { name: "Notifications", icon: <Bell size={20} />, component: null },
    { name: "Settings", icon: <Settings size={20} />, component: null },
  ];
  
  // 1. On identifie le parent actif (via la sidebar ou le sous-onglet)
  const activeParent = sidebarTabs.find(tab => 
    tab.name === activeTab || tab.subTabs?.some(st => st.name === activeTab)
  );
  
  // 2. On récupère les sous-onglets s'ils existent
  const currentSubTabs = activeParent?.subTabs || [];
  
  // 3. On extrait le composant spécifique (celui du sous-onglet s'il y en a un, sinon celui du parent)
  const selectedTab = currentSubTabs.find(st => st.name === activeTab) || activeParent;
  const contentToRender = selectedTab?.component;

  return (
    <div className="layout">
      {/* SIDEBAR */}
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-top">
        <div className="logo-section">
          <div className="logo-box">
            {/* Remplace l'icône par ton image */}
            <img 
              src="https://lh3.googleusercontent.com/u/0/d/1BtFFYj8iSbgnpkW-Bi4Wopk7cfWVWV45" 
              alt="RapidOps Logo" 
              className="sidebar-logo-img" 
            />
          </div>
          {!collapsed && <span className="logo-text">RapidOps</span>}
        </div>
        <button className="collapse-toggle" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

        <nav className="sidebar-nav">
          <ul>
            {sidebarTabs.map((tab) => (
              <li 
                key={tab.name} 
                className={activeParent?.name === tab.name ? "active" : ""} 
                onClick={() => {
                  // Si l'onglet a des sous-onglets, on va sur le 1er, sinon sur l'onglet lui-même
                  setActiveTab(tab.subTabs ? tab.subTabs[0].name : tab.name);
                }}
              >
                {tab.icon}
                {!collapsed && <span>{tab.name}</span>}
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <img src="https://ui-avatars.com/api/?name=Ary+Fenitra&background=2d5a27&color=fff" alt="avatar" />
            {!collapsed && (
              <div className="user-info">
                <span className="name">Ary Fenitra</span>
                <span className="email">aryfenitra@gmail.com</span>
              </div>
            )}
            {!collapsed && <LogOut size={16} className="logout-icon" style={{cursor: 'pointer', marginLeft: 'auto'}} />}
          </div>
        </div>
      </aside>
      
      {/* MAIN CONTENT */}
      <main className="main-container">
        <header className="main-header">
          <div className="header-title-row">
            <h1>{activeParent?.name}</h1> 
            <div className="header-right">
              <div className="bell-container">
                <Bell size={20} />
                <span className="notif-dot"></span>
              </div>
              <img src="https://ui-avatars.com/api/?name=Admin" className="admin-avatar" alt="admin" />
            </div>
          </div>
      
          {/* La barre ne s'affiche que s'il y a des sous-onglets pour l'onglet sélectionné */}
          {currentSubTabs.length > 0 && (
            <div className="tabs-bar">
              {currentSubTabs.map(sub => (
                <button
                  key={sub.name}
                  className={activeTab === sub.name ? "tab active" : "tab"}
                  onClick={() => setActiveTab(sub.name)}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          )}
        </header>
        
        <div className="content-body">
          {contentToRender ? (
            /* Cas : Rapports tableau -> Affiche le composant */
            contentToRender
          ) : (
            /* Cas : Investments ou Payouts (null) -> Affiche le message centré */
            <div className="empty-content">
              <div className="empty-card">
                {/* Icône fantôme ou construction */}
                <div style={{ opacity: 0.2, marginBottom: '10px' }}>
                  <BarChart3 size={64} />
                </div>
                
                <h3>{activeTab}</h3>
                <p>Ce module est actuellement en cours de développement.</p>
                
                {/* Optionnel : un petit bouton de retour pour l'UX */}
                <button 
                  onClick={() => setActiveTab("Dashboard")}
                  className="page-btn" 
                  style={{ marginTop: '20px', backgroundColor: 'white' }}
                >
                  Retour au Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
        
      </main>
    </div>
  );
};

export default Layout;