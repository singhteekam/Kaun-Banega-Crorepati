import { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query, type DocumentData } from 'firebase/firestore';
import { z } from 'zod';
import AppBar from '@/components/AppBar';
import CircularProgressIndicator from '@/components/CircularProgressIndicator';
import ElevatedButton from '@/components/ElevatedButton';
import { db } from '@/lib/firebase';
import { useAuthController } from '@/services/auth_controller';
import { back, defaultDialog } from '@/stores/dialog';

// Fields of a "KBCResults" document this screen reads.
const emailSchema = z.object({ Email: z.unknown() });
const resultSchema = z.object({
  Amount: z.number().int(),
  Name: z.string(),
  Date: z.string(),
  Time: z.string(),
  Category: z.string(),
});

type Result = z.infer<typeof resultSchema>;

const boldText = 'font-bold leading-[normal]';

export default function MyResults() {
  const user = useAuthController((s) => s.user);
  const [results, setResults] = useState<Result[]>([]);
  const [totalWinningAmount, setTotalWinningAmount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    console.log(user.email);
    setResults([]);
    setTotalWinningAmount(0);
    void getDocs(query(collection(db, 'KBCResults'), orderBy('Created', 'desc'))).then((fetchData) => {
      if (cancelled) return;
      const fetched: Result[] = [];
      let total = 0;
      for (const doc of fetchData.docs) {
        const data: DocumentData = doc.data();
        const email = emailSchema.safeParse(data);
        // A missing field throws in Dart and ends the loop; keep what was collected so far.
        if (!email.success || !('Email' in data)) break;
        if (user.email === email.data.Email) {
          const parsed = resultSchema.safeParse(data);
          if (!parsed.success) break;
          fetched.push(parsed.data);
          total += parsed.data.Amount;
          console.log(total);
        }
      }
      console.log(fetched.map((r) => r.Amount));
      setResults(fetched);
      setTotalWinningAmount(total);
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div className="flex min-h-dvh flex-col bg-[#303030] text-white">
      <AppBar
        title="My Results"
        actions={
          <div className="flex h-14 p-3">
            <ElevatedButton
              stretch
              onClick={
                user == null
                  ? undefined
                  : () => {
                      void defaultDialog({
                        title: 'Total winning:',
                        middleText: `₹ ${totalWinningAmount.toString()}`,
                        onConfirm: () => back(),
                        buttonColor: '#009688',
                        confirmTextColor: '#FFFFFF',
                        titleStyle: { color: '#26A69A', fontWeight: 'bold' },
                      });
                    }
              }
            >
              Total winning
            </ElevatedButton>
          </div>
          // <p className="whitespace-nowrap">Total winning: 1979449444999979998784546545446544884</p>
        }
      />

      {user == null ? (
        <div className="flex flex-1 items-center justify-center">
          <p className="text-[21px] leading-[normal]">Please login to view my results</p>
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
