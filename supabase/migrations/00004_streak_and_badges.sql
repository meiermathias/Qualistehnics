-- ============================================
-- STREAK SYSTEM
-- Updates streak when a performance is validated
-- ============================================

create or replace function public.update_streak()
returns trigger as $$
declare
  last_date date;
  current_streak integer;
  best_streak integer;
begin
  -- Only process validated performances
  if new.status != 'validated' then
    return new;
  end if;

  select streak_last_date, streak_current, streak_best
  into last_date, current_streak, best_streak
  from public.profiles
  where id = new.user_id;

  -- If already trained today, skip
  if last_date = current_date then
    return new;
  end if;

  -- If trained yesterday, increment streak
  if last_date = current_date - 1 then
    current_streak := current_streak + 1;
  else
    -- Streak broken, restart at 1
    current_streak := 1;
  end if;

  -- Update best streak
  if current_streak > best_streak then
    best_streak := current_streak;
  end if;

  update public.profiles
  set streak_current = current_streak,
      streak_best = best_streak,
      streak_last_date = current_date,
      updated_at = now()
  where id = new.user_id;

  return new;
end;
$$ language plpgsql security definer;

-- Trigger on performance insert or update
drop trigger if exists on_performance_validated_streak on public.performances;
create trigger on_performance_validated_streak
  after insert or update of status on public.performances
  for each row
  when (new.status = 'validated')
  execute function public.update_streak();

-- ============================================
-- BADGE UNLOCK SYSTEM
-- Automatically unlocks badges when conditions are met
-- ============================================

create or replace function public.check_and_unlock_badges()
returns trigger as $$
declare
  badge_record record;
  user_points integer;
  user_streak integer;
  user_level text;
  exercise_best numeric;
begin
  if new.status != 'validated' then
    return new;
  end if;

  -- Get current user stats
  select total_points, streak_current, level
  into user_points, user_streak, user_level
  from public.profiles
  where id = new.user_id;

  -- Check each badge
  for badge_record in
    select * from public.badges
    where id not in (select badge_id from public.user_badges where user_id = new.user_id)
  loop
    -- Points-based badges
    if badge_record.condition_type = 'points' then
      if user_points >= badge_record.condition_value then
        insert into public.user_badges (user_id, badge_id)
        values (new.user_id, badge_record.id)
        on conflict do nothing;
      end if;

    -- Exercise-based badges
    elsif badge_record.condition_type = 'exercise' and badge_record.condition_exercise_id is not null then
      select max(value) into exercise_best
      from public.performances
      where user_id = new.user_id
        and exercise_id = badge_record.condition_exercise_id
        and status = 'validated';

      if exercise_best is not null and exercise_best >= badge_record.condition_value then
        insert into public.user_badges (user_id, badge_id)
        values (new.user_id, badge_record.id)
        on conflict do nothing;
      end if;

    -- Streak-based badges
    elsif badge_record.condition_type = 'streak' then
      if user_streak >= badge_record.condition_value then
        insert into public.user_badges (user_id, badge_id)
        values (new.user_id, badge_record.id)
        on conflict do nothing;
      end if;

    -- Level-based badges
    elsif badge_record.condition_type = 'level' then
      declare
        level_order integer;
      begin
        level_order := case user_level
          when 'Bronze' then 1
          when 'Silver' then 2
          when 'Gold' then 3
          when 'Platine' then 4
          when 'Elite' then 5
          when 'Légende' then 6
          else 0
        end;

        if level_order >= badge_record.condition_value then
          insert into public.user_badges (user_id, badge_id)
          values (new.user_id, badge_record.id)
          on conflict do nothing;
        end if;
      end;
    end if;
  end loop;

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_performance_validated_badges on public.performances;
create trigger on_performance_validated_badges
  after insert or update of status on public.performances
  for each row
  when (new.status = 'validated')
  execute function public.check_and_unlock_badges();
