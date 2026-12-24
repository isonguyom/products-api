
-- ==========================================
-- 1. USERS
-- ==========================================

CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ==========================================
-- 2. WALLETS
-- ==========================================

CREATE TABLE wallets (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL UNIQUE,

    currency CHAR(3) NOT NULL DEFAULT 'NGN',

    balance NUMERIC(20, 2) NOT NULL DEFAULT 0.00,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_wallet_user
        FOREIGN KEY (user_id)
        REFERENCES users(id),

    CONSTRAINT chk_wallet_balance
        CHECK (balance >= 0),

    CONSTRAINT chk_wallet_currency
        CHECK (currency ~ '^[A-Z]{3}$')
);


-- ==========================================
-- 3. TRANSACTIONS
-- ==========================================

CREATE TABLE transactions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    reference UUID NOT NULL UNIQUE,

    sender_wallet_id BIGINT NOT NULL,

    receiver_wallet_id BIGINT NOT NULL,

    amount NUMERIC(20, 2) NOT NULL,

    currency CHAR(3) NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'pending',

    description TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_transaction_sender
        FOREIGN KEY (sender_wallet_id)
        REFERENCES wallets(id),

    CONSTRAINT fk_transaction_receiver
        FOREIGN KEY (receiver_wallet_id)
        REFERENCES wallets(id),

    CONSTRAINT chk_transaction_amount
        CHECK (amount > 0),

    CONSTRAINT chk_transaction_different_wallets
        CHECK (sender_wallet_id <> receiver_wallet_id),

    CONSTRAINT chk_transaction_status
        CHECK (
            status IN (
                'pending',
                'processing',
                'successful',
                'failed',
                'reversed'
            )
        )
);


-- ==========================================
-- 4. LEDGER ENTRIES
-- ==========================================

CREATE TABLE ledger_entries (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    transaction_id BIGINT NOT NULL,

    wallet_id BIGINT NOT NULL,

    entry_type VARCHAR(10) NOT NULL,

    amount NUMERIC(20, 2) NOT NULL,

    currency CHAR(3) NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_ledger_transaction
        FOREIGN KEY (transaction_id)
        REFERENCES transactions(id),

    CONSTRAINT fk_ledger_wallet
        FOREIGN KEY (wallet_id)
        REFERENCES wallets(id),

    CONSTRAINT chk_ledger_entry_type
        CHECK (entry_type IN ('debit', 'credit')),

    CONSTRAINT chk_ledger_amount
        CHECK (amount > 0)
);


-- ==========================================
-- INDEXES
-- ==========================================

CREATE INDEX idx_transactions_sender
    ON transactions(sender_wallet_id);

CREATE INDEX idx_transactions_receiver
    ON transactions(receiver_wallet_id);

CREATE INDEX idx_ledger_transaction
    ON ledger_entries(transaction_id);

CREATE INDEX idx_ledger_wallet
    ON ledger_entries(wallet_id);
