import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

type DeferredRegionProps = {
  id?: string;
  minHeight: string;
  children: ReactNode;
};

export default function DeferredRegion({ id, minHeight, children }: DeferredRegionProps) {
  const regionRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    const region = regionRef.current;
    if (!region) return;

    if (!("IntersectionObserver" in window)) {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: "0px" });

    observer.observe(region);
    return () => observer.disconnect();
  }, []);

  return (
    <div id={id} ref={regionRef} className="scroll-mt-24" style={{ minHeight }}>
      {isNearViewport ? (
        <Suspense fallback={<div aria-hidden="true" style={{ minHeight }} />}>
          {children}
        </Suspense>
      ) : (
        <div aria-hidden="true" style={{ minHeight }} />
      )}
    </div>
  );
}
