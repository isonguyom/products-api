CREATE OR REPLACE FUNCTION prevent_opening_balance_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION
        'Opening balance records are immutable. Corrections require an adjustment entry.';

    RETURN NULL;
END;
$$;

CREATE TRIGGER trg_prevent_opening_balance_mutation
BEFORE UPDATE OR DELETE
ON wallet_opening_balances
FOR EACH ROW
EXECUTE FUNCTION prevent_opening_balance_mutation();
