DO $$
BEGIN
    IF to_regclass('food_delivery.orders') IS NOT NULL THEN
        ALTER TABLE food_delivery.orders
            DROP CONSTRAINT IF EXISTS orders_payment_status_check;

        ALTER TABLE food_delivery.orders
            ADD CONSTRAINT orders_payment_status_check
            CHECK (payment_status IN (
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
