import React, { useEffect, useState, useMemo } from "react";
import "./rapports_audits.css";
import "./media_print_rapports_audits.css"
import useDebounce from '../hooks/UseDebounce';

// import { allSimulationsAuditsMock } from "./mocks";
import { useAuditActions, type AuditRowData } from "./fetch_audits";
import RechercheInput from "../global/Recherche";
import FooterPagination from "../global/FooterPagination";
import { Printer } from "lucide-react";
import { impressionPreview } from "../outils/ImpressionPreview";

const RapportsTableauAudits = () => {

  
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(50);

  const debouncedSearch= useDebounce(searchTerm, 300);
  
  const offset = (currentPage - 1) * itemsPerPage;  
  const { data = [], count = 0, loading, error } = useAuditActions(
    itemsPerPage,
    offset,
    actionFilter,
    debouncedSearch
  );
  
  const [expandedCell, setExpandedCell] = useState<{
    id: number;
    type: "old" | "new";
  } | null>(null);

  const dataWithKeys = useMemo(
    () => data.map((item, idx) => ({ ...item, uniqueKey: `${item.id}-${idx}` })),
    [data]
  );

  // --- NOUVEAU : Fermeture auto au clic extérieur ---
  useEffect(() => {
    // Si le clic n'est pas sur une cellule JSON ou un déclencheur    
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".json-cell")) setExpandedCell(null);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Votre fonction simplifiée
  const handleDataView = (
    e: React.MouseEvent<HTMLElement>,
    data: AuditRowData | null
  ): void => {
    e.stopPropagation();
    if (!data) return;

    console.log(data);
  };

  const toggleCell = (id: number, type: "old" | "new"): void => {
    setExpandedCell((prev) =>
      prev?.id === id && prev?.type === type
        ? null
        : { id, type }
    );
  };
  
  const totalPages = Math.ceil(count / itemsPerPage);
  const safeCurrentPage = currentPage > totalPages ? (totalPages > 0 ? totalPages : 1) : currentPage;
  
  // --- LOGIQUE DE SÉLECTION CORRIGÉE ---
  const handleSelectItem = (uniqueKey: string) => {
    setSelectedItems((prev) =>
      prev.includes(uniqueKey)
        ? prev.filter((item) => item !== uniqueKey)
        : [...prev, uniqueKey]
    );
  };

  const handleSelectAll = () => {
    const currentKeys = dataWithKeys.map((item) => item.uniqueKey);
    const allSelectedOnPage = currentKeys.every((key) => selectedItems.includes(key));

    if (allSelectedOnPage) {
      setSelectedItems((prev) => prev.filter((key) => !currentKeys.includes(key)));
    } else {
      setSelectedItems((prev) => [...new Set([...prev, ...currentKeys])]);
    }
  };

  return (
    <section className="content-area">
      <div className="filter-row">
        <RechercheInput 
          value={searchTerm}
          onChange={(val) => {
            setSearchTerm(val);
            setCurrentPage(1); 
          }}
          placeholder="Rechercher table | utilisateur | date" 
        />
      
        <div className="action-btns">
          <div className="rows-action">
            <span className="label-action-audit">Action:</span>
            <select 
              className="filter-select-action"
              value={actionFilter}
              onChange={(e) => { setActionFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="">Tous Action</option>
              <option value="INSERT">Insert</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
            </select>
          </div>
          
          <div className="print-group">
            <button onClick={() => impressionPreview(loading)} className="btn-print">
              <Printer/>
            </button>
          </div>
        </div>
      </div>
      {loading ? (
        <div className="state-message">
          <div className="spinner"></div>
          <p>Chargement des audits...</p>
        </div>
      ) : error ? (
        <div className="state-message error">
          <p>{error}</p>
        </div>
      ) : (
        <div className="content-inner-audit">
          
          {selectedItems.length > 0 && (
            <div className="bulk-actions">
              <button
                className="delete-selected-btn"
                onClick={() => console.log("Supprimer keys:", selectedItems)}
              >
                Supprimer ({selectedItems.length}) ligne(s)
              </button>
            </div>
          )}

          {count == 0 ? (
            <div className="empty-results-audit">
              <p>Aucun résultat</p>
            </div>
          ) :(
            <div className="table-wrapper">
              <div className="print-area table-wrapper-field">
                <table>
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          className="checkbox"
                          onChange={handleSelectAll}
                          checked={dataWithKeys.length > 0 && dataWithKeys.every(item => selectedItems.includes(item.uniqueKey))}
                        />
                      </th>
                      <th>ID</th>
                      <th>ACTION</th>
                      <th>TABLE</th>
                      <th>ID TABLE</th>
                      <th>UTILISATEUR</th>
                      <th>DATE HEURE</th>
                      <th>ANCIENNES DONNEES</th>
                      <th>NOUVELLES DONNEES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dataWithKeys.map((row) => (
                      <tr key={row.uniqueKey}>
                        <td>
                          <input
                            type="checkbox"
                            className="checkbox"
                            checked={selectedItems.includes(row.uniqueKey)}
                            onChange={() => handleSelectItem(row.uniqueKey)}
                          />
                        </td>
                        <td>{row.id}</td>
                        <td>
                          <span className={`action-pill ${row.action.toLowerCase()}`}>
                            {row.action}
                          </span>
                        </td>
                        <td className="font-medium">{row.table_name}</td>
                        <td>{row.row_id}</td>
                        <td>{row.username}</td>
                        <td className="truncate-text">{row.dateheure}</td>
                        <td className="json-cell" onClick={() => toggleCell(row.id, 'old')}>
                          <div className={`json-trigger ${expandedCell?.id === row.id && expandedCell?.type === 'old' ? 'active' : ''}`}>
                            {row.old_data ? (
                                expandedCell?.id === row.id && expandedCell?.type === 'old' ? 
                                <pre onClick={(e) => handleDataView(e, row.new_data)} className="json-viewer">{JSON.stringify(row.old_data, null, 2)}</pre> : 
                                <span className="json-placeholder">{'{ ... }'}</span>
                            ) : (
                              <span className="null-value">—</span>
                            )}
                          </div>
                        </td>
                        <td className="json-cell" onClick={() => toggleCell(row.id, 'new')}>
                          <div className={`json-trigger ${expandedCell?.id === row.id && expandedCell?.type === 'new' ? 'active' : ''}`}>
                            {row.new_data ? (
                                expandedCell?.id === row.id && expandedCell?.type === 'new' ? 
                                <pre
                                  onClick={(e: React.MouseEvent<HTMLPreElement>) =>
                                    handleDataView(e, row.new_data)
                                  }
                                  className="json-viewer"
                                >
                                  {JSON.stringify(row.new_data, null, 2)}
                                </pre>: 
                                <span className="json-placeholder">{'{ ... }'}</span>
                            ) : (
                              <span className="null-value">—</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
    </section>
  );
};

export default RapportsTableauAudits;