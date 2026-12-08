import AppBar from '@/components/AppBar';

// url_launcher's launch(url) opens the address in a new browser tab on the web.
const cardClass =
  'm-1 block rounded-[4px] bg-[#424242] shadow-[0_2px_1px_-1px_rgba(0,0,0,0.2),0_1px_1px_0_rgba(0,0,0,0.14),0_1px_3px_0_rgba(0,0,0,0.12)] transition-[filter] hover:brightness-110 focus-visible:brightness-125 focus-visible:outline-none';

function Divider() {
  return (
    <div className="flex h-4 items-center">
      <hr className="w-full border-0 border-t border-white/12" />
    </div>
  );
}

function LinkCard({ href, title }: { href: string; title: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cardClass}>
      <div className="flex min-h-14 items-center px-4 text-[16px] leading-[normal] text-white">{title}</div>
    </a>
  );
}

export default function About() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#303030] text-white">
      <AppBar title="About" />

      <div className="flex flex-col items-stretch">
        <div className="pt-2 pr-[10px] pl-[14px]">
          <h2 className="text-[22.4px] leading-[normal] font-bold text-[var(--color-md-teal)]">Developer</h2>
        </div>
        <div className="flex min-h-[72px] flex-col justify-center px-4 py-2">
          <div className="text-[16px] leading-[normal]">Developer email</div>
          <div className="text-[14px] leading-[normal] text-white/70">imteekam@gmail.com</div>
        </div>
        <Divider />

        <div className="flex min-h-[72px] flex-col justify-center px-4 py-2">
          <div className="text-[16px] leading-[normal]">Copyright</div>
          <div className="text-[14px] leading-[normal] whitespace-pre-line text-white/70">
            {`Copyright © 2021 Teekam Singh
All right reserved`}
          </div>
        </div>
        <Divider />

        <LinkCard href="http://brainquiz.singhteekam.in/privacypolicy" title="Privacy Policy" />

        <LinkCard href="http://brainquiz.singhteekam.in/termsandconditions" title="Terms and Conditions" />
      </div>
    </div>
  );
}
