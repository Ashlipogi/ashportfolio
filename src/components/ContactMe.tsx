import { ArrowUpRight, Mail, Phone, Facebook, Instagram, MapPin } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import TurnstileWidget, { type TurnstileWidgetHandle } from './TurnstileWidget';

const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '';

const ContactMe = ({ lightsOn }: { lightsOn: boolean }) => {

  const contactRef = useRef<HTMLElement | null>(null);
  const submissionInFlightRef = useRef(false);
  const [visible, setVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionState, setSubmissionState] = useState<'idle' | 'success' | 'error'>('idle');
  const [submissionError, setSubmissionError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const verificationRef = useRef<HTMLDivElement | null>(null);
  const [verificationVisible, setVerificationVisible] = useState(false);
  
  useEffect(() => {
    const element = contactRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.3 }
    );
  
    observer.observe(element);
  
    return () => {
      observer.unobserve(element);
    };
  }, []);

  useEffect(() => {
    const element = verificationRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVerificationVisible(true);
        observer.unobserve(element);
      }
    }, { rootMargin: '300px 0px' });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionInFlightRef.current) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(
      ['name', 'email', 'subject', 'message', 'website'].map((key) => [key, String(formData.get(key) ?? '')])
    ) as Record<string, string>;
    if (!turnstileSiteKey || !turnstileToken) {
      setSubmissionState('error');
      setSubmissionError(!turnstileSiteKey
        ? 'Security verification is temporarily unavailable. Please try again later.'
        : 'Please complete the security check before sending your message.');
      return;
    }
    payload.turnstileToken = turnstileToken;

    submissionInFlightRef.current = true;
    setIsSubmitting(true);
    setSubmissionState('idle');
    setSubmissionError('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result: { accepted?: unknown; error?: unknown } = await response.json().catch(() => ({}));
      if (!response.ok || result.accepted !== true) {
        setSubmissionState('error');
        if (result.error === 'rate_limited' || (response.status === 429 && result.error !== 'daily_limit_reached')) {
          setSubmissionError('Too many attempts were made recently. Please wait before trying again.');
        } else if (result.error === 'delivery_in_progress') {
          setSubmissionError('This message is still processing. Wait a moment before trying again.');
        } else if (result.error === 'notification_uncertain') {
          setSubmissionError('I could not confirm whether the message reached my inbox. To avoid duplicate messages, please email me directly instead of resubmitting this form.');
        } else if (result.error === 'acknowledgement_uncertain') {
          setSubmissionError('Your message was accepted for delivery, but I could not confirm the acknowledgment email. Please do not resubmit it.');
        } else if (result.error === 'invalid_request') {
          setSubmissionError('Please check that all fields are valid and try again.');
        } else if (result.error === 'verification_failed') {
          setSubmissionError('The security check expired or could not be verified. Please complete it again and retry.');
          setVerificationError('Please complete the security check again.');
        } else if (result.error === 'verification_unavailable') {
          setSubmissionError('Security verification is temporarily unavailable. Please try again in a moment.');
        } else if (result.error === 'daily_limit_reached') {
          setSubmissionError('The contact form has reached today’s submission limit. Please email me directly instead.');
        } else {
          setSubmissionError('Your message could not be sent. Please try again in a moment or email me directly.');
        }
        return;
      }

      form.reset();
      setSubmissionState('success');
    } catch {
      setSubmissionState('error');
      setSubmissionError('I could not confirm the result. Please do not resubmit yet; email me directly so I can avoid receiving a duplicate.');
    } finally {
      setTurnstileToken('');
      turnstileRef.current?.reset();
      submissionInFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

const contactDetails = (
  <div className="space-y-6">
    <div className="flex items-start gap-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-white">
        <Phone className="h-4 w-4" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-white">Call Us</h3>
        <a href="tel:09478294412" className="mt-1 block text-sm text-gray-400 transition-colors hover:text-white">
          +63 947 829 4412
        </a>
      </div>
    </div>

    <div className="flex items-start gap-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-white">
        <Mail className="h-4 w-4" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-white">Email Us</h3>
        <a href="mailto:villanuevajohn519@gmail.com" className="mt-1 block break-all text-sm text-gray-400 transition-colors hover:text-white">
          villanuevajohn519@gmail.com
        </a>
      </div>
    </div>

    <div className="flex items-start gap-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-white">
        <MapPin className="h-4 w-4" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-white">Location</h3>
        <p className="mt-1 text-sm text-gray-400">
          Cabadbaran City, Agusan del Norte, Philippines
        </p>
      </div>
    </div>
  </div>
);

const socialLinks = (
  <div>
    <p className="mb-4 text-sm font-medium text-gray-400">Find me on</p>
    <div className="flex gap-3">
      <a
        href="https://www.facebook.com/AZHLEEH"
        target="_blank"
        rel="noopener noreferrer"
        className="site-icon-button"
        aria-label="Facebook"
      >
        <Facebook className="h-5 w-5" />
      </a>
      <a
        href="https://www.instagram.com/ashvnue/"
        target="_blank"
        rel="noopener noreferrer"
        className="site-icon-button"
        aria-label="Instagram"
      >
        <Instagram className="h-5 w-5" />
      </a>
    </div>
  </div>
);

  return (
 <section
      id="contact" 
      ref={contactRef}
      className={`content-section scroll-mt-24 transition-opacity duration-700 ${
        visible ? 'animate-fade-in' : 'animate-fade-out'
      }`}
    >
      <div className="site-container">
        <div className="grid items-start gap-12 min-[960px]:grid-cols-[0.9fr_1.1fr] min-[960px]:items-center min-[960px]:gap-20">
          <div className="hidden min-[960px]:block space-y-10 pt-1">
            {contactDetails}
            {socialLinks}
          </div>

          <div className="space-y-8 pt-1">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs">
                <span className="text-gray-300">Get in touch</span>
              </div>
              <h2 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-white md:text-5xl">
                Ready to start a conversation?
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-gray-400">
                Have a project in mind or want to collaborate? I'd love to hear from you!
              </p>
            </div>

            <div className="min-[960px]:hidden space-y-10">
              {contactDetails}
              {socialLinks}
            </div>

            <form onSubmit={handleSubmit} aria-busy={isSubmitting} className="space-y-5">
              <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor="website">Leave this field empty</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              {submissionState === 'success' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="contact-form-success rounded-md border border-green-400/40 bg-green-900/30 p-4 text-green-300"
                >
                  Thanks for your message! I will get back to you as soon as possible.
                </div>
              )}
              {submissionState === 'error' && (
                <div role="alert" className="contact-form-error rounded-md border border-red-400/40 bg-red-900/20 p-4 text-red-300">
                  {submissionError}
                </div>
              )}
              <div ref={verificationRef} className="min-h-[65px] space-y-2">
                {turnstileSiteKey ? (
                  verificationVisible ? <TurnstileWidget
                    ref={turnstileRef}
                    siteKey={turnstileSiteKey}
                    theme={lightsOn ? 'light' : 'dark'}
                    onToken={(token) => {
                      setTurnstileToken(token);
                      if (token) setVerificationError('');
                    }}
                    onError={(reason) => {
                      setTurnstileToken('');
                      setVerificationError(reason === 'expired'
                        ? 'The security check expired. Please verify again.'
                        : 'The security check could not load. Please retry shortly.');
                    }}
                  /> : <div aria-hidden="true" className="min-h-[65px]" />
                ) : (
                  <p className="text-sm text-gray-400">Security verification is temporarily unavailable.</p>
                )}
                {verificationError && <p role="status" className="text-sm text-amber-300">{verificationError}</p>}
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-300">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    maxLength={100}
                    autoComplete="name"
                    className="w-full rounded-md border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition-colors focus:border-white/50 focus:ring-2 focus:ring-white/10"
                    placeholder="Your name"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-medium text-gray-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    maxLength={254}
                    autoComplete="email"
                    className="w-full rounded-md border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition-colors focus:border-white/50 focus:ring-2 focus:ring-white/10"
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="mb-2 block text-sm font-medium text-gray-300">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  maxLength={160}
                  className="w-full rounded-md border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition-colors focus:border-white/50 focus:ring-2 focus:ring-white/10"
                  placeholder="What would you like to discuss?"
                  required
                />
              </div>

              <div>
                <label htmlFor="message" className="mb-2 block text-sm font-medium text-gray-300">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={6}
                  minLength={10}
                  maxLength={5000}
                  className="w-full resize-y rounded-md border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition-colors focus:border-white/50 focus:ring-2 focus:ring-white/10"
                  placeholder="Tell me a little about your project..."
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !turnstileSiteKey || !turnstileToken}
                className="site-button site-button-primary h-12 px-6"
              >
                {isSubmitting ? 'Sending…' : 'Send Message'}
                {!isSubmitting && <ArrowUpRight className="h-4 w-4" />}
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
<footer className="py-6 mt-16 flex justify-center">
  <div className="w-full mx-auto bg-white/10 border border-white/20 rounded-xl text-center text-gray-300 shadow-lg transition-all duration-300 hover:border-white/30">
    <span className="block py-4 px-6 text-sm md:text-base font-medium">
      © {new Date().getFullYear()} John Ashley Villanueva. All Rights Reserved.
    </span>
  </div>
</footer>
      </div>
    </section>
  );
};

export default ContactMe;
