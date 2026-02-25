import os
import shutil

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

# =========================
# PySide6 Widgets
# =========================
from PySide6.QtWidgets import (
    QWidget,
    QDialog,
    QVBoxLayout,
    QHBoxLayout,
    QLabel,
    QPushButton,
    QFileDialog,
    QFrame,
    QComboBox,
    QSpinBox,
    QRadioButton,
    QLineEdit,
    QScrollArea,
)

# =========================
# PDF
from PySide6.QtPdf import QPdfDocument

# =========================
# Print
from PySide6.QtPrintSupport import QPrinterInfo, QPrinter
import win32print

# =========================
# Import Extras
from PySide6.QtGui import QPainter, QPageLayout
from objets.ScrollZoomApercu import ScrollableZoomPreview
from objets.Tools import resize_window_proportion

class ApercuImpression(QDialog):
    def __init__(self, pdf_path, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Apercu avant impression")

        resize_window_proportion(self, width_ratio=0.65, height_ratio=0.7)
        
        self.pdf_path = pdf_path

        #=================================================================================
        # Style CSS pour coller à l'image fournie
        #=================================================================================
        self.setStyleSheet("""
            QDialog { background-color: white; }
            QLabel { color: #5f6368; font-size: 13px; font-family: 'Segoe UI', Arial; }
            QLabel#mainTitle { color: #202124; font-size: 20px; font-weight: 400; }
            QComboBox, QLineEdit, QSpinBox { 
                border: 1px solid #dadce0; border-radius: 4px; padding: 6px; background: #f1f3f4;
            }
            QPushButton#printBtn { 
                background-color: #1a73e8; color: white; border: none; 
                border-radius: 4px; padding: 8px 24px; font-weight: bold; 
            }
            QPushButton#printBtn:hover { background-color: #1765cc; }
            QPushButton#cancelBtn { 
                background-color: white; border: 1px solid #dadce0; 
                border-radius: 4px; padding: 8px 24px; color: #1a73e8; 
            }
            QPushButton#cancelBtn:hover { background-color: #f8f9fa; }
        """)

        main_layout = QHBoxLayout(self)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)
        #=================================================================================
        #=================================================================================
        
        
        #=================================================================================
        # --- PANNEAU GAUCHE (REGLAGES) ---
        #=================================================================================
        settings_widget = QWidget()
        settings_widget.setFixedWidth(350)
        side_layout = QVBoxLayout(settings_widget)
        side_layout.setContentsMargins(25, 20, 25, 20)

        title = QLabel("Imprimer")
        title.setObjectName("mainTitle")
        side_layout.addWidget(title)
        
        side_layout.addWidget(QLabel("Total : 1 feuille de papier"))

        # Zone de défilement pour les options
        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setFrameShape(QFrame.NoFrame)
        scroll_content = QWidget()
        opts_layout = QVBoxLayout(scroll_content)
        opts_layout.setSpacing(15)

        # 1. Détection des imprimantes
        opts_layout.addWidget(QLabel("Imprimante"))
        self.printer_combo = QComboBox()
        self.printer_combo.addItem("Enregistrer au format PDF")
        

        printers = QPrinterInfo.availablePrinters()
        for p in printers:
            # Récupère le nom de l'imprimante
            printer_name = p.printerName()
            state_txt = "Inaccessible"
            
            try:
                # Ouvre l'imprimante avec win32print pour récupérer son état
                hPrinter = win32print.OpenPrinter(printer_name)
                status = win32print.GetPrinter(hPrinter, 2)["Status"]
                state_txt = "Prête" if status == 0 else "Inaccessible"
                win32print.ClosePrinter(hPrinter)
            except Exception as e:
                # Si erreur, on garde "Inaccessible"
                print(f"Erreur avec {printer_name}: {e}")

            display_name = f"{printer_name} ({state_txt})"
            self.printer_combo.addItem(display_name, printer_name)
        
        # Sélectionner l'imprimante par défaut
        default_p = QPrinterInfo.defaultPrinter().printerName()
        idx = self.printer_combo.findText(default_p)
        if idx >= 0: self.printer_combo.setCurrentIndex(idx)
        opts_layout.addWidget(self.printer_combo)

        # 2. Exemplaires
        opts_layout.addWidget(QLabel("Exemplaires"))
        self.copies_spin = QSpinBox()
        self.copies_spin.setRange(1, 99)
        opts_layout.addWidget(self.copies_spin)

        # 3. Mise en page
        opts_layout.addWidget(QLabel("Mise en page"))
        self.rad_p = QRadioButton("Portrait")
        self.rad_l = QRadioButton("Orientation paysage")
        self.rad_p.setChecked(True)
        opts_layout.addWidget(self.rad_p)
        opts_layout.addWidget(self.rad_l)

        # 4. Pages
        opts_layout.addWidget(QLabel("Pages"))
        self.rad_all = QRadioButton("Tout")
        self.rad_custom = QRadioButton()
        self.rad_all.setChecked(True)
        self.page_input = QLineEdit()
        self.page_input.setPlaceholderText("par exemple : 1-5, 8, 11-13")
        
        h_page = QHBoxLayout()
        h_page.addWidget(self.rad_custom)
        h_page.addWidget(self.page_input)
        opts_layout.addWidget(self.rad_all)
        opts_layout.addLayout(h_page)

        # 5. Couleur
        opts_layout.addWidget(QLabel("Couleur"))
        self.color_combo = QComboBox()
        self.color_combo.addItems(["Couleur", "Noir et blanc"])
        opts_layout.addWidget(self.color_combo)

        opts_layout.addStretch()
        scroll.setWidget(scroll_content)
        side_layout.addWidget(scroll)

        # Boutons Action
        footer = QHBoxLayout()
        self.btn_print = QPushButton("Imprimer")
        self.btn_print.setObjectName("printBtn")
        self.btn_cancel = QPushButton("Annuler")
        self.btn_cancel.setObjectName("cancelBtn")
        footer.addWidget(self.btn_print)
        footer.addWidget(self.btn_cancel)
        side_layout.addLayout(footer)
        #=================================================================================
        #=================================================================================
        
        
        #=================================================================================
        # --- PANNEAU DROIT (APERÇU PDF MODERNE) ---
        #=================================================================================
        
        # 1. Conteneur principal de l'aperçu (pour gérer le fond gris sombre type Chrome)
        preview_container = QWidget()
        preview_container.setStyleSheet("background-color: #525659; border: none;")
        preview_layout = QVBoxLayout(preview_container)
        preview_layout.setContentsMargins(0, 0, 0, 0)
        preview_layout.setSpacing(0)

        # 2. Configuration du document et de la vue
        self.pdf_doc = QPdfDocument(self)
        self.pdf_doc.load(pdf_path)
        
        self.pdf_view = ScrollableZoomPreview()
        self.pdf_view.setDocument(self.pdf_doc)
        
        # Configuration technique "Normes Internationales"
        self.pdf_view.setPageMode(ScrollableZoomPreview.PageMode.MultiPage)
        # self.pdf_view.setZoomMode(ScrollableZoomPreview.ZoomMode.FitToWidth) #pour 100%
        self.pdf_view.setZoomFactor(0.9) # Un léger zoom pour le confort
        
        
        # 3. Design de la vue PDF (Effet de relief sur les pages)
        # Note : Le background de ScrollableZoomPreview doit correspondre au container
        self.pdf_view.setStyleSheet("""
            ScrollableZoomPreview { 
                background-color: #525659; 
                border: none;
                qproperty-pageSpacing: 30; /* Espace entre les pages */
            }
        """)
        
        # Connexion du signal de changement de page
        self.pdf_view.pageNavigator().currentPageChanged.connect(self.update_page_label)

        # 4. Barre d'outils flottante (Optionnelle mais très moderne)
        # Elle affiche par exemple le nombre de pages en bas au centre
        page_info = QFrame(self.pdf_view)
        page_info.setStyleSheet("""
            background-color: rgba(32, 33, 36, 0.85);
            color: white;
            border-radius: 12px;
            padding: 4px 12px;
            font-size: 12px;
        """)
        info_layout = QHBoxLayout(page_info)
        self.lbl_pages = QLabel(f"1 / {self.pdf_doc.pageCount()}")
        self.lbl_pages.setStyleSheet("color: white; border: none; margin: 0px;")
        info_layout.addWidget(self.lbl_pages)
        
        # Positionnement de la petite barre info en bas
        page_info.setFixedWidth(100)
        page_info.move(5, 5) # Vous pouvez l'ajuster dynamiquement dans resizeEvent

        preview_layout.addWidget(self.pdf_view)

        # Ajout au layout principal
        main_layout.addWidget(settings_widget)
        main_layout.addWidget(preview_container, 1)
        #=================================================================================
        #=================================================================================
        

        # Connexions
        self.btn_cancel.clicked.connect(self.reject)
        self.btn_print.clicked.connect(self.handle_print)
    
    def update_page_label(self, page_index: int):
        total_pages = self.pdf_doc.pageCount()
        self.lbl_pages.setText(f"{page_index + 1} / {total_pages}")

    def handle_print(self):
        target = self.printer_combo.currentText()
        
        if target == "Enregistrer au format PDF":
            path, _ = QFileDialog.getSaveFileName(self, "Sauvegarder", "document.pdf", "PDF (*.pdf)")
            if path:
                try:
                    shutil.copy(self.pdf_path, path)
                except Exception as e:
                    print(f"Erreur de sauvegarde : {e}")
        else:
            # 1. Configurer l'imprimante
            printer_info = QPrinterInfo.printerInfo(target)
            printer = QPrinter(printer_info)
            
            # 2. Fixer l'orientation
            if self.rad_l.isChecked():
                printer.setPageOrientation(QPageLayout.Orientation.Landscape)
            else:
                printer.setPageOrientation(QPageLayout.Orientation.Portrait)
                
            printer.setCopyCount(self.copies_spin.value())
            
            # 3. Lancer l'impression
            painter = QPainter()
            if painter.begin(printer):
                for page_index in range(self.pdf_doc.pageCount()):
                    if page_index > 0:
                        printer.newPage()
                    
                    # Récupérer la taille de la page en pixels (résolution imprimante)
                    rect = printer.pageRect(QPrinter.Unit.DevicePixel).toRect()
                    image_size = rect.size()
                    
                    # On génère une QImage de la page PDF à la taille de l'imprimante
                    page_image = self.pdf_doc.render(page_index, image_size)
                    
                    # On dessine cette image sur le painter de l'imprimante
                    painter.drawImage(0, 0, page_image)
                    # ----------------------
                
                painter.end()
                print(f"Impression réussie sur : {target}")
            else:
                print("Erreur : Impossible d'ouvrir l'imprimante.")

        self.accept()

    def closeEvent(self, event):
        if os.path.exists(self.pdf_path):
            try: os.remove(self.pdf_path)
            except: pass
        super().closeEvent(event)