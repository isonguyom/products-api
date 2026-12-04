-- Retrieve products with available stock, sorted by price from highest to lowest.
SELECT *
FROM products
WHERE stock > 0
ORDER BY price DESC;
