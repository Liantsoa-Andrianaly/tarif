import React from "react";

interface InputFieldProps {
  label: string;
  type: string;
  placeholder?: string;
  value?: string; // ajouté
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; // ajouté
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  type,
  placeholder,
  value,
  onChange,
}) => {
  return (
    <div className="input-group">
      <label>{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}         // maintenant accepté
        onChange={onChange}   // maintenant accepté
        required
      />
    </div>
  );
};

export default InputField;
