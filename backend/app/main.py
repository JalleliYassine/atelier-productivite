from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import ouvriers, produits, projets

# Créer les tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Atelier Productivité API", version="1.0.0")

# CORS pour le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(ouvriers.router)
app.include_router(produits.router)
app.include_router(projets.router)

@app.get("/")
def root():
    return {"message": "API Atelier Productivité", "status": "running"}

@app.get("/health")
def health():
    return {"status": "healthy"}