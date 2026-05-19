from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.calculs.main_oeuvre import calculer_total_projet

router = APIRouter(prefix="/api/projets", tags=["projets"])

@router.post("/", response_model=schemas.ProjetDetail)
def create_projet(projet: schemas.ProjetCreate, db: Session = Depends(get_db)):
    try:
        # Créer le projet
        db_projet = models.Projet(
            client_nom=projet.client_nom,
            client_email=projet.client_email,
            notes=projet.notes
        )
        db.add(db_projet)
        db.flush()
        
        # Créer les lignes
        for ligne in projet.lignes:
            db_ligne = models.LigneProjet(
                projet_id=db_projet.id,
                produit_id=ligne.produit_id,
                quantite=ligne.quantite,
                ouvrier_fabrication_id=ligne.ouvrier_fabrication_id,
                ouvrier_pose_id=ligne.ouvrier_pose_id
            )
            db.add(db_ligne)
        
        db.commit()
        db.refresh(db_projet)
        
        # Récupérer le projet avec ses lignes
        result = db.query(models.Projet).filter(models.Projet.id == db_projet.id).first()
        
        # Ajouter le calcul du coût
        cout = calculer_total_projet(db, db_projet.id)
        
        return {
            "id": result.id,
            "client_nom": result.client_nom,
            "client_email": result.client_email,
            "date_debut": result.date_debut,
            "statut": result.statut,
            "notes": result.notes,
            "lignes": result.lignes,
            "cout_main_oeuvre": cout
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/", response_model=List[schemas.ProjetDetail])
def get_projets(db: Session = Depends(get_db)):
    projets = db.query(models.Projet).order_by(models.Projet.date_debut.desc()).all()
    resultats = []
    
    for projet in projets:
        try:
            cout = calculer_total_projet(db, projet.id)
            resultats.append({
                "id": projet.id,
                "client_nom": projet.client_nom,
                "client_email": projet.client_email,
                "date_debut": projet.date_debut,
                "statut": projet.statut,
                "notes": projet.notes,
                "lignes": projet.lignes,
                "cout_main_oeuvre": cout
            })
        except Exception as e:
            resultats.append({
                "id": projet.id,
                "client_nom": projet.client_nom,
                "client_email": projet.client_email,
                "date_debut": projet.date_debut,
                "statut": projet.statut,
                "notes": projet.notes,
                "lignes": projet.lignes,
                "cout_main_oeuvre": None
            })
    
    return resultats

@router.get("/{projet_id}", response_model=schemas.ProjetDetail)
def get_projet(projet_id: int, db: Session = Depends(get_db)):
    projet = db.query(models.Projet).filter(models.Projet.id == projet_id).first()
    if not projet:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    
    cout = calculer_total_projet(db, projet_id)
    
    return {
        "id": projet.id,
        "client_nom": projet.client_nom,
        "client_email": projet.client_email,
        "date_debut": projet.date_debut,
        "statut": projet.statut,
        "notes": projet.notes,
        "lignes": projet.lignes,
        "cout_main_oeuvre": cout
    }

@router.put("/{projet_id}", response_model=schemas.ProjetDetail)
def update_projet(projet_id: int, projet_update: schemas.ProjetCreate, db: Session = Depends(get_db)):
    try:
        # Récupérer le projet
        projet = db.query(models.Projet).filter(models.Projet.id == projet_id).first()
        if not projet:
            raise HTTPException(status_code=404, detail="Projet non trouvé")
        
        # Mettre à jour les infos du projet
        projet.client_nom = projet_update.client_nom
        projet.client_email = projet_update.client_email
        projet.notes = projet_update.notes
        
        # Supprimer les anciennes lignes
        db.query(models.LigneProjet).filter(models.LigneProjet.projet_id == projet_id).delete()
        
        # Ajouter les nouvelles lignes
        for ligne in projet_update.lignes:
            db_ligne = models.LigneProjet(
                projet_id=projet_id,
                produit_id=ligne.produit_id,
                quantite=ligne.quantite,
                ouvrier_fabrication_id=ligne.ouvrier_fabrication_id,
                ouvrier_pose_id=ligne.ouvrier_pose_id
            )
            db.add(db_ligne)
        
        db.commit()
        db.refresh(projet)
        
        # Recalculer le coût
        cout = calculer_total_projet(db, projet_id)
        
        return {
            "id": projet.id,
            "client_nom": projet.client_nom,
            "client_email": projet.client_email,
            "date_debut": projet.date_debut,
            "statut": projet.statut,
            "notes": projet.notes,
            "lignes": projet.lignes,
            "cout_main_oeuvre": cout
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{projet_id}")
def delete_projet(projet_id: int, db: Session = Depends(get_db)):
    projet = db.query(models.Projet).filter(models.Projet.id == projet_id).first()
    if not projet:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    
    # Supprimer d'abord les lignes (cascade devrait le faire, mais par sécurité)
    db.query(models.LigneProjet).filter(models.LigneProjet.projet_id == projet_id).delete()
    
    # Supprimer le projet
    db.delete(projet)
    db.commit()
    
    return {"message": "Projet supprimé avec succès"}

@router.patch("/{projet_id}/statut")
def update_statut(projet_id: int, statut: str, db: Session = Depends(get_db)):
    projet = db.query(models.Projet).filter(models.Projet.id == projet_id).first()
    if not projet:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    
    projet.statut = statut
    db.commit()
    
    return {"message": f"Statut mis à jour: {statut}"}