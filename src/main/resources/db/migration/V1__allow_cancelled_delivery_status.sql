DO $$
BEGIN
    IF to_regclass('food_delivery.deliveries') IS NOT NULL THEN
        ALTER TABLE food_delivery.deliveries
            DROP CONSTRAINT IF EXISTS deliveries_status_check;

        ALTER TABLE food_delivery.deliveries
            ADD CONSTRAINT deliveries_status_check
            CHECK (status IN (
                'PENDING',
                'ASSIGNED',
                'PICKED_UP',
                'IN_TRANSIT',
                'ARRIVED',
                'DELIVERED',
                'FAILED',
                'CANCELLED'
            ));
    END IF;
END
$$;
