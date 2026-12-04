-- Update the stock of an existing product.
UPDATE products
SET stock = 15
WHERE name = 'Laptop';

-- Always use unique identifier such as primary key
-- WHERE id = '329d003b-941e-418c-a063-1359ed068340';