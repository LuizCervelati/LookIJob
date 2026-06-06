-- Decrementa links_created_this_week ao deletar link (floor 0)
CREATE OR REPLACE FUNCTION decrement_links_week(p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.profiles
  SET links_created_this_week = GREATEST(links_created_this_week - 1, 0)
  WHERE id = p_user_id
    AND plan = 'plus';
END;
$$;
