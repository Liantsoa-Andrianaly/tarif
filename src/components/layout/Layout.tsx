import React, { useState, useEffect, useRef} from "react";
import { 
  BarChart3, Bell, 
  ChevronLeft, ChevronRight, LogOut 
} from "lucide-react";

import "./layout.css";
import "./layout_media_query.css";
import handleLogout from "../login/Logout";
import AutoLogout from "../login/AutoLogout";
import { getSidebarConfig } from "./SideBarsMenu";

const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  
  const [activeTab, setActiveTab] = useState("Tableau de bord");

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const tabsRef = useRef<HTMLDivElement>(null);

  const handleTabClick = (name: string, e: React.MouseEvent<HTMLButtonElement>) => {
    setActiveTab(name);
    
    // Centre l'onglet cliqué dans la barre de scroll
    const target = e.currentTarget;
    target.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  };
  
  const navRef = useRef(null);
  const [scrollPosition, setScrollPosition] = useState("left");

  useEffect(() => {
    // 1. Logique pour fermer le profil au clic extérieur
    // On utilise l'événement natif du DOM
    const closeProfile = (e: globalThis.MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // On vérifie si le clic est en dehors du bouton et du menu
      if (target && !target.closest('.header-right')) {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen) {
      // TypeScript accepte maintenant car le type correspond au Window Event
      window.addEventListener('click', closeProfile);
    }

    // 2. Initialisation du scroll
    handleScroll();
    window.addEventListener('resize', handleScroll);

    // 3. NETTOYAGE (Cleanup)
    return () => {
      window.removeEventListener('click', closeProfile);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isProfileOpen]); // handleScroll devrait idéalement être wrappé dans un useCallback

  const handleScroll = () => {
    if (navRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = navRef.current;
      
      // Cas 1 : Tout le contenu est déjà visible (pas de scroll possible)
      if (scrollWidth <= clientWidth) {
        setScrollPosition("none");
      } 
      // Cas 2 : On est au tout début
      else if (scrollLeft <= 5) {
        setScrollPosition("left");
      } 
      // Cas 3 : On est à la toute fin
      else if (scrollLeft + clientWidth >= scrollWidth - 5) {
        setScrollPosition("right");
      } 
      // Cas 4 : On est entre les deux
      else {
        setScrollPosition("middle");
      }
    }
  };

  // 🔹 Récupération des infos utilisateur depuis localStorage
  const user = {
    first_name: localStorage.getItem("first_name") || "",
    last_name: localStorage.getItem("last_name") || "",
    email: localStorage.getItem("email") || "",
  };
  
  const sidebarTabs = getSidebarConfig(user);
  
  const activeParent = sidebarTabs.find(tab => 
    tab.name === activeTab || tab.subTabs?.some(st => st.name === activeTab)
  );
  
  const currentSubTabs = activeParent?.subTabs || [];
  
  const selectedTab = currentSubTabs.find(st => st.name === activeTab) || activeParent;
  const contentToRender = selectedTab?.component;

  return (
    <div className="layout">
      <AutoLogout timeoutMinutes={10} warningMinutes={0.2} />
      {/* SIDEBAR */}
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-top">
        <div className="logo-section">
          <div className="logo-box">
            {/* Remplace l'icône par ton image */}
            <img 
              src="http://151.80.234.242:3006/api/public/dl/jQT4bq5Y" 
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

        <nav className={`sidebar-nav ${scrollPosition}`}>
          <ul ref={navRef} onScroll={handleScroll}>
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
            <img
              src={`https://ui-avatars.com/api/?name=${user.first_name}+${user.last_name}&background=2d5a27&color=fff`}
              alt="avatar"
            />
            {!collapsed && (
              <div className="user-info">
                <span className="name" title={`${user.first_name} ${user.last_name}`}>
                  {user.first_name} {user.last_name}
                </span>
                <span className="email">{user.email}</span>
              </div>
            )}
            {!collapsed && (
              <span 
                title="Se déconnecter" 
                onClick={handleLogout}
                className="logout-icon-container"
                style={{ cursor: 'pointer', marginLeft: 'auto', marginRight: 15, display: 'flex' }}
              >
                <LogOut size={16} className="logout-icon" />
              </span>
            )}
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
                <Bell size={25} />
                <span className="notif-dot"></span>
              </div>
              <div className="profile-media-query" onClick={() => setIsProfileOpen(!isProfileOpen)}>
                <img
                  src={`https://ui-avatars.com/api/?name=${user.first_name}+${user.last_name}&background=2d5a27&color=fff`}
                  alt="avatar"
                />
                {isProfileOpen && ( 
                  <div className="profile-viewer">
                    <div className="viewer-user-details">
                      <span className="viewer-name">
                        {user.first_name} {user.last_name}
                      </span>
                      <span className="viewer-email">{user.email}</span>
                    </div>
                    
                    <div className="viewer-divider" />

                    <button 
                      className="logout-button-viewer" 
                      onClick={handleLogout}
                      title="Se déconnecter"
                    >
                      <LogOut size={16} />
                      <span>Se déconnecter</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
      
          {/* La barre ne s'affiche que s'il y a des sous-onglets pour l'onglet sélectionné */}
          {currentSubTabs.length > 0 && (
            <div className="tabs-bar" ref={tabsRef}>
              {currentSubTabs.map(sub => (
                <button
                  key={sub.name}
                  className={activeTab === sub.name ? "tab active" : "tab"}
                  onClick={(e) => handleTabClick(sub.name, e)}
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
                  onClick={() => setActiveTab("Tableau de bord")}
                  className="btn-retour-dashboard" 
                  style={{ marginTop: '20px', backgroundColor: 'white' }}
                >
                  Retour au Tableau de bord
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