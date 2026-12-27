import { useState, useEffect, type FormEvent } from 'react';
import {
  Mail,
  Phone,
  Globe,
  MessageCircle,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { BRAND, SERVICE_DROPDOWN_OPTIONS } from '../data/content';
import { useAuth } from '../context/AuthContext';
import { createInquiry, LIMITS } from '../lib/firebase';
import {
  buildSupabaseInquiryPayload,
  saveInquiryToSupabase,
  getPendingSupabaseQueueCount,
  flushPendingSupabaseInquiries,
  isSupabaseConfigured,
} from '../lib/supabase';
import { useReveal } from '../hooks/useReveal';
import { LocationMap } from './LocationMap';

interface ContactProps {
  preselectedService?: string;
  preselectedPackage?: string;
  onInquiryCreated: () => void;
  onOpenPortal: () => void;
}

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  service: string;
  message: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  service?: string;
  message?: string;
}

export function Contact({
  preselectedService,
  preselectedPackage,
  onInquiryCreated,
  onOpenPortal,
}: ContactProps) {
  const { user, profile, signInWithGoogle, authLoading } = useAuth();
  const { ref, visible } = useReveal<HTMLElement>();

  const [form, setForm] = useState<FormState>({
    fullName: '',
    email: '',
    phone: '',
    businessName: '',
    service: SERVICE_DROPDOWN_OPTIONS[9],
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedToPortal, setSavedToPortal] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [retryingQueue, setRetryingQueue] = useState(false);

  useEffect(() => {
    setPendingCount(getPendingSupabaseQueueCount());
  }, []);

  // Sync authenticated profile defaults when empty
  useEffect(() => {
    if (!user && !profile) return;
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || profile?.displayName || user?.displayName || '',
      email: prev.email || profile?.email || user?.email || '',
      phone: prev.phone || profile?.phone || '',
      businessName: prev.businessName || profile?.companyName || '',
    }));
  }, [user, profile]);

  // Apply preselected service or package when user clicks a CTA button
  useEffect(() => {
    if (!preselectedService && !preselectedPackage) return;
    const match = SERVICE_DROPDOWN_OPTIONS.find(
      (opt) =>
        (preselectedPackage && opt.toLowerCase().includes(preselectedPackage.toLowerCase())) ||
        (preselectedService && opt.toLowerCase().includes(preselectedService.toLowerCase()))
    );
    setForm((prev) => ({
      ...prev,
      service: match || preselectedService || prev.service,
      message:
        preselectedPackage && !prev.message
          ? `Hello Hower Commerce, I am interested in the ${preselectedPackage} and would like to schedule my free consultation and profile audit.`
          : prev.message,
    }));
    setSubmitSuccess(null);
    setSubmitError(null);
  }, [preselectedService, preselectedPackage]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    const name = form.fullName.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const business = form.businessName.trim();
    const msg = form.message.trim();

    if (name.length < 2 || name.length > LIMITS.DISPLAY_NAME_MAX) {
      next.fullName = 'Please enter your full name (2–120 characters).';
    }
    if (!LIMITS.EMAIL_REGEX.test(email) || email.length > LIMITS.EMAIL_MAX) {
      next.email = 'Please enter a valid email address.';
    }
    if (phone.length < LIMITS.PHONE_MIN || phone.length > LIMITS.PHONE_MAX) {
      next.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (business.length < 1 || business.length > LIMITS.BUSINESS_NAME_MAX) {
      next.businessName = 'Please enter your business or brand name.';
    }
    if (!form.service || form.service.trim().length < 2) {
      next.service = 'Please select the service you need.';
    }
    if (msg.length < LIMITS.MESSAGE_MIN || msg.length > LIMITS.MESSAGE_MAX) {
      next.message = 'Please share a brief message (at least 10 characters).';
    }
    return next;
  };

  const buildWhatsAppLink = (): string => {
    const lines = [
      'Hello Hower Commerce!',
      form.fullName.trim() ? `Name: ${form.fullName.trim()}` : '',
      form.businessName.trim() ? `Business: ${form.businessName.trim()}` : '',
      form.service ? `Service: ${form.service}` : '',
      form.phone.trim() ? `Phone: ${form.phone.trim()}` : '',
      form.email.trim() ? `Email: ${form.email.trim()}` : '',
      form.message.trim() ? `Message: ${form.message.trim()}` : '',
    ].filter(Boolean);
    return `${BRAND.whatsappUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const submitAllDestinations = async (ownerUid: string | null) => {
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);
    setSavedToPortal(false);

    const supabasePayload = buildSupabaseInquiryPayload({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      businessName: form.businessName,
      service: form.service,
      packagePlan: preselectedPackage || undefined,
      message: form.message,
      firebaseUid: ownerUid,
    });

    const supabasePromise = saveInquiryToSupabase(supabasePayload, true);
    const firestorePromise = ownerUid
      ? createInquiry(ownerUid, {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          businessName: form.businessName,
          service: form.service,
          packagePlan: preselectedPackage || undefined,
          message: form.message,
        })
      : Promise.resolve(null);

    const [supaOutcome, fireOutcome] = await Promise.allSettled([
      supabasePromise,
      firestorePromise,
    ]);

    const supaResult =
      supaOutcome.status === 'fulfilled'
        ? supaOutcome.value
        : { saved: false, queued: true, notConfigured: false, error: 'Supabase request failed.' };
    const fireSaved = fireOutcome.status === 'fulfilled' && Boolean(fireOutcome.value);

    setPendingCount(getPendingSupabaseQueueCount());

    if (fireSaved) {
      setSavedToPortal(true);
      onInquiryCreated();
    }

    if (supaResult.saved || fireSaved) {
      const refShort = supabasePayload.client_ref.slice(0, 8).toUpperCase();
      if (supaResult.saved && fireSaved) {
        setSubmitSuccess(
          `Thank you! Your inquiry (Ref: ${refShort}) has been saved to our database and your Client Portal. Our team will reach out shortly.`
        );
      } else if (supaResult.saved) {
        setSubmitSuccess(
          `Thank you! Your inquiry (Ref: ${refShort}) has been saved. Our team will contact you shortly.`
        );
      } else {
        setSubmitSuccess(
          `Thank you! Your inquiry (Ref: ${refShort}) has been saved to your Client Portal and queued for automatic database sync.`
        );
      }
      setForm((prev) => ({
        ...prev,
        message: '',
      }));
    } else if (supaResult.notConfigured) {
      setSubmitError(
        'Your inquiry has been saved locally in this browser for retry once Supabase keys are configured in Settings → Secrets. You can also send it right now via WhatsApp so our team responds immediately.'
      );
    } else {
      setSubmitError(
        'We could not reach the server right now, so your inquiry is safely queued for automatic retry. You can also tap Talk on WhatsApp for an immediate response.'
      );
    }

    setSubmitting(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    setSubmitSuccess(null);
    setSubmitError(null);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    await submitAllDestinations(user?.uid ?? null);
  };

  const handleRetryQueue = async () => {
    setRetryingQueue(true);
    try {
      const synced = await flushPendingSupabaseInquiries();
      const left = getPendingSupabaseQueueCount();
      setPendingCount(left);
      if (synced > 0) {
        setSubmitSuccess(`${synced} queued ${synced === 1 ? 'inquiry was' : 'inquiries were'} synced successfully.`);
        setSubmitError(null);
      }
    } finally {
      setRetryingQueue(false);
    }
  };

  const handleSignInFromForm = async () => {
    const loggedIn = await signInWithGoogle();
    if (loggedIn) {
      const validationErrors = validate();
      if (Object.keys(validationErrors).length === 0) {
        await submitAllDestinations(loggedIn.uid);
      }
    }
  };

  const updateField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <section
      id="contact"
      ref={ref}
      className={`py-20 md:py-28 bg-[#F2F6FD] reveal-section ${visible ? 'is-visible' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Contact Information Column */}
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-[#2052B5] mb-3">Contact Us</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#10234F] tracking-tight mb-4">
              Let&apos;s Grow Your Business Together!
            </h2>
            <p className="text-base text-[#14213D]/75 leading-relaxed mb-8">
              Ready to take your business to the next level? Contact Hower Commerce today and get
              your free consultation.
            </p>

            <div className="space-y-4 mb-8">
              <a
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-4 rounded-xl bg-white border border-[#10234F]/10 hover:border-[#2052B5]/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#16A34A]/10 text-[#15803D] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#14213D]/60">WhatsApp</p>
                  <p className="text-base font-bold text-[#10234F] group-hover:text-[#2052B5] transition-colors tabular-nums">
                    {BRAND.whatsappDisplay}
                  </p>
                </div>
              </a>

              <a
                href={BRAND.phoneUrl}
                className="flex items-start gap-4 p-4 rounded-xl bg-white border border-[#10234F]/10 hover:border-[#2052B5]/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F2F6FD] text-[#2052B5] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#14213D]/60">Phone Call</p>
                  <p className="text-base font-bold text-[#10234F] group-hover:text-[#2052B5] transition-colors tabular-nums">
                    {BRAND.phoneDisplay}
                  </p>
                </div>
              </a>

              <a
                href={`mailto:${BRAND.email}`}
                className="flex items-start gap-4 p-4 rounded-xl bg-white border border-[#10234F]/10 hover:border-[#2052B5]/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F2F6FD] text-[#2052B5] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#14213D]/60">Email</p>
                  <p className="text-sm font-semibold text-[#10234F] group-hover:text-[#2052B5] transition-colors break-all">
                    {BRAND.email}
                  </p>
                </div>
              </a>

              <a
                href={BRAND.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-4 rounded-xl bg-white border border-[#10234F]/10 hover:border-[#2052B5]/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F2F6FD] text-[#2052B5] flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#14213D]/60">Website</p>
                  <p className="text-sm font-semibold text-[#10234F] group-hover:text-[#2052B5] transition-colors">
                    {BRAND.websiteUrl}
                  </p>
                </div>
              </a>

              <a
                href={BRAND.location.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-4 rounded-xl bg-white border border-[#10234F]/10 hover:border-[#2052B5]/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F2F6FD] text-[#2052B5] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#14213D]/60">Office Location</p>
                  <p className="text-sm font-semibold text-[#10234F] group-hover:text-[#2052B5] transition-colors inline-flex items-center gap-1">
                    Hower Commerce on Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </p>
                </div>
              </a>
            </div>

            {/* Social Media */}
            <div className="pt-5 border-t border-[#10234F]/10">
              <p className="text-xs font-semibold text-[#10234F] mb-3">Connect on Social Media</p>
              <div className="flex flex-wrap gap-3 text-sm">
                <a
                  href={BRAND.socials.facebook.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#10234F]/10 text-[#10234F] hover:border-[#2052B5] hover:text-[#2052B5] transition-colors"
                >
                  <span>Facebook: {BRAND.socials.facebook.label}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={BRAND.socials.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#10234F]/10 text-[#10234F] hover:border-[#2052B5] hover:text-[#2052B5] transition-colors"
                >
                  <span>Instagram: {BRAND.socials.instagram.label}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={BRAND.socials.tiktok.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#10234F]/10 text-[#10234F] hover:border-[#2052B5] hover:text-[#2052B5] transition-colors"
                >
                  <span>TikTok: {BRAND.socials.tiktok.label}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-white rounded-2xl border border-[#10234F]/10 p-6 sm:p-8 shadow-sm"
            >
              <h3 className="font-display text-2xl font-bold text-[#10234F] mb-1.5">
                Request Your Free Consultation
              </h3>
              <p className="text-sm text-[#14213D]/70 mb-6">
                Fill out the form below to save and track your request in your Hower Commerce client
                portal, or message us directly on WhatsApp.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="block text-sm font-medium text-[#10234F] mb-1.5"
                  >
                    Full Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="contact-fullName"
                    type="text"
                    required
                    maxLength={LIMITS.DISPLAY_NAME_MAX}
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Your full name"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#14213D] bg-white focus:outline-none focus:ring-2 focus:ring-[#2052B5]/30 focus:border-[#2052B5] ${
                      errors.fullName ? 'border-[#DC2626]' : 'border-[#10234F]/18'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-[#DC2626]">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-[#10234F] mb-1.5"
                  >
                    Email Address <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={LIMITS.EMAIL_MAX}
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@company.com"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#14213D] bg-white focus:outline-none focus:ring-2 focus:ring-[#2052B5]/30 focus:border-[#2052B5] ${
                      errors.email ? 'border-[#DC2626]' : 'border-[#10234F]/18'
                    }`}
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#DC2626]">{errors.email}</p>}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-medium text-[#10234F] mb-1.5"
                  >
                    Phone Number <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    maxLength={LIMITS.PHONE_MAX}
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="0300-0000000"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#14213D] bg-white focus:outline-none focus:ring-2 focus:ring-[#2052B5]/30 focus:border-[#2052B5] ${
                      errors.phone ? 'border-[#DC2626]' : 'border-[#10234F]/18'
                    }`}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-[#DC2626]">{errors.phone}</p>}
                </div>

                <div>
                  <label
                    htmlFor="contact-business"
                    className="block text-sm font-medium text-[#10234F] mb-1.5"
                  >
                    Business Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="contact-business"
                    type="text"
                    required
                    maxLength={LIMITS.BUSINESS_NAME_MAX}
                    value={form.businessName}
                    onChange={(e) => updateField('businessName', e.target.value)}
                    placeholder="Your company or brand"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#14213D] bg-white focus:outline-none focus:ring-2 focus:ring-[#2052B5]/30 focus:border-[#2052B5] ${
                      errors.businessName ? 'border-[#DC2626]' : 'border-[#10234F]/18'
                    }`}
                  />
                  {errors.businessName && (
                    <p className="mt-1 text-xs text-[#DC2626]">{errors.businessName}</p>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <label
                  htmlFor="contact-service"
                  className="block text-sm font-medium text-[#10234F] mb-1.5"
                >
                  Required Service <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="contact-service"
                  value={form.service}
                  onChange={(e) => updateField('service', e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#14213D] bg-white focus:outline-none focus:ring-2 focus:ring-[#2052B5]/30 focus:border-[#2052B5] ${
                    errors.service ? 'border-[#DC2626]' : 'border-[#10234F]/18'
                  }`}
                >
                  {SERVICE_DROPDOWN_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                  {!SERVICE_DROPDOWN_OPTIONS.includes(
                    form.service as (typeof SERVICE_DROPDOWN_OPTIONS)[number]
                  ) && <option value={form.service}>{form.service}</option>}
                </select>
                {errors.service && <p className="mt-1 text-xs text-[#DC2626]">{errors.service}</p>}
              </div>

              <div className="mb-6">
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-[#10234F] mb-1.5"
                >
                  Your Message <span className="text-[#DC2626]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  maxLength={LIMITS.MESSAGE_MAX}
                  value={form.message}
                  onChange={(e) => updateField('message', e.target.value)}
                  placeholder="Tell us about your business goals, target platforms, or timeline..."
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#14213D] bg-white focus:outline-none focus:ring-2 focus:ring-[#2052B5]/30 focus:border-[#2052B5] resize-y ${
                    errors.message ? 'border-[#DC2626]' : 'border-[#10234F]/18'
                  }`}
                />
                <div className="flex items-center justify-between mt-1">
                  {errors.message ? (
                    <p className="text-xs text-[#DC2626]">{errors.message}</p>
                  ) : (
                    <span className="text-xs text-[#14213D]/50">Minimum 10 characters</span>
                  )}
                  <span className="text-xs text-[#14213D]/50 tabular-nums">
                    {form.message.length}/{LIMITS.MESSAGE_MAX}
                  </span>
                </div>
              </div>

              {/* Pending offline retry indicator */}
              {pendingCount > 0 && isSupabaseConfigured && (
                <div className="mb-5 rounded-xl bg-[#F2F6FD] border border-[#2052B5]/20 p-3.5 flex items-center justify-between gap-3">
                  <p className="text-xs text-[#10234F]">
                    {pendingCount} saved {pendingCount === 1 ? 'inquiry is' : 'inquiries are'} waiting to sync.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleRetryQueue()}
                    disabled={retryingQueue}
                    className="px-3 py-1.5 rounded-lg bg-[#2052B5] text-white text-xs font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {retryingQueue ? 'Syncing...' : 'Sync Now'}
                  </button>
                </div>
              )}

              {/* Success Feedback */}
              {submitSuccess && (
                <div
                  role="status"
                  className="mb-5 rounded-xl bg-[#ECFDF5] border border-[#10B981]/30 p-4 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                  <div className="text-sm text-[#065F46]">
                    <p className="font-semibold mb-1">{submitSuccess}</p>
                    {savedToPortal ? (
                      <button
                        type="button"
                        onClick={onOpenPortal}
                        className="underline font-semibold hover:text-[#047857] cursor-pointer"
                      >
                        View in Client Portal
                      </button>
                    ) : !user ? (
                      <button
                        type="button"
                        onClick={() => void handleSignInFromForm()}
                        disabled={authLoading}
                        className="underline font-semibold hover:text-[#047857] cursor-pointer"
                      >
                        Sign in with Google to track future requests in Client Portal
                      </button>
                    ) : null}
                  </div>
                </div>
              )}

              {/* Error Feedback */}
              {submitError && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl bg-[#FEF2F2] border border-[#EF4444]/30 p-4 flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                  <p className="text-sm text-[#991B1B]">{submitError}</p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={submitting || authLoading}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#2052B5] hover:bg-[#184296] text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>{submitting ? 'Submitting...' : 'Submit Consultation Request'}</span>
                </button>

                <a
                  href={buildWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Talk on WhatsApp</span>
                </a>
              </div>
            </form>
          </div>
        </div>

        <LocationMap />
      </div>
    </section>
  );
}
