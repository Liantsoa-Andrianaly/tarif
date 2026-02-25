import os
import tempfile

# =========================
# PySide6 Core
# =========================
from PySide6.QtCore import (
    QObject, Slot
)

# =========================
# Import Extras
# =========================
from objets.ApercuImpression import ApercuImpression

# ---------------------------------------------------------
# BRIDGE ET LOGIQUE PRINCIPALE
# ---------------------------------------------------------
class Bridge(QObject):
    def __init__(self, web_view):
        super().__init__()
        self.web_view = web_view

    @Slot()
    def printPreview(self):
        fd, tmp_path = tempfile.mkstemp(suffix=".pdf")
        os.close(fd)

        def on_finished(path, success):
            try: self.web_view.page().pdfPrintingFinished.disconnect()
            except: pass
            if success:
                dialog = ApercuImpression(path, self.web_view.window())
                dialog.exec()

        self.web_view.page().pdfPrintingFinished.connect(on_finished)
        self.web_view.page().printToPdf(tmp_path)