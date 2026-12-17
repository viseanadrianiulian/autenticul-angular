import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Schelet de încărcare, anunțat cititoarelor de ecran. */
@Component({
  selector: 'app-loading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="status" class="wrap">
      <span class="visually-hidden">{{ label() }}</span>
      @for (row of rowsArray(); track $index) {
        <div class="skeleton" [style.height.px]="height()"></div>
      }
    </div>
  `,
  styles: `
    .wrap {
      display: grid;
      gap: 14px;
    }
  `,
})
export class Loading {
  readonly label = input('Se încarcă…');
  readonly rows = input(3);
  readonly height = input(72);
  protected rowsArray(): number[] {
    return Array.from({ length: this.rows() }, (_, i) => i);
  }
}

/** Mesaj de eroare cu buton de reîncercare. */
@Component({
  selector: 'app-error-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="state" role="alert">
      <strong>{{ title() }}</strong>
      <p>{{ message() }}</p>
      <button type="button" class="btn btn-secondary retry" (click)="retry.emit()">Încearcă din nou</button>
    </div>
  `,
  styles: `
    .retry {
      margin-top: 16px;
    }
  `,
})
export class ErrorState {
  readonly title = input('Nu am putut încărca pagina.');
  readonly message = input('Verifică internetul și încearcă din nou.');
  readonly retry = output<void>();
}
