from PySide6.QtGui import QGuiApplication
from PySide6.QtPrintSupport import QPrinterInfo, QPrinter
from PySide6.QtWidgets import (QDialog, QVBoxLayout, QHBoxLayout, QWidget, 
                               QLabel, QComboBox, QRadioButton, QLineEdit, 
                               QSpinBox, QPushButton, QFrame, QScrollArea)
from PySide6.QtPdf import QPdfDocument
from PySide6.QtPdfWidgets import QPdfView
from PySide6.QtPrintSupport import QPrinter, QPrinterInfo
from PySide6.QtGui import QPageLayout, QPageSize

def resize_window_proportion(window, width_ratio=0.75, height_ratio=0.80):
    screen = QGuiApplication.primaryScreen()
    screen_geometry = screen.availableGeometry()

    width = int(screen_geometry.width() * width_ratio)
    height = int(screen_geometry.height() * height_ratio)

    window.resize(width, height)
    
def update_settings_from_printer(self):
    # Récupérer l'index de l'imprimante (on ignore l'index 0 qui est "Enregistrer en PDF")
    if self.printer_combo.currentIndex() == 0:
        return # Paramètres PDF par défaut

    printer_name = self.printer_combo.currentData()
    printer_info = QPrinterInfo.printerInfo(printer_name)
    
    # Créer un objet QPrinter temporaire pour lire les réglages
    printer = QPrinter(printer_info)
    
    # 1. Mise à jour de l'orientation
    if printer.pageLayout().orientation() == QPageLayout.Orientation.Landscape:
        self.rad_l.setChecked(True)
    else:
        self.rad_p.setChecked(True)
        
    # 2. Vous pouvez aussi mettre à jour un label pour le format de papier
    page_size = printer.pageLayout().pageSize().name()
    # print(f"Format détecté : {page_size}") # Utile pour le debug