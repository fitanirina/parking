import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ParametresParking, SettingsService } from '../../core/settings.service';
import { ToastService } from '../../shared/toast';
import { TARIFS_HORAIRE, TARIF_MINIMUM, FORFAIT_JOURNALIER } from '../../core/tarif.service';
import { fmtAr, labelZone } from '../../core/labels';

/** Configuration generale du parking (identite, monnaie, tarifs). */
@Component({
  selector: 'app-parametres',
  imports: [FormsModule],
  templateUrl: './parametres.html',
})
export class Parametres {
  form: ParametresParking;
  readonly zones = Object.keys(TARIFS_HORAIRE);
  readonly tarifHoraire = TARIFS_HORAIRE;
  readonly tarifMinimum = TARIF_MINIMUM;
  readonly forfait = FORFAIT_JOURNALIER;
  readonly fmt = { fmtAr, labelZone };

  constructor(private settings: SettingsService, private toast: ToastService) {
    this.form = { ...settings.valeur };
  }

  enregistrer(): void {
    if (!this.form.nom.trim() || !this.form.email.trim()) {
      this.toast.error('Le nom et l’email sont obligatoires.');
      return;
    }
    this.settings.sauvegarder(this.form);
    this.toast.success('Paramètres enregistrés.');
  }

  reinitialiser(): void {
    this.form = { ...this.settings.valeur };
  }
}
