import { Directive, ElementRef, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { IngredientImageDialog } from './ingredient-image-dialog';

/** Makes ingredient thumbnails accessible image-preview controls. */
@Directive({
  selector: 'img[appIngredientImage]',
  host: {
    role: 'button',
    tabindex: '0',
    '[attr.aria-label]': 'label',
    '(click)': 'open($event)',
    '(keydown.enter)': 'open($event)',
    '(keydown.space)': 'open($event)',
  },
})
export class IngredientImage {
  private readonly element = inject<ElementRef<HTMLImageElement>>(ElementRef);
  private readonly dialog = inject(MatDialog);

  get label(): string {
    return 'Ampliar imagen de ' + (this.element.nativeElement.alt || 'ingrediente');
  }

  open(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const image = this.element.nativeElement;
    if (!image.getAttribute('src')) return;
    const previewUrl = new URL(image.src);
    if (previewUrl.hostname === 'prod-mercadona.imgix.net') {
      previewUrl.searchParams.set('h', '1200');
      previewUrl.searchParams.set('w', '1200');
    }
    this.dialog.open(IngredientImageDialog, {
      width: '40rem',
      maxWidth: '96vw',
      maxHeight: '90dvh',
      ariaLabel: this.label,
      data: { src: previewUrl.href, name: image.alt || 'Ingrediente' },
    });
  }
}
