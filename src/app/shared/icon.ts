import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Iconițe liniare, desenate cu stroke = currentColor. Decorative (aria-hidden).
 * Desenele sunt direct în template (nu prin innerHTML), ca să meargă și la randarea pe server.
 */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'icon', 'aria-hidden': 'true' },
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      focusable="false"
    >
      @switch (name()) {
        @case ('heart') {
          <svg:path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z" />
        }
        @case ('people') {
          <svg:circle cx="9" cy="7" r="4" />
          <svg:path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" />
          <svg:path d="M16 3.1a4 4 0 0 1 0 7.8M22 21v-2a4 4 0 0 0-3-3.9" />
        }
        @case ('coin') {
          <svg:circle cx="12" cy="12" r="9" />
          <svg:path d="M14.5 9a2.5 2.5 0 0 0-2.5-1.5c-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2a2.5 2.5 0 0 1-2.5-1.5M12 6v1.5M12 16.5V18" />
        }
        @case ('chart') {
          <svg:path d="M3 3v18h18" />
          <svg:path d="m7 15 4-4 3 3 5-6" />
        }
        @case ('balance') {
          <svg:path d="M12 3v18M5 21h14M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z" />
        }
        @case ('check') {
          <svg:path d="M20 6 9 17l-5-5" />
        }
        @case ('shield') {
          <svg:path d="M12 3 4 6v6c0 5 3.4 8.2 8 9 4.6-.8 8-4 8-9V6z" />
          <svg:path d="m9 12 2 2 4-4" />
        }
        @case ('tag') {
          <svg:path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
          <svg:circle cx="7.5" cy="7.5" r="1.5" />
        }
        @case ('clock') {
          <svg:circle cx="12" cy="12" r="9" />
          <svg:path d="M12 7v5l3 2" />
        }
        @case ('plus') {
          <svg:path d="M12 5v14M5 12h14" />
        }
        @case ('back') {
          <svg:path d="M19 12H5M11 6l-6 6 6 6" />
        }
        @case ('edit') {
          <svg:path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" />
          <svg:path d="m13.5 6.5 4 4" />
        }
        @case ('eye') {
          <svg:path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
          <svg:circle cx="12" cy="12" r="3" />
        }
        @default {
          <svg:path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z" />
          <svg:path d="M8 7h8M8 11h6" />
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
      line-height: 0;
    }
  `,
})
export class Icon {
  readonly name = input.required<string>();
  readonly size = input(24);
}
