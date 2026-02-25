import os
import sys
import threading
import locale
from datetime import datetime
from objets.Bridge import Bridge
from objets.SecureWeb import SecureWebPage
from objets.Tools import resize_window_proportion
from dotenv import load_dotenv

load_dotenv()

# =========================
# ENVIRONNEMENT STABLE WINDOWS
# =========================
os.environ["QT_OPENGL"] = "software"
os.environ["QTWEBENGINE_DISABLE_SANDBOX"] = "1"
os.environ["QTWEBENGINE_CHROMIUM_FLAGS"] = (
    "--disable-gpu "
    "--disable-d3d11 "
    "--disable-direct-composition "
    "--disable-gpu-compositing "
)

import requests

# =========================
# PySide6 Core
# =========================
from PySide6.QtCore import (
    Qt,
    QUrl,
    QTimer,
)

# =========================
# PySide6 Widgets
# =========================
from PySide6.QtWidgets import (
    QApplication,
    QMainWindow,
    QWidget,
    QVBoxLayout,
    QLabel,
)

# =========================
# WebEngine
# =========================
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtWebEngineCore import QWebEngineProfile
from PySide6.QtWebChannel import QWebChannel

# =========================
# Import Extras
# =========================
from PySide6.QtGui import QIcon

# =========================
# APPLICATION PRINCIPALE
# =========================

class RapidOpsApp(QMainWindow):
    def __init__(self):
        super().__init__()
        self._closing = False

        self.configure_locale()
        self.configure_window()
        self.configure_webengine()
        self.build_ui()
        self.load_application()

    # =========================
    # LOCALE
    # =========================
    def configure_locale(self):
        try:
            locale.setlocale(locale.LC_TIME, "fr_FR.UTF-8")
        except:
            try:
                locale.setlocale(locale.LC_TIME, "fr_FR")
            except:
                pass

    # =========================
    # FENÊTRE
    # =========================
    def configure_window(self):

        def get_french_date():
            jours = [
                "Lundi", "Mardi", "Mercredi",
                "Jeudi", "Vendredi", "Samedi", "Dimanche"
            ]

            mois = [
                "janvier", "février", "mars", "avril",
                "mai", "juin", "juillet", "août",
                "septembre", "octobre", "novembre", "décembre"
            ]

            now = datetime.now()
            jour = jours[now.weekday()]
            date = f"{now.day} {mois[now.month - 1]} {now.year}"

            return f"{jour}, {date}"

        self.setWindowTitle(get_french_date())
        self.setWindowIcon(QIcon("rapidops.ico"))
        resize_window_proportion(self)

    # =========================
    # WEBENGINE
    # =========================
    def configure_webengine(self):
        self.profile = QWebEngineProfile(self)

        self.profile.setHttpCacheType(QWebEngineProfile.MemoryHttpCache)
        self.profile.setPersistentCookiesPolicy(
            QWebEngineProfile.NoPersistentCookies
        )

        self.page = SecureWebPage(self.profile, self)

        self.browser = QWebEngineView()
        self.browser.setPage(self.page)
        self.browser.hide()

        self.browser.loadFinished.connect(self.on_load_finished)

        # WebChannel
        self.channel = QWebChannel()
        self.bridge = Bridge(self.browser)
        self.channel.registerObject("qtBridge", self.bridge)
        self.page.setWebChannel(self.channel)

    # =========================
    # UI
    # =========================
    def build_ui(self):
        self.container = QWidget()
        self.setCentralWidget(self.container)

        layout = QVBoxLayout(self.container)
        layout.setContentsMargins(0, 0, 0, 0)

        self.status_label = QLabel("Chargement de l'application ...")
        self.status_label.setAlignment(Qt.AlignCenter)
        self.status_label.setStyleSheet("font-size:16px; color:#555;")

        layout.addWidget(self.status_label)
        layout.addWidget(self.browser)

    # =========================
    # CHARGEMENT
    # =========================
    def load_application(self):
        self.browser.load(QUrl(os.getenv("URL_SERVER")))
        QTimer.singleShot(8000, self.check_loading_timeout)

    def on_load_finished(self, ok):
        if ok:
            self.status_label.hide()
            self.browser.show()
        else:
            self.status_label.setText(
                "⚠ Impossible de se connecter au serveur."
            )
            self.browser.hide()

    def check_loading_timeout(self):
        if not self.browser.isVisible():
            self.status_label.setText(
                "⚠ Serveur indisponible ou trop lent."
            )

    # =========================
    # FERMETURE
    # =========================
    def closeEvent(self, event):
        if not self._closing:
            self._closing = True
            self.logout_background()

        event.accept()

    def logout_background(self):
        def logout():
            try:
                requests.get(os.getenv("URL_SERVER") + "/logout/", timeout=2)
            except:
                pass

        threading.Thread(target=logout, daemon=True).start()


# =========================
# MAIN
# =========================

if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = RapidOpsApp()
    window.show()
    sys.exit(app.exec())