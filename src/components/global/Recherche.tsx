import React from 'react';
import { Search } from 'lucide-react';
import './recherche.css';

interface RechercheInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string; // Pour des ajustements optionnels
}

const RechercheInput: React.FC<RechercheInputProps> = ({ 
  value, 
  onChange, 
  placeholder = "Rechercher...", 
  className = "" 
}) => {
  return (
    <div className={`search-box ${className}`}>
      <Search size={18} className="search-icon" />
      <input 
        type="text" 
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
};

export default RechercheInput;