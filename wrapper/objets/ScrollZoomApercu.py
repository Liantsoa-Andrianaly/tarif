from PySide6.QtPdfWidgets import QPdfView
from PySide6.QtCore import Qt

class ScrollableZoomPreview(QPdfView):

    def wheelEvent(self, event):
        # Si Ctrl est pressé
        if event.modifiers() == Qt.ControlModifier:
            delta = event.angleDelta().y()

            current_zoom = self.zoomFactor()

            if delta > 0:
                # Zoom in
                self.setZoomMode(QPdfView.ZoomMode.Custom)
                self.setZoomFactor(current_zoom * 1.1)
            else:
                # Zoom out
                self.setZoomMode(QPdfView.ZoomMode.Custom)
                self.setZoomFactor(current_zoom * 0.9)

            event.accept()
        else:
            # Comportement normal (scroll page)
            super().wheelEvent(event)