import { ArrowUpRight, Mail, Phone, Facebook, Instagram, MapPin } from 'lucide-react';
import { useState, useEffect,useRef } from 'react';
import emailjs from '@emailjs/browser';
const ContactMe = () => {

  const contactRef = useRef(null);
    const [visible, setVisible] = useState(false);
  
    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        },
        { threshold: 0.3 }
      );
  
      if (contactRef.current) {
        observer.observe(contactRef.current);
      }
  
      return () => {
        if (contactRef.current) observer.unobserve(contactRef.current);
      };
    }, []);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Hardcoded EmailJS credentials
  const emailjsConfig = {
    serviceId: 'service_3ibazqz', 
    templateId: 'template_fslgagk',
    publicKey: '4u5cGEMWBlybR2bQr' 
  };

  // Initialize EmailJS
  useEffect(() => {
    emailjs.init(emailjsConfig.publicKey);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // Basic validation
  if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
    setSubmitStatus({
      success: false,
      message: 'Please fill out all fields.'
    });
    return;
  }

  setIsSubmitting(true);
  setSubmitStatus(null);

  try {
    // Debug log
    console.log('Attempting to send with:', {
      serviceId: emailjsConfig.serviceId,
      templateId: emailjsConfig.templateId,
      publicKey: emailjsConfig.publicKey
    });

    // Send main message to yourself
    const mainResponse = await emailjs.send(
      emailjsConfig.serviceId,
      emailjsConfig.templateId,
      {
        from_name: formData.name,
        from_email: formData.email,
        message: formData.message,
        reply_to: formData.email
      }
    );
    console.log('Main message response:', mainResponse);

    // Send auto-reply
    const autoReplyResponse = await emailjs.send(
      emailjsConfig.serviceId,
      'template_cl2yp3i', 
      {
        to_name: formData.name,
        to_email: formData.email
      }
    );
    console.log('Auto-reply response:', autoReplyResponse);

    setSubmitStatus({
      success: true,
      message: 'Message sent successfully! Check your email for confirmation.'
    });
    setFormData({ name: '', email: '', message: '' });

  } catch (error: any) {
    console.error('Full error details:', {
      error: error,
      message: error?.message,
      text: error?.text,
      status: error?.status
    });

    let errorMessage = 'Failed to send message. ';
    if (error?.status === 400) {
      errorMessage += 'Invalid template or service ID.';
    } else if (error?.status === 429) {
      errorMessage += 'Too many requests. Please try again later.';
    } else {
      errorMessage += 'Please try again later.';
    }

    setSubmitStatus({
      success: false,
      message: errorMessage + ' Or contact me directly at villanuevajohn519@gmail.com'
    });
  } finally {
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
        href="https://www.instagram.com/ashzyed/"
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
      className={`py-20 px-4 transition-opacity duration-700 ${
        visible ? 'animate-fade-in' : 'animate-fade-out'
      }`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid items-start gap-12 min-[960px]:grid-cols-[0.9fr_1.1fr] min-[960px]:items-center min-[960px]:gap-20">
          <div className="hidden min-[960px]:block space-y-10 pt-1">
            {contactDetails}
            {socialLinks}
          </div>

          <div className="space-y-8 pt-1">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs">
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

            {submitStatus && (
              <div
                role="status"
                aria-live="polite"
                className={`mb-6 rounded-md border p-4 ${
                  submitStatus.success
                    ? 'border-green-400/40 bg-green-900/30 text-green-300'
                    : 'border-red-400/40 bg-red-900/30 text-red-300'
                }`}
              >
                {submitStatus.message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-300">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    autoComplete="name"
                    className="w-full rounded-md border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition-colors focus:border-white/50 focus:ring-2 focus:ring-white/10"
                    placeholder="Your name"
                    required
                    disabled={isSubmitting}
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
                    value={formData.email}
                    onChange={handleInputChange}
                    autoComplete="email"
                    className="w-full rounded-md border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition-colors focus:border-white/50 focus:ring-2 focus:ring-white/10"
                    placeholder="you@example.com"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="mb-2 block text-sm font-medium text-gray-300">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows={6}
                  className="w-full resize-y rounded-md border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition-colors focus:border-white/50 focus:ring-2 focus:ring-white/10"
                  placeholder="Tell me a little about your project..."
                  required
                  disabled={isSubmitting}
                />
              </div>

              <button
                type="submit"
                className="site-button site-button-primary h-12 px-6"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
                <ArrowUpRight className="h-4 w-4" />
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