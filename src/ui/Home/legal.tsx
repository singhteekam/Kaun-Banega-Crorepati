import { Mail } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state';
import { useAsync } from '@/hooks/useAsync';
import { fetchLegalContent } from '@/lib/api';
import { toLegalBlocks } from '@/lib/legal';

const PAGES = {
  privacy: { title: 'Privacy Policy', field: 'privacyPolicy' },
  terms: { title: 'Terms and Conditions', field: 'terms' },
} as const;

/** /privacy and /terms: the text admins edit in Admin → Content. */
export default function LegalPage({ kind }: { kind: keyof typeof PAGES }) {
  const page = PAGES[kind];
  const content = useAsync(fetchLegalContent, [], { errorTitle: `Could not load the ${page.title}` });
  const updated = content.data?.updatedAt?.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={page.title} description={updated ? `Last updated ${updated}.` : 'How Brain Quiz works with you and your data.'} />
      {content.loading && !content.data ? (
        <Card role="status" aria-label={`Loading the ${page.title}`} className="flex flex-col gap-3 p-6">
          <Skeleton className="h-5 w-2/5" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="mt-4 h-5 w-1/3" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4 w-3/4" />
        </Card>
      ) : content.error || !content.data ? (
        <ErrorState title={`The ${page.title} didn’t load`} message={content.error ?? 'Please try again.'} onRetry={content.reload} />
      ) : (
        <>
          <Card className="p-6 sm:p-8">
            <article className="flex max-w-prose flex-col gap-4 leading-relaxed">
              {toLegalBlocks(content.data[page.field]).map((block, i) =>
                block.kind === 'heading' ? (
                  <h2 key={i} className="mt-4 text-lg font-semibold tracking-tight first:mt-0">{block.text}</h2>
                ) : (
                  <p key={i} className="text-muted-foreground">{block.text}</p>
                )
              )}
            </article>
          </Card>
          <Card className="mt-6 flex items-start gap-4 p-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground [&_svg]:size-5">
              <Mail aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="font-medium">Questions about this page?</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Write to{' '}
                <a href={`mailto:${content.data.contactEmail}`} className="font-medium break-all text-primary underline-offset-4 hover:underline">
                  {content.data.contactEmail}
                </a>{' '}
                and we’ll reply within a few days.
              </p>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
