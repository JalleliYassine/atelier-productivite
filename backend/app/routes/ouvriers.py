from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/ouvriers", tags=["ouvriers"])

@router.post("/", response_model=schemas.Ouvrier)
def create_ouvrier(ouvrier: schemas.OuvrierCreate, db: Session = Depends(get_db)):
    db_ouvrier = models.Ouvrier(**ouvrier.dict())
    db.add(db_ouvrier)
    db.commit()
    db.refresh(db_ouvrier)
    return db_ouvrier

@router.get("/", response_model=List[schemas.Ouvrier])
def get_ouvriers(db: Session = Depends(get_db)):
    return db.query(models.Ouvrier).filter(models.Ouvrier.actif == 1).all()

@router.get("/{ouvrier_id}", response_model=schemas.Ouvrier)
def get_ouvrier(ouvrier_id: int, db: Session = Depends(get_db)):
    ouvrier = db.query(models.Ouvrier).filter(models.Ouvrier.id == ouvrier_id).first()
    if not ouvrier:
        raise HTTPException(status_code=404, detail="Ouvrier non trouvé")
    return ouvrier

@router.put("/{ouvrier_id}", response_model=schemas.Ouvrier)
def update_ouvrier(ouvrier_id: int, ouvrier: schemas.OuvrierCreate, db: Session = Depends(get_db)):
    db_ouvrier = db.query(models.Ouvrier).filter(models.Ouvrier.id == ouvrier_id).first()
    if not db_ouvrier:
        raise HTTPException(status_code=404, detail="Ouvrier non trouvé")
    
    for key, value in ouvrier.dict().items():
        setattr(db_ouvrier, key, value)
    
    db.commit()
    db.refresh(db_ouvrier)
    return db_ouvrier

@router.delete("/{ouvrier_id}")
def delete_ouvrier(ouvrier_id: int, db: Session = Depends(get_db)):
    ouvrier = db.query(models.Ouvrier).filter(models.Ouvrier.id == ouvrier_id).first()
    if not ouvrier:
        raise HTTPException(status_code=404, detail="Ouvrier non trouvé")
    
    ouvrier.actif = 0
    db.commit()
    return {"message": "Ouvrier désactivé"}