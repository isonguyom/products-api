-- Retrieve orders alongside their customer names using an INNER JOIN.
SELECT customers.name, orders.id
FROM customers
INNER JOIN orders
ON customers.id = orders.customer_id;
