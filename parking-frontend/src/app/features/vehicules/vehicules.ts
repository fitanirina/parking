import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiError, ParkingApi } from '../../core/parking-api.service';
import { LABELS_TYPE_VEHICULE } from '../../core/labels';
import { TypeVehicule, Utilisateur, Vehicule } from '../../core/models';
import { SecurityService } from '../../core/security.service';

interface Message {
  kind: 'succes' | 'erreur';
  texte: string;
}

@Component({
  selector: 'app-vehicules',
  imports: [FormsModule],
  templateUrl: './vehicules.html',
})
export class Vehicules {
  vehicules: Vehicule[] = [];
  utilisateurs: Utilisateur[] = [];
  affiches: Vehicule[] = [];
  message: Message | null = null;
  chargement = true;
  search = '';

  formVisible = false;
  editionId: number | null = null;
  form = {
    plaque: '',
    marque: '',
    modele: '',
    type: 'VOITURE' as TypeVehicule,
    proprietaireId: 0,
  };

  readonly types: TypeVehicule[] = ['VOITURE', 'MOTO', 'CAMION', 'ELECTRIQUE'];
  readonly labelsType = LABELS_TYPE_VEHICULE;

  constructor(public api: ParkingApi, public security: SecurityService) {}

  ngOnInit(): void {
    void this.charger();
  }

  async charger(): Promise<void> {
    this.chargement = true;
    try {
      [this.vehicules, this.utilisateurs] = await Promise.all([
        this.api.getVehicules(),
        this.api.getUtilisateurs(),
      ]);
      this.filtrer();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    } finally {
      this.chargement = false;
    }
  }

  get utilisateurById(): Record<number, Utilisateur> {
    return Object.fromEntries(this.utilisateurs.map((u) => [u.id, u]));
  }

  filtrer(): void {
    const s = this.search.trim().toLowerCase();
    this.affiches = this.vehicules.filter(
      (v) =>
        !s ||
        v.plaque.toLowerCase().includes(s) ||
        v.marque.toLowerCase().includes(s) ||
        v.modele.toLowerCase().includes(s),
    );
  }

  // --- Formulaire ---

  ouvrirCreation(): void {
    this.editionId = null;
    this.form = { plaque: '', marque: '', modele: '', type: 'VOITURE', proprietaireId: 0 };
    this.formVisible = true;
    this.message = null;
  }

  ouvrirEdition(vehicule: Vehicule): void {
    this.editionId = vehicule.id;
    this.form = {
      plaque: vehicule.plaque,
      marque: vehicule.marque,
      modele: vehicule.modele,
      type: vehicule.type,
      proprietaireId: vehicule.proprietaireId,
    };
    this.formVisible = true;
    this.message = null;
  }

  async enregistrer(): Promise<void> {
    try {
      if (this.editionId) {
        await this.api.modifierVehicule(this.editionId, this.form);
        this.message = { kind: 'succes', texte: `Véhicule ${this.form.plaque} mis à jour.` };
      } else {
        const vehicule = await this.api.creerVehicule(this.form);
        this.message = { kind: 'succes', texte: `Véhicule ${vehicule.plaque} enregistré.` };
      }
      this.formVisible = false;
      await this.charger();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }

  async supprimer(vehicule: Vehicule): Promise<void> {
    if (!confirm(`Supprimer le véhicule ${vehicule.plaque} ?`)) return;
    try {
      await this.api.supprimerVehicule(vehicule.id);
      this.message = { kind: 'succes', texte: 'Véhicule supprimé.' };
      await this.charger();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }
}
