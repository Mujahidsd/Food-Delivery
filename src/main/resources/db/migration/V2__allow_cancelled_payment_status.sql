DO $$
BEGIN
    IF to_regclass('food_delivery.payments') IS NOT NULL THEN
        ALTER TABLE food_delivery.payments
            DROP CONSTRAINT IF EXISTS payments_status_check;

        ALTER TABLE food_delivery.payments
            ADD CONSTRAINT payments_status_check
            CHECK (status IN (
                'PENDING',
                'PROCESSING',
                'COMPLETED',
                'FAILED',
                'CANCELLED',
                'REFUNDED',
                'PARTIALLY_REFUNDED'
            ));
    END IF;
END
$$;
