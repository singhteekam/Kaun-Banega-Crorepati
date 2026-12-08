import { useEffect, useState } from 'react';
import { collection, getDocs, type FirestoreDataConverter, type QueryDocumentSnapshot } from 'firebase/firestore';
import { User as PersonIcon } from 'lucide-react';
import { z } from 'zod';
import AppBar from '@/components/AppBar';
import { db } from '@/lib/firebase';
import { useAuthController } from '@/services/auth_controller';

// Only the field this screen reads from a "KBCResults" document.
const resultEmailSchema = z.object({ Email: z.string() });

const resultEmailConverter: FirestoreDataConverter<string | null> = {
  toFirestore: () => ({}),
  fromFirestore: (snapshot: QueryDocumentSnapshot) => {
    const parsed = resultEmailSchema.safeParse(snapshot.data());
    return parsed.success ? parsed.data.Email : null;
  },
};

const textClass = 'p-2 font-bold leading-[normal] min-h-[calc(1lh+16px)]';

export default function MyAccount() {
  const user = useAuthController((s) => s.user);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    console.log(user.email);
    setCount(0);
    void getDocs(collection(db, 'KBCResults').withConverter(resultEmailConverter)).then((fetchData) => {
      if (cancelled) return;
      setCount(fetchData.docs.filter((d) => user.email === d.data()).length);
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div className="flex min-h-dvh flex-col bg-[#303030] text-white">
      <AppBar title="Account" />

      <div className="flex flex-1 flex-col items-center justify-center px-2 pt-2 pb-10">
        {user != null ? (
          <div className="flex justify-center">
            <img
              src={user == null ? 'https://www.computerhope.com/jargon/g/guest-user.jpg' : String(user.photoURL)}
              alt=""
              referrerPolicy="no-referrer"
              className="block max-w-full rounded-[50%] object-fill"
            />
          </div>
        ) : (
          <div className="flex justify-center">
            <PersonIcon size={70} fill="currentColor" strokeWidth={0} aria-hidden="true" />
          </div>
        )}
        <p className={`${textClass} text-[28px]`}>{user == null ? 'Guest user' : String(user.displayName)}</p>
        <p className={`${textClass} text-[18.2px]`}>{user == null ? '' : 'Email: ' + String(user.email)}</p>

        <p className={`${textClass} text-[18.2px]`}>{user == null ? '' : 'User ID: ' + user.uid}</p>

        <p className={`${textClass} text-[14px]`}>{user == null ? '' : 'Total game played: ' + count.toString()}</p>
      </div>
    </div>
  );
}
