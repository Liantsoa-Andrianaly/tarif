import React from 'react';
import { ChevronFirst, ChevronLast } from 'lucide-react';
import './footer_pagination.css'

interface FooterPaginationProps {
  safeCurrentPage: number;
  totalPages: number;
  itemsPerPage: number;
  setItemsPerPage: (value: number) => void;
  setCurrentPage: (page: number) => void;
}

const FooterPagination: React.FC<FooterPaginationProps> = ({
  safeCurrentPage,
  totalPages,
  itemsPerPage,
  setItemsPerPage,
  setCurrentPage,
}) => {

    const renderPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    // 'start' peut changer, donc on garde 'let'
    let start = Math.max(1, safeCurrentPage - 2);
    
    // 'end' est calculé ici et ne change plus : on utilise 'const'
    const end = Math.min(totalPages, start + maxVisible - 1);

    // On ajuste 'start' si on est proche de la fin pour toujours afficher 5 pages
    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(
        <button 
          key={i} 
          className={`page-num ${safeCurrentPage === i ? "active" : ""}`}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </button>
      );
    }
    return pages;
  };

  const goToNextPage = () => { if (safeCurrentPage < totalPages) setCurrentPage(safeCurrentPage + 1); };
  const goToPrevPage = () => { if (safeCurrentPage > 1) setCurrentPage(safeCurrentPage - 1); };

  return (
    <footer className="pagination">
      <span className="page-sur">
        Page {safeCurrentPage}<span className="hide-mobile"> sur </span> {totalPages || 1}
      </span>

      <div className="page-controls">
        <div className="lignes-par-page">
          <span>Lignes:</span>
          <select 
            value={itemsPerPage} 
            onChange={(e) => { 
              setItemsPerPage(Number(e.target.value)); 
              setCurrentPage(1); 
            }} 
            className="filter-select"
          >
            <option value={5}>5</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
          
        {/* Navigation */}
        <button 
          className="page-btn" 
          onClick={goToPrevPage} 
          disabled={safeCurrentPage === 1}
        >
          <ChevronFirst size={16} /> 
          <span className="precedent-table">Précédent</span>
        </button>
    
        <div className="page-numbers-group">
          {renderPageNumbers()}
        </div>
    
        <button 
          className="page-btn" 
          onClick={goToNextPage} 
          disabled={safeCurrentPage === totalPages || totalPages === 0}
        >
          <span className="suivant-table">Suivant</span> 
          <ChevronLast size={16} />
        </button>
      </div>
    </footer>
  );
};

export default FooterPagination;