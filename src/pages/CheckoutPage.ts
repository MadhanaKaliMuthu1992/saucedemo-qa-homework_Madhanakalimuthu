import { Locator, Page, expect } from '@playwright/test';
import { CheckoutInfo } from '../data/checkoutData';
import { parsePrice, roundToCents } from '../utils/price';
import { Product } from './InventoryPage';

export class CheckoutPage {
  readonly title: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly overviewItems: Locator;
  readonly itemTotal: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.overviewItems = page.getByTestId('inventory-item');
    this.itemTotal = page.getByTestId('subtotal-label');
    this.finishButton = page.getByTestId('finish');
    this.completeHeader = page.getByTestId('complete-header');
  }

  async fillInformation(info: CheckoutInfo): Promise<void> {
    await expect(this.title).toHaveText('Checkout: Your Information');
    await this.firstNameInput.fill(info.firstName);
    await this.lastNameInput.fill(info.lastName);
    await this.postalCodeInput.fill(info.postalCode);
    await this.continueButton.click();
  }

  /** Step two: checks the overview lists the expected products and a correct item total. */
  async expectOverview(expected: Product[]): Promise<void> {
    await expect(this.title).toHaveText('Checkout: Overview');
    await expect(this.overviewItems).toHaveCount(expected.length);
    const names = await this.overviewItems.getByTestId('inventory-item-name').allInnerTexts();
    expect([...names].sort()).toEqual(expected.map((p) => p.name).sort());

    const expectedTotal = roundToCents(expected.reduce((sum, p) => sum + p.price, 0));
    expect(parsePrice(await this.itemTotal.innerText())).toBe(expectedTotal);
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async expectOrderPlaced(): Promise<void> {
    await expect(this.page).toHaveURL(/checkout-complete\.html/);
    await expect(this.title).toHaveText('Checkout: Complete!');
    await expect(this.completeHeader).toHaveText('Thank you for your order!');
  }
}
