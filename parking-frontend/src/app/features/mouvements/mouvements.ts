import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiError, ParkingApi } from '../../core/parking-api.service';
import { LABELS_STATUT_PLACE, fmtDateTime, fmtDuree, fmtEuro, maintenantIso } from '../../core/labels';
import { Facture, Mouvement, Page, Place, Vehicule } from '../../core/models';
import { dureeMinutes } from '../../core/tarif.service';
import { Pagination } from '../../shared/pagination';
import { SecurityService } from '../../core/security.service';

interface Message {
  kind: 'succes' | 'erreur';
  texte: string;
}

@Component({
  selector: 'app-mouvements',
  imports: [FormsModule, Pagination],
  templateUrl: './mouvements.html',
})
export class Mouvements {
  page: Page<Mouvement> = { items: [], total: 0, page: 0, size: 10 };
  vehicules: Vehicule[] = [];
  places: Place[] = [];
  ouverts: Mouvement[] = [];
  message: Message | null = null;
  chargement = true;

  search = '';
  formEntree = { vehiculeId: 0, placeId: 0 }; // placeId 0 = attribution automatique

  readonly fmtDateTime = fmtDateTime;
  readonly fmtDuree = fmtDuree;
  readonly fmtEuro = fmtEuro;

  constructor(public api: ParkingApi, public security: SecurityService) {}

  ngOnInit(): void {
    void this.charger();
  }

  async charger(): Promise<void> {
    this.chargement = true;
    try {
      [this.vehicules, this.places, this.ouverts] = await Promise.all([
        this.api.getVehicules(),
        this.api.getPlaces(),
        this.api.getMouvementsOuverts(),
      ]);
      this.page = await this.api.getMouvements({ page: this.page.page, size: this.page.size, search: this.search });
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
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

  /** Les véhicules pas encore dans le parking. */
  get vehiculesDehors(): Vehicule[] {
    const dedans = new Set(this.ouverts.map((m) => m.vehiculeId));
    return this.vehicules.filter((v) => !dedans.has(v.id));
  }

  get ouvertById(): Record<number, Mouvement> {
    return Object.fromEntries(this.ouverts.map((m) => [m.id, m]));
  }

  /** Durée d'un mouvement en cours (temps réel). */
  dureeEnCours(m: Mouvement): number {
    return dureeMinutes(m.entree, m.sortie ?? maintenantIso());
  }

  // --- Entrée ---

  async entrer(): Promise<void> {
    try {
      const { place, regle } = await this.api.entrer({
        vehiculeId: this.formEntree.vehiculeId,
        placeId: this.formEntree.placeId || undefined,
      });
      const plaque = this.vehiculeById[this.formEntree.vehiculeId]?.plaque ?? '';
      this.message = {
        kind: 'succes',
        texte: `🚗 ${plaque} est entré(e) sur la place ${place.numero} (LIBRE → OCCUPÉE).${regle ? ' — ' + regle : ''}`,
      };
      this.formEntree = { vehiculeId: 0, placeId: 0 };
      await this.charger();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }

  // --- Sortie (avec calcul du tarif, exigences 8 et 9) ---

  async sortir(mouvementId: number): Promise<void> {
    try {
      const vehiculeId = this.ouvertById[mouvementId]?.vehiculeId ?? 0;
      const plaque = this.vehiculeById[vehiculeId]?.plaque ?? '';
      const { facture } = await this.api.sortir(mouvementId);
      this.message = {
        kind: 'succes',
        texte:
          `🏁 ${plaque} est sorti(e) — ${fmtDuree(facture.dureeReelleMin)} de stationnement. ` +
          `Montant : ${fmtEuro(facture.montantTotal)}. ${facture.detail}`,
      };
      await this.charger();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }

  /** Durée entre deux dates ISO (en minutes). */
  dureeMinutesSafe(debut: string, fin: string): number {
    return dureeMinutes(debut, fin);
  }

  // --- Historique paginé ---

  changerPage(p: number): void {
    this.page.page = p;
    void this.charger();
  }

  changerTaille(s: number): void {
    this.page.size = Number(s);
    this.page.page = 0;
    void this.charger();
  }

  rechercher(): void {
    this.page.page = 0;
    void this.charger();
  }

  protected readonly LABELS_STATUT_PLACE = LABELS_STATUT_PLACE;
}
