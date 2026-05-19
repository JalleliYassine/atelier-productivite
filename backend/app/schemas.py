from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class OuvrierBase(BaseModel):
    nom: str
    prenom: str
    metier: str
    taux_horaire: float

class OuvrierCreate(OuvrierBase):
    pass

class Ouvrier(OuvrierBase):
    id: int
    actif: int
    date_creation: datetime
    
    class Config:
        from_attributes = True

class ProduitBase(BaseModel):
    nom: str
    temps_fabrication_min: int
    temps_pose_min: int
    description: Optional[str] = None

class ProduitCreate(ProduitBase):
    pass

class Produit(ProduitBase):
    id: int
    
    class Config:
        from_attributes = True

class LigneProjetBase(BaseModel):
    produit_id: int
    quantite: int
    ouvrier_fabrication_id: int
    ouvrier_pose_id: int

class LigneProjetCreate(LigneProjetBase):
    pass

class LigneProjet(LigneProjetBase):
    id: int
    projet_id: int
    
    class Config:
        from_attributes = True

class ProjetBase(BaseModel):
    client_nom: str
    client_email: Optional[str] = None
    notes: Optional[str] = None

class ProjetCreate(ProjetBase):
    lignes: List[LigneProjetCreate]

class CalculMainOeuvre(BaseModel):
    cout_fabrication: float
    cout_pose: float
    cout_total: float
    details: Optional[list] = None  # ← Changé de dict à list

class ProjetDetail(ProjetBase):
    id: int
    date_debut: datetime
    statut: str
    lignes: List[LigneProjet] = []
    cout_main_oeuvre: Optional[CalculMainOeuvre] = None
    
    class Config:
        from_attributes = True