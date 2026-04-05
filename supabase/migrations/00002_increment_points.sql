-- Function to increment user points atomically
create or replace function public.increment_points(
  user_id uuid,
  points integer,
  category_column text
)
returns void as $$
begin
  -- Update total points
  update public.profiles
  set total_points = total_points + points,
      updated_at = now()
  where id = user_id;

  -- Update category-specific points
  if category_column = 'points_sets_reps' then
    update public.profiles set points_sets_reps = points_sets_reps + points where id = user_id;
  elsif category_column = 'points_dynamic' then
    update public.profiles set points_dynamic = points_dynamic + points where id = user_id;
  elsif category_column = 'points_static' then
    update public.profiles set points_static = points_static + points where id = user_id;
  end if;

  -- Update level based on new total
  update public.profiles
  set level = case
    when total_points >= 7000 then 'Légende'
    when total_points >= 3000 then 'Elite'
    when total_points >= 1200 then 'Platine'
    when total_points >= 500 then 'Gold'
    when total_points >= 200 then 'Silver'
    else 'Bronze'
  end
  where id = user_id;
end;
$$ language plpgsql security definer;
