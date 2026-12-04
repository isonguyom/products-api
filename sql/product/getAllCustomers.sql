-- Retrieve all customers, including customers who have never placed an order, using a LEFT JOIN.
SELECT customers.name, orders.id
FROM customers
LEFT JOIN orders
ON customers.id = orders.customer_id;