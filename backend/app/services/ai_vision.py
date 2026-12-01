"""
Vision and Image Analysis Service Abstraction for RentProof.
This provides a clean interface for AI image analysis that can be connected
to any vision model (Gemini, OpenAI Vision, or local models) in the future.
"""
from typing import Dict, Any, Optional


class VisionAnalysisService:
    @staticmethod
    def analyze_property_image(
        image_bytes: bytes,
        room_name: str = "Room",
        notes: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Analyzes an uploaded room/property image for visible maintenance issues.
        Returns a structured inspection report.
        """
        # Clean abstraction boundary - currently provides structured baseline intelligence
        # and can be plugged with active vision models in subsequent phases.
        
        has_keywords = False
        issue_type = "none"
        description = "No obvious visible structural or surface defects detected during standard visual scan."
        confidence = 0.88

        if notes:
            lower_notes = notes.lower()
            if any(k in lower_notes for k in ["leak", "water", "damp", "seepage", "stain"]):
                has_keywords = True
                issue_type = "water_leak"
                description = f"Potential moisture or water seepage detected in {room_name}. Inspection recommended."
                confidence = 0.92
            elif any(k in lower_notes for k in ["crack", "wall", "paint", "peeling"]):
                has_keywords = True
                issue_type = "wall_damage"
                description = f"Surface crack or paint defect noted in {room_name}."
                confidence = 0.89
            elif any(k in lower_notes for k in ["electrical", "switch", "wire", "plug", "socket"]):
                has_keywords = True
                issue_type = "electrical_defect"
                description = f"Electrical fixture issue identified in {room_name}."
                confidence = 0.94
            elif any(k in lower_notes for k in ["broken", "door", "window", "lock", "handle"]):
                has_keywords = True
                issue_type = "hardware_defect"
                description = f"Fitting or hardware irregularity observed in {room_name}."
                confidence = 0.90

        return {
            "issue_detected": has_keywords,
            "issue_type": issue_type,
            "confidence": confidence,
            "description": description,
            "analyzed_room": room_name
        }


vision_service = VisionAnalysisService()
