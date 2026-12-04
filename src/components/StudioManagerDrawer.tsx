import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Pin,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { SUPABASE_SETUP_SQL } from '../lib/supabase';
import { BuildDraftInput, BuildItem, CATEGORY_LABELS, OWNER_EMAIL, SiteProfile } from '../types/build';
import { BuildEditorForm } from './BuildEditorForm';
import { NexoraLogo } from './NexoraLogo';

export type StudioTab = 'catalog' | 'editor' | 'identity' | 'backup';

interface StudioManagerDrawerProps {
  open: boolean;
  initialTab: StudioTab;
  editingBuild: BuildItem | null;
  onClose: () => void;
  onSelectEditBuild: (build: BuildItem | null) => void;
}

export const StudioManagerDrawer: React.FC<StudioManagerDrawerProps> = ({
  open,
  initialTab,
  editingBuild,
  onClose,
  onSelectEditBuild,
}) => {
  const {
    backendMode,
    supabaseSchemaMissing,
    refreshSupabaseData,
    user,
    isOwner,
    builds,
    profile,
    usingStarterPreview,
    showToast,
    signInWithGoogle,
    signInWithSupabaseEmail,
    signUpWithSupabaseEmail,
    signOut,
    createBuild,
    updateBuild,
    deleteBuild,
    togglePublish,
    toggleFeatured,
    pinToHero,
    reorderBuild,
    clearStarterBuilds,
    restoreStarterBuilds,
    saveProfile,
    exportCatalog,
    importCatalog,
  } = useCatalog();

  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Supabase Email Auth fields (only displayed when connected to Supabase)
  const [supaAuthMode, setSupaAuthMode] = useState<'signin' | 'signup'>('signin');
  const [supaEmail, setSupaEmail] = useState(OWNER_EMAIL);
  const [supaPassword, setSupaPassword] = useState('');
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [copiedOrigin, setCopiedOrigin] = useState(false);

  // Profile form state
  const [profileForm, setProfileForm] = useState<SiteProfile>(profile);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Import state
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [checkingSchema, setCheckingSchema] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setProfileForm(profile);
      setConfirmDeleteId(null);
      setAuthError(null);
      setProfileError(null);
      setImportError(null);
    }
  }, [open, initialTab, profile]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const hasStarterBuilds = builds.some((b) => b.isStarter);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthNotice(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in could not be completed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSupabaseEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    setSigningIn(true);
    try {
      if (supaAuthMode === 'signup') {
        const { needsConfirmation } = await signUpWithSupabaseEmail(supaEmail.trim(), supaPassword);
        if (needsConfirmation) {
          setAuthNotice(
            `Confirmation email sent to ${supaEmail.trim()}. Click the link in your inbox, then sign in.`
          );
          setSupaAuthMode('signin');
        }
      } else {
        await signInWithSupabaseEmail(supaEmail.trim(), supaPassword);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleCopyRedirectUrl = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/`);
      setCopiedOrigin(true);
      showToast('Site URL copied. Paste it in Supabase Authentication → URL Configuration.');
      window.setTimeout(() => setCopiedOrigin(false), 2500);
    } catch {
      showToast(`Copy manually: ${window.location.origin}/`);
    }
  };

  const handleSaveBuild = async (input: BuildDraftInput) => {
    if (editingBuild) {
      await updateBuild(editingBuild.id, input);
    } else {
      await createBuild(input);
    }
    onSelectEditBuild(null);
    setActiveTab('catalog');
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteBuild(id);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setSavingProfile(true);
    try {
      await saveProfile(profileForm);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Could not update site identity.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImporting(true);
    try {
      const text = await file.text();
      await importCatalog(text);
      setActiveTab('catalog');
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Invalid JSON catalog file.');
    } finally {
      setImporting(false);
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setCopiedSql(true);
      showToast('Supabase setup SQL copied to clipboard.');
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      showToast('Copy failed — you can also copy supabase/schema.sql from the project files.');
    }
  };

  const handleVerifySupabaseTables = async () => {
    setCheckingSchema(true);
    try {
      const ok = await refreshSupabaseData();
      if (ok) {
        showToast('Supabase tables connected and ready.');
      } else {
        showToast('Tables not detected yet. Run the SQL in Supabase SQL Editor, then verify again.');
      }
    } finally {
      setCheckingSchema(false);
    }
  };

  const renderSupabaseSetupNotice = () => {
    if (backendMode !== 'supabase' || !supabaseSchemaMissing) return null;
    return (
      <div className="p-4 bg-[#F6F6F6] border border-[#E5E5E5] rounded-none space-y-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#111111]">
            Finish Supabase Setup (Create Tables)
          </p>
          <p className="text-xs text-[#666666] leading-relaxed">
            Your Supabase project is connected, but the <span className="font-mono">builds</span> and{' '}
            <span className="font-mono">site_profile</span> tables have not been created yet. Copy the
            SQL below, paste it into your Supabase Dashboard SQL Editor, and click Run.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySql}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] font-medium text-white bg-[#111111] hover:bg-[#55557A] rounded-none transition-colors whitespace-nowrap"
          >
            {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedSql ? 'Copied SQL' : 'Copy Setup SQL'}
          </button>
          <button
            type="button"
            disabled={checkingSchema}
            onClick={handleVerifySupabaseTables}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] font-medium text-[#111111] bg-white hover:bg-[#F6F6F6] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {checkingSchema ? 'Checking...' : 'Verify Tables'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Manager"
      className="fixed inset-0 z-50 flex justify-end bg-[#111111]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl h-full bg-white border-l border-[#E5E5E5] flex flex-col shadow-2xl"
      >
        {/* Top Drawer Bar */}
        <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5 text-[#111111]">
              <NexoraLogo brandName={profile.brandName} variant="compact" />
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#666666] font-medium">
                Studio
              </span>
            </div>
            <p className="text-xs text-[#666666] truncate mt-1">
              {isOwner
                ? `Signed in as ${user?.email}`
                : 'Sign in with your owner account to add, edit, or remove builds'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] font-medium text-[#666666] hover:text-[#111111] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Studio Manager"
              className="p-2 text-[#111111] hover:bg-[#F6F6F6] rounded-none transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Owner Gate or Active Studio Workspace */}
        {!isOwner ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 flex flex-col justify-center">
            <div className="max-w-md mx-auto w-full space-y-6">
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#666666]">
                  Owner Workspace
                </p>
                <h3 className="font-editorial text-3xl sm:text-4xl text-[#111111] leading-tight">
                  Manage your builds freely
                </h3>
                <p className="text-sm text-[#666666] leading-relaxed">
                  Visitors can browse and preview every published build without an account. Sign in
                  with your verified owner account to add websites and apps, pin your hero
                  spotlight, reorder items, or customize site identity.
                </p>
              </div>

              {user && !isOwner && (
                <div className="p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-none text-sm text-[#991B1B] space-y-2">
                  <p className="font-medium">Different account signed in</p>
                  <p className="text-xs leading-relaxed">
                    You are signed in as {user.email}. Please sign out and sign in with the owner
                    account ({OWNER_EMAIL}) to edit this showcase.
                  </p>
                </div>
              )}

              {authNotice && (
                <div className="p-3.5 bg-[#F6F6F6] border border-[#E5E5E5] rounded-none text-xs text-[#111111] leading-relaxed">
                  {authNotice}
                </div>
              )}

              {authError && (
                <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-none text-xs text-[#B91C1C] leading-relaxed space-y-2.5">
                  <p>{authError}</p>
                  {backendMode === 'supabase' && (
                    <div className="pt-2 border-t border-[#FECACA]/70 flex flex-wrap items-center justify-between gap-2 text-[#7F1D1D]">
                      <span className="font-mono text-[11px] truncate max-w-[260px]">
                        Site URL: {typeof window !== 'undefined' ? `${window.location.origin}/` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyRedirectUrl}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] font-medium bg-white border border-[#FECACA] hover:border-[#991B1B] text-[#991B1B]"
                      >
                        {copiedOrigin ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedOrigin ? 'Copied' : 'Copy Site URL'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {renderSupabaseSetupNotice()}

              {backendMode === 'supabase' ? (
                <div className="space-y-4">
                  <div className="inline-flex items-center p-0.5 bg-[#F6F6F6] border border-[#E5E5E5] w-full">
                    <button
                      type="button"
                      onClick={() => {
                        setSupaAuthMode('signin');
                        setAuthError(null);
                      }}
                      className={`flex-1 py-2 text-[11px] uppercase tracking-[0.14em] font-medium transition-colors ${
                        supaAuthMode === 'signin'
                          ? 'bg-[#111111] text-white'
                          : 'text-[#666666] hover:text-[#111111]'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSupaAuthMode('signup');
                        setAuthError(null);
                      }}
                      className={`flex-1 py-2 text-[11px] uppercase tracking-[0.14em] font-medium transition-colors ${
                        supaAuthMode === 'signup'
                          ? 'bg-[#111111] text-white'
                          : 'text-[#666666] hover:text-[#111111]'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  <form onSubmit={handleSupabaseEmailAuth} className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-[#111111]">Owner Email</label>
                      <input
                        type="email"
                        required
                        value={supaEmail}
                        onChange={(e) => setSupaEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-[#111111]">Password</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={supaPassword}
                        onChange={(e) => setSupaPassword(e.target.value)}
                        placeholder={
                          supaAuthMode === 'signup'
                            ? 'Choose a password (min 6 characters)'
                            : 'Supabase account password'
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={signingIn}
                      className="w-full px-4 py-3 text-[11px] uppercase tracking-[0.16em] font-medium text-white bg-[#111111] hover:bg-[#55557A] disabled:opacity-60 rounded-none transition-colors"
                    >
                      {signingIn
                        ? supaAuthMode === 'signup'
                          ? 'Creating account...'
                          : 'Signing in...'
                        : supaAuthMode === 'signup'
                          ? 'Create Owner Account'
                          : 'Sign In with Email'}
                    </button>
                  </form>

                  <div className="relative py-2 flex items-center justify-center">
                    <div className="w-full h-px bg-[#E5E5E5]" />
                    <span className="px-3 bg-white text-xs text-[#666666] absolute">or</span>
                  </div>

                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={handleGoogleSignIn}
                    className="w-full px-4 py-3 text-[11px] uppercase tracking-[0.16em] font-medium text-[#111111] bg-white hover:bg-[#F6F6F6] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors"
                  >
                    Continue with Google
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={handleGoogleSignIn}
                  className="w-full px-4 py-3.5 text-[11px] uppercase tracking-[0.16em] font-medium text-white bg-[#111111] hover:bg-[#55557A] disabled:opacity-60 rounded-none transition-colors"
                >
                  {signingIn ? 'Connecting Google Account...' : 'Sign In with Google'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Studio Navigation Tabs */}
            <div className="px-6 py-3 border-b border-[#E5E5E5] bg-[#F6F6F6] flex items-center justify-between gap-3 shrink-0 overflow-x-auto">
              <div className="inline-flex items-center gap-1 p-0.5 bg-white border border-[#E5E5E5] rounded-none">
                {(
                  [
                    { id: 'catalog', label: `Catalog (${builds.length})` },
                    { id: 'editor', label: editingBuild ? 'Edit Build' : 'Add Build' },
                    { id: 'identity', label: 'Site Identity' },
                    { id: 'backup', label: 'Export / Import' },
                  ] as { id: StudioTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (tab.id === 'editor' && activeTab !== 'editor') {
                        onSelectEditBuild(null);
                      }
                      setActiveTab(tab.id);
                    }}
                    className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] font-medium rounded-none transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-[#111111] text-white'
                        : 'text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab !== 'editor' && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectEditBuild(null);
                    setActiveTab('editor');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] font-medium text-white bg-[#111111] hover:bg-[#55557A] rounded-none transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Build
                </button>
              )}
            </div>

            {/* Studio Content Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'catalog' && (
                <div className="space-y-5">
                  {renderSupabaseSetupNotice()}

                  {/* Starter Sample Utility Bar */}
                  {hasStarterBuilds && (
                    <div className="p-4 bg-[#F6F6F6] border border-[#E5E5E5] rounded-none flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-[#666666] leading-relaxed">
                        <span className="font-medium text-[#111111]">Starter samples active.</span>{' '}
                        {usingStarterPreview
                          ? 'Edit any sample, add your own build, or clear them in one click.'
                          : 'You can keep editing these samples or remove them anytime.'}
                      </div>
                      <button
                        type="button"
                        onClick={clearStarterBuilds}
                        className="px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] font-medium text-[#111111] bg-white hover:bg-[#F6F6F6] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors whitespace-nowrap shrink-0"
                      >
                        Clear Starter Samples
                      </button>
                    </div>
                  )}

                  {builds.length === 0 ? (
                    <div className="border border-dashed border-[#D4D4D8] rounded-none p-10 text-center space-y-4">
                      <p className="font-editorial italic text-2xl text-[#111111]">
                        No builds in your catalog
                      </p>
                      <p className="text-sm text-[#666666] max-w-sm mx-auto">
                        Add your own websites and applications, or restore starter examples to customize.
                      </p>
                      <div className="flex items-center justify-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectEditBuild(null);
                            setActiveTab('editor');
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] font-medium text-white bg-[#111111] hover:bg-[#55557A] rounded-none transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          Add First Build
                        </button>
                        <button
                          type="button"
                          onClick={restoreStarterBuilds}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] font-medium text-[#111111] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Restore Samples
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] rounded-none overflow-hidden bg-white">
                      {builds.map((item, idx) => (
                        <div key={item.id} className="p-4 space-y-3 hover:bg-[#F6F6F6]/60 transition-colors">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px] uppercase tracking-[0.1em] text-[#666666]">
                                <span className="font-mono tabular-nums">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{CATEGORY_LABELS[item.category]}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">{item.year}</span>
                                {item.pinnedHero && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-[#55557A]">Hero Spotlight</span>
                                  </>
                                )}
                                {!item.published && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-[#111111]">Draft</span>
                                  </>
                                )}
                              </div>
                              <h3 className="text-sm font-semibold text-[#111111] truncate">
                                {item.title}
                              </h3>
                              <p className="text-xs text-[#666666] line-clamp-1">{item.tagline}</p>
                            </div>

                            {/* Reorder Up/Down */}
                            <div className="inline-flex items-center border border-[#E5E5E5] rounded-none overflow-hidden shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => reorderBuild(item.id, 'up')}
                                aria-label={`Move ${item.title} up`}
                                className="p-1.5 text-[#666666] hover:text-[#111111] hover:bg-[#F6F6F6] disabled:opacity-30 transition-colors"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === builds.length - 1}
                                onClick={() => reorderBuild(item.id, 'down')}
                                aria-label={`Move ${item.title} down`}
                                className="p-1.5 text-[#666666] hover:text-[#111111] hover:bg-[#F6F6F6] border-l border-[#E5E5E5] disabled:opacity-30 transition-colors"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Quick Freedom Action Bar */}
                          <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                            <div className="flex items-center flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectEditBuild(item);
                                  setActiveTab('editor');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#111111] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors whitespace-nowrap"
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => pinToHero(item.id)}
                                disabled={item.pinnedHero}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-none border transition-colors whitespace-nowrap ${
                                  item.pinnedHero
                                    ? 'border-[#55557A] bg-[#55557A] text-white'
                                    : 'border-[#E5E5E5] text-[#666666] hover:text-[#111111] hover:border-[#111111]'
                                }`}
                              >
                                <Pin className="w-3 h-3" />
                                {item.pinnedHero ? 'Pinned Hero' : 'Pin to Hero'}
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleFeatured(item.id, !item.featured)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-none border transition-colors whitespace-nowrap ${
                                  item.featured
                                    ? 'border-[#111111] bg-[#111111] text-white'
                                    : 'border-[#E5E5E5] text-[#666666] hover:text-[#111111] hover:border-[#111111]'
                                }`}
                              >
                                <Star className="w-3 h-3" />
                                {item.featured ? 'Featured' : 'Feature'}
                              </button>

                              <button
                                type="button"
                                onClick={() => togglePublish(item.id, !item.published)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#666666] hover:text-[#111111] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors whitespace-nowrap"
                              >
                                {item.published ? (
                                  <>
                                    <EyeOff className="w-3 h-3" />
                                    Hide
                                  </>
                                ) : (
                                  <>
                                    <Eye className="w-3 h-3" />
                                    Publish
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Two-Step Safe Delete */}
                            {confirmDeleteId === item.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busyId === item.id}
                                  onClick={() => handleDelete(item.id)}
                                  className="px-2.5 py-1 text-xs font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-none transition-colors whitespace-nowrap"
                                >
                                  {busyId === item.id ? 'Deleting...' : 'Confirm Delete'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 text-xs text-[#666666] hover:text-[#111111]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] rounded-none transition-colors whitespace-nowrap"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'editor' && (
                <BuildEditorForm
                  key={editingBuild?.id || 'new'}
                  initialBuild={editingBuild}
                  onSubmit={handleSaveBuild}
                  onCancel={() => {
                    onSelectEditBuild(null);
                    setActiveTab('catalog');
                  }}
                />
              )}

              {activeTab === 'identity' && (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  {profileError && (
                    <div className="p-3.5 text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-none">
                      {profileError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">
                        Website Name *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={profileForm.brandName}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, brandName: e.target.value }))
                        }
                        placeholder="NexoraFly"
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">
                        Hero Kicker
                      </label>
                      <input
                        type="text"
                        maxLength={80}
                        value={profileForm.heroKicker}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, heroKicker: e.target.value }))
                        }
                        placeholder="Independent Digital Showcase"
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">
                        Hero Headline *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={160}
                        value={profileForm.heroHeadline}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, heroHeadline: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">
                        Hero Introduction
                      </label>
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={profileForm.heroSubheadline}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, heroSubheadline: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">
                        About Section Title
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={profileForm.aboutTitle}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, aboutTitle: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">Location</label>
                      <input
                        type="text"
                        maxLength={80}
                        value={profileForm.location}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, location: e.target.value }))
                        }
                        placeholder="Global · Remote"
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">About Bio</label>
                      <textarea
                        rows={4}
                        maxLength={2000}
                        value={profileForm.aboutBio}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, aboutBio: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">
                        Contact Email or URL
                      </label>
                      <input
                        type="text"
                        maxLength={300}
                        value={profileForm.contactUrl}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, contactUrl: e.target.value }))
                        }
                        placeholder="mailto:you@domain.com or https://..."
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">GitHub URL</label>
                      <input
                        type="text"
                        maxLength={300}
                        value={profileForm.githubUrl}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, githubUrl: e.target.value }))
                        }
                        placeholder="https://github.com/..."
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">
                        X / Twitter URL
                      </label>
                      <input
                        type="text"
                        maxLength={300}
                        value={profileForm.xUrl}
                        onChange={(e) => setProfileForm((p) => ({ ...p, xUrl: e.target.value }))}
                        placeholder="https://x.com/..."
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#111111]">
                        LinkedIn URL
                      </label>
                      <input
                        type="text"
                        maxLength={300}
                        value={profileForm.linkedinUrl}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, linkedinUrl: e.target.value }))
                        }
                        placeholder="https://linkedin.com/in/..."
                        className="w-full px-3.5 py-2 text-sm border border-[#E5E5E5] rounded-none focus:outline-none focus:border-[#111111]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-[#E5E5E5]">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] font-medium text-white bg-[#111111] hover:bg-[#55557A] disabled:opacity-60 rounded-none transition-colors"
                    >
                      {savingProfile ? 'Saving...' : 'Save Site Identity'}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'backup' && (
                <div className="space-y-6">
                  <div className="p-5 bg-[#F6F6F6] border border-[#E5E5E5] rounded-none space-y-3">
                    <h3 className="font-condensed uppercase text-lg tracking-wide text-[#111111]">
                      Export Full Catalog (JSON)
                    </h3>
                    <p className="text-xs text-[#666666] leading-relaxed">
                      Download all of your builds and site settings as a portable JSON archive. Zero
                      lock-in, 100% free forever.
                    </p>
                    <button
                      type="button"
                      onClick={exportCatalog}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] font-medium text-white bg-[#111111] hover:bg-[#55557A] rounded-none transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Backup JSON
                    </button>
                  </div>

                  <div className="p-5 bg-white border border-[#E5E5E5] rounded-none space-y-3">
                    <h3 className="font-condensed uppercase text-lg tracking-wide text-[#111111]">
                      Import Builds from JSON
                    </h3>
                    <p className="text-xs text-[#666666] leading-relaxed">
                      Restore a previous backup or migrate builds in bulk into your live catalog.
                    </p>
                    {importError && (
                      <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-none p-2.5">
                        {importError}
                      </p>
                    )}
                    <input
                      ref={importInputRef}
                      type="file"
                      accept="application/json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={importing}
                      onClick={() => importInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] font-medium text-[#111111] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {importing ? 'Importing...' : 'Choose JSON File'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
