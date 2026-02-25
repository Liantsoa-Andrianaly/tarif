import Cookies from "js-cookie";


const handleLogout = () => {
    // Supprimer les tokens
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");

    // 🔹 Supprimer les infos utilisateur stockées
    localStorage.removeItem("first_name");
    localStorage.removeItem("last_name");
    localStorage.removeItem("email");

    // Redirection vers la page de login
    window.location.href = "/login";
};

export default handleLogout;