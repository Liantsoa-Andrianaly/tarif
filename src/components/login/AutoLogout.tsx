import React, { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";

interface AutoLogoutProps {
  timeoutMinutes?: number; // durée totale avant déconnexion
  warningMinutes?: number; // durée avant popup
}

const AutoLogout: React.FC<AutoLogoutProps> = ({ timeoutMinutes = 5, warningMinutes = 1 }) => {
  const logoutTimer = useRef<number | null>(null);
  const warningTimer = useRef<number | null>(null);
  const countdownTimer = useRef<number | null>(null);

  const [showWarning, setShowWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(warningMinutes * 60);

  const logout = () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    localStorage.removeItem("first_name");
    localStorage.removeItem("last_name");
    localStorage.removeItem("email");
    window.location.href = "/login";
  };

  const resetTimer = () => {
    // Nettoyer les timers existants
    if (logoutTimer.current) clearTimeout(logoutTimer.current);
    if (warningTimer.current) clearTimeout(warningTimer.current);
    if (countdownTimer.current) clearInterval(countdownTimer.current);

    setShowWarning(false);
    setSecondsLeft(warningMinutes * 60);

    // Timer pour afficher le popup
    warningTimer.current = window.setTimeout(() => {
      setShowWarning(true);
      startCountdown();
    }, (timeoutMinutes - warningMinutes) * 60 * 1000);

    // Timer final pour déconnexion
    logoutTimer.current = window.setTimeout(() => {
      logout();
    }, timeoutMinutes * 60 * 1000);
  };

  const startCountdown = () => {
    setSecondsLeft(warningMinutes * 60); // reset
    countdownTimer.current = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(countdownTimer.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    const events = ["mousemove", "keydown", "mousedown", "touchstart", "scroll"];
    const handleActivity = () => resetTimer();

    events.forEach(event => window.addEventListener(event, handleActivity));

    resetTimer(); // Démarrage initial

    return () => {
      if (logoutTimer.current) clearTimeout(logoutTimer.current);
      if (warningTimer.current) clearTimeout(warningTimer.current);
      if (countdownTimer.current) clearInterval(countdownTimer.current);
      events.forEach(event => window.removeEventListener(event, handleActivity));
    };
  }, [timeoutMinutes, warningMinutes]);

  return (
    <>
      {showWarning && (
        <div style={{
          position: "fixed",
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 9999
        }}>
          <div style={{
            background: "white", padding: "20px", borderRadius: "8px", textAlign: "center", maxWidth: "400px"
          }}>
            <p>
              INACTIVITÉ : Vous allez être déconnecté dans {Math.floor(secondsLeft / 60)}:{("0" + (secondsLeft % 60)).slice(-2)} minutes !
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default AutoLogout;