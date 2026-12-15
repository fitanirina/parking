import { Component } from '@angular/core';
import { ToastService } from '../../shared/toast';
import { Colonne, DataTable } from '../../shared/data-table';
import { FormsModule } from '@angular/forms';
import { ApiError, ParkingApi } from '../../core/parking-api.service';
import { fmtDateTime, fmtDuree, fmtAr } from '../../core/labels';
import { SettingsService } from '../../core/settings.service';
import { Facture, Mouvement, Place, Revenue, Utilisateur, Vehicule } from '../../core/models';
import { CalculTarif, TarifService } from '../../core/tarif.service';
import { heuresEnMinutes } from '../../core/labels';
import { SecurityService } from '../../core/security.service';

@Component({
  selector: 'app-facturation',
  imports: [FormsModule, DataTable],
  templateUrl: './facturation.html',
})
export class Facturation {
  get identite(): string {
    const p = this.settings.valeur;
    return `${p.nom} · ${p.adresse} · ${p.telephone}`;
  }

  factures: Facture[] = [];
  mouvements: Mouvement[] = [];
  vehicules: Vehicule[] = [];
  places: Place[] = [];
  revenue: Revenue | null = null;
  chargement = true;

  // --- Simulateur de tarif (exigences 8 et 9) ---
  simu = {
    dureePrevueH: 3,
    dureeReelleH: 5,
    zone: 'A',
    typeUtilisateur: 'STANDARD' as Utilisateur['type'],
    abonnementValide: false,
  };
  resultat: CalculTarif | null = null;

  readonly fmtDateTime = fmtDateTime;
  readonly fmtDuree = fmtDuree;
  readonly fmtAr = fmtAr;

  /** Colonnes des factures (composant partage DataTable). */
  readonly colonnes: Colonne<Facture>[] = [
    { cle: 'date', libelle: 'Date', valeur: (f) => this.fmtDateTime(f.date) },
    { cle: 'vehicule', libelle: 'Véhicule', valeur: (f) => this.infosFacture(f).plaque },
    { cle: 'place', libelle: 'Place', valeur: (f) => this.infosFacture(f).numero },
    {
      cle: 'prevue',
      libelle: 'Durée prévue',
      valeur: (f) => (f.dureePrevueMin > 0 ? this.fmtDuree(f.dureePrevueMin) : '—'),
    },
    { cle: 'reelle', libelle: 'Durée réelle', valeur: (f) => this.fmtDuree(f.dureeReelleMin) },
    { cle: 'detail', libelle: 'Détail du calcul', valeur: (f) => f.detail, classe: 'detail-tarif' },
    { cle: 'total', libelle: 'Montant', valeur: (f) => this.fmtAr(f.montantTotal), classe: 'montant' },
  ];

  constructor(public api: ParkingApi, public tarifs: TarifService, public security: SecurityService, public toast: ToastService, private settings: SettingsService) {}

  ngOnInit(): void {
    void this.charger();
    this.calculer();
  }

  async charger(): Promise<void> {
    this.chargement = true;
    try {
      const [factures, pageMouvements, vehicules, places, revenue] = await Promise.all([
        this.api.getFactures(),
        this.api.getMouvements({ page: 0, size: 200, search: '' }),
        this.api.getVehicules(),
        this.api.getPlaces(),
        this.api.getRevenue(),
      ]);
      this.factures = factures;
      this.mouvements = pageMouvements.items;
      this.vehicules = vehicules;
      this.places = places;
      this.revenue = revenue;
    } catch (e) {
      this.toast.error(e instanceof ApiError ? e.message : 'Erreur inattendue.');
    } finally {
      this.chargement = false;
    }
  }

  // --- Aides d'affichage ---

  get vehiculeById(): Record<number, Vehicule> {
    return Object.fromEntries(this.vehicules.map((v) => [v.id, v]));
  }

  get placeById(): Record<number, Place> {
    return Object.fromEntries(this.places.map((p) => [p.id, p]));
  }

  get mouvementById(): Record<number, Mouvement> {
    return Object.fromEntries(this.mouvements.map((m) => [m.id, m]));
  }

  /** Véhicule et place liés à une facture. */
  infosFacture(f: Facture): { plaque: string; numero: string } {
    const mouvement = this.mouvementById[f.mouvementId];
    return {
      plaque: mouvement ? (this.vehiculeById[mouvement.vehiculeId]?.plaque ?? '—') : '—',
      numero: mouvement ? (this.placeById[mouvement.placeId]?.numero ?? '—') : '—',
    };
  }

  // --- Simulateur ---

  calculer(): void {
    this.resultat = this.tarifs.calculer({
      dureePrevueMin: heuresEnMinutes(this.simu.dureePrevueH),
      dureeReelleMin: heuresEnMinutes(this.simu.dureeReelleH),
      zone: this.simu.zone,
      typeUtilisateur: this.simu.typeUtilisateur,
      abonnementValide: this.simu.abonnementValide,
    });
  }
}
