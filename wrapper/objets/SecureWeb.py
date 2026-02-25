import os
# =========================
# PySide6 Core
# =========================
from PySide6.QtCore import (
    QUrl,
)
# =========================
# WebEngine
# =========================
from PySide6.QtWebEngineCore import QWebEnginePage

# =========================
# PAGE SÉCURISÉE
# =========================
class SecureWebPage(QWebEnginePage):
    def acceptNavigationRequest(self, url, nav_type, isMainFrame):
        base = QUrl(os.getenv("URL_SERVER"))

        if isMainFrame:
            if url.scheme() in ("http", "https"):
                if url.host() != base.host():
                    return False

        return super().acceptNavigationRequest(url, nav_type, isMainFrame)