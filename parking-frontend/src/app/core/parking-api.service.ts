// ============================================================
// API SIMULÉE — rejoue les endpoints REST du backend Spring Boot
// (mêmes noms de méthodes que les appels HTTP, mêmes codes d'erreur)
//
// Pour brancher la vraie API plus tard : réimplémenter chaque
// méthode avec HttpClient en gardant la même signature.
// ============================================================
import { Injectable } from '@angular/core';
import { MOCK } from './mock-data';
import {
  Abonnement,
  Facture,
  Mouvement,
  Occupancy,
  Page,
  Place,
  PlaceStatut,
  Reservation,
  ReserverQuery,
  Revenue,
  StatutAbonnement,
  Utilisateur,
  Vehicule,
} from './models';
import { LABELS_TYPE_USER, LABELS_TYPE_PLACE, maintenantIso } from './labels';
import { CalculTarif, TarifService, dureeMinutes } from './tarif.service';

/** Erreur "façade HTTP" : porte un status code (404, 409, 400...) comme une vraie API. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Indexe une liste par id : `indexById(list)[reservation.placeId]`. */
export function indexById<T extends { id: number }>(liste: T[]): Record<number, T> {
  return Object.fromEntries(liste.map((item) => [item.id, item]));
}

/** Statut d'un abonnement calculé automatiquement (exigence 5). */
export function statutAbonnement(a: Abonnement): StatutAbonnement {
  if (a.resilie) return 'RESILIE';
  const jour = new Date().toISOString().slice(0, 10);
  if (jour < a.debut) return 'AVENIR';
  if (jour > a.fin) return 'EXPIRE';
  return 'ACTIF';
}

/** Abonnement valide aujourd'hui pour cet utilisateur et ce véhicule. */
export function abonnementValide(abonnements: Abonnement[], utilisateurId: number, vehiculeId: number): boolean {
  return abonnements.some(
    (a) => a.utilisateurId === utilisateurId && a.vehiculeId === vehiculeId && statutAbonnement(a) === 'ACTIF',
  );
}

/** Les deux plages horaires se chevauchent-elles ? */
function chevauche(aDebut: string, aFin: string, bDebut: string, bFin: string): boolean {
  return new Date(aDebut) < new Date(bFin) && new Date(bDebut) < new Date(aFin);
}

interface NouvellePlace {
  numero: string;
  zone: string;
  type: Place['type'];
  statut: PlaceStatut;
}

interface NouvelleReservation {
  utilisateurId: number;
  vehiculeId: number;
  placeId: number;
  arriveePrevue: string;
  departPrevue: string;
}

interface NouvelAbonnement {
  utilisateurId: number;
  vehiculeId: number;
  type: Abonnement['type'];
  debut: string;
  fin: string;
}

@Injectable({ providedIn: 'root' })
export class ParkingApi {
  // Base de données en mémoire (les données de démonstration)
  private places: Place[] = structuredClone(MOCK.places);
  private utilisateurs: Utilisateur[] = structuredClone(MOCK.utilisateurs);
  private vehicules: Vehicule[] = structuredClone(MOCK.vehicules);
  private reservations: Reservation[] = structuredClone(MOCK.reservations);
  private abonnements: Abonnement[] = structuredClone(MOCK.abonnements);
  private mouvements: Mouvement[] = structuredClone(MOCK.mouvements);
  private factures: Facture[] = structuredClone(MOCK.factures);

  constructor(private tarifs: TarifService) {}

  // ----------------------------------------------------------
  // Outils
  // ----------------------------------------------------------

  /** Petit délai pour simuler la latence réseau (et voir les états "chargement"). */
  private async attendre(ms = 180): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  private prochainId(liste: { id: number }[]): number {
    return liste.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  }

  private trouverPlace(id: number): Place {
    const place = this.places.find((p) => p.id === id);
    if (!place) throw new ApiError(404, `Place introuvable (id ${id}).`);
    return place;
  }

  private trouverUtilisateur(id: number): Utilisateur {
    const user = this.utilisateurs.find((u) => u.id === id);
    if (!user) throw new ApiError(404, `Utilisateur introuvable (id ${id}).`);
    return user;
  }

  private trouverVehicule(id: number): Vehicule {
    const vehicule = this.vehicules.find((v) => v.id === id);
    if (!vehicule) throw new ApiError(404, `Véhicule introuvable (id ${id}).`);
    return vehicule;
  }

  // ----------------------------------------------------------
  // PLACES  —  /api/parking/spaces
  // ----------------------------------------------------------

  async getPlaces(filtres: { search?: string; zone?: string; type?: string; statut?: string } = {}): Promise<Place[]> {
    await this.attendre();
    const search = (filtres.search ?? '').trim().toLowerCase();
    return this.places
      .filter((p) => !search || p.numero.toLowerCase().includes(search))
      .filter((p) => !filtres.zone || p.zone === filtres.zone)
      .filter((p) => !filtres.type || p.type === filtres.type)
      .filter((p) => !filtres.statut || p.statut === filtres.statut)
      .sort((a, b) => a.numero.localeCompare(b.numero));
  }

  /** GET /api/parking/spaces/available */
  async getPlacesDisponibles(): Promise<Place[]> {
    await this.attendre(100);
    return this.places.filter((p) => p.statut === 'LIBRE').sort((a, b) => a.numero.localeCompare(b.numero));
  }

  /** POST /api/parking/spaces */
  async creerPlace(data: NouvellePlace): Promise<Place> {
    await this.attendre();
    if (!data.numero?.trim()) throw new ApiError(400, 'Le numéro de place est obligatoire.');
    if (!data.zone?.trim()) throw new ApiError(400, 'La zone est obligatoire.');
    if (this.places.some((p) => p.numero.toUpperCase() === data.numero.trim().toUpperCase())) {
      throw new ApiError(409, `La place ${data.numero} existe déjà.`);
    }
    const place: Place = {
      id: this.prochainId(this.places),
      numero: data.numero.trim().toUpperCase(),
      zone: data.zone.trim().toUpperCase(),
      type: data.type,
      statut: data.statut,
    };
    this.places.push(place);
    return place;
  }

  /** PUT /api/parking/spaces/{id} */
  async modifierPlace(id: number, data: Partial<NouvellePlace>): Promise<Place> {
    await this.attendre();
    const place = this.trouverPlace(id);
    const numero = data.numero?.trim().toUpperCase();
    if (numero && this.places.some((p) => p.id !== id && p.numero.toUpperCase() === numero)) {
      throw new ApiError(409, `La place ${numero} existe déjà.`);
    }
    if (numero) place.numero = numero;
    if (data.zone) place.zone = data.zone.trim().toUpperCase();
    if (data.type) place.type = data.type;
    if (data.statut) place.statut = data.statut;
    return place;
  }

  /** DELETE /api/parking/spaces/{id} */
  async supprimerPlace(id: number): Promise<void> {
    await this.attendre();
    const place = this.trouverPlace(id);
    if (place.statut === 'OCCUPEE') throw new ApiError(409, 'Impossible de supprimer une place occupée.');
    this.places = this.places.filter((p) => p.id !== id);
  }

  // ----------------------------------------------------------
  // UTILISATEURS  —  /api/users
  // ----------------------------------------------------------

  async getUtilisateurs(): Promise<Utilisateur[]> {
    await this.attendre();
    return [...this.utilisateurs].sort((a, b) => a.nom.localeCompare(b.nom));
  }

  async creerUtilisateur(data: Omit<Utilisateur, 'id'>): Promise<Utilisateur> {
    await this.attendre();
    if (!data.nom?.trim()) throw new ApiError(400, 'Le nom est obligatoire.');
    if (!data.email?.trim()) throw new ApiError(400, "L'email est obligatoire.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new ApiError(400, "Format d'email invalide.");
    if (this.utilisateurs.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      throw new ApiError(409, `Un utilisateur avec l'email ${data.email} existe déjà.`);
    }
    const user: Utilisateur = { id: this.prochainId(this.utilisateurs), ...data, nom: data.nom.trim(), email: data.email.trim() };
    this.utilisateurs.push(user);
    return user;
  }

  async modifierUtilisateur(id: number, data: Partial<Utilisateur>): Promise<Utilisateur> {
    await this.attendre();
    const user = this.trouverUtilisateur(id);
    if (data.email && this.utilisateurs.some((u) => u.id !== id && u.email.toLowerCase() === data.email!.toLowerCase())) {
      throw new ApiError(409, 'Cet email est déjà utilisé.');
    }
    Object.assign(user, data);
    return user;
  }

  async supprimerUtilisateur(id: number): Promise<void> {
    await this.attendre();
    this.trouverUtilisateur(id);
    if (this.vehicules.some((v) => v.proprietaireId === id)) {
      throw new ApiError(409, 'Cet utilisateur possède des véhicules : supprimez-les d’abord.');
    }
    this.utilisateurs = this.utilisateurs.filter((u) => u.id !== id);
  }

  // ----------------------------------------------------------
  // VÉHICULES  —  /api/vehicles
  // ----------------------------------------------------------

  async getVehicules(): Promise<Vehicule[]> {
    await this.attendre();
    return [...this.vehicules].sort((a, b) => a.plaque.localeCompare(b.plaque));
  }

  async creerVehicule(data: Omit<Vehicule, 'id'>): Promise<Vehicule> {
    await this.attendre();
    if (!data.plaque?.trim()) throw new ApiError(400, 'La plaque est obligatoire.');
    if (this.vehicules.some((v) => v.plaque.toUpperCase() === data.plaque.trim().toUpperCase())) {
      throw new ApiError(409, `Le véhicule ${data.plaque} existe déjà.`);
    }
    this.trouverUtilisateur(data.proprietaireId);
    const vehicule: Vehicule = { id: this.prochainId(this.vehicules), ...data, plaque: data.plaque.trim().toUpperCase() };
    this.vehicules.push(vehicule);
    return vehicule;
  }

  async modifierVehicule(id: number, data: Partial<Vehicule>): Promise<Vehicule> {
    await this.attendre();
    const vehicule = this.trouverVehicule(id);
    const plaque = data.plaque?.trim().toUpperCase();
    if (plaque && this.vehicules.some((v) => v.id !== id && v.plaque.toUpperCase() === plaque)) {
      throw new ApiError(409, 'Cette plaque est déjà enregistrée.');
    }
    if (plaque) vehicule.plaque = plaque;
    if (data.marque !== undefined) vehicule.marque = data.marque;
    if (data.modele !== undefined) vehicule.modele = data.modele;
    if (data.type !== undefined) vehicule.type = data.type;
    if (data.proprietaireId !== undefined) vehicule.proprietaireId = data.proprietaireId;
    return vehicule;
  }

  async supprimerVehicule(id: number): Promise<void> {
    await this.attendre();
    this.trouverVehicule(id);
    if (this.mouvements.some((m) => m.vehiculeId === id && !m.sortie)) {
      throw new ApiError(409, 'Ce véhicule est actuellement dans le parking.');
    }
    this.vehicules = this.vehicules.filter((v) => v.id !== id);
  }

  // ----------------------------------------------------------
  // ATTRIBUTION AUTOMATIQUE DES PLACES (exigence 7)
  // ----------------------------------------------------------

  /**
   * Règles de priorité : le type de l'utilisateur impose la place,
   * avec substitution vers STANDARD si aucune place du type n'est libre.
   */
  private typesCompatibles(typeUtilisateur: Utilisateur['type']): Place['type'][] {
    switch (typeUtilisateur) {
      case 'VIP':
        return ['VIP', 'STANDARD'];
      case 'PMR':
        return ['PMR', 'STANDARD'];
      case 'ABONNE':
        return ['ABONNE', 'STANDARD'];
      default:
        return ['STANDARD'];
    }
  }

  /** Propose la première place libre compatible avec l'utilisateur. */
  async proposerPlace(
    utilisateurId: number,
    arrivee: string,
    depart: string,
  ): Promise<{ place: Place | null; regle: string }> {
    await this.attendre(120);
    const user = this.trouverUtilisateur(utilisateurId);
    const candidates = this.typesCompatibles(user.type);

    for (const type of candidates) {
      const place = this.places.find(
        (p) =>
          p.statut === 'LIBRE' &&
          p.type === type &&
          !this.reservations.some(
            (r) => r.placeId === p.id && r.statut === 'PREVUE' && chevauche(r.arriveePrevue, r.departPrevue, arrivee, depart),
          ),
      );
      if (place) {
        const regle =
          type === candidates[0]
            ? `Utilisateur ${LABELS_TYPE_USER[user.type]} → place ${LABELS_TYPE_PLACE[type]}`
            : `Substitution : aucune place ${LABELS_TYPE_PLACE[candidates[0]]} libre → place ${LABELS_TYPE_PLACE[type]}`;
        return { place, regle };
      }
    }
    return { place: null, regle: 'Aucune place compatible disponible sur ce créneau.' };
  }

  // ----------------------------------------------------------
  // RÉSERVATIONS  —  /api/reservations
  // ----------------------------------------------------------

  /** GET /api/reservations?page=&size=&sort=&search=&statut= */
  async getReservations(query: ReserverQuery): Promise<Page<Reservation>> {
    await this.attendre();
    const search = query.search.trim().toLowerCase();

    let liste = this.reservations.filter((r) => {
      if (query.statut && r.statut !== query.statut) return false;
      if (!search) return true;
      const user = this.utilisateurs.find((u) => u.id === r.utilisateurId);
      const vehicule = this.vehicules.find((v) => v.id === r.vehiculeId);
      return (
        (user?.nom.toLowerCase().includes(search) ?? false) ||
        (vehicule?.plaque.toLowerCase().includes(search) ?? false)
      );
    });

    // Tri : "champ,asc" ou "champ,desc"
    const [champ, sens] = query.sort.split(',');
    liste = [...liste].sort((a, b) => {
      const va = String(a[champ as keyof Reservation] ?? '');
      const vb = String(b[champ as keyof Reservation] ?? '');
      return sens === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    });

    const total = liste.length;
    const start = query.page * query.size;
    return { items: liste.slice(start, start + query.size), total, page: query.page, size: query.size };
  }

  /** POST /api/reservations — refuse les chevauchements (409). */
  async creerReservation(data: NouvelleReservation): Promise<Reservation> {
    await this.attendre();
    if (!data.utilisateurId || !data.vehiculeId || !data.placeId) {
      throw new ApiError(400, 'Utilisateur, véhicule et place sont obligatoires.');
    }
    if (!data.arriveePrevue || !data.departPrevue) {
      throw new ApiError(400, 'Les dates d’arrivée et de départ sont obligatoires.');
    }
    if (new Date(data.departPrevue) <= new Date(data.arriveePrevue)) {
      throw new ApiError(400, 'La date de départ doit être après la date d’arrivée.');
    }
    this.trouverUtilisateur(data.utilisateurId);
    this.trouverVehicule(data.vehiculeId);
    const place = this.trouverPlace(data.placeId);

    if (place.statut === 'HORS_SERVICE') throw new ApiError(409, `La place ${place.numero} est hors service.`);
    if (place.statut === 'OCCUPEE') throw new ApiError(409, `La place ${place.numero} est actuellement occupée.`);

    // Deux réservations incompatibles sur la même place → refusées
    const conflit = this.reservations.find(
      (r) =>
        r.placeId === place.id &&
        r.statut === 'PREVUE' &&
        chevauche(r.arriveePrevue, r.departPrevue, data.arriveePrevue, data.departPrevue),
    );
    if (conflit) {
      throw new ApiError(
        409,
        `Conflit : la place ${place.numero} est déjà réservée du ${conflit.arriveePrevue.replace('T', ' ')} au ${conflit.departPrevue.replace('T', ' ')}.`,
      );
    }

    const reservation: Reservation = {
      id: this.prochainId(this.reservations),
      ...data,
      statut: 'PREVUE',
    };
    this.reservations.push(reservation);
    if (place.statut === 'LIBRE') place.statut = 'RESERVEE'; // transaction : place + réservation
    return reservation;
  }

  /** PUT /api/reservations/{id}/cancel */
  async annulerReservation(id: number): Promise<Reservation> {
    await this.attendre();
    const reservation = this.reservations.find((r) => r.id === id);
    if (!reservation) throw new ApiError(404, `Réservation introuvable (id ${id}).`);
    if (reservation.statut !== 'PREVUE') throw new ApiError(409, 'Cette réservation est déjà clôturée.');
    reservation.statut = 'ANNULEE';

    // Si plus aucune réservation active sur la place → elle redevient libre
    const place = this.places.find((p) => p.id === reservation.placeId);
    const encoreActive = this.reservations.some(
      (r) => r.placeId === reservation.placeId && r.statut === 'PREVUE' && r.id !== id,
    );
    if (place && place.statut === 'RESERVEE' && !encoreActive) place.statut = 'LIBRE';
    return reservation;
  }

  // ----------------------------------------------------------
  // ABONNEMENTS  —  /api/subscriptions
  // ----------------------------------------------------------

  async getAbonnements(): Promise<Abonnement[]> {
    await this.attendre();
    return [...this.abonnements].sort((a, b) => b.debut.localeCompare(a.debut));
  }

  /** POST /api/subscriptions */
  async creerAbonnement(data: NouvelAbonnement): Promise<Abonnement> {
    await this.attendre();
    if (!data.utilisateurId || !data.vehiculeId) throw new ApiError(400, 'Utilisateur et véhicule sont obligatoires.');
    if (!data.debut || !data.fin) throw new ApiError(400, 'Les dates de début et de fin sont obligatoires.');
    if (data.fin < data.debut) throw new ApiError(400, 'La date de fin doit être après la date de début.');
    this.trouverUtilisateur(data.utilisateurId);
    this.trouverVehicule(data.vehiculeId);

    const doublon = this.abonnements.some(
      (a) =>
        a.vehiculeId === data.vehiculeId &&
        !a.resilie &&
        statutAbonnement(a) === 'ACTIF' &&
        chevauche(a.debut + 'T00:00', a.fin + 'T23:59', data.debut + 'T00:00', data.fin + 'T23:59'),
    );
    if (doublon) throw new ApiError(409, 'Un abonnement est déjà en cours pour ce véhicule.');

    const abonnement: Abonnement = { id: this.prochainId(this.abonnements), ...data, resilie: false };
    this.abonnements.push(abonnement);
    return abonnement;
  }

  /** DELETE /api/subscriptions/{id} → résiliation */
  async resilierAbonnement(id: number): Promise<Abonnement> {
    await this.attendre();
    const abonnement = this.abonnements.find((a) => a.id === id);
    if (!abonnement) throw new ApiError(404, `Abonnement introuvable (id ${id}).`);
    if (abonnement.resilie) throw new ApiError(409, 'Cet abonnement est déjà résilié.');
    abonnement.resilie = true;
    return abonnement;
  }

  // ----------------------------------------------------------
  // ENTRÉES / SORTIES  —  /api/parking/entries & /api/parking/exits
  // ----------------------------------------------------------

  /** GET /api/parking/movements — historique paginé. */
  async getMouvements(query: { page: number; size: number; search: string }): Promise<Page<Mouvement>> {
    await this.attendre();
    const search = query.search.trim().toLowerCase();
    const liste = this.mouvements
      .filter((m) => {
        if (!search) return true;
        const vehicule = this.vehicules.find((v) => v.id === m.vehiculeId);
        const place = this.places.find((p) => p.id === m.placeId);
        return (
          (vehicule?.plaque.toLowerCase().includes(search) ?? false) ||
          (place?.numero.toLowerCase().includes(search) ?? false)
        );
      })
      .sort((a, b) => b.entree.localeCompare(a.entree));

    const total = liste.length;
    const start = query.page * query.size;
    return { items: liste.slice(start, start + query.size), total, page: query.page, size: query.size };
  }

  /** Les véhicules actuellement présents (pour la sortie). */
  async getMouvementsOuverts(): Promise<Mouvement[]> {
    await this.attendre(100);
    return this.mouvements.filter((m) => !m.sortie).sort((a, b) => a.entree.localeCompare(b.entree));
  }

  /**
   * POST /api/parking/entries — LIBRE → OCCUPÉE.
   * Place fournie, ou attribution automatique (exigence 7).
   */
  async entrer(data: { vehiculeId: number; placeId?: number }): Promise<{ mouvement: Mouvement; place: Place; regle?: string }> {
    await this.attendre();
    const vehicule = this.trouverVehicule(data.vehiculeId);
    const dejaLa = this.mouvements.find((m) => m.vehiculeId === data.vehiculeId && !m.sortie);
    if (dejaLa) {
      const p = this.places.find((x) => x.id === dejaLa.placeId);
      throw new ApiError(409, `Ce véhicule est déjà dans le parking (place ${p?.numero ?? '?'}).`);
    }

    let place: Place | undefined;
    let regle: string | undefined;
    const maintenant = maintenantIso();

    if (data.placeId) {
      place = this.trouverPlace(data.placeId);
      if (place.statut !== 'LIBRE') throw new ApiError(409, `La place ${place.numero} n’est pas disponible (${place.statut}).`);
    } else {
      // Attribution automatique selon le type du propriétaire du véhicule
      const user = this.trouverUtilisateur(vehicule.proprietaireId);
      const proposition = await this.proposerPlace(user.id, maintenant, maintenant);
      place = proposition.place ?? undefined;
      regle = proposition.regle;
      if (!place) throw new ApiError(409, proposition.regle);
    }

    place.statut = 'OCCUPEE'; // transaction : mouvement + place
    const mouvement: Mouvement = {
      id: this.prochainId(this.mouvements),
      vehiculeId: vehicule.id,
      placeId: place.id,
      entree: maintenant,
    };
    this.mouvements.push(mouvement);
    return { mouvement, place, regle };
  }

  /** POST /api/parking/exits — OCCUPÉE → LIBRE + calcul du tarif. */
  async sortir(mouvementId: number): Promise<{ mouvement: Mouvement; facture: Facture; place: Place }> {
    await this.attendre();
    const mouvement = this.mouvements.find((m) => m.id === mouvementId);
    if (!mouvement) throw new ApiError(404, `Mouvement introuvable (id ${mouvementId}).`);
    if (mouvement.sortie) throw new ApiError(409, 'Ce mouvement est déjà clôturé.');

    const place = this.trouverPlace(mouvement.placeId);
    const vehicule = this.trouverVehicule(mouvement.vehiculeId);
    const user = this.trouverUtilisateur(vehicule.proprietaireId);
    const maintenant = maintenantIso();
    const dureeReelle = dureeMinutes(mouvement.entree, maintenant);

    // Durée prévue : réservation liée ou réservation en cours pour ce véhicule
    let reservation = mouvement.reservationId
      ? this.reservations.find((r) => r.id === mouvement.reservationId)
      : this.reservations.find(
          (r) =>
            r.vehiculeId === mouvement.vehiculeId &&
            r.statut === 'PREVUE' &&
            r.arriveePrevue <= maintenant &&
            r.departPrevue >= maintenant,
        );
    const dureePrevue = reservation ? dureeMinutes(reservation.arriveePrevue, reservation.departPrevue) : 0;
    if (reservation && reservation.statut === 'PREVUE') reservation.statut = 'TERMINEE';

    // Tarif (exigences 8 et 9)
    const zone = place.zone;
    const avecRemise = abonnementValide(this.abonnements, user.id, vehicule.id);
    const tarif: CalculTarif = this.tarifs.calculer({
      dureePrevueMin: dureePrevue,
      dureeReelleMin: dureeReelle,
      zone,
      typeUtilisateur: user.type,
      abonnementValide: avecRemise,
    });

    mouvement.sortie = maintenant;
    place.statut = 'LIBRE'; // transaction : mouvement + place

    const facture: Facture = {
      id: this.prochainId(this.factures),
      mouvementId: mouvement.id,
      date: maintenant,
      dureePrevueMin: dureePrevue,
      dureeReelleMin: dureeReelle,
      montantBase: tarif.montantBase,
      montantDepassement: tarif.montantDepassement,
      remiseAbonne: tarif.remiseAbonne,
      montantTotal: tarif.montantTotal,
      detail: tarif.detail,
    };
    this.factures.push(facture);
    return { mouvement, facture, place };
  }

  // ----------------------------------------------------------
  // STATISTIQUES  —  /api/parking/occupancy & /api/parking/revenue
  // ----------------------------------------------------------

  async getOccupancy(): Promise<Occupancy> {
    await this.attendre(120);
    const total = this.places.length;
    const libres = this.places.filter((p) => p.statut === 'LIBRE').length;
    const reservees = this.places.filter((p) => p.statut === 'RESERVEE').length;
    const occupees = this.places.filter((p) => p.statut === 'OCCUPEE').length;
    const horsService = this.places.filter((p) => p.statut === 'HORS_SERVICE').length;
    const actives = total - horsService;

    const zones = [...new Set(this.places.map((p) => p.zone))].sort();
    return {
      total,
      libres,
      reservees,
      occupees,
      horsService,
      tauxOccupation: actives > 0 ? Math.round((occupees / actives) * 100) : 0,
      parZone: zones.map((zone) => ({
        zone,
        total: this.places.filter((p) => p.zone === zone && p.statut !== 'HORS_SERVICE').length,
        occupees: this.places.filter((p) => p.zone === zone && p.statut === 'OCCUPEE').length,
      })),
    };
  }

  async getRevenue(): Promise<Revenue> {
    await this.attendre(120);
    const jour = maintenantIso().slice(0, 10);
    const duJour = this.factures.filter((f) => f.date.slice(0, 10) === jour);
    return {
      aujourdhui: duJour.reduce((s, f) => s + f.montantTotal, 0),
      total: this.factures.reduce((s, f) => s + f.montantTotal, 0),
      nbFactures: this.factures.length,
      nbDepassements: this.factures.filter((f) => f.montantDepassement > 0).length,
    };
  }

  async getFactures(): Promise<Facture[]> {
    await this.attendre();
    return [...this.factures].sort((a, b) => b.date.localeCompare(a.date));
  }

}
