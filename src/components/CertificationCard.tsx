import { useRef } from 'react';
import { ArrowUpRight, Expand, X } from 'lucide-react';

interface CertificationCardProps {
  title: string;
  organization: string;
  period: string;
  type: string;
  icon: React.ComponentType<{ className?: string }>;
  image: string;
  imageWidth: number;
  imageHeight: number;
  link?: string;
  duration?: string;
}

const CertificationCard = ({
  title, organization, period, type, icon: Icon, image, imageWidth, imageHeight, link, duration,
}: CertificationCardProps) => {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <article className="flex min-w-0 flex-col text-white">
      <button type="button" aria-haspopup="dialog" aria-label={`View Certificate for ${title}`}
        onClick={() => dialog.current?.showModal()}
        className="group relative block aspect-[3/2] w-full overflow-hidden rounded-2xl border border-white/10 bg-white focus-visible:outline-offset-4">
        <img src={image} alt="" width={imageWidth} height={imageHeight} loading="lazy" decoding="async"
          className="absolute inset-0 h-full w-full object-contain" />
        <span className="button-label absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-zinc-950/90 px-3.5 py-2 text-zinc-50 shadow-md transition-colors group-hover:bg-zinc-950">
          <Expand aria-hidden size={16} /> View Certificate
        </span>
      </button>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
        <span className="inline-flex items-center gap-1.5"><Icon className="h-4 w-4 shrink-0" />{type}</span>
        <span className="tabular-nums">{period}</span>
      </div>
      <h4 className="mt-1.5 text-xl font-semibold leading-7 tracking-tight">{title}</h4>
      <p className="mb-3 mt-1 text-sm text-gray-300">{organization}</p>
      {duration && <span className="text-sm text-gray-400">{duration}</span>}
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer"
          className="button-label mt-auto inline-flex w-fit items-center gap-1.5 underline-offset-4 hover:underline">
          Verify Credential <ArrowUpRight aria-hidden size={16} />
          <span className="sr-only">for {title} (opens in a new tab)</span>
        </a>
      )}
      <dialog ref={dialog} aria-label={title}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        className="m-auto max-h-[95dvh] w-[94vw] max-w-5xl overflow-auto rounded-2xl bg-zinc-950 p-0 text-zinc-50 backdrop:bg-black/80">
        <div className="flex items-center justify-between gap-3 px-4 py-2">
          <h5 className="font-semibold">{title}</h5>
          <button type="button" aria-label="Close certificate" className="rounded-full p-2 hover:bg-white/10"
            onClick={() => dialog.current?.close()}>
            <X aria-hidden size={22} />
          </button>
        </div>
        <img src={image} alt={`${title} from ${organization}`} loading="lazy"
          className="max-h-[78dvh] w-full object-contain" />
      </dialog>
    </article>
  );
};

export default CertificationCard;
