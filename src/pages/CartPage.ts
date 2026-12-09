import { Locator, Page, expect } from '@playwright/test';
import { parsePrice } from '../utils/price';
import { Product } from './InventoryPage';

export class CartPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/cart\.html/);
    await expect(this.title).toHaveText('Your Cart');
  }

  async getProducts(): Promise<Product[]> {
    const names = await this.items.getByTestId('inventory-item-name').allInnerTexts();
    const prices = await this.items.getByTestId('inventory-item-price').allInnerTexts();
    return names.map((name, i) => ({ name, price: parsePrice(prices[i]) }));
  }

  /** Asserts the cart holds exactly these products (order-insensitive). */
  async expectProducts(expected: Product[]): Promise<void> {
    await expect(this.items).toHaveCount(expected.length);
    const actual = await this.getProducts();
    const byName = (a: Product, b: Product) => a.name.localeCompare(b.name);
    expect([...actual].sort(byName)).toEqual([...expected].sort(byName));
  }

  async expectEmpty(): Promise<void> {
    await expect(this.items).toHaveCount(0);
  }

  async removeProduct(productName: string): Promise<void> {
    const escaped = productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const row = this.items.filter({
      has: this.page.locator('[data-test="inventory-item-name"]', {
        hasText: new RegExp(`^${escaped}$`),
      }),
    });
    await row.getByRole('button', { name: 'Remove' }).click();
  }

  async continueShopping(): Promise<void> {
    await this.page.getByTestId('continue-shopping').click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
