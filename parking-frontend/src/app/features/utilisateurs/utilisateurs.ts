import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiError, ParkingApi } from '../../core/parking-api.service';
import { LABELS_ROLES, LABELS_TYPE_USER } from '../../core/labels';
import { Role, TypeUtilisateur, Utilisateur } from '../../core/models';
import { SecurityService } from '../../core/security.service';

interface Message {
  kind: 'succes' | 'erreur';
  texte: string;
}

@Component({
  selector: 'app-utilisateurs',
  imports: [FormsModule],
  templateUrl: './utilisateurs.html',
})
export class Utilisateurs {
  utilisateurs: Utilisateur[] = [];
  affiches: Utilisateur[] = [];
  message: Message | null = null;
  chargement = true;
  search = '';

  formVisible = false;
  editionId: number | null = null;
  form = {
    nom: '',
    email: '',
    telephone: '',
    role: 'USER' as Role,
    type: 'STANDARD' as TypeUtilisateur,
  };

  readonly roles: Role[] = ['ADMIN', 'MANAGER', 'OPERATOR', 'USER'];
  readonly types: TypeUtilisateur[] = ['STANDARD', 'VIP', 'PMR', 'ABONNE'];
  readonly labelsRoles = LABELS_ROLES;
  readonly labelsType = LABELS_TYPE_USER;

  constructor(public api: ParkingApi, public security: SecurityService) {}

  ngOnInit(): void {
    void this.charger();
  }

  async charger(): Promise<void> {
    this.chargement = true;
    try {
      this.utilisateurs = await this.api.getUtilisateurs();
      this.filtrer();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    } finally {
      this.chargement = false;
    }
  }

  filtrer(): void {
    const s = this.search.trim().toLowerCase();
    this.affiches = this.utilisateurs.filter(
      (u) => !s || u.nom.toLowerCase().includes(s) || u.email.toLowerCase().includes(s),
    );
  }

  /** Nombre de véhicules liés à l'utilisateur. */
  nbVehicules(id: number): number {
    return this.vehiculesParUser[id] ?? 0;
  }

  vehiculesParUser: Record<number, number> = {};

  // --- Formulaire ---

  ouvrirCreation(): void {
    this.editionId = null;
    this.form = { nom: '', email: '', telephone: '', role: 'USER', type: 'STANDARD' };
    this.formVisible = true;
    this.message = null;
  }

  ouvrirEdition(user: Utilisateur): void {
    this.editionId = user.id;
    this.form = {
      nom: user.nom,
      email: user.email,
      telephone: user.telephone,
      role: user.role,
      type: user.type,
    };
    this.formVisible = true;
    this.message = null;
  }

  async enregistrer(): Promise<void> {
    try {
      if (this.editionId) {
        await this.api.modifierUtilisateur(this.editionId, this.form);
        this.message = { kind: 'succes', texte: `Utilisateur ${this.form.nom} mis à jour.` };
      } else {
        const user = await this.api.creerUtilisateur(this.form);
        this.message = { kind: 'succes', texte: `Utilisateur ${user.nom} créé.` };
      }
      this.formVisible = false;
      await this.charger();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }

  async supprimer(user: Utilisateur): Promise<void> {
    if (!confirm(`Supprimer l'utilisateur ${user.nom} ?`)) return;
    try {
      await this.api.supprimerUtilisateur(user.id);
      this.message = { kind: 'succes', texte: 'Utilisateur supprimé.' };
      await this.charger();
    } catch (e) {
      this.message = { kind: 'erreur', texte: e instanceof ApiError ? e.message : 'Erreur inattendue.' };
    }
  }

  /** Badge coloré selon le rôle. */
  badgeRole(role: Role): string {
    switch (role) {
      case 'ADMIN':
        return 'badge badge-vip';
      case 'MANAGER':
        return 'badge badge-abonne';
      case 'OPERATOR':
        return 'badge badge-info';
      default:
        return 'badge badge-standard';
    }
  }

  badgeType(type: TypeUtilisateur): string {
    switch (type) {
      case 'VIP':
        return 'badge badge-vip';
      case 'PMR':
        return 'badge badge-pmr';
      case 'ABONNE':
        return 'badge badge-abonne';
      default:
        return 'badge badge-standard';
    }
  }
}
