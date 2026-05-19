// Configuration API (détection automatique)
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:8000/api' 
    : '/api';

let currentView = 'dashboard';

// Données globales
let ouvriers = [];
let produits = [];
let lignesProjet = [];

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupNavigation();
    showDashboard();
});

function setupNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            currentView = view;
            
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            if (view === 'dashboard') showDashboard();
            else if (view === 'ouvriers') showOuvriers();
            else if (view === 'produits') showProduits();
            else if (view === 'projets') showNouveauProjet();
        });
    });
}

async function loadData() {
    try {
        const [ouvriersRes, produitsRes] = await Promise.all([
            fetch(`${API_URL}/ouvriers`),
            fetch(`${API_URL}/produits`)
        ]);
        
        ouvriers = await ouvriersRes.json();
        produits = await produitsRes.json();
    } catch (error) {
        console.error('Erreur chargement:', error);
    }
}

// ==================== DASHBOARD ====================
async function showDashboard() {
    const app = document.getElementById('app');
    app.innerHTML = '<div class="loading">Chargement des projets...</div>';
    
    try {
        const response = await fetch(`${API_URL}/projets/`);
        const projets = await response.json();
        
        let html = '<h2>📊 Projets récents</h2>';
        
        if (projets.length === 0) {
            html += '<p>Aucun projet pour le moment. Créez votre premier projet !</p>';
        } else {
            html += `<table><thead><tr>`;
            html += '<th>Client</th><th>Date</th><th>Statut</th><th>Coût MO total</th><th>Actions</th>';
            html += '</thead><tbody>';
            
            projets.forEach(projet => {
                const cout = projet.cout_main_oeuvre?.cout_total || 0;
                const statutText = projet.statut === 'en_cours' ? '🟢 En cours' : 
                                  projet.statut === 'termine' ? '✅ Terminé' : '❌ Annulé';
                html += `
                    <tr>
                        <td>${projet.client_nom}</td>
                        <td>${new Date(projet.date_debut).toLocaleDateString()}</td>
                        <td>${statutText}</td>
                        <td><strong>${cout.toFixed(2)} €</strong></td>
                        <td>
                            <button onclick="viewProjet(${projet.id})" style="margin-right: 5px;">👁️ Voir</button>
                            <button onclick="editProjet(${projet.id})" style="background: #48bb78; margin-right: 5px;">✏️</button>
                            <button onclick="deleteProjet(${projet.id})" class="delete-btn">🗑️</button>
                          </td>
                    </tr>
                `;
            });
            
            html += '</tbody><tr>';
        }
        
        app.innerHTML = html;
    } catch (error) {
        app.innerHTML = '<p>❌ Erreur chargement des projets</p>';
    }
}

// ==================== GESTION OUVRIERS ====================
function showOuvriers() {
    let html = `
        <h2>👥 Gestion des ouvriers</h2>
        
        <div class="card">
            <h3>➕ Ajouter un ouvrier</h3>
            <div class="form-group">
                <label>Prénom</label>
                <input type="text" id="prenom" placeholder="Prénom">
            </div>
            <div class="form-group">
                <label>Nom</label>
                <input type="text" id="nom" placeholder="Nom">
            </div>
            <div class="form-group">
                <label>Métier</label>
                <select id="metier">
                    <option value="Fabrication">Fabrication</option>
                    <option value="Pose">Pose</option>
                    <option value="Polyvalent">Polyvalent</option>
                </select>
            </div>
            <div class="form-group">
                <label>Taux horaire (€)</label>
                <input type="number" id="taux" step="0.5" placeholder="25">
            </div>
            <button onclick="addOuvrier()">Ajouter</button>
        </div>
        
        <h3>📋 Liste des ouvriers</h3>
        <table id="ouvriersTable">
            <thead><tr><th>Nom</th><th>Métier</th><th>Taux horaire</th><th>Actions</th></tr></thead>
            <tbody></tbody>
        </table>
    `;
    
    document.getElementById('app').innerHTML = html;
    renderOuvriers();
}

async function renderOuvriers() {
    const response = await fetch(`${API_URL}/ouvriers`);
    const ouvriersList = await response.json();
    
    const tbody = document.querySelector('#ouvriersTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    ouvriersList.forEach(o => {
        tbody.innerHTML += `
            <tr>
                <td>${o.prenom} ${o.nom}</td>
                <td>${o.metier}</td>
                <td>${o.taux_horaire} €/h</td>
                <td><button class="delete-btn" onclick="deleteOuvrier(${o.id})">Supprimer</button></td>
            </tr>
        `;
    });
}

async function addOuvrier() {
    const prenom = document.getElementById('prenom').value;
    const nom = document.getElementById('nom').value;
    const metier = document.getElementById('metier').value;
    const taux = document.getElementById('taux').value;
    
    if (!prenom || !nom || !taux) {
        alert('Veuillez remplir tous les champs');
        return;
    }
    
    await fetch(`${API_URL}/ouvriers`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({prenom, nom, metier, taux_horaire: parseFloat(taux)})
    });
    
    showOuvriers();
    loadData();
}

async function deleteOuvrier(id) {
    if (confirm('Supprimer cet ouvrier ?')) {
        await fetch(`${API_URL}/ouvriers/${id}`, {method: 'DELETE'});
        showOuvriers();
        loadData();
    }
}

// ==================== GESTION PRODUITS ====================
function showProduits() {
    let html = `
        <h2>📦 Catalogue produits</h2>
        
        <div class="card">
            <h3>➕ Ajouter un produit</h3>
            <div class="form-group">
                <label>Nom du produit</label>
                <input type="text" id="nomProduit" placeholder="Ex: Fenêtre coulissante">
            </div>
            <div class="form-group">
                <label>Temps fabrication (minutes)</label>
                <input type="number" id="tempsFab" value="30">
            </div>
            <div class="form-group">
                <label>Temps pose (minutes)</label>
                <input type="number" id="tempsPose" value="30">
            </div>
            <div class="form-group">
                <label>Description (optionnel)</label>
                <textarea id="description" rows="2" placeholder="Description du produit..."></textarea>
            </div>
            <button onclick="addProduit()">Ajouter</button>
        </div>
        
        <h3>📋 Produits disponibles</h3>
        <table id="produitsTable">
            <thead><tr><th>Produit</th><th>Fabrication</th><th>Pose</th><th>Actions</th></tr></thead>
            <tbody></tbody>
        </table>
    `;
    
    document.getElementById('app').innerHTML = html;
    renderProduits();
}

async function renderProduits() {
    const response = await fetch(`${API_URL}/produits`);
    const produitsList = await response.json();
    
    const tbody = document.querySelector('#produitsTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    produitsList.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.nom}</td>
                <td>${p.temps_fabrication_min} min</td>
                <td>${p.temps_pose_min} min</td>
                <td><button class="delete-btn" onclick="deleteProduit(${p.id})">Supprimer</button></td>
            </tr>
        `;
    });
}

async function addProduit() {
    const nom = document.getElementById('nomProduit').value;
    const tempsFab = parseInt(document.getElementById('tempsFab').value);
    const tempsPose = parseInt(document.getElementById('tempsPose').value);
    const description = document.getElementById('description').value;
    
    if (!nom) {
        alert('Veuillez entrer un nom de produit');
        return;
    }
    
    await fetch(`${API_URL}/produits`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            nom, 
            temps_fabrication_min: tempsFab, 
            temps_pose_min: tempsPose,
            description: description || null
        })
    });
    
    showProduits();
    loadData();
}

async function deleteProduit(id) {
    if (confirm('Supprimer ce produit ?')) {
        await fetch(`${API_URL}/produits/${id}`, {method: 'DELETE'});
        showProduits();
        loadData();
    }
}

// ==================== NOUVEAU PROJET ====================
function showNouveauProjet() {
    lignesProjet = [];
    renderNouveauProjet();
}

async function renderNouveauProjet() {
    await loadData();
    
    let html = `
        <h2>📋 Nouveau projet</h2>
        
        <div class="card">
            <h3>Informations client</h3>
            <div class="form-group">
                <label>Nom du client *</label>
                <input type="text" id="clientNom" placeholder="Nom du client">
            </div>
            <div class="form-group">
                <label>Email (optionnel)</label>
                <input type="email" id="clientEmail" placeholder="client@exemple.com">
            </div>
            <div class="form-group">
                <label>Notes</label>
                <textarea id="notes" rows="3" placeholder="Informations complémentaires..."></textarea>
            </div>
        </div>
        
        <div class="card">
            <h3>➕ Ajouter une ligne de produit</h3>
            <div class="form-group">
                <label>Produit</label>
                <select id="produitSelect">
                    ${produits.map(p => `<option value="${p.id}">${p.nom} (fab:${p.temps_fabrication_min}min / pose:${p.temps_pose_min}min)</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Quantité</label>
                <input type="number" id="quantite" value="1" min="1">
            </div>
            <div class="form-group">
                <label>Ouvrier fabrication</label>
                <select id="ouvrierFabSelect">
                    <option value="">-- Sélectionner --</option>
                    ${ouvriers.filter(o => o.metier === 'Fabrication' || o.metier === 'Polyvalent').map(o => `<option value="${o.id}">${o.prenom} ${o.nom} (${o.taux_horaire}€/h)</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Ouvrier pose</label>
                <select id="ouvrierPoseSelect">
                    <option value="">-- Sélectionner --</option>
                    ${ouvriers.filter(o => o.metier === 'Pose' || o.metier === 'Polyvalent').map(o => `<option value="${o.id}">${o.prenom} ${o.nom} (${o.taux_horaire}€/h)</option>`).join('')}
                </select>
            </div>
            <button onclick="ajouterLigne()">Ajouter la ligne</button>
        </div>
        
        <div id="lignesContainer">
            <h3>📝 Lignes du projet</h3>
            <div id="lignesList"></div>
        </div>
        
        <div id="coutTotalContainer" class="cout-total"></div>
        
        <button onclick="saveProjet()" style="width: 100%; margin-top: 20px;">💾 Enregistrer le projet</button>
    `;
    
    document.getElementById('app').innerHTML = html;
}

function ajouterLigne() {
    const produitId = parseInt(document.getElementById('produitSelect').value);
    const quantite = parseInt(document.getElementById('quantite').value);
    const ouvrierFabId = document.getElementById('ouvrierFabSelect').value;
    const ouvrierPoseId = document.getElementById('ouvrierPoseSelect').value;
    
    if (!produitId || !ouvrierFabId || !ouvrierPoseId) {
        alert('Veuillez sélectionner un produit et des ouvriers');
        return;
    }
    
    const produit = produits.find(p => p.id === produitId);
    const ouvrierFab = ouvriers.find(o => o.id === parseInt(ouvrierFabId));
    const ouvrierPose = ouvriers.find(o => o.id === parseInt(ouvrierPoseId));
    
    if (!produit || !ouvrierFab || !ouvrierPose) return;
    
    // Calculer le coût de cette ligne
    const tempsFabHeures = produit.temps_fabrication_min / 60;
    const tempsPoseHeures = produit.temps_pose_min / 60;
    const coutFab = (tempsFabHeures * ouvrierFab.taux_horaire) * quantite;
    const coutPose = (tempsPoseHeures * ouvrierPose.taux_horaire) * quantite;
    
    lignesProjet.push({
        produit_id: produitId,
        quantite: quantite,
        ouvrier_fabrication_id: ouvrierFabId,
        ouvrier_pose_id: ouvrierPoseId,
        produit_nom: produit.nom,
        ouvrier_fab_nom: `${ouvrierFab.prenom} ${ouvrierFab.nom}`,
        ouvrier_pose_nom: `${ouvrierPose.prenom} ${ouvrierPose.nom}`,
        cout_fab: coutFab,
        cout_pose: coutPose,
        cout_ligne: coutFab + coutPose
    });
    
    renderLignesProjet();
    
    // Réinitialiser la quantité
    document.getElementById('quantite').value = 1;
}

function renderLignesProjet() {
    const container = document.getElementById('lignesList');
    if (!container) return;
    
    if (lignesProjet.length === 0) {
        container.innerHTML = '<p>Aucune ligne pour le moment.</p>';
        document.getElementById('coutTotalContainer').innerHTML = '';
        return;
    }
    
    let totalGeneral = 0;
    let html = '<div style="overflow-x: auto;"> <table style="width: 100%;"> <thead> <tr>';
    html += '<th>Produit</th><th>Qté</th><th>Fabrication (€)</th><th>Pose (€)</th><th>Total ligne</th><th>Actions</th>';
    html += '</tr></thead><tbody>';
    
    lignesProjet.forEach((ligne, index) => {
        totalGeneral += ligne.cout_ligne;
        html += `
            <tr>
                <td>${ligne.produit_nom}<br><small>${ligne.ouvrier_fab_nom} / ${ligne.ouvrier_pose_nom}</small></td>
                <td style="text-align: center;">${ligne.quantite}</td>
                <td style="text-align: right;">${ligne.cout_fab.toFixed(2)} €</td>
                <td style="text-align: right;">${ligne.cout_pose.toFixed(2)} €</td>
                <td style="text-align: right;"><strong>${ligne.cout_ligne.toFixed(2)} €</strong></td>
                <td style="text-align: center;"><button class="delete-btn" onclick="supprimerLigne(${index})">❌</button></td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
    
    document.getElementById('coutTotalContainer').innerHTML = `
        <div style="background: #667eea; color: white; padding: 20px; border-radius: 10px;">
            <h3>💰 TOTAL MAIN D'ŒUVRE</h3>
            <div style="font-size: 36px;">${totalGeneral.toFixed(2)} €</div>
            <small>Hors matériaux</small>
        </div>
    `;
}

function supprimerLigne(index) {
    lignesProjet.splice(index, 1);
    renderLignesProjet();
}

async function saveProjet() {
    const clientNom = document.getElementById('clientNom').value;
    const clientEmail = document.getElementById('clientEmail').value;
    const notes = document.getElementById('notes').value;
    
    if (!clientNom) {
        alert('Veuillez entrer le nom du client');
        return;
    }
    
    if (lignesProjet.length === 0) {
        alert('Ajoutez au moins une ligne de produit');
        return;
    }
    
    const projet = {
        client_nom: clientNom,
        client_email: clientEmail || null,
        notes: notes || null,
        lignes: lignesProjet.map(l => ({
            produit_id: l.produit_id,
            quantite: l.quantite,
            ouvrier_fabrication_id: parseInt(l.ouvrier_fabrication_id),
            ouvrier_pose_id: parseInt(l.ouvrier_pose_id)
        }))
    };
    
    try {
        const response = await fetch(`${API_URL}/projets/`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(projet)
        });
        
        if (response.ok) {
            alert('✅ Projet enregistré avec succès !');
            lignesProjet = [];
            showDashboard();
            document.querySelector('[data-view="dashboard"]').click();
        } else {
            const error = await response.json();
            alert('❌ Erreur: ' + (error.detail || 'Erreur lors de l\'enregistrement'));
        }
    } catch (error) {
        alert('❌ Erreur: ' + error.message);
    }
}

// ==================== VISUALISATION PROJET ====================
async function viewProjet(projetId) {
    try {
        await loadData();
        const response = await fetch(`${API_URL}/projets/${projetId}`);
        const projet = await response.json();
        
        let html = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2>📄 Détail du projet #${projet.id}</h2>
                <div>
                    <button onclick="editProjet(${projet.id})" style="background: #48bb78; margin-right: 10px;">✏️ Modifier</button>
                    <button onclick="deleteProjet(${projet.id})" class="delete-btn" style="margin-right: 10px;">🗑️ Supprimer</button>
                    <button onclick="showDashboard()" style="background: #718096;">⬅️ Retour</button>
                </div>
            </div>
            
            <div class="card">
                <h3>👤 Client: ${projet.client_nom}</h3>
                <p><strong>📧 Email:</strong> ${projet.client_email || 'Non renseigné'}</p>
                <p><strong>📅 Date de création:</strong> ${new Date(projet.date_debut).toLocaleString()}</p>
                <p><strong>📝 Statut:</strong> 
                    <select id="statutSelect" onchange="updateStatut(${projet.id})">
                        <option value="en_cours" ${projet.statut === 'en_cours' ? 'selected' : ''}>🟢 En cours</option>
                        <option value="termine" ${projet.statut === 'termine' ? 'selected' : ''}>✅ Terminé</option>
                        <option value="annule" ${projet.statut === 'annule' ? 'selected' : ''}>❌ Annulé</option>
                    </select>
                </p>
                <p><strong>📋 Notes:</strong> ${projet.notes || 'Aucune note'}</p>
            </div>
        `;
        
        // Afficher les lignes du projet
        if (projet.lignes && projet.lignes.length > 0) {
            html += `
                <h3>📦 Lignes du projet</h3>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead style="background: #f7f7f7;">
                            <tr>
                                <th style="padding: 10px; text-align: left;">Produit</th>
                                <th style="padding: 10px; text-align: center;">Quantité</th>
                                <th style="padding: 10px; text-align: left;">Ouvrier fabrication</th>
                                <th style="padding: 10px; text-align: left;">Ouvrier pose</th>
                                <th style="padding: 10px; text-align: right;">Coût fabrication</th>
                                <th style="padding: 10px; text-align: right;">Coût pose</th>
                                <th style="padding: 10px; text-align: right;">Total ligne</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            let totalFab = 0;
            let totalPose = 0;
            
            for (const ligne of projet.lignes) {
                const produit = produits.find(p => p.id === ligne.produit_id);
                const ouvrierFab = ouvriers.find(o => o.id === ligne.ouvrier_fabrication_id);
                const ouvrierPose = ouvriers.find(o => o.id === ligne.ouvrier_pose_id);
                
                const tempsFabHeures = (produit?.temps_fabrication_min || 30) / 60;
                const tempsPoseHeures = (produit?.temps_pose_min || 30) / 60;
                const coutFab = (tempsFabHeures * (ouvrierFab?.taux_horaire || 0)) * ligne.quantite;
                const coutPose = (tempsPoseHeures * (ouvrierPose?.taux_horaire || 0)) * ligne.quantite;
                
                totalFab += coutFab;
                totalPose += coutPose;
                
                html += `
                    <tr style="border-bottom: 1px solid #ddd;">
                        <td style="padding: 10px;"><strong>${produit?.nom || 'Produit inconnu'}</strong></td>
                        <td style="padding: 10px; text-align: center;">${ligne.quantite}</td>
                        <td style="padding: 10px;">${ouvrierFab ? `${ouvrierFab.prenom} ${ouvrierFab.nom}<br><small>(${ouvrierFab.taux_horaire}€/h)</small>` : 'Non assigné'}</td>
                        <td style="padding: 10px;">${ouvrierPose ? `${ouvrierPose.prenom} ${ouvrierPose.nom}<br><small>(${ouvrierPose.taux_horaire}€/h)</small>` : 'Non assigné'}</td>
                        <td style="padding: 10px; text-align: right;">${coutFab.toFixed(2)} €</td>
                        <td style="padding: 10px; text-align: right;">${coutPose.toFixed(2)} €</td>
                        <td style="padding: 10px; text-align: right;"><strong>${(coutFab + coutPose).toFixed(2)} €</strong></td>
                    </tr>
                `;
            }
            
            html += `
                        </tbody>
                    </table>
                </div>
                
                <div class="cout-total">
                    <div style="background: #667eea; color: white; padding: 20px; border-radius: 10px; margin-top: 20px;">
                        <h3>💰 TOTAL MAIN D'ŒUVRE</h3>
                        <div style="font-size: 36px;">${(totalFab + totalPose).toFixed(2)} €</div>
                        <small>Fabrication: ${totalFab.toFixed(2)} € | Pose: ${totalPose.toFixed(2)} €</small>
                    </div>
                </div>
            `;
        } else {
            html += '<p>Aucune ligne pour ce projet.</p>';
        }
        
        document.getElementById('app').innerHTML = html;
    } catch (error) {
        console.error('Erreur:', error);
        document.getElementById('app').innerHTML = '<p>❌ Erreur lors du chargement du projet</p>';
    }
}

// ==================== MODIFICATION PROJET ====================
async function editProjet(projetId) {
    try {
        const response = await fetch(`${API_URL}/projets/${projetId}`);
        const projet = await response.json();
        
        // Reconstruire les lignes du projet
        lignesProjet = [];
        if (projet.lignes && projet.lignes.length > 0) {
            for (const ligne of projet.lignes) {
                const produit = produits.find(p => p.id === ligne.produit_id);
                const ouvrierFab = ouvriers.find(o => o.id === ligne.ouvrier_fabrication_id);
                const ouvrierPose = ouvriers.find(o => o.id === ligne.ouvrier_pose_id);
                
                const tempsFabHeures = (produit?.temps_fabrication_min || 30) / 60;
                const tempsPoseHeures = (produit?.temps_pose_min || 30) / 60;
                const coutFab = (tempsFabHeures * (ouvrierFab?.taux_horaire || 0)) * ligne.quantite;
                const coutPose = (tempsPoseHeures * (ouvrierPose?.taux_horaire || 0)) * ligne.quantite;
                
                lignesProjet.push({
                    produit_id: ligne.produit_id,
                    quantite: ligne.quantite,
                    ouvrier_fabrication_id: ligne.ouvrier_fabrication_id,
                    ouvrier_pose_id: ligne.ouvrier_pose_id,
                    produit_nom: produit?.nom || 'Inconnu',
                    ouvrier_fab_nom: ouvrierFab ? `${ouvrierFab.prenom} ${ouvrierFab.nom}` : 'Non assigné',
                    ouvrier_pose_nom: ouvrierPose ? `${ouvrierPose.prenom} ${ouvrierPose.nom}` : 'Non assigné',
                    cout_fab: coutFab,
                    cout_pose: coutPose,
                    cout_ligne: coutFab + coutPose
                });
            }
        }
        
        await showEditProjetForm(projet, projetId);
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur lors du chargement du projet');
    }
}

async function showEditProjetForm(projet, projetId) {
    await loadData();
    
    let html = `
        <h2>✏️ Modifier le projet #${projet.id}</h2>
        
        <div class="card">
            <h3>Informations client</h3>
            <div class="form-group">
                <label>Nom du client *</label>
                <input type="text" id="clientNom" value="${projet.client_nom.replace(/"/g, '&quot;')}">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="clientEmail" value="${projet.client_email || ''}">
            </div>
            <div class="form-group">
                <label>Notes</label>
                <textarea id="notes" rows="3">${projet.notes || ''}</textarea>
            </div>
        </div>
        
        <div class="card">
            <h3>➕ Ajouter une ligne</h3>
            <div class="form-group">
                <label>Produit</label>
                <select id="produitSelect">
                    ${produits.map(p => `<option value="${p.id}">${p.nom} (fab:${p.temps_fabrication_min}min / pose:${p.temps_pose_min}min)</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Quantité</label>
                <input type="number" id="quantite" value="1" min="1">
            </div>
            <div class="form-group">
                <label>Ouvrier fabrication</label>
                <select id="ouvrierFabSelect">
                    <option value="">-- Sélectionner --</option>
                    ${ouvriers.filter(o => o.metier === 'Fabrication' || o.metier === 'Polyvalent').map(o => `<option value="${o.id}">${o.prenom} ${o.nom} (${o.taux_horaire}€/h)</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Ouvrier pose</label>
                <select id="ouvrierPoseSelect">
                    <option value="">-- Sélectionner --</option>
                    ${ouvriers.filter(o => o.metier === 'Pose' || o.metier === 'Polyvalent').map(o => `<option value="${o.id}">${o.prenom} ${o.nom} (${o.taux_horaire}€/h)</option>`).join('')}
                </select>
            </div>
            <button onclick="ajouterLigne()">Ajouter la ligne</button>
        </div>
        
        <div id="lignesContainer">
            <h3>📝 Lignes du projet</h3>
            <div id="lignesList"></div>
        </div>
        
        <div id="coutTotalContainer" class="cout-total"></div>
        
        <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button onclick="updateProjet(${projetId})" style="flex: 1;">💾 Mettre à jour</button>
            <button onclick="viewProjet(${projetId})" style="flex: 1; background: #718096;">❌ Annuler</button>
        </div>
    `;
    
    document.getElementById('app').innerHTML = html;
    renderLignesProjet();
}

async function updateProjet(projetId) {
    const clientNom = document.getElementById('clientNom').value;
    const clientEmail = document.getElementById('clientEmail').value;
    const notes = document.getElementById('notes').value;
    
    if (!clientNom) {
        alert('Veuillez entrer le nom du client');
        return;
    }
    
    const projet = {
        client_nom: clientNom,
        client_email: clientEmail || null,
        notes: notes || null,
        lignes: lignesProjet.map(l => ({
            produit_id: l.produit_id,
            quantite: l.quantite,
            ouvrier_fabrication_id: parseInt(l.ouvrier_fabrication_id),
            ouvrier_pose_id: parseInt(l.ouvrier_pose_id)
        }))
    };
    
    try {
        const response = await fetch(`${API_URL}/projets/${projetId}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(projet)
        });
        
        if (response.ok) {
            alert('✅ Projet mis à jour avec succès !');
            viewProjet(projetId);
        } else {
            const error = await response.json();
            alert('❌ Erreur: ' + (error.detail || 'Erreur lors de la mise à jour'));
        }
    } catch (error) {
        alert('❌ Erreur: ' + error.message);
    }
}

// ==================== SUPPRESSION PROJET ====================
async function deleteProjet(projetId) {
    if (confirm('⚠️ Êtes-vous sûr de vouloir supprimer ce projet ? Cette action est irréversible.')) {
        try {
            const response = await fetch(`${API_URL}/projets/${projetId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                alert('✅ Projet supprimé avec succès !');
                showDashboard();
                document.querySelector('[data-view="dashboard"]').click();
            } else {
                alert('❌ Erreur lors de la suppression');
            }
        } catch (error) {
            alert('❌ Erreur: ' + error.message);
        }
    }
}

// ==================== CHANGEMENT STATUT ====================
async function updateStatut(projetId) {
    const statut = document.getElementById('statutSelect').value;
    
    try {
        const response = await fetch(`${API_URL}/projets/${projetId}/statut?statut=${statut}`, {
            method: 'PATCH'
        });
        
        if (response.ok) {
            alert('✅ Statut mis à jour !');
            viewProjet(projetId);
        } else {
            alert('❌ Erreur lors de la mise à jour du statut');
        }
    } catch (error) {
        alert('❌ Erreur: ' + error.message);
    }
}

// ==================== FONCTIONS GLOBALES ====================
// Rendre les fonctions globales pour les appels HTML
window.viewProjet = viewProjet;
window.editProjet = editProjet;
window.deleteProjet = deleteProjet;
window.updateStatut = updateStatut;
window.updateProjet = updateProjet;
window.showDashboard = showDashboard;
window.addOuvrier = addOuvrier;
window.deleteOuvrier = deleteOuvrier;
window.addProduit = addProduit;
window.deleteProduit = deleteProduit;
window.ajouterLigne = ajouterLigne;
window.supprimerLigne = supprimerLigne;
window.saveProjet = saveProjet;