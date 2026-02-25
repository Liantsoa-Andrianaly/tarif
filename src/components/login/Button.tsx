import React from "react";

// Typage des props
interface ButtonProps {
  text: string;
}

const Button: React.FC<ButtonProps> = ({ text }) => {
  return (
    <button type="submit" className="primary-btn">
      {text}
    </button>
  );
};

export default Button;
