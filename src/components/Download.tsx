import { Download as DownloadIcon } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { AndroidPhone } from '@/components/ui/android-phone';
import { trackDownload } from '../utils/analytics';
import { APK_FILE, APK_URL, APP_VERSION } from '../data/app';

const ease = [0.16, 1, 0.3, 1] as const;

const INSTALL = [
  { title: 'Download the APK', text: 'Tap the button on your Android phone. The file is ArenaX.apk.' },
  { title: 'Open the APK', text: 'Open ArenaX.apk from Downloads. If Android asks, allow installs from the app that opened the file, then tap Install.' },
  { title: 'Sign up', text: 'Create your account and add your Free Fire player details.' },
];

export default function Download({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? 'h1' : 'h2';
  return (
    <section id="download" className={`relative isolate overflow-hidden px-5 pb-20 text-[#F4F4F4] md:pb-28 ${standalone ? 'pt-32 md:pt-40' : 'pt-20 md:pt-28'}`} aria-labelledby="download-title">
      {/* A winning team on stage, dimmed */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <img src="/art/tournaments/34179720.webp" alt="" loading="lazy" className="h-full w-full object-cover object-[50%_35%] opacity-50 [filter:saturate(0.6)_blur(2px)]" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_75%_50%,rgba(62,207,142,0.18),transparent_70%),linear-gradient(90deg,rgba(15,15,16,0.92)_35%,rgba(15,15,16,0.55)),linear-gradient(180deg,#0B0D0C,transparent_25%,transparent_75%,#0B0D0C)]" />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Heading id="download-title" className="text-[2.4rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl lg:text-[3.4rem]">
            {standalone ? 'Download ArenaX for Android' : 'Download ArenaX'}
          </Heading>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#C4C4C8] md:text-lg">ArenaX is a free Android download for players joining Free Fire tournaments in Pakistan.</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <a className="ag-btn" href={APK_URL} onClick={() => trackDownload(APK_FILE, 'Android', APP_VERSION)}>
              <DownloadIcon size={18} strokeWidth={2.5} /> Download Android APK
            </a>
            <p className="text-sm text-[#9A9AA2]">Version {APP_VERSION} · {APK_FILE}</p>
          </div>

          {/* Install steps as a connected line */}
          <h2 className={standalone ? 'mb-5 mt-10 text-xl font-semibold' : 'sr-only'}>How to install the APK</h2>
          <ol className="relative mt-5 space-y-7 border-l border-white/10 pl-8">
            {INSTALL.map((step, i) => (
              <motion.li
                key={step.title}
                className="relative"
                initial={standalone ? false : { opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.5, delay: i * 0.1, ease }}
              >
                <span className="absolute -left-[45px] top-0 grid h-7 w-7 place-items-center rounded-full border border-[#3ECF8E]/60 bg-[#0B0D0C] text-xs font-bold text-[#3ECF8E]">{i + 1}</span>
                <h3 className="text-base font-bold text-[#F4F4F4]">{step.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[#9A9AA2]">{step.text}</p>
              </motion.li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {standalone ? (
              <>
                <Link className="ag-link" to="/faq">Installation and match FAQ</Link>
                <Link className="ag-link" to="/contact">Contact support</Link>
              </>
            ) : <Link className="ag-link" to="/download">ArenaX APK and installation guide</Link>}
          </div>
        </div>

        {/* The app's home screen, with a QR code for people reading on a computer */}
        <div className="relative mx-auto w-full max-w-[420px]">
          <motion.div
            className="mx-auto w-[220px] sm:w-[250px]"
            initial={{ opacity: 0, y: 40, rotate: 0 }}
            whileInView={{ opacity: 1, y: 0, rotate: 4 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease }}
          >
            <AndroidPhone>
              <img src="/app/home.webp" alt="ArenaX app home screen" width={600} height={1295} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
            </AndroidPhone>
          </motion.div>

          <motion.div
            className="absolute -left-2 bottom-10 hidden rounded-2xl border border-white/10 bg-[#161616]/95 p-4 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur md:block"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, delay: 0.25, ease }}
          >
            <div className="rounded-xl bg-white p-2.5">
              <QRCodeSVG value={APK_URL} size={120} bgColor="#ffffff" fgColor="#161616" level="M" role="img" aria-label="QR code to download the ArenaX Android APK" />
            </div>
            <p className="mt-3 max-w-[140px] text-xs leading-snug text-[#B4B4BA]">On a computer? Scan with your phone's camera.</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
