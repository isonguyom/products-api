CREATE TABLE wallet_opening_balances (
    wallet_id BIGINT PRIMARY KEY
        REFERENCES wallets(id),

    amount NUMERIC(20, 2) NOT NULL
        CHECK (amount > 0),

    currency CHAR(3) NOT NULL,

    source_reference VARCHAR(255) NOT NULL,

    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
