-- Free plans are browse-only: applications and facility staffing requests require an active paid plan.
DROP POLICY IF EXISTS applications_candidate_create ON public.applications;
CREATE POLICY applications_candidate_create
ON public.applications
FOR INSERT
TO authenticated
WITH CHECK (
  candidate_id = (SELECT auth.uid())
  AND status = 'submitted'
  AND EXISTS (
    SELECT 1 FROM public.jobs j
    WHERE j.id = applications.job_id AND j.status = 'published'
  )
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.role = 'candidate'
      AND p.account_status = 'active'
  )
  AND (
    request_type IS DISTINCT FROM 'staff'
    OR EXISTS (
      SELECT 1
      FROM public.member_subscriptions ms
      JOIN public.subscription_plans sp ON sp.id = ms.plan_id
      WHERE ms.user_id = (SELECT auth.uid())
        AND ms.status = 'active'
        AND sp.tier IN ('silver', 'gold')
        AND sp.is_active = true
        AND ms.starts_at <= now()
        AND (ms.ends_at IS NULL OR ms.ends_at > now())
    )
  )
);

DROP POLICY IF EXISTS facility_staffing_owner_insert ON public.facility_staffing_requests;
CREATE POLICY facility_staffing_owner_insert
ON public.facility_staffing_requests
FOR INSERT
TO authenticated
WITH CHECK (
  facility_user_id = (SELECT auth.uid())
  AND status = 'pending'
  AND reviewed_by IS NULL
  AND reviewed_at IS NULL
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.role = 'facility'
      AND p.account_status = 'active'
  )
  AND EXISTS (
    SELECT 1 FROM public.facility_registration_requests f
    WHERE f.user_id = (SELECT auth.uid()) AND f.status = 'approved'
  )
  AND EXISTS (
    SELECT 1
    FROM public.member_subscriptions ms
    JOIN public.subscription_plans sp ON sp.id = ms.plan_id
    WHERE ms.user_id = (SELECT auth.uid())
      AND ms.status = 'active'
      AND sp.tier IN ('silver', 'gold')
      AND sp.is_active = true
      AND ms.starts_at <= now()
      AND (ms.ends_at IS NULL OR ms.ends_at > now())
  )
);
