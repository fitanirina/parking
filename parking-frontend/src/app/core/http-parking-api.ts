// ============================================================
// IMPLEMENTATION REELLE de l'API : appelle le backend Spring Boot.
// Meme signature que ParkingApi (l'API simulee) -> aucun changement
// dans les pages. Activee par environment.useMockApi = false.
// ============================================================
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Abonnement,
  Facture,
  Mouvement,
  Occupancy,
  Page,
  Place,
  Reservation,
  ReserverQuery,
  Revenue,
  Utilisateur,
  Vehicule,
} from './models';
import {
  ApiError,
  NouvellePlace,
  NouvelleReservation,
  NouvelAbonnement,
  ParkingApi,
} from './parking-api.service';
import { TarifService } from './tarif.service';

@Injectable()
export class HttpParkingApi extends ParkingApi {
  constructor(private http: HttpClient, tarifs: TarifService) {
    super(tarifs);
  }

  // --- Outils ---

  private url(path: string): string {
    return environment.apiBaseUrl + path;
  }

  /** Execute la requete HTTP et traduit les erreurs en ApiError(status, message). */
  private async call<T>(requete: Observable<T>): Promise<T> {
    try {
      return await firstValueFrom(requete);
    } catch (e) {
      if (e instanceof HttpErrorResponse) {
        const corps = e.error;
        const message =
          corps && typeof corps === 'object' && 'message' in corps
            ? String((corps as { message: unknown }).message)
            : `Erreur ${e.status}`;
        throw new ApiError(e.status, message);
      }
      throw e;
    }
  }

  private params(valeurs: Record<string, string | number | undefined | null>): HttpParams {
    let params = new HttpParams();
    for (const [cle, valeur] of Object.entries(valeurs)) {
      if (valeur !== undefined && valeur !== null && valeur !== '') {
        params = params.set(cle, String(valeur));
      }
    }
    return params;
  }

  // --- PLACES ---

  override getPlaces(filtres: { search?: string; zone?: string; type?: string; statut?: string } = {}): Promise<Place[]> {
    return this.call(
      this.http.get<Place[]>(this.url('/parking/spaces'), {
        params: this.params(filtres),
      }),
    );
  }

  override getPlacesDisponibles(): Promise<Place[]> {
    return this.call(this.http.get<Place[]>(this.url('/parking/spaces/available')));
  }

  override creerPlace(data: NouvellePlace): Promise<Place> {
    return this.call(this.http.post<Place>(this.url('/parking/spaces'), data));
  }

  override modifierPlace(id: number, data: Partial<NouvellePlace>): Promise<Place> {
    return this.call(this.http.put<Place>(this.url(`/parking/spaces/${id}`), data));
  }

  override supprimerPlace(id: number): Promise<void> {
    return this.call(this.http.delete<void>(this.url(`/parking/spaces/${id}`)));
  }

  // --- ATTRIBUTION AUTOMATIQUE ---

  override proposerPlace(
    utilisateurId: number,
    arrivee: string,
    depart: string,
  ): Promise<{ place: Place | null; regle: string }> {
    return this.call(
      this.http.get<{ place: Place | null; regle: string }>(this.url('/parking/spaces/proposer'), {
        params: this.params({ utilisateurId, arrivee, depart }),
      }),
    );
  }

  // --- UTILISATEURS ---

  override getUtilisateurs(): Promise<Utilisateur[]> {
    return this.call(this.http.get<Utilisateur[]>(this.url('/users')));
  }

  override creerUtilisateur(data: Omit<Utilisateur, 'id'>): Promise<Utilisateur> {
    return this.call(this.http.post<Utilisateur>(this.url('/users'), data));
  }

  override modifierUtilisateur(id: number, data: Partial<Utilisateur>): Promise<Utilisateur> {
    return this.call(this.http.put<Utilisateur>(this.url(`/users/${id}`), data));
  }

  override supprimerUtilisateur(id: number): Promise<void> {
    return this.call(this.http.delete<void>(this.url(`/users/${id}`)));
  }

  // --- VEHICULES ---

  override getVehicules(): Promise<Vehicule[]> {
    return this.call(this.http.get<Vehicule[]>(this.url('/vehicles')));
  }

  override creerVehicule(data: Omit<Vehicule, 'id'>): Promise<Vehicule> {
    return this.call(this.http.post<Vehicule>(this.url('/vehicles'), data));
  }

  override modifierVehicule(id: number, data: Partial<Vehicule>): Promise<Vehicule> {
    return this.call(this.http.put<Vehicule>(this.url(`/vehicles/${id}`), data));
  }

  override supprimerVehicule(id: number): Promise<void> {
    return this.call(this.http.delete<void>(this.url(`/vehicles/${id}`)));
  }

  // --- RESERVATIONS ---

  override getReservations(query: ReserverQuery): Promise<Page<Reservation>> {
    return this.call(
      this.http.get<Page<Reservation>>(this.url('/reservations'), {
        params: this.params({
          page: query.page,
          size: query.size,
          sort: query.sort,
          search: query.search,
          statut: query.statut,
        }),
      }),
    );
  }

  override creerReservation(data: NouvelleReservation): Promise<Reservation> {
    return this.call(this.http.post<Reservation>(this.url('/reservations'), data));
  }

  override annulerReservation(id: number): Promise<Reservation> {
    return this.call(this.http.put<Reservation>(this.url(`/reservations/${id}/cancel`), {}));
  }

  // --- ABONNEMENTS ---

  override getAbonnements(): Promise<Abonnement[]> {
    return this.call(this.http.get<Abonnement[]>(this.url('/subscriptions')));
  }

  override creerAbonnement(data: NouvelAbonnement): Promise<Abonnement> {
    return this.call(this.http.post<Abonnement>(this.url('/subscriptions'), data));
  }

  override resilierAbonnement(id: number): Promise<Abonnement> {
    return this.call(this.http.delete<Abonnement>(this.url(`/subscriptions/${id}`)));
  }

  // --- ENTREES / SORTIES ---

  override getMouvements(query: { page: number; size: number; search: string }): Promise<Page<Mouvement>> {
    return this.call(
      this.http.get<Page<Mouvement>>(this.url('/parking/movements'), {
        params: this.params({ page: query.page, size: query.size, search: query.search }),
      }),
    );
  }

  override getMouvementsOuverts(): Promise<Mouvement[]> {
    return this.call(this.http.get<Mouvement[]>(this.url('/parking/movements/open')));
  }

  override entrer(data: {
    vehiculeId: number;
    placeId?: number;
  }): Promise<{ mouvement: Mouvement; place: Place; regle?: string }> {
    return this.call(
      this.http.post<{ mouvement: Mouvement; place: Place; regle?: string }>(
        this.url('/parking/entries'),
        data,
      ),
    );
  }

  override sortir(mouvementId: number): Promise<{ mouvement: Mouvement; facture: Facture; place: Place }> {
    return this.call(
      this.http.post<{ mouvement: Mouvement; facture: Facture; place: Place }>(
        this.url('/parking/exits'),
        { mouvementId },
      ),
    );
  }

  // --- STATISTIQUES ---

  override getOccupancy(): Promise<Occupancy> {
    return this.call(this.http.get<Occupancy>(this.url('/parking/occupancy')));
  }

  override getRevenue(): Promise<Revenue> {
    return this.call(this.http.get<Revenue>(this.url('/parking/revenue')));
  }

  override getFactures(): Promise<Facture[]> {
    return this.call(this.http.get<Facture[]>(this.url('/parking/factures')));
  }
}
