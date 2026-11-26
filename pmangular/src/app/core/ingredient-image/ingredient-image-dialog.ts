import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogClose, MatDialogTitle } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface IngredientImageData {
  src: string;
  name: string;
}

@Component({
  selector: 'app-ingredient-image-dialog',
  imports: [MatDialogClose, MatDialogTitle, MatButtonModule],
  template: `
    <header>
      <h2 mat-dialog-title>{{ data.name }}</h2>
      <button mat-button type="button" mat-dialog-close>Cerrar</button>
    </header>
    @if (failed()) {
      <p role="status">No se pudo cargar la imagen.</p>
    } @else {
      <img [src]="data.src" [alt]="data.name" (error)="failed.set(true)" />
    }
  `,
  styleUrl: './ingredient-image-dialog.css',
})
export class IngredientImageDialog {
  readonly data = inject<IngredientImageData>(MAT_DIALOG_DATA);
  readonly failed = signal(false);
}
