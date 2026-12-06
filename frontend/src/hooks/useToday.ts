import { useAuth } from '../context/auth-context';
import { todayIn } from '../utils/dates';

/** Today's date ("YYYY-MM-DD") in the user's own time zone, the same "today" the backend uses. */
export function useToday(): string {
  const { user } = useAuth();
  return todayIn(user?.timezone ?? 'UTC');
}
