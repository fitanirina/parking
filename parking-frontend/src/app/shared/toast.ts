import { Component, Injectable, signal } from '@angular/core';

/** Notification temporaire affichee en haut a droite de l'ecran. */
export interface Toast {
  id: number;
  kind: 'succes' | 'erreur' | 'info';
  texte: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private seq = 0;
  private readonly state = signal<Toast[]>([]);
  /** Liste observable des toasts affiches. */
  readonly toasts = this.state.asReadonly();

  success(texte: string): void {
    this.ajouter('succes', texte);
  }

  error(texte: string): void {
    this.ajouter('erreur', texte);
  }

  info(texte: string): void {
    this.ajouter('info', texte);
  }

  dismiss(id: number): void {
    this.state.update((liste) => liste.filter((t) => t.id !== id));
  }

  private ajouter(kind: Toast['kind'], texte: string): void {
    const id = ++this.seq;
    this.state.update((liste) => [...liste, { id, kind, texte }]);
    setTimeout(() => this.dismiss(id), 5000);
  }
}

/** Rendu des notifications — place une seule fois dans le shell de l'application. */
@Component({
  selector: 'app-toasts',
  template: `
    @for (t of toast.toasts(); track t.id) {
      <div class="toast toast-{{ t.kind }}" role="status" (click)="toast.dismiss(t.id)">
        <span class="toast-texte">{{ t.texte }}</span>
        <button class="toast-fermer" aria-label="Fermer" (click)="toast.dismiss(t.id)">×</button>
      </div>
    }
  `,
})
export class Toasts {
  constructor(public toast: ToastService) {}
}
