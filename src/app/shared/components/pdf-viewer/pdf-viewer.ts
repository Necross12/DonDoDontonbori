import { Component, computed, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'blob:']);

/** Evita cargar en el iframe esquemas ejecutables como javascript: o data:. */
function isAllowedUrl(url: string): boolean {
  // La base solo sirve para resolver rutas relativas como /comics/.../capitulo.pdf
  return URL.canParse(url, 'http://localhost')
    ? ALLOWED_PROTOCOLS.has(new URL(url, 'http://localhost').protocol)
    : false;
}

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-viewer.html',
  styleUrl: './pdf-viewer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfViewer {
  readonly url = input.required<string>();
  readonly title = input<string>('Visor de PDF');

  private readonly sanitizer = inject(DomSanitizer);
  readonly safeUrl = computed(() => {
    const url = isAllowedUrl(this.url()) ? this.url() : 'about:blank';
    // eslint-disable-next-line sonarjs/no-angular-bypass-sanitization -- El esquema se valida en isAllowedUrl.
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });
}
