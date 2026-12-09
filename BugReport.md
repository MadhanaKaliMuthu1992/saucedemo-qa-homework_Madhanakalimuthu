# SD-BUG-001 — Checkout confirms an order with no items

| Field | Detail |
| --- | --- |
| Application | [SauceDemo (Swag Labs)](https://www.saucedemo.com/) |
| Area | Cart and checkout |
| Environment | Chrome desktop cloud browser, public demo, 9 December 2026 |
| Account | `standard_user` / `secret_sauce` (public demo credentials) |
| Reproducibility | 2 of 2 attempts in the same browser session |
| Severity | Medium |
| Priority | High |

## Summary

Checkout accepts an empty cart and displays a successful order confirmation. A shopper
can reach this state either by opening the cart while it is empty or by removing the
last product before checking out.

## Preconditions

- Open https://www.saucedemo.com and sign in as `standard_user`.

## Steps to reproduce

1. Add **Sauce Labs Backpack** and open **Your Cart**.
   - **Manual comment:** The cart shows the backpack before it is removed.
2. Select **Remove** for the backpack.
   - **Manual comment:** The product row is removed; the cart contains no products.
3. Select **Checkout**.
   - **Manual comment:** Checkout proceeds despite the empty cart.
4. Enter **Alex** in **First Name**, **Taylor** in **Last Name**, and **12345** in
   **Zip/Postal Code**. Select **Continue**.
   - **Manual comment:** The information form is accepted and the overview opens.
5. Check the overview, then select **Finish**.
   - **Manual comment:** The overview has no product rows and shows **Total: $0.00**.
     Finish opens `/checkout-complete.html`, displays **“Thank you for your order!”**,
     and says the order has been dispatched.

## Manual execution comments

| Attempt | Cart setup | Observation |
| --- | --- | --- |
| 1 | Opened the cart without adding a product. | The empty cart still allowed checkout; the overview showed no products and a $0.00 total, and Finish displayed the order confirmation. |
| 2 | Added Sauce Labs Backpack, then removed it from the cart. | Reproduced the same result: checkout continued with no products, and Finish displayed the order confirmation. |

Both attempts were completed in the same browser session.

## Expected result

Checkout is blocked when the cart has no items. The shopper stays on the cart page and
can return to Products to add an item. No order confirmation appears.

## Actual result

Checkout accepts the empty cart and opens the overview with no product rows and a
**$0.00** total. Selecting **Finish** opens `/checkout-complete.html`, displays
**“Thank you for your order!”**, and tells the shopper that the order has been dispatched.

## Severity and priority rationale

- **Medium severity:** The UI confirms and reports dispatch for a purchase with nothing
  to fulfill. The observed impact is the misleading checkout result in the public demo.
- **High priority:** The issue is reachable by a standard shopper using visible controls
  and violates a basic checkout rule.
