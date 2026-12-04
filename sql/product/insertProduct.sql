-- Insert a new product.
INSERT INTO products (
    id,
    name,
    price,
    stock,
    created_at,
    updated_at
)
VALUES (
    gen_random_uuid(),
    'Laptop',
    1500.00,
    10,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);