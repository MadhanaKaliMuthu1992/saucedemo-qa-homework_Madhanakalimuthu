@saucedemo @purchase-flow
Feature: Purchase flow on SauceDemo
  As a registered shopper
  I want to log in, pick products, check out and log out
  So that I can buy items from the Swag Labs store

  Background:
    Given the shopper is on the SauceDemo login page "https://www.saucedemo.com/"

 
   POSITIVE
 
  @positive @smoke
  Scenario: TC-01 Standard user completes a purchase of two products and logs out
    When the shopper logs in with the "standard_user" account and its published password
    Then the "Products" page is displayed
    When the shopper adds "Sauce Labs Backpack" to the cart
    And the shopper adds "Sauce Labs Bike Light" to the cart
    Then the cart badge shows "2"
    When the shopper opens the cart
    Then the cart lists "Sauce Labs Backpack" and "Sauce Labs Bike Light"
    When the shopper clicks "Checkout"
    And the shopper enters first name "Jane", last name "Doe" and postal code "1000"
    And the shopper clicks "Continue"
    Then the order overview lists both products
    And the item total equals the sum of both product prices
    When the shopper clicks "Finish"
    Then the confirmation message "Thank you for your order!" is displayed
    And the cart badge is no longer displayed
    When the shopper opens the side menu and clicks "Logout"
    Then the login page is displayed

   NEGATIVE
 
  @negative @login
  Scenario: TC-02 Locked-out user cannot log in
    When the shopper logs in with the "locked_out_user" account and its published password
    Then the shopper stays on the login page
    And the error message "Epic sadface: Sorry, this user has been locked out." is displayed
    And the "Products" page is not displayed

  @negative @checkout @validation
  Scenario Outline: TC-03 Checkout is blocked when required customer information is missing
    Given the shopper is logged in as "standard_user"
    And the shopper has "Sauce Labs Backpack" in the cart
    And the shopper is on the "Checkout: Your Information" page
    When the shopper enters first name "<first_name>", last name "<last_name>" and postal code "<postal_code>"
    And the shopper clicks "Continue"
    Then the shopper stays on the "Checkout: Your Information" page
    And the error message "<error>" is displayed
    And no order is placed

    Examples:
      | first_name | last_name | postal_code | error                           |
      |            | Doe       | 1000        | Error: First Name is required   |
      | Jane       |           | 1000        | Error: Last Name is required    |
      | Jane       | Doe       |             | Error: Postal Code is required  |


  # EDGE CASE
 
  @edge-case @cart
  Scenario: TC-04 Cart badge stays correct when every product is added and then removed
    Given the shopper is logged in as "standard_user"
    And the cart is empty and no cart badge is displayed
    When the shopper adds all 6 products to the cart from the Products page
    Then the cart badge shows "6"
    And every product button on the Products page reads "Remove"
    When the shopper removes the products one by one
    Then the cart badge shows "5", "4", "3", "2" and "1" after each removal
    And after the last removal the cart badge is no longer displayed
    And every product button on the Products page reads "Add to cart"
    When the shopper opens the cart
    Then the cart contains no products
