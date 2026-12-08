import { useState, type ReactNode } from 'react';
import { Pencil, Search, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SearchInput } from '@/components/ui/field';
import { ListSkeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state';
import { cn } from '@/lib/utils';

export interface Column<T> {
  header: string;
  cell: (item: T) => ReactNode;
  className?: string;
}

interface AdminTableProps<T> {
  /** Plural noun used in the search label and the count ("users"). */
  noun: string;
  items: T[] | undefined;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  columns: Column<T>[];
  getKey: (item: T) => string;
  getSearchText: (item: T) => string;
  rowActions: (item: T) => ReactNode;
  /** Filters and the "New …" button, shown next to the search box. */
  toolbar?: ReactNode;
  empty: { icon: ReactNode; title: string; description: string; action?: ReactNode };
}

/** Searchable list used by every admin tab: a table from 768px up, stacked cards on phones. */
export function AdminTable<T>({ noun, items, loading, error, onRetry, columns, getKey, getSearchText, rowActions, toolbar, empty }: AdminTableProps<T>) {
  const [term, setTerm] = useState('');
  const needle = term.trim().toLowerCase();
  const visible = (items ?? []).filter((item) => !needle || getSearchText(item).toLowerCase().includes(needle));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput label={`Search ${noun}`} icon={<Search />} value={term} onChange={(e) => setTerm(e.target.value)} className="sm:max-w-xs sm:flex-1" />
        {toolbar && <div className="flex flex-wrap gap-2 sm:ml-auto [&>*]:flex-1 sm:[&>*]:flex-none">{toolbar}</div>}
      </div>

      {loading && !items ? (
        <ListSkeleton rows={5} label={`Loading ${noun}`} />
      ) : error ? (
        <ErrorState title={`The ${noun} didn’t load`} message={error} onRetry={onRetry} />
      ) : !items || items.length === 0 ? (
        <EmptyState icon={empty.icon} title={empty.title} description={empty.description} action={empty.action} />
      ) : visible.length === 0 ? (
        <EmptyState icon={<Search aria-hidden />} title={`No ${noun} match “${term.trim()}”`} description="Check the spelling or search for something shorter." action={<Button variant="outline" onClick={() => setTerm('')}>Clear search</Button>} />
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Showing {visible.length} of {items.length} {noun}
          </p>
          <Card className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                <tr>
                  {columns.map((c) => (
                    <th key={c.header} scope="col" className={cn('px-4 py-3 font-semibold', c.className)}>
                      {c.header}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visible.map((item) => (
                  <tr key={getKey(item)} className="transition-colors hover:bg-muted/40">
                    {columns.map((c) => (
                      <td key={c.header} className={cn('px-4 py-3 align-middle', c.className)}>
                        {c.cell(item)}
                      </td>
                    ))}
                    <td className="px-4 py-2 text-right">
                      <div className="flex justify-end gap-1">{rowActions(item)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <ul className="flex flex-col gap-3 md:hidden">
            {visible.map((item, index) => (
              <motion.li
                key={getKey(item)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index, 8) * 0.03, duration: 0.2 }}
              >
                <Card className="flex flex-col gap-3 p-4">
                  <dl className="flex flex-col gap-2 text-sm">
                    {columns.map((c) => (
                      <div key={c.header} className="flex min-w-0 items-start justify-between gap-4">
                        <dt className="shrink-0 text-muted-foreground">{c.header}</dt>
                        <dd className="min-w-0 text-right break-words">{c.cell(item)}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="flex justify-end gap-1 border-t border-border pt-2">{rowActions(item)}</div>
                </Card>
              </motion.li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** The Edit / Delete icon buttons at the end of a row. */
export function EditDeleteActions({ label, onEdit, onDelete }: { label: string; onEdit?: () => void; onDelete?: () => void }) {
  return (
    <>
      {onEdit && (
        <Button variant="ghost" size="icon" aria-label={`Edit ${label}`} title="Edit" onClick={onEdit}>
          <Pencil aria-hidden />
        </Button>
      )}
      {onDelete && (
        <Button variant="ghost" size="icon" aria-label={`Delete ${label}`} title="Delete" onClick={onDelete} className="text-danger hover:bg-danger-soft">
          <Trash2 aria-hidden />
        </Button>
      )}
    </>
  );
}
