import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiError, ParkingApi } from '../../core/parking-api.service';
import {
  LABELS_STATUT_RESERVATION,
  LABELS_TYPE_PLACE,
  LABELS_TYPE_USER,
  badgeStatutReservation,
  fmtDateTime,
  versInputDateTime,
} from '../../core/labels';
import {
  Page,
  Place,
  Reservation,
  ReserverQuery,
  StatutReservation,
  Utilisateur,
  Vehicule,
} from '../../core/models';
import { Pagination } from '../../shared/pagination';
import { SecurityService } from '../../core/security.service';

interface Message {
  kind: 'succes' | 'erreur';
  texte: string;
}

@Component({
  selector: 'app-reservations',
  imports: [FormsModule, Pagination],
  templateUrl: './reservations.html',
})
export class Reservations {
  page: Page<Reservation> = { items: [], total: 0, page: 0, size: 10 };
  utilisateurs: Utilisateur[] = [];
  vehicules: Vehicule[] = [];
  places: Place[] = [];
  message: Message | null = null;
  chargement = true;

  // Recherche / tri / filtre / pagination (exigence commune n°6)
  query: ReserverQuery = { page: 0, size: 10, sort: 'arriveePrevue,desc', search: '', statut: '' };

  // Formulaire de création
  formVisible = false;
  form = {
    utilisateurId: 0,
    vehiculeId: 0,
    placeId: 0,
    arriveePrevue: '',
    departPrevue: '',
  };
  proposition: { place: Place | null; regle: string } | null = null;

  readonly statuts: StatutReservation[] = ['PREVUE', 'TERMINEE', 'ANNULEE'];
  readonly labelsStatut = LABELS_STATUT_RESERVATION;
  readonly labelsTypePlace = LABELS_TYPE_PLACE;
  readonly labelsTypeUser = LABELS_TYPE_USER;
  readonly badge = badgeStatutReservation;
  readonly fmtDateTime = fmtDateTime;

  constructor(public api: ParkingApi, public security: SecurityService) {}

  ngOnInit(): void {
    void this.charger();
    void this.chargerReferentiels();
  }

  async charger(): Promise<void> {
    this.chargement = true;
    try {
      this.page = await this.api.getReservations(this.query);
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    } finally {
      this.chargement = false;
    }
  }

  async chargerReferentiels(): Promise<void> {
    [this.utilisateurs, this.vehicules, this.places] = await Promise.all([
      this.api.getUtilisateurs(),
      this.api.getVehicules(),
      this.api.getPlaces(),
    ]);
  }

  // --- Événements de la liste ---

  changerPage(p: number): void {
    this.query.page = p;
    void this.charger();
  }

  changerTaille(s: number): void {
    this.query.size = Number(s);
    this.query.page = 0;
    void this.charger();
  }

  // --- Recherche / tri / filtre ---

  rechercher(): void {
    this.query.page = 0;
    void this.charger();
  }

  // --- Aides d'affichage ---

  get utilisateurById(): Record<number, Utilisateur> {
    return Object.fromEntries(this.utilisateurs.map((u) => [u.id, u]));
  }

  get vehiculeById(): Record<number, Vehicule> {
    return Object.fromEntries(this.vehicules.map((v) => [v.id, v]));
  }

  get placeById(): Record<number, Place> {
    return Object.fromEntries(this.places.map((p) => [p.id, p]));
  }

  // --- Formulaire ---

  ouvrirCreation(): void {
    this.form = { utilisateurId: 0, vehiculeId: 0, placeId: 0, arriveePrevue: '', departPrevue: '' };
    this.proposition = null;
    this.formVisible = true;
    this.message = null;
  }

  fermerForm(): void {
    this.formVisible = false;
    this.proposition = null;
  }

  /** Exigence 7 : propose automatiquement une place selon le type du client. */
  async proposerUnePlace(): Promise<void> {
    if (!this.form.utilisateurId || !this.form.arriveePrevue || !this.form.departPrevue) {
      this.message = {
        kind: 'erreur',
        texte: 'Choisissez d’abord un client et les dates prévues.',
      };
      return;
    }
    try {
      this.proposition = await this.api.proposerPlace(
        this.form.utilisateurId,
        this.form.arriveePrevue,
        this.form.departPrevue,
      );
      if (this.proposition.place) {
        this.form.placeId = this.proposition.place.id;
        this.message = null;
      } else {
        this.message = { kind: 'erreur', texte: this.proposition.regle };
      }
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }

  async enregistrer(): Promise<void> {
    try {
      const reservation = await this.api.creerReservation({
        utilisateurId: this.form.utilisateurId,
        vehiculeId: this.form.vehiculeId,
        placeId: this.form.placeId,
        arriveePrevue: this.form.arriveePrevue,
        departPrevue: this.form.departPrevue,
      });
      this.message = {
        kind: 'succes',
        texte: `Réservation n°${reservation.id} créée sur la place ${this.placeById[reservation.placeId]?.numero ?? ''}.`,
      };
      this.fermerForm();
      await this.charger();
    } catch (e) {
      // 400 = validation, 409 = conflit de créneau, 404 = ressource inexistante
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }

  async annuler(reservation: Reservation): Promise<void> {
    try {
      await this.api.annulerReservation(reservation.id);
      this.message = { kind: 'succes', texte: `Réservation n°${reservation.id} annulée.` };
      await this.charger();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }

  protected readonly versInputDateTime = versInputDateTime;
}
