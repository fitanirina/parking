import { Component } from '@angular/core';
import { ToastService } from '../../shared/toast';
import { Colonne, DataTable } from '../../shared/data-table';
import { Modal } from '../../shared/modal';
import { FormsModule } from '@angular/forms';
import { ApiError, ParkingApi } from '../../core/parking-api.service';
import { LABELS_TYPE_VEHICULE } from '../../core/labels';
import { TypeVehicule, Utilisateur, Vehicule } from '../../core/models';
import { SecurityService } from '../../core/security.service';

@Component({
  selector: 'app-vehicules',
  imports: [FormsModule, DataTable, Modal],
  templateUrl: './vehicules.html',
})
export class Vehicules {
  vehicules: Vehicule[] = [];
  utilisateurs: Utilisateur[] = [];
  affiches: Vehicule[] = [];
  chargement = true;
  search = '';

  formVisible = false;
  editionId: number | null = null;
  form = {
    plaque: '',
    marque: '',
    modele: '',
    type: 'CITADINE' as TypeVehicule,
    proprietaireId: 0,
  };

  readonly types: TypeVehicule[] = ['MOTO', 'CITADINE', 'BERLINE', 'SUV', 'PICKUP', 'UTILITAIRE', 'CAMION'];
  readonly labelsType = LABELS_TYPE_VEHICULE;

  /** Colonnes du tableau (composant partage DataTable). */
  readonly colonnes: Colonne<Vehicule>[] = [
    { cle: 'plaque', libelle: 'Plaque', valeur: (v) => v.plaque },
    { cle: 'marque', libelle: 'Marque', valeur: (v) => v.marque || '—' },
    { cle: 'modele', libelle: 'Modèle', valeur: (v) => v.modele || '—' },
    {
      cle: 'type',
      libelle: 'Type',
      badge: (v) => ({ classe: 'badge badge-standard', texte: this.labelsType[v.type] }),
    },
    {
      cle: 'proprietaire',
      libelle: 'Propriétaire',
      valeur: (v) => this.utilisateurById[v.proprietaireId]?.nom ?? '—',
    },
  ];

  constructor(public api: ParkingApi, public security: SecurityService, public toast: ToastService) {}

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
      this.toast.error(e instanceof ApiError ? e.message : 'Erreur inattendue.');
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
    this.form = { plaque: '', marque: '', modele: '', type: 'CITADINE', proprietaireId: 0 };
    this.formVisible = true;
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
  }

  async enregistrer(): Promise<void> {
    try {
      if (this.editionId) {
        await this.api.modifierVehicule(this.editionId, this.form);
        this.toast.success(`Véhicule ${this.form.plaque} mis à jour.`);
      } else {
        const vehicule = await this.api.creerVehicule(this.form);
        this.toast.success(`Véhicule ${vehicule.plaque} enregistré.`);
      }
      this.formVisible = false;
      await this.charger();
    } catch (e) {
      this.toast.error(e instanceof ApiError ? e.message : 'Erreur inattendue.');
    }
  }

  async supprimer(vehicule: Vehicule): Promise<void> {
    if (!confirm(`Supprimer le véhicule ${vehicule.plaque} ?`)) return;
    try {
      await this.api.supprimerVehicule(vehicule.id);
      this.toast.success('Véhicule supprimé.');
      await this.charger();
    } catch (e) {
      this.toast.error(e instanceof ApiError ? e.message : 'Erreur inattendue.');
    }
  }
}
