import { Component } from '@angular/core';
import { ToastService } from '../../shared/toast';
import { RouterLink } from '@angular/router';
import { ApiError, ParkingApi, statutAbonnement } from '../../core/parking-api.service';
import {
  LABELS_TYPE_ABONNEMENT,
  LABELS_TYPE_PLACE,
  fmtDate,
  fmtDateTime,
  fmtDuree,
  fmtAr,
  labelZone,
  maintenantIso,
} from '../../core/labels';
import { Abonnement, Mouvement, Occupancy, Place, Reservation, Revenue, Utilisateur, Vehicule } from '../../core/models';
import { indexById } from '../../core/parking-api.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  occupancy: Occupancy | null = null;
  revenue: Revenue | null = null;
  derniersMouvements: Mouvement[] = [];
  prochainesReservations: Reservation[] = [];
  abonnementsActifs = 0;
  // Activite du jour / du mois (calculee sur les donnees reelles)
  entreesJour = 0;
  sortiesJour = 0;
  caMois = 0;
  presents = 0;
  abonnementsExpirants: Abonnement[] = [];

  vehicules: Vehicule[] = [];
  places: Place[] = [];
  utilisateurs: Utilisateur[] = [];
  abonnements: Abonnement[] = [];


  constructor(private api: ParkingApi, public toast: ToastService) {}

  ngOnInit(): void {
    void this.charger();
  }

  async charger(): Promise<void> {
    try {
      [this.occupancy, this.revenue, this.vehicules, this.places, this.utilisateurs, this.abonnements] =
        await Promise.all([
          this.api.getOccupancy(),
          this.api.getRevenue(),
          this.api.getVehicules(),
          this.api.getPlaces(),
          this.api.getUtilisateurs(),
          this.api.getAbonnements(),
        ]);

      const [pageMouvements, ouverts, factures] = await Promise.all([
        this.api.getMouvements({ page: 0, size: 100, search: '' }),
        this.api.getMouvementsOuverts(),
        this.api.getFactures(),
      ]);
      const tous = pageMouvements.items;
      this.derniersMouvements = tous.slice(0, 6);
      this.presents = ouverts.length;

      const d = new Date();
      const p2 = (n: number) => String(n).padStart(2, '0');
      const jour = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
      const mois = jour.slice(0, 7);
      this.entreesJour = tous.filter((m) => m.entree.startsWith(jour)).length;
      this.sortiesJour = tous.filter((m) => m.sortie?.startsWith(jour)).length;
      this.caMois = factures.filter((f) => f.date.startsWith(mois)).reduce((s2, f) => s2 + f.montantTotal, 0);

      const resas = await this.api.getReservations({
        page: 0,
        size: 50,
        sort: 'arriveePrevue,asc',
        search: '',
        statut: 'PREVUE',
      });
      const maintenant = maintenantIso();
      this.prochainesReservations = resas.items.filter((r) => r.arriveePrevue >= maintenant).slice(0, 5);

      this.abonnementsActifs = this.abonnements.filter((a) => statutAbonnement(a) === 'ACTIF').length;

      // Abonnements qui expirent dans les 7 jours
      const debut = new Date(`${jour}T00:00`).getTime();
      this.abonnementsExpirants = this.abonnements.filter((a) => {
        if (statutAbonnement(a) !== 'ACTIF') return false;
        const reste = Math.floor((new Date(`${a.fin}T23:59`).getTime() - debut) / 86400000);
        return reste >= 0 && reste <= 7;
      });
    } catch (e) {
      this.toast.error(e instanceof ApiError ? e.message : 'Erreur inattendue.');
    }
  }

  // --- Aides d'affichage ---

  get vehiculeById(): Record<number, Vehicule> {
    return indexById(this.vehicules);
  }

  get placeById(): Record<number, Place> {
    return indexById(this.places);
  }

  get utilisateurById(): Record<number, Utilisateur> {
    return indexById(this.utilisateurs);
  }

  get placesHorsService(): Place[] {
    return this.places.filter((p) => p.statut === 'HORS_SERVICE');
  }

  get abonnementDuJour(): Abonnement | undefined {
    return this.abonnements.find((a) => statutAbonnement(a) === 'ACTIF');
  }

  /** Donut de répartition des places (fond en dégradé conique). */
  get donut(): string {
    const o = this.occupancy;
    if (!o || o.total === 0) return '#e2e8f0';
    const part = (n: number) => (n / o.total) * 100;
    const libre = part(o.libres);
    const reservee = part(o.reservees);
    const occupee = part(o.occupees);
    return `conic-gradient(
      #16a34a 0 ${libre}%,
      #d97706 ${libre}% ${libre + reservee}%,
      #dc2626 ${libre + reservee}% ${libre + reservee + occupee}%,
      #94a3b8 ${libre + reservee + occupee}% 100%
    )`;
  }

  readonly fmt = { fmtDate, fmtDateTime, fmtDuree, fmtAr, labelZone, LABELS_TYPE_PLACE, LABELS_TYPE_ABONNEMENT };
}
