import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiError } from '../../core/parking-api.service';
import { AuthService, COMPTES_DEMO } from '../../core/auth.service';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login {
  email = '';
  motDePasse = '';
  afficherMdp = false;
  resterConnecte = true;
  erreur = '';
  enCours = false;

  /** Boutons de remplissage rapide (demo). */
  readonly comptesDemo = COMPTES_DEMO;

  constructor(private auth: AuthService, private router: Router, private toast: ToastService) {}

  async seConnecter(): Promise<void> {
    if (this.enCours) return;
    this.erreur = '';
    this.enCours = true;
    try {
      await this.auth.connecter(this.email, this.motDePasse, this.resterConnecte);
      this.toast.success(`Bienvenue, ${this.auth.session()?.nom}.`);
      await this.router.navigate(['/dashboard']);
    } catch (e) {
      this.erreur = e instanceof ApiError ? e.message : 'Erreur inattendue.';
    } finally {
      this.enCours = false;
    }
  }

  remplir(email: string, motDePasse: string): void {
    this.email = email;
    this.motDePasse = motDePasse;
    this.erreur = '';
  }
}
