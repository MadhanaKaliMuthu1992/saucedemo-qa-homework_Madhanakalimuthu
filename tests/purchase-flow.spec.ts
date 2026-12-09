import { defaultCheckoutInfo } from '../src/data/checkoutData';
import { Product } from '../src/pages/InventoryPage';
import { expect, test } from './fixtures';

test('Standard User can buy products and log out', async ({
  page,
  loginPage,
  inventoryPage,
  cartPage,
  checkoutPage,
  sideMenu,
}) => {
  await test.step('1-2. Read the standard user credentials from the login page and log in', async () => {
    await loginPage.open();
    const credentials = await loginPage.readStandardUserCredentials();
    await loginPage.login(credentials);
    await inventoryPage.expectLoaded();
  });

  let highest!: Product;
  let lowest!: Product;

  await test.step('3. Add the highest-priced and the lowest-priced product', async () => {
    const products = await inventoryPage.getProducts();
    expect(products.length).toBeGreaterThan(1);

    highest = products.reduce((max, p) => (p.price > max.price ? p : max));
    lowest = products.reduce((min, p) => (p.price < min.price ? p : min));
    expect(highest.name).not.toBe(lowest.name);

    await inventoryPage.addToCart(highest.name);
    await inventoryPage.addToCart(lowest.name);
    await inventoryPage.expectCartBadge(2);
  });

  await test.step('4. Remove the highest-priced item and verify the cart content', async () => {
    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    await cartPage.expectProducts([highest, lowest]);

    await cartPage.removeProduct(highest.name);
    await cartPage.expectProducts([lowest]);

    await cartPage.continueShopping();
    await inventoryPage.expectLoaded();
    await inventoryPage.expectCartBadge(1);
  });

  let lastByName!: Product;

  await test.step('5. Sort by Name (A to Z) and add the last product', async () => {
    await inventoryPage.sortBy('Name (A to Z)');

    const sorted = await inventoryPage.getProducts();
    const names = sorted.map((p) => p.name);
    expect(names, 'products are really sorted A to Z').toEqual(
      [...names].sort((a, b) => a.localeCompare(b)),
    );

    lastByName = sorted[sorted.length - 1];
    await inventoryPage.addToCart(lastByName.name);
    await inventoryPage.expectCartBadge(2);
  });

  await test.step('6. Go to checkout and enter customer information', async () => {
    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    await cartPage.expectProducts([lowest, lastByName]);
    await cartPage.proceedToCheckout();
    await checkoutPage.fillInformation(defaultCheckoutInfo);
  });

  await test.step('7. Review the order and finish it', async () => {
    await checkoutPage.expectOverview([lowest, lastByName]);
    await checkoutPage.finish();
  });

  await test.step('8. Verify the order is placed', async () => {
    await checkoutPage.expectOrderPlaced();
  });

  await test.step('9. Verify the cart is empty', async () => {
    await inventoryPage.expectCartBadge(0);
    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    await cartPage.expectEmpty();
  });

  await test.step('10. Log out', async () => {
    await sideMenu.logout();
    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });
});
