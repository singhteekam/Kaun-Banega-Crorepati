import { Brain, Copyright, ExternalLink, FileText, Mail, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { ASSETS } from '@/lib/assets';

function InfoRow({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-4 p-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground [&_svg]:size-5">{icon}</span>
      <div className="min-w-0">
        <h3 className="font-medium">{title}</h3>
        <div className="mt-0.5 text-sm break-words text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}

function LinkCard({ href, title, icon }: { href: string; title: string; icon: ReactNode }) {
  return (
    <Card interactive>
      <a href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center gap-3 rounded-2xl px-5 py-4 font-medium [&_svg]:size-5">
        <span className="text-primary">{icon}</span>
        <span className="flex-1">{title}</span>
        <ExternalLink aria-hidden className="text-muted-foreground" />
      </a>
    </Card>
  );
}

export default function About() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="About" description="Brain Quiz is a free general-knowledge game inspired by the classic TV quiz format." />
      <Card className="mb-6 flex items-center gap-4 bg-gradient-hero p-6">
        <img src={ASSETS.logo} alt="" className="size-16 rounded-full shadow-soft" />
        <div>
          <p className="flex items-center gap-2 text-lg font-semibold">
            <Brain aria-hidden className="size-5 text-primary" />
            Brain Quiz
          </p>
          <p className="text-sm text-muted-foreground">16 questions, 4 lifelines, 7 categories and a brand-new daily challenge.</p>
        </div>
      </Card>
      <h2 className="mb-3 text-lg font-semibold">Developer</h2>
      <Card className="divide-y divide-border">
        <InfoRow icon={<Mail aria-hidden />} title="Developer email">
          <a href="mailto:imteekam@gmail.com" className="hover:text-foreground">
            imteekam@gmail.com
          </a>
        </InfoRow>
        <InfoRow icon={<Copyright aria-hidden />} title="Copyright">
          Copyright © 2021 Teekam Singh. All rights reserved.
        </InfoRow>
      </Card>
      <h2 className="mt-10 mb-3 text-lg font-semibold">Legal</h2>
      <div className="flex flex-col gap-3">
        <LinkCard href="http://brainquiz.singhteekam.in/privacypolicy" title="Privacy Policy" icon={<ShieldCheck aria-hidden />} />
        <LinkCard href="http://brainquiz.singhteekam.in/termsandconditions" title="Terms and Conditions" icon={<FileText aria-hidden />} />
      </div>
    </div>
  );
}
