import React, { useState } from "react";
import InputField from "./InputField";
import Button from "./Button";
import Cookies from "js-cookie";
import "./login.css";

const Login: React.FC = () => {
  // États pour username et mot de passe
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Fonction de soumission
  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement, SubmitEvent>) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("http://151.80.234.242:8088/api/token/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        // credentials: "include"
      });


      if (!response.ok) {
        throw new Error("Identifiants invalides");
      }

      // JSON renvoyé par API
      const data: {
        access: string;
        refresh: string;
        first_name: string;
        last_name: string;
        email: string;
      } = await response.json();

      // Stockage des tokens JWT dans les cookies du navigateur
      // ⚠ Nous sommes en HTTP (pas HTTPS), donc :
      // - secure: false → obligatoire sinon le navigateur rejette le cookie
      // - sameSite: "lax" → autorisé en HTTP ( "none" exigerait HTTPS )
      // En production (HTTPS), il faudra mettre secure: true
      Cookies.set("accessToken", data.access, { secure: false, sameSite: "lax" });
      Cookies.set("refreshToken", data.refresh, { secure: false, sameSite: "lax" });

      // Stockage des infos user dans localStorage ou state global / context
      localStorage.setItem("first_name", data.first_name);
      localStorage.setItem("last_name", data.last_name);
      localStorage.setItem("email", data.email);

      // Redirection vers dashboard
      window.location.href = "/";

    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Une erreur est survenue");
      }
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <h2>Bienvenue</h2>
          <p>Connectez-vous à votre compte</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <InputField
            label="Nom d'utilisateur"
            type="text"
            placeholder="Nom d'utilisateur"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <InputField
            label="Mot de passe"
            type="password"
            placeholder="********"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

      
          <Button text="Se connecter" />
        </form>

        {error && <p className="error">{error}</p>}

      
      </div>
    </div>
  );
};

export default Login;
