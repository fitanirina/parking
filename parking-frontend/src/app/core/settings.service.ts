// ============================================================
// Parametres du parking (page Parametres) — persistes en local
// ============================================================
import { Injectable, signal } from '@angular/core';

export interface ParametresParking {
  nom: string;
  adresse: string;
  telephone: string;
  email: string;
}

const CLE = 'parking.parametres';

const PAR_DEFAUT: ParametresParking = {
  nom: 'PARKA — Parking Ankorondrano',
  adresse: 'Ankorondrano, Antananarivo 101, Madagascar',
  telephone: '+261 34 00 111 22',
  email: 'contact@parka.mg',
};

@Injectable({ providedIn: 'root' })
export class SettingsService {
  readonly parametres = signal<ParametresParking>(this.lire());

  private lire(): ParametresParking {
    try {
      const brut = localStorage.getItem(CLE);
      if (brut) return { ...PAR_DEFAUT, ...(JSON.parse(brut) as ParametresParking) };
    } catch {
      // stockage indisponible : on garde les valeurs par defaut
    }
    return { ...PAR_DEFAUT };
  }

  sauvegarder(p: ParametresParking): void {
    this.parametres.set({ ...p });
    try {
      localStorage.setItem(CLE, JSON.stringify(p));
    } catch {
      // ignore : la session restera en memoire
    }
  }

  get valeur(): ParametresParking {
    return this.parametres();
  }
}
