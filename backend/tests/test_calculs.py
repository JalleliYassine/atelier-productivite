import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Base, Ouvrier, Produit, LigneProjet
from app.calculs.main_oeuvre import calculer_cout_ligne, calculer_total_projet

# Base de test en mémoire
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(TEST_DATABASE_URL)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture
def db():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    yield db
    db.close()

def test_calcul_cout_ligne(db):
    # Créer ouvrier fabrication
    ouvrier_fab = Ouvrier(
        nom="Diop", prenom="Alioune", 
        metier="Fabrication", taux_horaire=25.0
    )
    # Créer ouvrier pose
    ouvrier_pose = Ouvrier(
        nom="Ndiaye", prenom="Fatou",
        metier="Pose", taux_horaire=30.0
    )
    # Créer produit
    produit = Produit(
        nom="Fenêtre alu",
        temps_fabrication_min=30,
        temps_pose_min=30
    )
    
    db.add_all([ouvrier_fab, ouvrier_pose, produit])
    db.commit()
    
    # Créer ligne projet
    ligne = LigneProjet(
        produit_id=produit.id,
        quantite=10,
        ouvrier_fabrication_id=ouvrier_fab.id,
        ouvrier_pose_id=ouvrier_pose.id
    )
    
    # Forcer le chargement des relations
    ligne.produit = produit
    ligne.ouvrier_fabrication = ouvrier_fab
    ligne.ouvrier_pose = ouvrier_pose
    
    # Tester calcul
    resultat = calculer_cout_ligne(ligne)
    
    # 10 fenêtres × (0.5h × 25€ + 0.5h × 30€) = 275€
    assert resultat["cout_fabrication"] == 125.0  # 10 × 0.5 × 25
    assert resultat["cout_pose"] == 150.0          # 10 × 0.5 × 30
    assert resultat["cout_ligne"] == 275.0

def test_calcul_total_projet(db):
    # Tester un projet avec plusieurs lignes...
    # (similaire au test ci-dessus)
    pass