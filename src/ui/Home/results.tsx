import { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { z } from 'zod';
import AppBar from '@/components/AppBar';
import CircularProgressIndicator from '@/components/CircularProgressIndicator';
import { db } from '@/lib/firebase';
import { useAuthController } from '@/services/auth_controller';

// Fields of a "KBCResults" document this screen reads.
const resultSchema = z.object({
  Amount: z.number().int(),
  Name: z.string(),
  Date: z.string(),
  Time: z.string(),
  Category: z.string(),
});

type Result = z.infer<typeof resultSchema>;

const boldText = 'font-bold leading-[normal]';

export default function Results() {
  const user = useAuthController((s) => s.user);
  const [results, setResults] = useState<Result[]>([]);

  // getResults() runs once on open, whether or not a user is signed in.
  useEffect(() => {
    let cancelled = false;
    void getDocs(query(collection(db, 'KBCResults'), orderBy('Created', 'desc'))).then((fetchData) => {
      if (cancelled) return;
      const fetched: Result[] = [];
      for (const doc of fetchData.docs) {
        // A missing field throws in Dart and ends the loop; keep what was collected so far.
        const parsed = resultSchema.safeParse(doc.data());
        if (!parsed.success) break;
        fetched.push(parsed.data);
      }
      console.log(fetched.map((r) => r.Amount));
      setResults(fetched);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-[#303030] text-white">
      <AppBar title="All Results" />

      {user == null ? (
        <div className="flex flex-1 items-center justify-center">
          <p className="text-[21px] leading-[normal]">Please login to view all results</p>
        </div>
      ) : results.length == 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <CircularProgressIndicator />
        </div>
      ) : (
        <ul>
          {results.map((result, index) => (
            <li key={index} className="p-2">
              {/* Card(color: teal): margin 4, radius 4, elevation 1. */}
              <div className="m-1 rounded-[4px] bg-[#009688] shadow-[0_2px_1px_-1px_rgba(0,0,0,0.2),0_1px_1px_0_rgba(0,0,0,0.14),0_1px_3px_0_rgba(0,0,0,0.12)]">
                {/* ListTile taller than 72: title + subtitle stacked with 4px vertical padding, trailing 16px from the top. */}
                <div className="flex min-h-[72px] gap-4 px-4 py-1">
                  <div className="min-w-0 flex-1 break-words">
                    <p className={`text-[19.2px] text-white ${boldText}`}>{result.Name}</p>
                    <div className="flex flex-col items-start text-[14px] text-white/70">
                      <p className={boldText}>{'Time: ' + result.Time}</p>
                      <p className={boldText}>{'Date: ' + result.Date}</p>
                      {result.Category == 'KBC' ? (
                        <p className={boldText}>Category: All Categories</p>
                      ) : (
                        <p className={boldText}>{'Category: ' + result.Category.substring(13)}</p>
                      )}
                    </div>
                  </div>
                  <p className={`mt-3 shrink-0 text-[21px] text-white ${boldText}`}>{'₹ ' + result.Amount.toString()}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
