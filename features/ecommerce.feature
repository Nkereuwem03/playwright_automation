Feature: Ecommerce validation

    Scenario Outline: Placing an order
        Given I login to the ecommerce application
        When I add "<product_name>" to cart
        Then verify "<product_name>" is displayed in the cart
        When I select country "<country>" and place the order
        Then verify the order is present in the order history page

        Examples:
            | product_name | country |
            | ZARA COAT 3  | India   |
