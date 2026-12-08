import { Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * Fenetre modale simple (formulaire, confirmation) :
 * clic sur le fond ou sur "×" -> evenement close.
 */
@Component({
  selector: 'app-modal',
  template: `
    @if (open) {
      <div class="modal-voile" (click)="close.emit()">
        <div class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
          <div class="modal-entete">
            <h2>{{ titre }}</h2>
            <button class="modal-fermer" aria-label="Fermer" (click)="close.emit()">×</button>
          </div>
          <div class="modal-corps">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
})
export class Modal {
  @Input({ required: true }) open = false;
  @Input() titre = '';
  @Output() close = new EventEmitter<void>();
}
