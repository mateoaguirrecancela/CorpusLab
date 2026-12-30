import { useLocation, useSearchParams } from 'react-router';

const ARCHIVED_PARAM = 'archived';

type ArchivedFilterState = Readonly<{ showArchived: boolean; toggleArchived: () => void }>;

/** Whether a list shows the archived projects. Kept in the URL, without adding to the history. */
export function useArchivedFilter(): ArchivedFilterState {
  const { state } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const showArchived = searchParams.get(ARCHIVED_PARAM) === 'true';

  return {
    showArchived,
    toggleArchived: () =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (showArchived) {
            next.delete(ARCHIVED_PARAM);
          } else {
            next.set(ARCHIVED_PARAM, 'true');
          }
          return next;
        },
        // The state knows the page to go back to.
        { replace: true, state },
      ),
  };
}
