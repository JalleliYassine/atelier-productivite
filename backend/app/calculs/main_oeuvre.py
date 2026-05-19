from sqlalchemy.orm import Session
from app.models import LigneProjet, Ouvrier, Produit

def calculer_cout_ligne(ligne: LigneProjet) -> dict:
    """Calcule le coût de main d'œuvre pour une ligne de projet"""
    
    # Récupérer les objets associés
    produit = ligne.produit
    ouvrier_fab = ligne.ouvrier_fabrication
    ouvrier_pose = ligne.ouvrier_pose
    
    # Calcul fabrication (conversion minutes en heures)
    temps_fab_heures = produit.temps_fabrication_min / 60
    cout_fabrication = (temps_fab_heures * ouvrier_fab.taux_horaire) * ligne.quantite
    
    # Calcul pose
    temps_pose_heures = produit.temps_pose_min / 60
    cout_pose = (temps_pose_heures * ouvrier_pose.taux_horaire) * ligne.quantite
    
    return {
        "cout_fabrication": round(cout_fabrication, 2),
        "cout_pose": round(cout_pose, 2),
        "cout_ligne": round(cout_fabrication + cout_pose, 2),
        "details": {  # ← Changé : ceci est maintenant un dictionnaire, pas une liste
            "produit_nom": produit.nom,
            "quantite": ligne.quantite,
            "ouvrier_fabrication": f"{ouvrier_fab.prenom} {ouvrier_fab.nom}",
            "taux_fab": ouvrier_fab.taux_horaire,
            "ouvrier_pose": f"{ouvrier_pose.prenom} {ouvrier_pose.nom}",
            "taux_pose": ouvrier_pose.taux_horaire
        }
    }

def calculer_total_projet(db: Session, projet_id: int) -> dict:
    """Calcule le coût total de main d'œuvre pour un projet"""
    
    from app.models import LigneProjet as LigneModel
    
    lignes = db.query(LigneModel).filter(LigneModel.projet_id == projet_id).all()
    
    total_fabrication = 0
    total_pose = 0
    details_lignes = []
    
    for ligne in lignes:
        resultat = calculer_cout_ligne(ligne)
        total_fabrication += resultat["cout_fabrication"]
        total_pose += resultat["cout_pose"]
        details_lignes.append(resultat)
    
    return {
        "cout_fabrication": round(total_fabrication, 2),
        "cout_pose": round(total_pose, 2),
        "cout_total": round(total_fabrication + total_pose, 2),
        "details": details_lignes  # Ceci est une liste, c'est correct
    }