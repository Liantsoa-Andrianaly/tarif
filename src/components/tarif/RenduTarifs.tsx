import React, { useState, useEffect } from 'react';
import { Truck, Package, PlaneTakeoff, CheckCheck, ArrowBigRightDash, PlaneTakeoffIcon, Slash } from 'lucide-react';
import './rendu_tarifs.css';
import { useAllSimmulationTarifs } from './fetch_tarifs';
import RechercheInput from '../global/Recherche';
import useDebounce from '../hooks/UseDebounce';
import FooterPagination from '../global/FooterPagination';

const RenduTarifs: React.FC = () => {

  // Pagination dynamique
  const [itemsPerPage, setItemsPerPage] = useState<number>(50);
  const [currentPage, setCurrentPage] = useState(1);
   
  
  // États input
  const [inputDepart, setInputDepart] = useState("");
  const [inputDest, setInputDest] = useState("");
  

  const debouncedDepart = useDebounce(inputDepart, 300);
  const debouncedDest = useDebounce(inputDest, 300);

  const offset = (currentPage - 1) * itemsPerPage;

  const { data=[], count = 0, loading, error } = useAllSimmulationTarifs(
    itemsPerPage,
    offset,
    debouncedDepart,
    debouncedDest
  );

  const totalPages = Math.ceil(count / itemsPerPage) || 1;

  const safeCurrentPage = Math.min(currentPage, totalPages);
  

  // Responsive Android = afficher 100 per page
  /*
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setItemsPerPage(100); // limite haute mais jamais 0
      } else {
        setItemsPerPage(50);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  */


  // Reset page si recherche change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedDepart, debouncedDest]);

    const getTransportIcon = (mode: string) => {
    switch (mode?.toLowerCase()) {
      case 'terre': return <Truck />;
      case 'avion': return <PlaneTakeoff />;
      default: return null;
    }
  };

  return (
    <div className="transport-app">
      {/* HEADER */}
      <header className="transport-header-inline">
        <div className="header-brand">
          <div className="icon-wrapper-small">
            <Truck size={25} color="var(--text-main)" />
            <Slash size={25} color="var(--text-main)" />
            <PlaneTakeoffIcon size={25} color="var(--text-main)" />
          </div>
          <div className="count-badge">
            {count} tarif(s) trouvé(s)
          </div>
        </div>

        <div className="header-filters-inline">
          <RechercheInput 
            value={inputDepart} 
            onChange={setInputDepart} 
            placeholder="Départ..." 
          />
          <RechercheInput 
            value={inputDest} 
            onChange={setInputDest} 
            placeholder="Destination..." 
          />
        </div>
      </header>

    {/* CONTENU */}
      {loading ? (
        <div className="state-message">
          <div className="spinner"></div>
          <p>Chargement des tarifs...</p>
        </div>
      ) : error ? (
        <div className="state-message error">
          <p>{error}</p>
        </div>
      ) : (
        <div className="content-inner-tarif">
          {count == 0 ? (
            <div className="empty-results-tarif">
              <p>Aucun résultat</p>
            </div>
          ) : (
            <div className="tarifs-grid">
              {data.map((tarif) => (
                <div key={tarif.id} className="tarif-card">
                  
                  <div className="card-bg-icon">
                    {getTransportIcon(tarif.mode_transport)} 
                  </div>
                  <div className="card-header">
                    <div className="route-display">
                      <div className="location-step">
                        <span className="city-text">{tarif.depart}</span>
                      </div>

                      <ArrowBigRightDash className='icon-depart-dest' size={20}/>

                      <div className="location-step">
                        <span className="city-text">{tarif.destination}</span>
                      </div>

                      <div className="badge-container">
                        <span className="class-badge-pill">
                          classe {tarif.classe}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="card-body">
                    <div className="weight-price">
                      <div className='weight-container'>
                        <div className="package-icon-box">
                          <Package size={40} color="var(--text-light)" />
                        </div>
                        <div className="weight-text">
                          <small>Poids (min-max)</small>
                            <p>
                              {tarif.poids_min}
                              {Number(tarif.poids_max) >= 999999 
                                ? " kg et plus" 
                                : ` - ${tarif.poids_max} kg`}
                            </p>
                        </div>
                      </div>

                      <div className="price-section">
                        <div className="price-value">
                          <span>
                            {Number(tarif.poids_max) >= 999999 
                              ? " à multiplier Ar" 
                              : "Ar"}
                          </span> 
                          {Number(tarif.prix).toLocaleString('fr-FR')}
                        </div>

                        {tarif.actif && (
                          <CheckCheck 
                            size={24} 
                            color="var(--success)" 
                            className="status-icon" 
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <FooterPagination
            safeCurrentPage={safeCurrentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            setCurrentPage={setCurrentPage}
          />
          
        </div>
      )}
    </div>
  );
};

export default RenduTarifs;