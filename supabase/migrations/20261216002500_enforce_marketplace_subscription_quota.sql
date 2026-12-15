-- Enforce marketplace listing quotas in the database, not only in the browser.
-- Sellers can edit listing content, but only platform administrators may change moderation state.
CREATE OR REPLACE FUNCTION public.enforce_marketplace_subscription_quota()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_role text;
  v_target_role text;
  v_limit integer;
  v_used integer;
BEGIN
  IF coalesce(auth.role(), '') = 'service_role' OR public.is_platform_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.id IS DISTINCT FROM OLD.id
       OR NEW.seller_user_id IS DISTINCT FROM OLD.seller_user_id
       OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.admin_note IS DISTINCT FROM OLD.admin_note
       OR NEW.reviewed_by IS DISTINCT FROM OLD.reviewed_by
       OR NEW.reviewed_at IS DISTINCT FROM OLD.reviewed_at
       OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'Sellers may edit listing details only; moderation and status fields are managed by the platform.'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.seller_user_id IS NULL OR NEW.seller_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'You may only submit listings for your own account.'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.status IS DISTINCT FROM 'pending' THEN
    RAISE EXCEPTION 'New marketplace listings must be submitted for administration review.'
      USING ERRCODE = '42501';
  END IF;

  SELECT p.role
    INTO v_role
    FROM public.profiles AS p
   WHERE p.id = NEW.seller_user_id
     AND p.account_status = 'active';

  IF v_role IS NULL OR v_role NOT IN ('facility', 'employer', 'agency') THEN
    RAISE EXCEPTION 'Only active facilities and recruitment agencies may submit marketplace listings.'
      USING ERRCODE = '42501';
  END IF;

  v_target_role := CASE WHEN v_role = 'employer' THEN 'facility' ELSE v_role END;
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.seller_user_id::text, 0));

  SELECT sp.marketplace_listing_limit
    INTO v_limit
    FROM public.member_subscriptions AS ms
    JOIN public.subscription_plans AS sp ON sp.id = ms.plan_id
   WHERE ms.user_id = NEW.seller_user_id
     AND ms.status = 'active'
     AND (ms.ends_at IS NULL OR ms.ends_at > now())
   ORDER BY ms.created_at DESC
   LIMIT 1;

  IF v_limit IS NULL THEN
    SELECT sp.marketplace_listing_limit
      INTO v_limit
      FROM public.subscription_plans AS sp
     WHERE sp.target_role = v_target_role
       AND sp.tier = 'free'
       AND sp.is_active = true
     ORDER BY sp.sort_order
     LIMIT 1;
  END IF;

  v_limit := coalesce(v_limit, 1);

  IF v_limit <> -1 THEN
    SELECT count(*)::integer
      INTO v_used
      FROM public.marketplace_listings AS ml
     WHERE ml.seller_user_id = NEW.seller_user_id
       AND ml.status IN ('pending', 'published', 'paused');

    IF v_used >= v_limit THEN
      RAISE EXCEPTION 'Marketplace listing quota reached. Your current plan allows % active or pending listings.', v_limit
        USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS enforce_marketplace_subscription_quota ON public.marketplace_listings;
CREATE TRIGGER enforce_marketplace_subscription_quota
BEFORE INSERT OR UPDATE ON public.marketplace_listings
FOR EACH ROW
EXECUTE FUNCTION public.enforce_marketplace_subscription_quota();

REVOKE ALL ON FUNCTION public.enforce_marketplace_subscription_quota() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.enforce_marketplace_subscription_quota() TO authenticated, service_role;
