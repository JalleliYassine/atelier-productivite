from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/produits", tags=["produits"])

@router.post("/", response_model=schemas.Produit)
def create_produit(produit: schemas.ProduitCreate, db: Session = Depends(get_db)):
    db_produit = models.Produit(**produit.dict())
    db.add(db_produit)
    db.commit()
    db.refresh(db_produit)
    return db_produit

@router.get("/", response_model=List[schemas.Produit])
def get_produits(db: Session = Depends(get_db)):
    return db.query(models.Produit).all()

@router.get("/{produit_id}", response_model=schemas.Produit)
def get_produit(produit_id: int, db: Session = Depends(get_db)):
    produit = db.query(models.Produit).filter(models.Produit.id == produit_id).first()
    if not produit:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    return produit

@router.put("/{produit_id}", response_model=schemas.Produit)
def update_produit(produit_id: int, produit: schemas.ProduitCreate, db: Session = Depends(get_db)):
    db_produit = db.query(models.Produit).filter(models.Produit.id == produit_id).first()
    if not db_produit:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    for key, value in produit.dict().items():
        setattr(db_produit, key, value)
    
    db.commit()
    db.refresh(db_produit)
    return db_produit