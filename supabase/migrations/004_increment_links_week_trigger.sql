-- Incrementa links_created_this_week após INSERT em cv_links (apenas plano plus)
CREATE OR REPLACE FUNCTION increment_links_week()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.profiles
  SET links_created_this_week = links_created_this_week + 1
  WHERE id = NEW.user_id
    AND plan = 'plus';
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_cv_links_increment_week
  AFTER INSERT ON cv_links
  FOR EACH ROW EXECUTE FUNCTION increment_links_week();
