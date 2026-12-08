import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

/**
 * Pagination réutilisable pour les listes importantes
 * (recherche / tri / pagination exigés par le cahier des charges).
 */
@Component({
  selector: 'app-pagination',
  imports: [FormsModule],
  template: `
    @if (total > 0) {
      <div class="pagination">
        <span>Page {{ page + 1 }} / {{ nbPages }} — {{ total }} élément(s)</span>
        <label>
          Par page :
          <select [ngModel]="size" (ngModelChange)="sizeChange.emit($event)">
            @for (s of tailles; track s) {
              <option [value]="s">{{ s }}</option>
            }
          </select>
        </label>
        <button class="btn btn-secondaire btn-mini" [disabled]="page === 0" (click)="pageChange.emit(page - 1)">
          ← Précédent
        </button>
        <button
          class="btn btn-secondaire btn-mini"
          [disabled]="page >= nbPages - 1"
          (click)="pageChange.emit(page + 1)"
        >
          Suivant →
        </button>
      </div>
    } @else {
      <div class="pagination">Aucun résultat</div>
    }
  `,
})
export class Pagination {
  @Input() total = 0;
  @Input() page = 0;
  @Input() size = 10;
  @Output() pageChange = new EventEmitter<number>();
  @Output() sizeChange = new EventEmitter<number>();

  readonly tailles = [5, 10, 20, 50];

  get nbPages(): number {
    return Math.max(1, Math.ceil(this.total / this.size));
  }
}
