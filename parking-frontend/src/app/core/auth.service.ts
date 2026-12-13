// ============================================================
// Authentification : connexion, inscription, session (demo)
// En mode API reelle, les identifiants sont verifies par le
// backend Spring Security (HTTP Basic) avant d'ouvrir la session.
// ============================================================
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Role, TypeUtilisateur } from './models';
import { ApiError } from './parking-api.service';
import { SecurityService } from './security.service';

/** Utilisateur connecte (ce que l'interface affiche). */
export interface Session {
  nom: string;
  email: string;
  role: Role;
  type: TypeUtilisateur;
}

interface Compte {
  nom: string;
  email: string;
  motDePasse: string;
  role: Role;
  type: TypeUtilisateur;
}

/** Comptes de demonstration — memes identifiants que SecurityConfig (Spring Boot). */
export const COMPTES_DEMO: (Compte & { libelleRole: string })[] = [
  { nom: 'Alice Rakoto', email: 'admin@parking.local', motDePasse: 'admin123', role: 'ADMIN', type: 'VIP', libelleRole: 'Administrateur' },
  { nom: 'Benjamin Randria', email: 'manager@parking.local', motDePasse: 'manager123', role: 'MANAGER', type: 'STANDARD', libelleRole: 'Manager' },
  { nom: 'Chantal Andry', email: 'operator@parking.local', motDePasse: 'operator123', role: 'OPERATOR', type: 'ABONNE', libelleRole: 'Opérateur' },
  { nom: 'David Hery', email: 'user@parking.local', motDePasse: 'user123', role: 'USER', type: 'STANDARD', libelleRole: 'Utilisateur' },
];

const CLE_SESSION = 'parking.session';
const CLE_COMPTES = 'parking.comptes';

@Injectable({ providedIn: 'root' })
export class AuthService {
  /** Session courante (null = deconnecte). */
  readonly session = signal<Session | null>(this.lireSession());
  readonly connecte = computed(() => this.session() !== null);

  constructor(private security: SecurityService, private http: HttpClient) {
    // Applique le role de la session enregistree au chargement de l'application
    const session = this.session();
    if (session) {
      this.security.setRole(session.role);
    }
  }

  /** Connexion : verifie les identifiants puis ouvre la session. */
  async connecter(email: string, motDePasse: string, resterConnecte: boolean): Promise<void> {
    const adresse = email.trim().toLowerCase();
    const compte = this.tousLesComptes().find((c) => c.email === adresse);
    if (!compte || compte.motDePasse !== motDePasse) {
      throw new ApiError(401, 'Email ou mot de passe incorrect.');
    }

    // Mode API reelle : le backend confirme aussi les identifiants
    if (!environment.useMockApi) {
      await this.verifierAvecBackend(adresse, motDePasse);
    }

    const session: Session = { nom: compte.nom, email: compte.email, role: compte.role, type: compte.type };
    const stockage = resterConnecte ? localStorage : sessionStorage;
    stockage.setItem(CLE_SESSION, JSON.stringify(session));
    this.session.set(session);
    this.security.setRole(session.role);
  }

  /** Inscription : cree un compte (role USER) puis connecte automatiquement. */
  async inscrire(nom: string, email: string, motDePasse: string): Promise<void> {
    const adresse = email.trim().toLowerCase();
    if (!nom.trim()) throw new ApiError(400, 'Le nom est obligatoire.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adresse)) throw new ApiError(400, "Format d'email invalide.");
    if (motDePasse.length < 6) throw new ApiError(400, 'Le mot de passe doit contenir au moins 6 caracteres.');
    if (this.tousLesComptes().some((c) => c.email === adresse)) {
      throw new ApiError(409, 'Un compte existe deja avec cet email.');
    }

    const nouveau: Compte = { nom: nom.trim(), email: adresse, motDePasse, role: 'USER', type: 'STANDARD' };
    const prives = this.comptesPrives();
    prives.push(nouveau);
    localStorage.setItem(CLE_COMPTES, JSON.stringify(prives));

    await this.connecter(adresse, motDePasse, true);
  }

  /** Deconnexion : efface la session. */
  deconnecter(): void {
    localStorage.removeItem(CLE_SESSION);
    sessionStorage.removeItem(CLE_SESSION);
    this.session.set(null);
    this.security.setRole('USER');
  }

  /** Initiales pour l'avatar (ex. "Alice Rakoto" -> "AR"). */
  get initiales(): string {
    const nom = this.session()?.nom ?? '';
    return nom
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((mot) => mot[0]!.toUpperCase())
      .join('');
  }

  // --- Prive ---

  private async verifierAvecBackend(email: string, motDePasse: string): Promise<void> {
    const headers = new HttpHeaders({ Authorization: 'Basic ' + btoa(`${email}:${motDePasse}`) });
    try {
      await firstValueFrom(this.http.get(environment.apiBaseUrl + '/parking/occupancy', { headers }));
    } catch (e) {
      if (e instanceof HttpErrorResponse && (e.status === 401 || e.status === 403)) {
        throw new ApiError(401, 'Email ou mot de passe incorrect.');
      }
      throw new ApiError(0, 'Backend injoignable — demarrez l\'API Spring Boot.');
    }
  }

  private tousLesComptes(): Compte[] {
    return [...COMPTES_DEMO, ...this.comptesPrives()];
  }

  private comptesPrives(): Compte[] {
    try {
      return JSON.parse(localStorage.getItem(CLE_COMPTES) ?? '[]') as Compte[];
    } catch {
      return [];
    }
  }

  private lireSession(): Session | null {
    const brut = localStorage.getItem(CLE_SESSION) ?? sessionStorage.getItem(CLE_SESSION);
    if (!brut) return null;
    try {
      return JSON.parse(brut) as Session;
    } catch {
      return null;
    }
  }
}
