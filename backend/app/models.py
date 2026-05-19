from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class Ouvrier(Base):
    __tablename__ = "ouvriers"
    
    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String, nullable=False)
    prenom = Column(String, nullable=False)
    metier = Column(String, nullable=False)
    taux_horaire = Column(Float, nullable=False)
    actif = Column(Integer, default=1)
    date_creation = Column(DateTime, default=datetime.utcnow)

class Produit(Base):
    __tablename__ = "produits"
    
    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String, nullable=False)
    temps_fabrication_min = Column(Integer, nullable=False)
    temps_pose_min = Column(Integer, nullable=False)
    description = Column(Text, nullable=True)

class Projet(Base):
    __tablename__ = "projets"
    
    id = Column(Integer, primary_key=True, index=True)
    client_nom = Column(String, nullable=False)
    client_email = Column(String, nullable=True)
    date_debut = Column(DateTime, default=datetime.utcnow)
    statut = Column(String, default="en_cours")
    notes = Column(Text, nullable=True)

class LigneProjet(Base):
    __tablename__ = "lignes_projet"
    
    id = Column(Integer, primary_key=True, index=True)
    projet_id = Column(Integer, ForeignKey("projets.id"))
    produit_id = Column(Integer, ForeignKey("produits.id"))
    quantite = Column(Integer, nullable=False)
    ouvrier_fabrication_id = Column(Integer, ForeignKey("ouvriers.id"))
    ouvrier_pose_id = Column(Integer, ForeignKey("ouvriers.id"))
    
    projet = relationship("Projet", back_populates="lignes")
    produit = relationship("Produit")
    ouvrier_fabrication = relationship("Ouvrier", foreign_keys=[ouvrier_fabrication_id])
    ouvrier_pose = relationship("Ouvrier", foreign_keys=[ouvrier_pose_id])

# Définir la relation après la classe
Projet.lignes = relationship("LigneProjet", back_populates="projet", cascade="all, delete-orphan")