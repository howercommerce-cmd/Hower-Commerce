import { useState, useEffect, useCallback, type FormEvent } from 'react';
import {
  X,
  LogOut,
  Bookmark,
  MessageSquare,
  User as UserIcon,
  ShieldCheck,
  Trash2,
  Plus,
  Loader2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Eye,
  EyeOff,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchMyInquiries,
  fetchAllInquiriesAdmin,
  updateInquiryAdmin,
  deleteInquiryAdmin,
  addClientNoteToInquiry,
  cancelClientInquiry,
  updateUserProfile,
  fetchPortfolioItems,
  createPortfolioItem,
  deletePortfolioItem,
  ADMIN_EMAIL,
  LIMITS,
  type InquiryRecord,
  type InquiryStatus,
  type PortfolioItemRecord,
} from '../lib/firebase';
import { BRAND, PORTFOLIO_CATEGORIES } from '../data/content';

interface PortalDrawerProps {
  open: boolean;
  onClose: () => void;
  mode?: 'client' | 'admin';
  inquiryRefreshKey: number;
  onRequestConsultation: (service?: string) => void;
  onPortfolioUpdated: () => void;
}

type TabKey = 'inquiries' | 'saved' | 'profile' | 'admin-inquiries' | 'admin-portfolio';

const STATUS_LABEL: Record<InquiryStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  contacted: 'Contacted',
  closed: 'Closed',
  cancelled: 'Cancelled',
};

const STATUS_STYLE: Record<InquiryStatus, string> = {
  new: 'text-[#2052B5] bg-[#F2F6FD]',
  in_review: 'text-[#92400E] bg-[#FEF3C7]',
  contacted: 'text-[#065F46] bg-[#D1FAE5]',
  closed: 'text-[#334155] bg-[#F1F5F9]',
  cancelled: 'text-[#991B1B] bg-[#FEE2E2]',
};

const PORTFOLIO_CATEGORY_OPTIONS = PORTFOLIO_CATEGORIES.filter(
  (c): c is PortfolioItemRecord['category'] => c !== 'All'
);

export function PortalDrawer({
  open,
  onClose,
  mode = 'client',
  inquiryRefreshKey,
  onRequestConsultation,
  onPortfolioUpdated,
}: PortalDrawerProps) {
  const {
    user,
    profile,
    isAdmin,
    savedPackages,
    authLoading,
    authError,
    signInWithGoogle,
    signInAdminWithEmail,
    logout,
    refreshProfile,
    toggleSavedPackage,
    clearAuthError,
  } = useAuth();

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminDeniedMessage, setAdminDeniedMessage] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>('inquiries');
  const [myInquiries, setMyInquiries] = useState<InquiryRecord[]>([]);
  const [adminInquiries, setAdminInquiries] = useState<InquiryRecord[]>([]);
  const [adminPortfolio, setAdminPortfolio] = useState<PortfolioItemRecord[]>([]);
  const [adminFilter, setAdminFilter] = useState<InquiryStatus | 'all'>('all');
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Client note draft map
  const [clientNoteDrafts, setClientNoteDrafts] = useState<Record<string, string>>({});
  // Admin update draft map
  const [adminStatusDrafts, setAdminStatusDrafts] = useState<Record<string, InquiryStatus>>({});
  const [adminNoteDrafts, setAdminNoteDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // Profile form state
  const [profileName, setProfileName] = useState('');
  const [profileCompany, setProfileCompany] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // New portfolio item form state
  const [pfTitle, setPfTitle] = useState('');
  const [pfCategory, setPfCategory] =
    useState<PortfolioItemRecord['category']>('Shopify Development');
  const [pfDesc, setPfDesc] = useState('');
  const [pfDeliverables, setPfDeliverables] = useState('');
  const [pfIsSample, setPfIsSample] = useState(false);
  const [creatingPf, setCreatingPf] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    setProfileName(profile?.displayName || user?.displayName || '');
    setProfileCompany(profile?.companyName || '');
    setProfilePhone(profile?.phone || '');
  }, [profile, user]);

  useEffect(() => {
    if (!open) return;
    setAdminDeniedMessage(null);
    if (mode === 'admin' && isAdmin) {
      setActiveTab('admin-inquiries');
    } else if (mode === 'client') {
      setActiveTab('inquiries');
    }
  }, [open, mode, isAdmin]);

  const loadPortalData = useCallback(async () => {
    if (!user || !open) return;
    setLoadingData(true);
    setFeedback(null);
    try {
      const mine = await fetchMyInquiries(user.uid);
      setMyInquiries(mine);
      const nextNotes: Record<string, string> = {};
      mine.forEach((inq) => {
        nextNotes[inq.id] = inq.clientNote || '';
      });
      setClientNoteDrafts(nextNotes);

      if (isAdmin) {
        const [allInq, allPf] = await Promise.all([
          fetchAllInquiriesAdmin(),
          fetchPortfolioItems(),
        ]);
        setAdminInquiries(allInq);
        setAdminPortfolio(allPf);

        const sMap: Record<string, InquiryStatus> = {};
        const nMap: Record<string, string> = {};
        allInq.forEach((inq) => {
          sMap[inq.id] = inq.status;
          nMap[inq.id] = inq.adminNote || '';
        });
        setAdminStatusDrafts(sMap);
        setAdminNoteDrafts(nMap);
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Unable to load portal data. Please verify your email and try again.',
      });
    } finally {
      setLoadingData(false);
    }
  }, [user, isAdmin, open]);

  useEffect(() => {
    void loadPortalData();
  }, [loadPortalData, inquiryRefreshKey]);

  if (!open) return null;

  const formatDate = (ts?: { toDate?: () => Date }) => {
    if (!ts || typeof ts.toDate !== 'function') return 'Just now';
    return ts.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleSaveClientNote = async (inq: InquiryRecord) => {
    const note = (clientNoteDrafts[inq.id] || '').trim();
    if (note.length > LIMITS.CLIENT_NOTE_MAX) {
      setFeedback({ type: 'error', text: `Note must be under ${LIMITS.CLIENT_NOTE_MAX} characters.` });
      return;
    }
    setBusyId(inq.id);
    setFeedback(null);
    try {
      await addClientNoteToInquiry(inq.id, note);
      setMyInquiries((prev) =>
        prev.map((item) => (item.id === inq.id ? { ...item, clientNote: note } : item))
      );
      setFeedback({ type: 'success', text: 'Follow-up note saved.' });
    } catch {
      setFeedback({ type: 'error', text: 'Could not save note.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelInquiry = async (inq: InquiryRecord) => {
    setBusyId(inq.id);
    setFeedback(null);
    try {
      await cancelClientInquiry(inq.id);
      setMyInquiries((prev) =>
        prev.map((item) => (item.id === inq.id ? { ...item, status: 'cancelled' } : item))
      );
      setFeedback({ type: 'success', text: 'Inquiry marked as cancelled.' });
    } catch {
      setFeedback({ type: 'error', text: 'Could not cancel this inquiry.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleAdminUpdate = async (inq: InquiryRecord) => {
    const nextStatus = adminStatusDrafts[inq.id] || inq.status;
    const nextNote = (adminNoteDrafts[inq.id] || '').trim();
    setBusyId(inq.id);
    setFeedback(null);
    try {
      await updateInquiryAdmin(inq.id, nextStatus, nextNote);
      setAdminInquiries((prev) =>
        prev.map((item) =>
          item.id === inq.id ? { ...item, status: nextStatus, adminNote: nextNote } : item
        )
      );
      setFeedback({ type: 'success', text: `Updated ${inq.fullName}'s inquiry.` });
    } catch {
      setFeedback({ type: 'error', text: 'Unable to update inquiry.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleAdminDeleteInquiry = async (inquiryId: string) => {
    setBusyId(inquiryId);
    setFeedback(null);
    try {
      await deleteInquiryAdmin(inquiryId);
      setAdminInquiries((prev) => prev.filter((item) => item.id !== inquiryId));
      setFeedback({ type: 'success', text: 'Inquiry removed.' });
    } catch {
      setFeedback({ type: 'error', text: 'Unable to delete inquiry.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (profileName.trim().length < 1) {
      setFeedback({ type: 'error', text: 'Display name is required.' });
      return;
    }
    setSavingProfile(true);
    setFeedback(null);
    try {
      await updateUserProfile(user.uid, {
        displayName: profileName,
        companyName: profileCompany,
        phone: profilePhone,
      });
      await refreshProfile();
      setFeedback({ type: 'success', text: 'Profile updated.' });
    } catch {
      setFeedback({ type: 'error', text: 'Could not update profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreatePortfolio = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    if (pfTitle.trim().length < 3 || pfDesc.trim().length < 10) {
      setFeedback({
        type: 'error',
        text: 'Please provide a title (3+ chars) and description (10+ chars).',
      });
      return;
    }
    setCreatingPf(true);
    setFeedback(null);
    try {
      await createPortfolioItem(user.uid, {
        title: pfTitle,
        category: pfCategory,
        description: pfDesc,
        deliverables: pfDeliverables || undefined,
        isSample: pfIsSample,
      });
      setPfTitle('');
      setPfDesc('');
      setPfDeliverables('');
      setPfIsSample(false);
      const updated = await fetchPortfolioItems();
      setAdminPortfolio(updated);
      onPortfolioUpdated();
      setFeedback({ type: 'success', text: 'Portfolio project published.' });
    } catch {
      setFeedback({ type: 'error', text: 'Unable to publish portfolio project.' });
    } finally {
      setCreatingPf(false);
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    setBusyId(id);
    setFeedback(null);
    try {
      await deletePortfolioItem(id);
      setAdminPortfolio((prev) => prev.filter((item) => item.id !== id));
      onPortfolioUpdated();
      setFeedback({ type: 'success', text: 'Portfolio project removed.' });
    } catch {
      setFeedback({ type: 'error', text: 'Unable to delete portfolio project.' });
    } finally {
      setBusyId(null);
    }
  };

  const filteredAdminInquiries =
    adminFilter === 'all'
      ? adminInquiries
      : adminInquiries.filter((inq) => inq.status === adminFilter);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#10234F]/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Hower Commerce Client Portal"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#10234F]/10 flex items-center justify-between gap-4 bg-[#F2F6FD]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#10234F]">
              {mode === 'admin'
                ? 'Admin Portal'
                : user
                  ? isAdmin
                    ? 'Admin & Client Portal'
                    : 'Client Portal'
                  : 'Hower Commerce Portal'}
            </h2>
            <p className="text-xs text-[#14213D]/70 mt-0.5">
              {mode === 'admin'
                ? isAdmin
                  ? `${user?.email} · Authorized Agency Admin`
                  : `Restricted to ${ADMIN_EMAIL} only`
                : user
                  ? `${user.email}${isAdmin ? ' · Agency Admin' : ''}`
                  : 'Sign in with Google to track inquiries and saved packages.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#10234F] hover:bg-white transition-colors cursor-pointer"
            aria-label="Close portal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {mode === 'admin' && !isAdmin ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 flex flex-col items-center justify-center">
            <div className="w-full max-w-sm">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-14 h-14 rounded-2xl bg-[#10234F] text-white flex items-center justify-center shadow-sm mb-4">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#10234F]">
                  Admin Access Only
                </h3>
                <p className="text-xs sm:text-sm text-[#14213D]/70 mt-1.5 leading-relaxed">
                  Only the authorized administrator account (<strong className="text-[#10234F]">{ADMIN_EMAIL}</strong>) can open the Admin Portal.
                </p>
              </div>

              {user && !isAdmin && (
                <div className="mb-5 rounded-xl bg-[#FEF2F2] border border-[#EF4444]/30 p-3.5 text-xs text-[#991B1B] space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>
                      Signed in as <strong>{user.email}</strong>. This account is not authorized for
                      the Admin Portal.
                      {user.email?.toLowerCase() === ADMIN_EMAIL && !user.emailVerified
                        ? ' Please verify your email address first.'
                        : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#EF4444]/30 text-[#991B1B] font-semibold hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign out &amp; switch account
                  </button>
                </div>
              )}

              {(authError || adminDeniedMessage) && (
                <div className="mb-5 rounded-xl bg-[#FEF2F2] border border-[#EF4444]/30 p-3.5 text-xs text-[#991B1B] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p>{adminDeniedMessage || authError}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setAdminDeniedMessage(null);
                        clearAuthError();
                      }}
                      className="underline font-semibold mt-1 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              <form
                onSubmit={async (e: FormEvent) => {
                  e.preventDefault();
                  setAdminDeniedMessage(null);
                  clearAuthError();
                  const normalized = adminEmail.trim().toLowerCase();
                  if (normalized !== ADMIN_EMAIL) {
                    setAdminDeniedMessage(
                      `Access denied. Only ${ADMIN_EMAIL} can open the Admin Portal.`
                    );
                    return;
                  }
                  const loggedIn = await signInAdminWithEmail(normalized, adminPassword);
                  if (loggedIn) {
                    setAdminPassword('');
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-[#10234F] mb-1.5"
                  >
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="Enter admin email"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#10234F]/20 bg-white text-sm text-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#2052B5]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-[#10234F] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showAdminPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-[#10234F]/20 bg-white text-sm text-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#2052B5]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword((prev) => !prev)}
                      aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#14213D]/50 hover:text-[#10234F] cursor-pointer"
                    >
                      {showAdminPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#10234F] hover:bg-[#2052B5] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                >
                  {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Sign In to Admin Portal</span>
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="flex-1 h-px bg-[#10234F]/10" />
                <span className="text-[11px] font-medium text-[#14213D]/50 uppercase tracking-wide">
                  or
                </span>
                <div className="flex-1 h-px bg-[#10234F]/10" />
              </div>

              <button
                type="button"
                disabled={authLoading}
                onClick={async () => {
                  setAdminDeniedMessage(null);
                  const loggedIn = await signInWithGoogle();
                  if (
                    loggedIn &&
                    (loggedIn.email?.toLowerCase() !== ADMIN_EMAIL || !loggedIn.emailVerified)
                  ) {
                    setAdminDeniedMessage(
                      `Access denied. ${loggedIn.email || 'This account'} is not authorized for the Admin Portal.`
                    );
                    await logout();
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-lg bg-white hover:bg-[#F2F6FD] border border-[#10234F]/18 text-[#10234F] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Continue with Admin Google Account</span>
              </button>
            </div>
          </div>
        ) : !user ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 flex flex-col items-center justify-center text-center">
            <img
              src={BRAND.assets.logo}
              alt="Hower Commerce"
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-2xl object-cover border border-[#10234F]/10 shadow-sm mb-6"
            />
            <h3 className="font-display text-2xl font-bold text-[#10234F] mb-2">
              Your Growth Workspace
            </h3>
            <p className="text-sm text-[#14213D]/75 max-w-sm leading-relaxed mb-7">
              Sign in securely with Google to submit and track consultation requests, save social
              media packages, and stay updated with the Hower Commerce team.
            </p>

            {authError && (
              <div className="mb-5 w-full max-w-sm rounded-xl bg-[#FEF2F2] border border-[#EF4444]/30 p-3.5 text-xs text-[#991B1B] flex items-start gap-2 text-left">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p>{authError}</p>
                  <button
                    type="button"
                    onClick={clearAuthError}
                    className="underline font-semibold mt-1 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={authLoading}
              className="inline-flex items-center justify-center gap-3 px-6 py-3 rounded-lg bg-[#2052B5] hover:bg-[#184296] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Continue with Google</span>
            </button>

            <a
              href={BRAND.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 text-xs font-semibold text-[#15803D] hover:underline inline-flex items-center gap-1"
            >
              Or message us directly on WhatsApp ({BRAND.whatsappDisplay})
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-4 sm:px-6 pt-3 border-b border-[#10234F]/10 flex items-center gap-1 overflow-x-auto bg-white">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('inquiries');
                  setFeedback(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'inquiries'
                    ? 'border-[#2052B5] text-[#2052B5]'
                    : 'border-transparent text-[#14213D]/65 hover:text-[#10234F]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                My Inquiries ({myInquiries.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('saved');
                  setFeedback(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'saved'
                    ? 'border-[#2052B5] text-[#2052B5]'
                    : 'border-transparent text-[#14213D]/65 hover:text-[#10234F]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                Saved ({savedPackages.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('profile');
                  setFeedback(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'profile'
                    ? 'border-[#2052B5] text-[#2052B5]'
                    : 'border-transparent text-[#14213D]/65 hover:text-[#10234F]'
                }`}
              >
                <UserIcon className="w-3.5 h-3.5" />
                Profile
              </button>

              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('admin-inquiries');
                      setFeedback(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'admin-inquiries'
                        ? 'border-[#10234F] text-[#10234F]'
                        : 'border-transparent text-[#14213D]/65 hover:text-[#10234F]'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    All Leads ({adminInquiries.length})
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('admin-portfolio');
                      setFeedback(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'admin-portfolio'
                        ? 'border-[#10234F] text-[#10234F]'
                        : 'border-transparent text-[#14213D]/65 hover:text-[#10234F]'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    Portfolio ({adminPortfolio.length})
                  </button>
                </>
              )}
            </div>

            {/* Feedback Banner */}
            {feedback && (
              <div
                className={`mx-6 mt-4 rounded-lg px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'bg-[#ECFDF5] text-[#065F46] border border-[#10B981]/25'
                    : 'bg-[#FEF2F2] text-[#991B1B] border border-[#EF4444]/25'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {loadingData ? (
                <div className="py-16 flex flex-col items-center justify-center text-[#14213D]/60 gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-[#2052B5]" />
                  <span className="text-sm">Loading your data...</span>
                </div>
              ) : activeTab === 'inquiries' ? (
                <div className="space-y-4">
                  {myInquiries.length === 0 ? (
                    <div className="rounded-xl border border-[#10234F]/10 bg-[#F2F6FD] p-8 text-center">
                      <p className="font-display text-lg font-semibold text-[#10234F] mb-1">
                        No inquiries submitted yet
                      </p>
                      <p className="text-sm text-[#14213D]/70 mb-5">
                        Request your free consultation and track progress right here.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onRequestConsultation('Free Consultation & Profile Audit');
                        }}
                        className="px-4 py-2 rounded-lg bg-[#2052B5] text-white text-sm font-semibold cursor-pointer"
                      >
                        Request Free Consultation
                      </button>
                    </div>
                  ) : (
                    myInquiries.map((inq) => {
                      const canEdit =
                        inq.status === 'new' ||
                        inq.status === 'in_review' ||
                        inq.status === 'contacted';
                      const canCancel = inq.status === 'new' || inq.status === 'in_review';
                      return (
                        <div
                          key={inq.id}
                          className="rounded-xl border border-[#10234F]/10 p-4 space-y-3 bg-white"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-xs text-[#14213D]/55 tabular-nums">
                                {formatDate(inq.createdAt)} · {inq.businessName}
                              </p>
                              <h4 className="font-display text-base font-bold text-[#10234F]">
                                {inq.service}
                              </h4>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[inq.status]}`}
                            >
                              {STATUS_LABEL[inq.status]}
                            </span>
                          </div>

                          <p className="text-sm text-[#14213D]/80 leading-relaxed">{inq.message}</p>

                          {inq.adminNote && (
                            <div className="rounded-lg bg-[#F2F6FD] p-3 text-xs text-[#10234F]">
                              <span className="font-semibold">Team Response: </span>
                              {inq.adminNote}
                            </div>
                          )}

                          {canEdit && (
                            <div className="pt-2 border-t border-[#10234F]/8 space-y-2">
                              <label className="block text-xs font-medium text-[#14213D]/70">
                                Follow-up Note
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  maxLength={LIMITS.CLIENT_NOTE_MAX}
                                  value={clientNoteDrafts[inq.id] ?? ''}
                                  onChange={(e) =>
                                    setClientNoteDrafts((prev) => ({
                                      ...prev,
                                      [inq.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Add extra detail or preferred call time..."
                                  className="flex-1 px-3 py-1.5 rounded-lg border border-[#10234F]/15 text-xs focus:outline-none focus:border-[#2052B5]"
                                />
                                <button
                                  type="button"
                                  onClick={() => void handleSaveClientNote(inq)}
                                  disabled={busyId === inq.id}
                                  className="px-3 py-1.5 rounded-lg bg-[#10234F] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          )}

                          {canCancel && (
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => void handleCancelInquiry(inq)}
                                disabled={busyId === inq.id}
                                className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                              >
                                Cancel Inquiry
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              ) : activeTab === 'saved' ? (
                <div className="space-y-3">
                  {savedPackages.length === 0 ? (
                    <div className="rounded-xl border border-[#10234F]/10 bg-[#F2F6FD] p-8 text-center">
                      <p className="font-display text-lg font-semibold text-[#10234F] mb-1">
                        No saved items yet
                      </p>
                      <p className="text-sm text-[#14213D]/70">
                        Use the bookmark icon on any service or pricing package to save it here.
                      </p>
                    </div>
                  ) : (
                    savedPackages.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#10234F]/10 p-4 flex items-center justify-between gap-4 bg-white"
                      >
                        <div>
                          <p className="text-xs font-medium text-[#2052B5] capitalize">
                            {item.category}
                          </p>
                          <p className="font-display text-base font-bold text-[#10234F]">
                            {item.title}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onRequestConsultation(item.title);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#2052B5] text-white text-xs font-semibold cursor-pointer"
                          >
                            Inquire
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void toggleSavedPackage({
                                itemId: item.itemId,
                                title: item.title,
                                category: item.category,
                                priceLabel: item.priceLabel,
                              })
                            }
                            className="p-1.5 rounded-lg text-[#14213D]/45 hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors cursor-pointer"
                            aria-label={`Remove ${item.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : activeTab === 'profile' ? (
                <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-[#10234F] mb-1.5">
                      Email (verified)
                    </label>
                    <input
                      type="email"
                      value={user.email || ''}
                      disabled
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#10234F]/12 bg-[#F2F6FD] text-sm text-[#14213D]/70"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#10234F] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.DISPLAY_NAME_MAX}
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#10234F]/18 text-sm focus:outline-none focus:border-[#2052B5]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#10234F] mb-1.5">
                      Business / Company Name
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={profileCompany}
                      onChange={(e) => setProfileCompany(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#10234F]/18 text-sm focus:outline-none focus:border-[#2052B5]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#10234F] mb-1.5">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      maxLength={LIMITS.PHONE_MAX}
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#10234F]/18 text-sm focus:outline-none focus:border-[#2052B5]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-5 py-2.5 rounded-lg bg-[#2052B5] hover:bg-[#184296] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {savingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </form>
              ) : activeTab === 'admin-inquiries' && isAdmin ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {(['all', 'new', 'in_review', 'contacted', 'closed', 'cancelled'] as const).map(
                      (statusKey) => (
                        <button
                          key={statusKey}
                          type="button"
                          onClick={() => setAdminFilter(statusKey)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            adminFilter === statusKey
                              ? 'bg-[#10234F] text-white'
                              : 'bg-[#F2F6FD] text-[#14213D]/75 hover:bg-[#E4ECFB]'
                          }`}
                        >
                          {statusKey === 'all' ? 'All' : STATUS_LABEL[statusKey]}
                        </button>
                      )
                    )}
                  </div>

                  {filteredAdminInquiries.length === 0 ? (
                    <p className="text-sm text-[#14213D]/65 py-8 text-center">
                      No inquiries match this filter.
                    </p>
                  ) : (
                    filteredAdminInquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="rounded-xl border border-[#10234F]/12 p-4 space-y-3 bg-white"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-base font-bold text-[#10234F]">
                              {inq.fullName} · {inq.businessName}
                            </p>
                            <p className="text-xs text-[#14213D]/65">
                              {inq.email} · {inq.phone} · {formatDate(inq.createdAt)}
                            </p>
                            <p className="text-xs font-semibold text-[#2052B5] mt-1">
                              {inq.service}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleAdminDeleteInquiry(inq.id)}
                            disabled={busyId === inq.id}
                            className="p-1.5 rounded-lg text-[#14213D]/40 hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                            aria-label="Delete inquiry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-sm text-[#14213D]/80 leading-relaxed">{inq.message}</p>

                        {inq.clientNote && (
                          <p className="text-xs bg-[#FEF9C3]/60 text-[#713F12] rounded-lg px-3 py-2">
                            <span className="font-semibold">Client follow-up: </span>
                            {inq.clientNote}
                          </p>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#10234F]/8">
                          <select
                            value={adminStatusDrafts[inq.id] || inq.status}
                            onChange={(e) =>
                              setAdminStatusDrafts((prev) => ({
                                ...prev,
                                [inq.id]: e.target.value as InquiryStatus,
                              }))
                            }
                            className="px-2.5 py-2 rounded-lg border border-[#10234F]/15 text-xs bg-white"
                          >
                            {Object.entries(STATUS_LABEL).map(([val, label]) => (
                              <option key={val} value={val}>
                                {label}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            maxLength={LIMITS.ADMIN_NOTE_MAX}
                            value={adminNoteDrafts[inq.id] ?? ''}
                            onChange={(e) =>
                              setAdminNoteDrafts((prev) => ({
                                ...prev,
                                [inq.id]: e.target.value,
                              }))
                            }
                            placeholder="Response note visible to client..."
                            className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#10234F]/15 text-xs"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <a
                            href={`https://wa.me/${inq.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${inq.fullName}, this is Hower Commerce regarding your inquiry for ${inq.service}.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-[#15803D] hover:underline inline-flex items-center gap-1"
                          >
                            Reply on WhatsApp
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => void handleAdminUpdate(inq)}
                            disabled={busyId === inq.id}
                            className="px-4 py-1.5 rounded-lg bg-[#2052B5] hover:bg-[#184296] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                          >
                            Save Update
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : activeTab === 'admin-portfolio' && isAdmin ? (
                <div className="space-y-6">
                  <form
                    onSubmit={handleCreatePortfolio}
                    className="rounded-xl bg-[#F2F6FD] border border-[#10234F]/10 p-4 space-y-3"
                  >
                    <h4 className="font-display text-base font-bold text-[#10234F] flex items-center gap-2">
                      <Plus className="w-4 h-4 text-[#2052B5]" />
                      Add Portfolio Project
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        maxLength={LIMITS.PORTFOLIO_TITLE_MAX}
                        value={pfTitle}
                        onChange={(e) => setPfTitle(e.target.value)}
                        placeholder="Project title"
                        className="px-3 py-2 rounded-lg border border-[#10234F]/15 bg-white text-sm"
                      />
                      <select
                        value={pfCategory}
                        onChange={(e) =>
                          setPfCategory(e.target.value as PortfolioItemRecord['category'])
                        }
                        className="px-3 py-2 rounded-lg border border-[#10234F]/15 bg-white text-sm"
                      >
                        {PORTFOLIO_CATEGORY_OPTIONS.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      required
                      maxLength={LIMITS.PORTFOLIO_DESC_MAX}
                      value={pfDesc}
                      onChange={(e) => setPfDesc(e.target.value)}
                      placeholder="Concise project description (min 10 characters)"
                      className="w-full px-3 py-2 rounded-lg border border-[#10234F]/15 bg-white text-sm"
                    />
                    <input
                      type="text"
                      maxLength={LIMITS.PORTFOLIO_DELIV_MAX}
                      value={pfDeliverables}
                      onChange={(e) => setPfDeliverables(e.target.value)}
                      placeholder="Deliverables (e.g., Shopify Theme · Meta Ads · SEO)"
                      className="w-full px-3 py-2 rounded-lg border border-[#10234F]/15 bg-white text-sm"
                    />
                    <div className="flex items-center justify-between">
                      <label className="inline-flex items-center gap-2 text-xs text-[#14213D]/80 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pfIsSample}
                          onChange={(e) => setPfIsSample(e.target.checked)}
                        />
                        Mark as sample placeholder
                      </label>
                      <button
                        type="submit"
                        disabled={creatingPf}
                        className="px-4 py-2 rounded-lg bg-[#2052B5] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {creatingPf ? 'Publishing...' : 'Publish Project'}
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {adminPortfolio.length === 0 ? (
                      <p className="text-xs text-[#14213D]/65">
                        No custom projects published yet. The public site is currently showing
                        clearly labeled sample placeholder concepts.
                      </p>
                    ) : (
                      adminPortfolio.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-[#10234F]/10 p-4 flex items-start justify-between gap-3 bg-white"
                        >
                          <div>
                            <p className="text-xs font-medium text-[#2052B5]">
                              {item.category}
                              {item.isSample ? ' · Sample' : ''}
                            </p>
                            <p className="font-display text-sm font-bold text-[#10234F]">
                              {item.title}
                            </p>
                            <p className="text-xs text-[#14213D]/70 mt-1">{item.description}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDeletePortfolio(item.id)}
                            disabled={busyId === item.id}
                            className="p-1.5 rounded-lg text-[#14213D]/40 hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                            aria-label={`Delete ${item.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Footer Sign Out */}
            <div className="px-6 py-4 border-t border-[#10234F]/10 bg-[#F2F6FD] flex items-center justify-between">
              <div className="text-xs text-[#14213D]/70 truncate max-w-[65%]">
                Signed in as <strong className="text-[#10234F]">{profile?.displayName || user.displayName}</strong>
              </div>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#10234F] hover:bg-white border border-[#10234F]/12 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
