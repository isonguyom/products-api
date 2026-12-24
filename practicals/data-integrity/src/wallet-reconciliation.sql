WITH ledger_totals AS (
    SELECT
        wallet_id,
        currency,
        SUM(
            CASE
                WHEN entry_type = 'credit' THEN amount
                ELSE 0
            END
        ) AS total_credits,
        SUM(
            CASE
                WHEN entry_type = 'debit' THEN amount
                ELSE 0
            END
        ) AS total_debits
    FROM ledger_entries
    GROUP BY wallet_id, currency
),

wallet_audit AS (
    SELECT
        w.id AS wallet_id,
        w.currency,

        ob.wallet_id IS NOT NULL AS has_opening_balance,

        COALESCE(ob.amount, 0) AS opening_balance,
        COALESCE(lt.total_credits, 0) AS total_credits,
        COALESCE(lt.total_debits, 0) AS total_debits,

        COALESCE(ob.amount, 0)
            + COALESCE(lt.total_credits, 0)
            - COALESCE(lt.total_debits, 0) AS expected_balance,

        w.balance AS actual_balance

    FROM wallets w

    LEFT JOIN wallet_opening_balances ob
        ON ob.wallet_id = w.id

    LEFT JOIN ledger_totals lt
        ON lt.wallet_id = w.id
        AND lt.currency = w.currency
)

SELECT
    wallet_id,
    currency,
    has_opening_balance,
    opening_balance,
    total_credits,
    total_debits,
    expected_balance,
    actual_balance,
    actual_balance - expected_balance AS difference,

    CASE
        WHEN NOT has_opening_balance THEN 'MISSING_OPENING_BALANCE'
        WHEN actual_balance <> expected_balance THEN 'FAIL'
        ELSE 'PASS'
    END AS audit_status

FROM wallet_audit
ORDER BY wallet_id;