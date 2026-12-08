import { NgTemplateOutlet } from '@angular/common';
import { Component, ContentChild, Input, TemplateRef } from '@angular/core';

/** Definition d'une colonne du tableau. */
export interface Colonne<T> {
  cle: string;
  libelle: string;
  /** Calcule la valeur affichee (defaut : ligne[cle]). */
  valeur?: (ligne: T) => string | number;
  /** Classe CSS optionnelle sur la cellule (ex. "montant"). */
  classe?: string;
  /** Colonne a badge : fournit la classe CSS et le texte du badge. */
  badge?: (ligne: T) => { classe: string; texte: string };
}

/**
 * Tableau de donnees reutilisable : colonnes, etat vide,
 * et emplacement pour les boutons d'action (ng-template #actions).
 */
@Component({
  selector: 'app-data-table',
  imports: [NgTemplateOutlet],
  template: `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            @for (c of columns; track c.cle) {
              <th>{{ c.libelle }}</th>
            }
            @if (actions) {
              <th class="th-actions"></th>
            }
          </tr>
        </thead>
        <tbody>
          @for (ligne of rows; track trackLigne(ligne)) {
            <tr>
              @for (c of columns; track c.cle) {
                <td [class]="c.classe ?? ''">
                  @if (c.badge) {
                    <span [class]="c.badge(ligne).classe">{{ c.badge(ligne).texte }}</span>
                  } @else {
                    {{ cellule(ligne, c) }}
                  }
                </td>
              }
              @if (actions) {
                <td class="td-actions">
                  <ng-container *ngTemplateOutlet="actions; context: { $implicit: ligne }"></ng-container>
                </td>
              }
            </tr>
          } @empty {
            <tr>
              <td class="vide" [attr.colspan]="nbColonnes">{{ messageVide }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class DataTable<T> {
  @Input({ required: true }) columns: Colonne<T>[] = [];
  @Input({ required: true }) rows: T[] = [];
  @Input() messageVide = 'Aucun résultat';
  @Input() trackBy: (ligne: T) => unknown = (ligne: T) => (ligne as { id?: number })?.id;

  @ContentChild('actions') actions?: TemplateRef<{ $implicit: T }>;

  cellule(ligne: T, colonne: Colonne<T>): string {
    const valeur = colonne.valeur ? colonne.valeur(ligne) : (ligne as Record<string, unknown>)[colonne.cle];
    return valeur === undefined || valeur === null ? '—' : String(valeur);
  }

  trackLigne(ligne: T): unknown {
    return this.trackBy(ligne);
  }

  get nbColonnes(): number {
    return this.columns.length + (this.actions ? 1 : 0);
  }
}
