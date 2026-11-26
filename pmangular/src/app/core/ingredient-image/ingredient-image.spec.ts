import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { vi } from 'vitest';
import { IngredientImage } from './ingredient-image';
import { IngredientImageDialog } from './ingredient-image-dialog';

@Component({
  imports: [IngredientImage],
  template: '<img appIngredientImage src="https://example.com/apple.jpg" alt="Manzana" />',
})
class ImageHost {}

describe('IngredientImage', () => {
  it('requests a higher resolution only for the Mercadona preview', async () => {
    const dialog = { open: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: MatDialog, useValue: dialog }] });
    const fixture = TestBed.createComponent(ImageHost);
    await fixture.whenStable();
    const image: HTMLImageElement = fixture.nativeElement.querySelector('img');
    image.src = 'https://prod-mercadona.imgix.net/images/apple.jpg?fit=crop&h=300&w=300';
    image.click();
    expect(dialog.open).toHaveBeenCalledWith(
      IngredientImageDialog,
      expect.objectContaining({
        data: { src: 'https://prod-mercadona.imgix.net/images/apple.jpg?fit=crop&h=1200&w=1200', name: 'Manzana' },
      }),
    );
    expect(image.src).toContain('h=300&w=300');
  });

  it('opens the named image without triggering the parent action', async () => {
    const dialog = { open: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: MatDialog, useValue: dialog }] });
    const fixture = TestBed.createComponent(ImageHost);
    await fixture.whenStable();
    const parentClick = vi.fn();
    fixture.nativeElement.addEventListener('click', parentClick);
    const image: HTMLImageElement = fixture.nativeElement.querySelector('img');
    image.click();
    expect(parentClick).not.toHaveBeenCalled();
    expect(image.getAttribute('aria-label')).toBe('Ampliar imagen de Manzana');
    expect(dialog.open).toHaveBeenCalledWith(
      IngredientImageDialog,
      expect.objectContaining({
        data: { src: 'https://example.com/apple.jpg', name: 'Manzana' },
      }),
    );
  });

  it('supports Enter and Space and ignores missing image sources', async () => {
    const dialog = { open: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: MatDialog, useValue: dialog }] });
    const fixture = TestBed.createComponent(ImageHost);
    await fixture.whenStable();
    const image: HTMLImageElement = fixture.nativeElement.querySelector('img');
    image.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    image.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(dialog.open).toHaveBeenCalledTimes(2);
    image.removeAttribute('src');
    image.click();
    expect(dialog.open).toHaveBeenCalledTimes(2);
  });
});
