import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  checkSupabaseGoogleOAuthStatus,
  isMissingTableError,
  isSupabaseConfigured,
  mapBuildToSupabaseRow,
  mapSupabaseRowToBuild,
  mapSupabaseRowToProfile,
  supabase,
  SupabaseBuildRow,
  SupabaseProfileRow,
  supabaseUrl,
} from '../lib/supabase';
import { DEFAULT_SITE_PROFILE, STARTER_BUILDS } from '../data/starterData';
import {
  BuildDraftInput,
  BuildItem,
  generateSafeId,
  OWNER_EMAIL,
  sanitizeBuildInput,
  sanitizeProfileInput,
  SiteProfile,
  validateBuildInput,
  validateProfileInput,
} from '../types/build';

export interface AuthUserSummary {
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
}

interface CatalogContextValue {
  backendMode: 'supabase' | 'firebase';
  supabaseSchemaMissing: boolean;
  refreshSupabaseData: () => Promise<boolean>;
  user: AuthUserSummary | null;
  authReady: boolean;
  isOwner: boolean;
  builds: BuildItem[];
  profile: SiteProfile;
  usingStarterPreview: boolean;
  loading: boolean;
  toastMessage: string | null;
  showToast: (message: string) => void;
  signInWithGoogle: () => Promise<void>;
  signInWithSupabaseEmail: (email: string, password: string) => Promise<void>;
  signUpWithSupabaseEmail: (email: string, password: string) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  createBuild: (input: BuildDraftInput) => Promise<BuildItem>;
  updateBuild: (id: string, input: BuildDraftInput) => Promise<void>;
  deleteBuild: (id: string) => Promise<void>;
  togglePublish: (id: string, published: boolean) => Promise<void>;
  toggleFeatured: (id: string, featured: boolean) => Promise<void>;
  pinToHero: (id: string) => Promise<void>;
  reorderBuild: (id: string, direction: 'up' | 'down') => Promise<void>;
  clearStarterBuilds: () => Promise<void>;
  restoreStarterBuilds: () => Promise<void>;
  saveProfile: (input: SiteProfile) => Promise<void>;
  exportCatalog: () => void;
  importCatalog: (rawJson: string) => Promise<number>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const backendMode: 'supabase' | 'firebase' = isSupabaseConfigured ? 'supabase' : 'firebase';

  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isListedAdmin, setIsListedAdmin] = useState(false);
  const [remoteBuilds, setRemoteBuilds] = useState<BuildItem[]>([]);
  const [hasLoadedBuilds, setHasLoadedBuilds] = useState(false);
  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_SITE_PROFILE);
  const [profileExistsInDb, setProfileExistsInDb] = useState(false);
  const [starterDismissed, setStarterDismissed] = useState(false);
  const [supabaseSchemaMissing, setSupabaseSchemaMissing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const isOwner = useMemo(() => {
    if (!user || !user.email) return false;
    if (backendMode === 'firebase') {
      return (
        user.emailVerified &&
        (user.email.toLowerCase() === OWNER_EMAIL.toLowerCase() || isListedAdmin)
      );
    }
    return user.email.toLowerCase() === OWNER_EMAIL.toLowerCase();
  }, [user, isListedAdmin, backendMode]);

  // ---------------------------------------------------------------------------
  // Auth Subscription (Supabase or Firebase)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (backendMode === 'supabase' && supabase) {
      let active = true;

      // Surface any OAuth error returned in the URL query or hash cleanly
      if (typeof window !== 'undefined') {
        const queryParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(
          window.location.hash.startsWith('#') ? window.location.hash.slice(1) : ''
        );
        const oauthErr =
          queryParams.get('error_description') ||
          hashParams.get('error_description') ||
          queryParams.get('error') ||
          hashParams.get('error');
        if (oauthErr) {
          showToast(`Sign-in error: ${oauthErr.replace(/\+/g, ' ')}`);
          window.history.replaceState(null, '', window.location.pathname);
        }
      }

      supabase.auth.getSession().then(({ data }) => {
        if (!active) return;
        const supaUser = data.session?.user;
        setUser(
          supaUser
            ? {
                uid: supaUser.id,
                email: supaUser.email ?? null,
                displayName:
                  (supaUser.user_metadata?.full_name as string | undefined) ||
                  supaUser.email ||
                  null,
                emailVerified: Boolean(supaUser.email_confirmed_at),
              }
            : null
        );
        setAuthReady(true);
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        const supaUser = session?.user;
        setUser(
          supaUser
            ? {
                uid: supaUser.id,
                email: supaUser.email ?? null,
                displayName:
                  (supaUser.user_metadata?.full_name as string | undefined) ||
                  supaUser.email ||
                  null,
                emailVerified: Boolean(supaUser.email_confirmed_at),
              }
            : null
        );
        setAuthReady(true);
      });

      return () => {
        active = false;
        subscription.unsubscribe();
      };
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        setUser({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName,
          emailVerified: fbUser.emailVerified,
        });
        if (
          fbUser.emailVerified &&
          fbUser.email?.toLowerCase() !== OWNER_EMAIL.toLowerCase()
        ) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
            setIsListedAdmin(adminSnap.exists());
          } catch {
            setIsListedAdmin(false);
          }
        } else {
          setIsListedAdmin(false);
        }
      } else {
        setUser(null);
        setIsListedAdmin(false);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [backendMode]);

  // ---------------------------------------------------------------------------
  // Supabase Data Fetching Helper
  // ---------------------------------------------------------------------------
  const fetchSupabaseData = useCallback(async (): Promise<boolean> => {
    if (!supabase) return false;
    const { data: buildRows, error: buildErr } = await supabase
      .from('builds')
      .select('*')
      .order('sort_order', { ascending: true });

    if (buildErr) {
      if (isMissingTableError(buildErr)) {
        setSupabaseSchemaMissing(true);
        setRemoteBuilds([]);
        setProfile(DEFAULT_SITE_PROFILE);
        setProfileExistsInDb(false);
        setHasLoadedBuilds(true);
        return false;
      }
      console.warn('Supabase builds query warning:', buildErr.message);
      setHasLoadedBuilds(true);
      return false;
    }

    setSupabaseSchemaMissing(false);
    if (buildRows) {
      setRemoteBuilds((buildRows as SupabaseBuildRow[]).map(mapSupabaseRowToBuild));
    }

    const { data: profileRow, error: profileErr } = await supabase
      .from('site_profile')
      .select('*')
      .eq('id', 'profile')
      .maybeSingle();

    if (!profileErr && profileRow) {
      setProfile(mapSupabaseRowToProfile(profileRow as SupabaseProfileRow));
      setProfileExistsInDb(true);
    } else {
      setProfile(DEFAULT_SITE_PROFILE);
      setProfileExistsInDb(false);
    }

    setHasLoadedBuilds(true);
    return true;
  }, []);

  // ---------------------------------------------------------------------------
  // Real-Time Data Subscriptions
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!authReady) return;

    if (backendMode === 'supabase' && supabase) {
      fetchSupabaseData();
      return;
    }

    // Firestore builds subscription
    const buildsPath = 'builds';
    const buildsQuery = isOwner
      ? collection(db, buildsPath)
      : query(collection(db, buildsPath), where('published', '==', true));

    const unsubBuilds = onSnapshot(
      buildsQuery,
      (snapshot) => {
        const items: BuildItem[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            title: String(d.title || ''),
            tagline: String(d.tagline || ''),
            description: String(d.description || ''),
            category: d.category || 'website',
            liveUrl: String(d.liveUrl || ''),
            repoUrl: String(d.repoUrl || ''),
            coverImage: String(d.coverImage || ''),
            frameStyle: d.frameStyle || 'browser',
            techStack: Array.isArray(d.techStack) ? d.techStack.map(String) : [],
            highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : [],
            year: String(d.year || new Date().getFullYear()),
            order: typeof d.order === 'number' ? d.order : 0,
            featured: Boolean(d.featured),
            pinnedHero: Boolean(d.pinnedHero),
            published: Boolean(d.published),
            isStarter: Boolean(d.isStarter),
            ownerId: String(d.ownerId || ''),
          };
        });
        items.sort((a, b) => a.order - b.order);
        setRemoteBuilds(items);
        setHasLoadedBuilds(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, buildsPath);
      }
    );

    // Firestore site profile subscription
    const profilePath = 'settings/profile';
    const unsubProfile = onSnapshot(
      doc(db, 'settings', 'profile'),
      (docSnap) => {
        if (docSnap.exists()) {
          const d = docSnap.data();
          setProfile({
            brandName: String(d.brandName || DEFAULT_SITE_PROFILE.brandName),
            heroKicker: String(d.heroKicker || ''),
            heroHeadline: String(d.heroHeadline || DEFAULT_SITE_PROFILE.heroHeadline),
            heroSubheadline: String(d.heroSubheadline || ''),
            aboutTitle: String(d.aboutTitle || ''),
            aboutBio: String(d.aboutBio || ''),
            location: String(d.location || ''),
            contactUrl: String(d.contactUrl || ''),
            githubUrl: String(d.githubUrl || ''),
            xUrl: String(d.xUrl || ''),
            linkedinUrl: String(d.linkedinUrl || ''),
            ownerId: String(d.ownerId || ''),
          });
          setProfileExistsInDb(true);
        } else {
          setProfile(DEFAULT_SITE_PROFILE);
          setProfileExistsInDb(false);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, profilePath);
      }
    );

    return () => {
      unsubBuilds();
      unsubProfile();
    };
  }, [authReady, isOwner, backendMode, fetchSupabaseData]);

  // Keep document title synchronized with brand name
  useEffect(() => {
    document.title = `${profile.brandName || 'NexoraFly'} — Editorial Build Showcase`;
  }, [profile.brandName]);

  const usingStarterPreview = hasLoadedBuilds && remoteBuilds.length === 0 && !starterDismissed;

  const builds = useMemo(() => {
    if (usingStarterPreview) {
      return STARTER_BUILDS;
    }
    return remoteBuilds;
  }, [usingStarterPreview, remoteBuilds]);

  // ---------------------------------------------------------------------------
  // Auth Actions
  // ---------------------------------------------------------------------------
  const signInWithGoogle = useCallback(async () => {
    if (backendMode === 'supabase' && supabase) {
      const check = await checkSupabaseGoogleOAuthStatus();
      if (!check.ok) {
        throw new Error(check.errorMessage || 'Could not reach Supabase Auth.');
      }
      if (!check.googleEnabled) {
        throw new Error(
          'Google sign-in is not enabled in your Supabase project yet. Enable Google under Supabase Dashboard → Authentication → Providers → Google, or sign up with Email & Password above.'
        );
      }

      const redirectUrl = `${window.location.origin}/`;
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true,
        },
      });
      if (error) throw new Error(error.message);
      if (!data?.url || !data.url.startsWith(`${supabaseUrl}/auth/v1/authorize`)) {
        throw new Error(
          'Supabase returned an unexpected OAuth URL. Verify VITE_SUPABASE_URL is set to https://<project-ref>.supabase.co.'
        );
      }

      window.location.assign(data.url);
      return;
    }

    await signInWithPopup(auth, googleProvider);
    showToast('Signed in successfully.');
  }, [backendMode, showToast]);

  const signInWithSupabaseEmail = useCallback(
    async (email: string, password: string) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      await fetchSupabaseData();
      showToast('Signed in to Supabase.');
    },
    [fetchSupabaseData, showToast]
  );

  const signUpWithSupabaseEmail = useCallback(
    async (email: string, password: string): Promise<{ needsConfirmation: boolean }> => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });
      if (error) throw new Error(error.message);
      const needsConfirmation = !data.session;
      if (!needsConfirmation) {
        await fetchSupabaseData();
        showToast('Owner account created and signed in.');
      } else {
        showToast('Check your email to confirm your Supabase account.');
      }
      return { needsConfirmation };
    },
    [fetchSupabaseData, showToast]
  );

  const signOut = useCallback(async () => {
    if (backendMode === 'supabase' && supabase) {
      await supabase.auth.signOut();
      await fetchSupabaseData();
    } else {
      await firebaseSignOut(auth);
    }
    showToast('Signed out.');
  }, [backendMode, fetchSupabaseData, showToast]);

  // ---------------------------------------------------------------------------
  // Helper: Materialize starter preview into DB on first edit/pin/reorder
  // ---------------------------------------------------------------------------
  const materializeStarterBuildsIfNeeded = useCallback(async (): Promise<BuildItem[]> => {
    if (!usingStarterPreview || !user || !isOwner) return remoteBuilds;

    const seeded: BuildItem[] = STARTER_BUILDS.map((item, idx) => ({
      ...item,
      order: idx,
      ownerId: user.uid,
    }));

    if (backendMode === 'supabase' && supabase) {
      const rows = seeded.map((item) => mapBuildToSupabaseRow(item, user.uid));
      const { error } = await supabase.from('builds').upsert(rows);
      if (error) throw new Error(error.message);
      await fetchSupabaseData();
      return seeded;
    }

    try {
      const batch = writeBatch(db);
      for (const item of seeded) {
        const ref = doc(db, 'builds', item.id);
        batch.set(ref, {
          title: item.title,
          tagline: item.tagline,
          description: item.description,
          category: item.category,
          liveUrl: item.liveUrl,
          repoUrl: item.repoUrl,
          coverImage: item.coverImage,
          frameStyle: item.frameStyle,
          techStack: item.techStack,
          highlights: item.highlights,
          year: item.year,
          order: item.order,
          featured: item.featured,
          pinnedHero: item.pinnedHero,
          published: item.published,
          isStarter: true,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      return seeded;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'builds');
    }
  }, [usingStarterPreview, user, isOwner, remoteBuilds, backendMode, fetchSupabaseData]);

  // ---------------------------------------------------------------------------
  // CRUD Mutations
  // ---------------------------------------------------------------------------
  const createBuild = useCallback(
    async (rawInput: BuildDraftInput): Promise<BuildItem> => {
      if (!user || !isOwner) {
        throw new Error('Sign in with the owner account to add builds.');
      }
      const validationError = validateBuildInput(rawInput);
      if (validationError) throw new Error(validationError);

      const clean = sanitizeBuildInput(rawInput);
      const id = generateSafeId('build');
      const existingList = remoteBuilds;
      const nextOrder =
        existingList.length > 0 ? Math.max(...existingList.map((b) => b.order)) + 1 : 0;

      const newBuild: BuildItem = {
        id,
        ...clean,
        isStarter: Boolean(clean.isStarter),
        order: nextOrder,
        ownerId: user.uid,
      };

      if (backendMode === 'supabase' && supabase) {
        if (newBuild.pinnedHero) {
          await supabase
            .from('builds')
            .update({ pinned_hero: false, updated_at: new Date().toISOString() })
            .eq('pinned_hero', true);
        }
        const { error } = await supabase
          .from('builds')
          .insert(mapBuildToSupabaseRow(newBuild, user.uid));
        if (error) throw new Error(error.message);
        await fetchSupabaseData();
        showToast(`Added "${newBuild.title}".`);
        return newBuild;
      }

      const path = `builds/${id}`;
      try {
        const batch = writeBatch(db);
        if (newBuild.pinnedHero) {
          for (const b of existingList) {
            if (b.pinnedHero) {
              batch.update(doc(db, 'builds', b.id), {
                pinnedHero: false,
                updatedAt: serverTimestamp(),
              });
            }
          }
        }
        batch.set(doc(db, 'builds', id), {
          title: newBuild.title,
          tagline: newBuild.tagline,
          description: newBuild.description,
          category: newBuild.category,
          liveUrl: newBuild.liveUrl,
          repoUrl: newBuild.repoUrl,
          coverImage: newBuild.coverImage,
          frameStyle: newBuild.frameStyle,
          techStack: newBuild.techStack,
          highlights: newBuild.highlights,
          year: newBuild.year,
          order: newBuild.order,
          featured: newBuild.featured,
          pinnedHero: newBuild.pinnedHero,
          published: newBuild.published,
          isStarter: newBuild.isStarter,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        showToast(`Added "${newBuild.title}".`);
        return newBuild;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user, isOwner, remoteBuilds, backendMode, fetchSupabaseData, showToast]
  );

  const updateBuild = useCallback(
    async (id: string, rawInput: BuildDraftInput): Promise<void> => {
      if (!user || !isOwner) {
        throw new Error('Sign in with the owner account to edit builds.');
      }
      const validationError = validateBuildInput(rawInput);
      if (validationError) throw new Error(validationError);

      const activeList = await materializeStarterBuildsIfNeeded();
      const clean = sanitizeBuildInput(rawInput);

      if (backendMode === 'supabase' && supabase) {
        if (clean.pinnedHero) {
          await supabase
            .from('builds')
            .update({ pinned_hero: false, updated_at: new Date().toISOString() })
            .neq('id', id)
            .eq('pinned_hero', true);
        }
        const { error } = await supabase
          .from('builds')
          .update({
            title: clean.title,
            tagline: clean.tagline,
            description: clean.description,
            category: clean.category,
            live_url: clean.liveUrl,
            repo_url: clean.repoUrl,
            cover_image: clean.coverImage,
            frame_style: clean.frameStyle,
            tech_stack: clean.techStack,
            highlights: clean.highlights,
            year: clean.year,
            featured: clean.featured,
            pinned_hero: clean.pinnedHero,
            published: clean.published,
            is_starter: false,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id);
        if (error) throw new Error(error.message);
        await fetchSupabaseData();
        showToast(`Saved "${clean.title}".`);
        return;
      }

      const path = `builds/${id}`;
      try {
        const batch = writeBatch(db);
        if (clean.pinnedHero) {
          for (const b of activeList) {
            if (b.id !== id && b.pinnedHero) {
              batch.update(doc(db, 'builds', b.id), {
                pinnedHero: false,
                updatedAt: serverTimestamp(),
              });
            }
          }
        }
        batch.update(doc(db, 'builds', id), {
          title: clean.title,
          tagline: clean.tagline,
          description: clean.description,
          category: clean.category,
          liveUrl: clean.liveUrl,
          repoUrl: clean.repoUrl,
          coverImage: clean.coverImage,
          frameStyle: clean.frameStyle,
          techStack: clean.techStack,
          highlights: clean.highlights,
          year: clean.year,
          featured: clean.featured,
          pinnedHero: clean.pinnedHero,
          published: clean.published,
          isStarter: false,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        showToast(`Saved "${clean.title}".`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, isOwner, materializeStarterBuildsIfNeeded, backendMode, fetchSupabaseData, showToast]
  );

  const deleteBuild = useCallback(
    async (id: string): Promise<void> => {
      if (!user || !isOwner) {
        throw new Error('Sign in with the owner account to delete builds.');
      }

      if (usingStarterPreview) {
        const seeded = await materializeStarterBuildsIfNeeded();
        if (!seeded.some((b) => b.id === id)) return;
      }

      if (backendMode === 'supabase' && supabase) {
        const { error } = await supabase.from('builds').delete().eq('id', id);
        if (error) throw new Error(error.message);
        await fetchSupabaseData();
        showToast('Build removed.');
        return;
      }

      const path = `builds/${id}`;
      try {
        await deleteDoc(doc(db, 'builds', id));
        showToast('Build removed.');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user, isOwner, usingStarterPreview, materializeStarterBuildsIfNeeded, backendMode, fetchSupabaseData, showToast]
  );

  const togglePublish = useCallback(
    async (id: string, published: boolean) => {
      if (!user || !isOwner) return;
      await materializeStarterBuildsIfNeeded();

      if (backendMode === 'supabase' && supabase) {
        const { error } = await supabase
          .from('builds')
          .update({ published, updated_at: new Date().toISOString() })
          .eq('id', id);
        if (error) throw new Error(error.message);
        await fetchSupabaseData();
        showToast(published ? 'Build published live.' : 'Build moved to drafts.');
        return;
      }

      const path = `builds/${id}`;
      try {
        await updateDoc(doc(db, 'builds', id), {
          published,
          updatedAt: serverTimestamp(),
        });
        showToast(published ? 'Build published live.' : 'Build moved to drafts.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, isOwner, materializeStarterBuildsIfNeeded, backendMode, fetchSupabaseData, showToast]
  );

  const toggleFeatured = useCallback(
    async (id: string, featured: boolean) => {
      if (!user || !isOwner) return;
      await materializeStarterBuildsIfNeeded();

      if (backendMode === 'supabase' && supabase) {
        const { error } = await supabase
          .from('builds')
          .update({ featured, updated_at: new Date().toISOString() })
          .eq('id', id);
        if (error) throw new Error(error.message);
        await fetchSupabaseData();
        showToast(featured ? 'Marked as featured.' : 'Removed featured emphasis.');
        return;
      }

      const path = `builds/${id}`;
      try {
        await updateDoc(doc(db, 'builds', id), {
          featured,
          updatedAt: serverTimestamp(),
        });
        showToast(featured ? 'Marked as featured.' : 'Removed featured emphasis.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, isOwner, materializeStarterBuildsIfNeeded, backendMode, fetchSupabaseData, showToast]
  );

  const pinToHero = useCallback(
    async (id: string) => {
      if (!user || !isOwner) return;
      const activeList = await materializeStarterBuildsIfNeeded();

      if (backendMode === 'supabase' && supabase) {
        await supabase
          .from('builds')
          .update({ pinned_hero: false, updated_at: new Date().toISOString() })
          .eq('pinned_hero', true);
        const { error } = await supabase
          .from('builds')
          .update({ pinned_hero: true, published: true, updated_at: new Date().toISOString() })
          .eq('id', id);
        if (error) throw new Error(error.message);
        await fetchSupabaseData();
        showToast('Pinned to front hero showcase.');
        return;
      }

      try {
        const batch = writeBatch(db);
        for (const b of activeList) {
          if (b.id !== id && b.pinnedHero) {
            batch.update(doc(db, 'builds', b.id), {
              pinnedHero: false,
              updatedAt: serverTimestamp(),
            });
          }
        }
        batch.update(doc(db, 'builds', id), {
          pinnedHero: true,
          published: true,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        showToast('Pinned to front hero showcase.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `builds/${id}`);
      }
    },
    [user, isOwner, materializeStarterBuildsIfNeeded, backendMode, fetchSupabaseData, showToast]
  );

  const reorderBuild = useCallback(
    async (id: string, direction: 'up' | 'down') => {
      if (!user || !isOwner) return;
      const list = [...(await materializeStarterBuildsIfNeeded())].sort(
        (a, b) => a.order - b.order
      );
      const index = list.findIndex((b) => b.id === id);
      if (index === -1) return;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= list.length) return;

      const swapped = [...list];
      [swapped[index], swapped[targetIndex]] = [swapped[targetIndex], swapped[index]];

      if (backendMode === 'supabase' && supabase) {
        for (let i = 0; i < swapped.length; i++) {
          if (swapped[i].order !== i) {
            await supabase
              .from('builds')
              .update({ sort_order: i, updated_at: new Date().toISOString() })
              .eq('id', swapped[i].id);
          }
        }
        await fetchSupabaseData();
        return;
      }

      try {
        const batch = writeBatch(db);
        for (let i = 0; i < swapped.length; i++) {
          batch.update(doc(db, 'builds', swapped[i].id), {
            order: i,
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `builds/${id}`);
      }
    },
    [user, isOwner, materializeStarterBuildsIfNeeded, backendMode, fetchSupabaseData]
  );

  const clearStarterBuilds = useCallback(async () => {
    if (!user || !isOwner) return;
    if (usingStarterPreview) {
      setStarterDismissed(true);
      showToast('Starter samples cleared. Add your first build anytime.');
      return;
    }

    const starters = remoteBuilds.filter((b) => b.isStarter);
    if (starters.length === 0) return;

    if (backendMode === 'supabase' && supabase) {
      const { error } = await supabase.from('builds').delete().eq('is_starter', true);
      if (error) throw new Error(error.message);
      setStarterDismissed(true);
      await fetchSupabaseData();
      showToast('Removed all starter samples.');
      return;
    }

    try {
      const batch = writeBatch(db);
      for (const b of starters) {
        batch.delete(doc(db, 'builds', b.id));
      }
      await batch.commit();
      setStarterDismissed(true);
      showToast('Removed all starter samples.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'builds');
    }
  }, [user, isOwner, usingStarterPreview, remoteBuilds, backendMode, fetchSupabaseData, showToast]);

  const restoreStarterBuilds = useCallback(async () => {
    if (!user || !isOwner) return;
    setStarterDismissed(false);

    const seeded: BuildItem[] = STARTER_BUILDS.map((item, idx) => ({
      ...item,
      order: idx,
      ownerId: user.uid,
    }));

    if (backendMode === 'supabase' && supabase) {
      const rows = seeded.map((item) => mapBuildToSupabaseRow(item, user.uid));
      const { error } = await supabase.from('builds').upsert(rows);
      if (error) throw new Error(error.message);
      await fetchSupabaseData();
      showToast('Restored starter showcase samples.');
      return;
    }

    try {
      const batch = writeBatch(db);
      for (const item of seeded) {
        batch.set(doc(db, 'builds', item.id), {
          title: item.title,
          tagline: item.tagline,
          description: item.description,
          category: item.category,
          liveUrl: item.liveUrl,
          repoUrl: item.repoUrl,
          coverImage: item.coverImage,
          frameStyle: item.frameStyle,
          techStack: item.techStack,
          highlights: item.highlights,
          year: item.year,
          order: item.order,
          featured: item.featured,
          pinnedHero: item.pinnedHero,
          published: item.published,
          isStarter: true,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      showToast('Restored starter showcase samples.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'builds');
    }
  }, [user, isOwner, backendMode, fetchSupabaseData, showToast]);

  const saveProfile = useCallback(
    async (rawInput: SiteProfile) => {
      if (!user || !isOwner) {
        throw new Error('Sign in with the owner account to edit site settings.');
      }
      const err = validateProfileInput(rawInput);
      if (err) throw new Error(err);
      const clean = sanitizeProfileInput(rawInput);

      if (backendMode === 'supabase' && supabase) {
        const { error } = await supabase.from('site_profile').upsert({
          id: 'profile',
          brand_name: clean.brandName,
          hero_kicker: clean.heroKicker,
          hero_headline: clean.heroHeadline,
          hero_subheadline: clean.heroSubheadline,
          about_title: clean.aboutTitle,
          about_bio: clean.aboutBio,
          location: clean.location,
          contact_url: clean.contactUrl,
          github_url: clean.githubUrl,
          x_url: clean.xUrl,
          linkedin_url: clean.linkedinUrl,
          owner_id: user.uid,
          updated_at: new Date().toISOString(),
        });
        if (error) throw new Error(error.message);
        await fetchSupabaseData();
        showToast('Site identity updated.');
        return;
      }

      const path = 'settings/profile';
      const ref = doc(db, 'settings', 'profile');
      try {
        if (profileExistsInDb) {
          await updateDoc(ref, {
            brandName: clean.brandName,
            heroKicker: clean.heroKicker,
            heroHeadline: clean.heroHeadline,
            heroSubheadline: clean.heroSubheadline,
            aboutTitle: clean.aboutTitle,
            aboutBio: clean.aboutBio,
            location: clean.location,
            contactUrl: clean.contactUrl,
            githubUrl: clean.githubUrl,
            xUrl: clean.xUrl,
            linkedinUrl: clean.linkedinUrl,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            brandName: clean.brandName,
            heroKicker: clean.heroKicker,
            heroHeadline: clean.heroHeadline,
            heroSubheadline: clean.heroSubheadline,
            aboutTitle: clean.aboutTitle,
            aboutBio: clean.aboutBio,
            location: clean.location,
            contactUrl: clean.contactUrl,
            githubUrl: clean.githubUrl,
            xUrl: clean.xUrl,
            linkedinUrl: clean.linkedinUrl,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast('Site identity updated.');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [user, isOwner, profileExistsInDb, backendMode, fetchSupabaseData, showToast]
  );

  // ---------------------------------------------------------------------------
  // Free JSON Portability (Export / Import)
  // ---------------------------------------------------------------------------
  const exportCatalog = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      brandName: profile.brandName,
      profile,
      builds: builds.map(({ id: _id, ownerId: _ownerId, ...rest }) => rest),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(profile.brandName || 'nexorafly')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-catalog.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Catalog exported as JSON.');
  }, [profile, builds, showToast]);

  const importCatalog = useCallback(
    async (rawJson: string): Promise<number> => {
      if (!user || !isOwner) {
        throw new Error('Sign in with the owner account to import builds.');
      }
      const parsed = JSON.parse(rawJson) as {
        builds?: Partial<BuildDraftInput>[];
        profile?: Partial<SiteProfile>;
      };
      const rawBuilds = Array.isArray(parsed)
        ? (parsed as Partial<BuildDraftInput>[])
        : Array.isArray(parsed.builds)
        ? parsed.builds
        : [];

      if (rawBuilds.length === 0) {
        throw new Error('No valid builds found in the selected JSON file.');
      }

      let importedCount = 0;
      for (const raw of rawBuilds.slice(0, 50)) {
        if (!raw.title || !raw.tagline) continue;
        await createBuild({
          title: String(raw.title),
          tagline: String(raw.tagline),
          description: String(raw.description || ''),
          category: (raw.category as BuildDraftInput['category']) || 'website',
          liveUrl: String(raw.liveUrl || ''),
          repoUrl: String(raw.repoUrl || ''),
          coverImage: String(raw.coverImage || ''),
          frameStyle: (raw.frameStyle as BuildDraftInput['frameStyle']) || 'browser',
          techStack: Array.isArray(raw.techStack) ? raw.techStack.map(String) : [],
          highlights: Array.isArray(raw.highlights) ? raw.highlights.map(String) : [],
          year: String(raw.year || new Date().getFullYear()),
          featured: Boolean(raw.featured),
          pinnedHero: Boolean(raw.pinnedHero),
          published: raw.published !== false,
          isStarter: false,
        });
        importedCount += 1;
      }

      if (parsed && !Array.isArray(parsed) && parsed.profile?.brandName) {
        await saveProfile({ ...profile, ...parsed.profile });
      }

      showToast(`Imported ${importedCount} build${importedCount === 1 ? '' : 's'}.`);
      return importedCount;
    },
    [user, isOwner, createBuild, saveProfile, profile, showToast]
  );

  const value: CatalogContextValue = {
    backendMode,
    supabaseSchemaMissing,
    refreshSupabaseData: fetchSupabaseData,
    user,
    authReady,
    isOwner,
    builds,
    profile,
    usingStarterPreview,
    loading: !authReady || !hasLoadedBuilds,
    toastMessage,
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
  };

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used inside a CatalogProvider.');
  }
  return ctx;
}
