import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiError, ParkingApi, statutAbonnement } from '../../core/parking-api.service';
import {
  LABELS_STATUT_ABONNEMENT,
  LABELS_TYPE_ABONNEMENT,
  LABELS_TYPE_USER,
  badgeStatutAbonnement,
  fmtDate,
  versInputDate,
} from '../../core/labels';
import { Abonnement, StatutAbonnement, TypeAbonnement, Utilisateur, Vehicule } from '../../core/models';
import { SecurityService } from '../../core/security.service';

interface Message {
  kind: 'succes' | 'erreur';
  texte: string;
}

@Component({
  selector: 'app-abonnements',
  imports: [FormsModule],
  templateUrl: './abonnements.html',
})
export class Abonnements {
  abonnements: Abonnement[] = [];
  utilisateurs: Utilisateur[] = [];
  vehicules: Vehicule[] = [];
  message: Message | null = null;
  chargement = true;
  search = '';

  formVisible = false;
  form = {
    utilisateurId: 0,
    vehiculeId: 0,
    type: 'MENSUEL' as TypeAbonnement,
    debut: '',
    fin: '',
  };

  readonly types: TypeAbonnement[] = ['JOURNALIER', 'HEBDOMADAIRE', 'MENSUEL', 'ANNUEL'];
  readonly labelsType = LABELS_TYPE_ABONNEMENT;
  readonly labelsStatut = LABELS_STATUT_ABONNEMENT;
  readonly labelsTypeUser = LABELS_TYPE_USER;
  readonly badge = badgeStatutAbonnement;
  readonly fmtDate = fmtDate;
  readonly statutDe = statutAbonnement;

  /** Compteurs du haut de page (les templates n'autorisent pas les fonctions fléchées). */
  get nbAVenir(): number {
    return this.abonnements.filter((a) => statutAbonnement(a) === 'AVENIR').length;
  }

  get nbExpires(): number {
    return this.abonnements.filter((a) => statutAbonnement(a) === 'EXPIRE').length;
  }

  constructor(public api: ParkingApi, public security: SecurityService) {}

  ngOnInit(): void {
    void this.charger();
  }

  async charger(): Promise<void> {
    this.chargement = true;
    try {
      [this.abonnements, this.utilisateurs, this.vehicules] = await Promise.all([
        this.api.getAbonnements(),
        this.api.getUtilisateurs(),
        this.api.getVehicules(),
      ]);
      this.filtrer();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    } finally {
      this.chargement = false;
    }
  }

  // --- Recherche simple (client ou plaque) ---

  affiches: Abonnement[] = [];

  filtrer(): void {
    const s = this.search.trim().toLowerCase();
    this.affiches = this.abonnements.filter((a) => {
      if (!s) return true;
      const user = this.utilisateurById[a.utilisateurId];
      const veh = this.vehiculeById[a.vehiculeId];
      return (user?.nom.toLowerCase().includes(s) ?? false) || (veh?.plaque.toLowerCase().includes(s) ?? false);
    });
  }

  get utilisateurById(): Record<number, Utilisateur> {
    return Object.fromEntries(this.utilisateurs.map((u) => [u.id, u]));
  }

  get vehiculeById(): Record<number, Vehicule> {
    return Object.fromEntries(this.vehicules.map((v) => [v.id, v]));
  }

  // --- Formulaires ---

  ouvrirCreation(): void {
    this.form = { utilisateurId: 0, vehiculeId: 0, type: 'MENSUEL', debut: '', fin: '' };
    this.formVisible = true;
    this.message = null;
  }

  async enregistrer(): Promise<void> {
    try {
      const abonnement = await this.api.creerAbonnement(this.form);
      this.message = { kind: 'succes', texte: `Abonnement n°${abonnement.id} créé.` };
      this.formVisible = false;
      await this.charger();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }

  async resilier(abonnement: Abonnement): Promise<void> {
    if (!confirm('Résilier cet abonnement ?')) return;
    try {
      await this.api.resilierAbonnement(abonnement.id);
      this.message = { kind: 'succes', texte: 'Abonnement résilié.' };
      await this.charger();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }

  /** L'abonnement est-il valide aujourd'hui ? (calcul automatique, exigence 5) */
  estValide(a: Abonnement): boolean {
    return statutAbonnement(a) === 'ACTIF';
  }

  get nbActifs(): number {
    return this.abonnements.filter((a) => this.estValide(a)).length;
  }

  protected readonly versInputDate = versInputDate;
}
