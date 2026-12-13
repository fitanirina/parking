import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiError } from '../../core/parking-api.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-inscription',
  imports: [FormsModule, RouterLink],
  templateUrl: './inscription.html',
})
export class Inscription {
  nom = '';
  email = '';
  motDePasse = '';
  confirmation = '';
  erreur = '';
  enCours = false;

  constructor(private auth: AuthService, private router: Router, private toast: ToastService) {}

  async creerCompte(): Promise<void> {
    if (this.enCours) return;
    this.erreur = '';

    if (!this.nom.trim() || !this.email.trim() || !this.motDePasse) {
      this.erreur = 'Tous les champs sont obligatoires.';
      return;
    }
    if (this.motDePasse !== this.confirmation) {
      this.erreur = 'Les deux mots de passe ne correspondent pas.';
      return;
    }

    this.enCours = true;
    try {
      await this.auth.inscrire(this.nom, this.email, this.motDePasse);
      this.toast.success('Compte créé — vous êtes connecté.');
      await this.router.navigate(['/dashboard']);
    } catch (e) {
      this.erreur = e instanceof ApiError ? e.message : 'Erreur inattendue.';
    } finally {
      this.enCours = false;
    }
  }
}
