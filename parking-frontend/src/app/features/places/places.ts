import { Component } from '@angular/core';
import { ToastService } from '../../shared/toast';
import { Modal } from '../../shared/modal';
import { FormsModule } from '@angular/forms';
import { ApiError, ParkingApi } from '../../core/parking-api.service';
import {
  LABELS_STATUT_PLACE,
  LABELS_TYPE_PLACE,
  badgeStatutPlace,
  versInputDate,
  labelZone,
} from '../../core/labels';
import { Place, PlaceStatut, PlaceType } from '../../core/models';
import { SecurityService } from '../../core/security.service';

@Component({
  selector: 'app-places',
  imports: [FormsModule, Modal],
  templateUrl: './places.html',
})
export class Places {
  readonly zone = labelZone;

  places: Place[] = [];
  zones: string[] = [];
  chargement = true;

  // Filtres de la liste
  filtres = { search: '', zone: '', type: '', statut: '' };

  // Formulaire (création / édition)
  formVisible = false;
  editionId: number | null = null;
  form = { numero: '', zone: '', type: 'STANDARD' as PlaceType, statut: 'LIBRE' as PlaceStatut };

  // Place sélectionnée sur le plan
  selection: Place | null = null;

  readonly types: PlaceType[] = ['STANDARD', 'PMR', 'VIP', 'ABONNE'];
  readonly statuts: PlaceStatut[] = ['LIBRE', 'RESERVEE', 'OCCUPEE', 'HORS_SERVICE'];
  readonly labelsType = LABELS_TYPE_PLACE;
  readonly labelsStatut = LABELS_STATUT_PLACE;
  readonly badge = badgeStatutPlace;

  constructor(public api: ParkingApi, public security: SecurityService, public toast: ToastService) {}

  ngOnInit(): void {
    void this.charger();
  }

  async charger(): Promise<void> {
    this.chargement = true;
    try {
      this.places = await this.api.getPlaces(this.filtres);
      this.zones = [...new Set(this.places.map((p) => p.zone))].sort();
      // On garde la sélection si la place existe toujours
      if (this.selection) {
        this.selection = this.places.find((p) => p.id === this.selection!.id) ?? null;
      }
    } catch (e) {
      this.toast.error(e instanceof ApiError ? e.message : 'Erreur inattendue.');
    } finally {
      this.chargement = false;
    }
  }

  /** Places groupées par zone pour l'affichage du plan. */
  get parZone(): { zone: string; places: Place[] }[] {
    return this.zones.map((zone) => ({ zone, places: this.places.filter((p) => p.zone === zone) }));
  }

  // --- Actions du plan ---

  selectionner(place: Place): void {
    this.selection = this.selection?.id === place.id ? null : place;
    this.formVisible = false;
  }

  // --- Formulaire ---

  ouvrirCreation(): void {
    this.editionId = null;
    this.form = { numero: '', zone: this.zones[0] ?? 'A', type: 'STANDARD', statut: 'LIBRE' };
    this.formVisible = true;
    this.selection = null;
  }

  ouvrirEdition(place: Place): void {
    this.editionId = place.id;
    this.form = { numero: place.numero, zone: place.zone, type: place.type, statut: place.statut };
    this.formVisible = true;
  }

  fermerForm(): void {
    this.formVisible = false;
    this.editionId = null;
  }

  async enregistrer(): Promise<void> {
    try {
      if (this.editionId) {
        await this.api.modifierPlace(this.editionId, this.form);
        this.toast.success(`Place ${this.form.numero} mise à jour.`);
      } else {
        const place = await this.api.creerPlace(this.form);
        this.toast.success(`Place ${place.numero} créée.`);
      }
      this.fermerForm();
      await this.charger();
    } catch (e) {
      this.toast.error(e instanceof ApiError ? e.message : 'Erreur inattendue.');
    }
  }

  // --- Changement de statut (LIBRE ↔ OCCUPÉE ↔ HORS_SERVICE) ---

  async changerStatut(place: Place, statut: PlaceStatut): Promise<void> {
    try {
      await this.api.modifierPlace(place.id, { statut });
      this.toast.success(`Place ${place.numero} : ${LABELS_STATUT_PLACE[statut]}.`);
      await this.charger();
    } catch (e) {
      this.toast.error(e instanceof ApiError ? e.message : 'Erreur inattendue.');
    }
  }

  async supprimer(place: Place): Promise<void> {
    if (!confirm(`Supprimer la place ${place.numero} ?`)) return;
    try {
      await this.api.supprimerPlace(place.id);
      this.toast.success(`Place ${place.numero} supprimée.`);
      this.selection = null;
      await this.charger();
    } catch (e) {
      this.toast.error(e instanceof ApiError ? e.message : 'Erreur inattendue.');
    }
  }

  // --- Compteurs pour la légende ---

  compte(statut: PlaceStatut): number {
    return this.places.filter((p) => p.statut === statut).length;
  }

  protected readonly versInputDate = versInputDate;
}
