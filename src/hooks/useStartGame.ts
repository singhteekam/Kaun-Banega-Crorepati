import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { categoryLabel } from '@/lib/categories';
import { ROUTES } from '@/lib/navigation';
import { useDBController } from '@/services/db_controller';
import { showErrorToast, showSnackbar } from '@/stores/snackbar';

/** Loads a category's questions and opens the game; `pending` is the category being loaded (no double starts). */
export function useStartGame() {
  const navigate = useNavigate();
  const [pending, setPending] = useState<string | null>(null);
  const busy = useRef(false);

  const start = async (category: string, label = categoryLabel(category)) => {
    if (busy.current) return;
    busy.current = true;
    setPending(category);
    showSnackbar(`Category: ${label}`, 'Loading questions...');
    const ready = await useDBController.getState().loadCategory(category);
    busy.current = false;
    setPending(null);
    if (ready) {
      void navigate(ROUTES.game, { replace: true });
    } else {
      showErrorToast('Could not start the game', useDBController.getState().error ?? 'Please try again.', () => void start(category, label));
    }
  };

  return { start, pending };
}
