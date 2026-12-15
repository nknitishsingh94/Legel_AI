import React, { useState, useEffect } from 'react'
import { supabase } from './supabase'
import { fetchUserProfile } from './api'
import LandingPage from './components/LandingPage'
import DashboardLayout from './components/DashboardLayout'
import Login from './components/Login'
import AboutUs from './components/AboutUs'
import Careers from './components/Careers'
import Academy from './components/Academy'
import Blog from './components/Blog'
import FAQ from './components/FAQ'
import PrivacyPolicy from './components/PrivacyPage'
import TermsOfService from './components/TermsOfService'
import RefundPolicy from './components/RefundPolicy'
import DashboardOverview from './components/DashboardOverview'
import CompareAgreements from './components/CompareAgreements'
import ChatArea from './components/ChatArea'
import WorkspaceFiles from './components/WorkspaceFiles'
import AgreementSummary from './components/AgreementSummary'
import CreateAgreement from './components/CreateAgreement'
import DraftingStudio from './components/DraftingStudio'
import Settings from './components/Settings'
import SigningPortal from './components/SigningPortal'
import CGPayStudio from './components/CGPayStudio'

const LOCAL_USER_KEY = 'wakalat_local_user';
const LOCAL_CHATS_KEY = 'wakalat_local_chats';

function App() {
  const [view, setView] = useState(() => {
    if (typeof window !== 'undefined') {
      if (window.location.search.includes('view=app') || 
          window.location.hash === '#dashboard' || 
          window.location.pathname.startsWith('/drafting') ||
          window.location.pathname.startsWith('/create') ||
          window.location.pathname.startsWith('/cgpay') ||
          window.location.search.includes('tab=')) return 'app';
    }
    return 'landing';
  });
  const [dashboardView, setDashboardView] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      if (tab) return tab;
      if (window.location.pathname.startsWith('/drafting')) return 'drafting';
      if (window.location.pathname.startsWith('/create')) return 'create';
      if (window.location.pathname.startsWith('/cgpay')) return 'cgpay';
    }
    return 'overview';
  });
  const [isSigningRoute, setIsSigningRoute] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // --- Chat History Management ---
  const [chats, setChats] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_CHATS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeChatId, setActiveChatId] = useState(null);
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (window.location.pathname.startsWith('/sign/')) {
      setIsSigningRoute(true);
    }
    if (window.location.search.includes('view=app') || 
        window.location.hash === '#dashboard' || 
        window.location.pathname.startsWith('/drafting') || 
        window.location.pathname.startsWith('/create') ||
        window.location.pathname.startsWith('/cgpay') ||
        window.location.search.includes('tab=')) {
      setView('app');
    }
    if (window.location.pathname.startsWith('/drafting')) setDashboardView('drafting');
    if (window.location.pathname.startsWith('/create')) setDashboardView('create');
    if (window.location.pathname.startsWith('/cgpay')) setDashboardView('cgpay');
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_CHATS_KEY, JSON.stringify(chats));
    } catch {}
  }, [chats]);

  // Hydrate local user profile from backend if logged in
  const hydrateUserProfile = async (baseUser) => {
    if (!baseUser?.email) return baseUser;
    try {
      const profile = await fetchUserProfile(baseUser.email);
      if (profile) {
        return {
          ...baseUser,
          user_metadata: {
            ...baseUser.user_metadata,
            full_name: profile.fullName || baseUser.user_metadata?.full_name,
            phone: profile.phone || baseUser.user_metadata?.phone,
            role_title: profile.roleTitle || baseUser.user_metadata?.role_title,
            bar_id: profile.barId || baseUser.user_metadata?.bar_id,
            avatar_url: profile.avatarUrl !== undefined ? profile.avatarUrl : baseUser.user_metadata?.avatar_url,
            two_factor_enabled: profile.twoFactorEnabled ?? baseUser.user_metadata?.two_factor_enabled
          },
          app_metadata: {
            ...baseUser.app_metadata,
            plan: profile.plan || baseUser.app_metadata?.plan
          }
        };
      }
    } catch {}
    return baseUser;
  };

  useEffect(() => {
    let subscription = null;
    const checkUser = async () => {
      // Restore local session first if present
      try {
        const localRaw = localStorage.getItem(LOCAL_USER_KEY);
        if (localRaw) {
          const parsedLocal = JSON.parse(localRaw);
          if (parsedLocal?.email) {
            const hydrated = await hydrateUserProfile(parsedLocal);
            setUser(hydrated);
            setIsLoggedIn(true);
            if (!window.location.pathname.startsWith('/sign/')) {
              setView(prev => prev === 'landing' ? 'landing' : 'app');
            }
          }
        }
      } catch {}

      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          const hydrated = await hydrateUserProfile(session.user);
          setUser(hydrated);
          setIsLoggedIn(true);
          setView('app');
        }

        const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
          if (event === 'PASSWORD_RECOVERY') {
            setView('update-password');
          } else if (event === 'SIGNED_OUT') {
            localStorage.removeItem(LOCAL_USER_KEY);
            setUser(null);
            setIsLoggedIn(false);
            setView('landing');
            if (typeof window !== 'undefined' && window.history.pushState) {
              window.history.pushState(null, '', '/');
            }
          } else if (session) {
            const hydrated = await hydrateUserProfile(session.user);
            setUser(hydrated);
            setIsLoggedIn(true);
            setView(prev => prev === 'update-password' ? 'update-password' : 'app');
          }
        });
        subscription = authListener?.subscription;
      } catch (e) {
        console.warn('Supabase Auth offline; local session mode active.');
      }
    };
    checkUser();
    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, []);

  const [usageCount, setUsageCount] = useState(0);

  // Fetch initial chats from Supabase when user logs in
  useEffect(() => {
    const fetchChatsAndUsage = async () => {
      if (!user) return;
      try {
        const { data: chatsData, error: chatsError } = await supabase
          .from('chats')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (chatsData && !chatsError) {
          setChats(chatsData);
          const startOfMonth = new Date();
          startOfMonth.setDate(1);
          startOfMonth.setHours(0, 0, 0, 0);

          if (chatsData.length > 0) {
            const chatIds = chatsData.map(c => c.id);
            const { count, error: countError } = await supabase
              .from('messages')
              .select('*', { count: 'exact', head: true })
              .eq('sender', 'user')
              .in('chat_id', chatIds)
              .gte('created_at', startOfMonth.toISOString());

            if (!countError && count !== null) {
              setUsageCount(count);
            }
          }
        }
      } catch (e) {
        // Use localStorage chats cleanly when Supabase is offline
      }
    };
    fetchChatsAndUsage();
  }, [user]);

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    try {
      if (localStorage.getItem(LOCAL_USER_KEY)) {
        localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(updatedUser));
      }
    } catch {}
  };

  const handleSelectChat = (id) => {
    setActiveChatId(id);
    setDashboardView('chat');
  };

  const handleDeleteChat = async (id) => {
    try {
      await supabase.from('messages').delete().eq('chat_id', id).catch(() => {});
      await supabase.from('chats').delete().eq('id', id).catch(() => {});
    } catch {}
    try {
      localStorage.removeItem(`wakalat_chat_msgs_${id}`);
    } catch {}
    setChats(prev => prev.filter(c => c.id !== id));
    if (activeChatId === id) {
      setActiveChatId(null);
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setDashboardView('chat');
  };

  const handleGetStarted = (targetTab = null) => {
    if (targetTab && typeof targetTab === 'string') {
      setDashboardView(targetTab);
    }
    if (isLoggedIn || user) {
      setView('app');
    } else {
      setView('login');
    }
  };

  const handleNavigatePublic = (targetView, hash = null) => {
    setView(targetView);
    if (targetView === 'landing' && hash) {
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogin = async (loggedInUser = null) => {
    if (loggedInUser) {
      const hydrated = await hydrateUserProfile(loggedInUser);
      setUser(hydrated);
      try {
        localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(hydrated));
      } catch {}
    }
    setIsLoggedIn(true);
    setView('app');
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    setUser(null);
    setIsLoggedIn(false);
    setView('landing');
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(LOCAL_USER_KEY);
        localStorage.removeItem('sb-access-token');
        localStorage.removeItem('sb-refresh-token');
        if (window.history.pushState) {
          window.history.pushState(null, '', '/');
        }
      } catch {}
    }
  };

  if (isSigningRoute) return <SigningPortal />;
  if (view === 'landing') return <LandingPage onGetStarted={handleGetStarted} onLoginClick={() => setView('login')} onAboutClick={() => handleNavigatePublic('about')} onNavigate={handleNavigatePublic} user={user} />;
  if (view === 'about') return <AboutUs onBack={() => handleNavigatePublic('landing')} onGetStarted={handleGetStarted} onNavigate={handleNavigatePublic} />;
  if (view === 'careers') return <Careers onBack={() => handleNavigatePublic('landing')} onGetStarted={handleGetStarted} onNavigate={handleNavigatePublic} />;
  if (view === 'academy') return <Academy onBack={() => handleNavigatePublic('landing')} onGetStarted={handleGetStarted} onNavigate={handleNavigatePublic} />;
  if (view === 'blog') return <Blog onBack={() => handleNavigatePublic('landing')} onGetStarted={handleGetStarted} onNavigate={handleNavigatePublic} />;
  if (view === 'faq') return <FAQ onBack={() => handleNavigatePublic('landing')} onGetStarted={handleGetStarted} onNavigate={handleNavigatePublic} />;
  if (view === 'privacy') return <PrivacyPolicy onBack={() => handleNavigatePublic('landing')} onGetStarted={handleGetStarted} onNavigate={handleNavigatePublic} />;
  if (view === 'terms') return <TermsOfService onBack={() => handleNavigatePublic('landing')} onGetStarted={handleGetStarted} onNavigate={handleNavigatePublic} />;
  if (view === 'refund') return <RefundPolicy onBack={() => handleNavigatePublic('landing')} onGetStarted={handleGetStarted} onNavigate={handleNavigatePublic} />;
  if (view === 'login') return <Login onLogin={handleLogin} onBack={() => handleNavigatePublic('landing')} />;
  if (view === 'update-password') return <Login onLogin={handleLogin} onBack={() => handleNavigatePublic('landing')} initialViewMode="update-password" />;

  return (
    <DashboardLayout 
      user={user}
      activeView={dashboardView} 
      onNavigate={setDashboardView}
      chats={chats}
      activeChatId={activeChatId}
      onSelectChat={handleSelectChat}
      onDeleteChat={handleDeleteChat}
      onNewChat={handleNewChat}
      usageCount={usageCount}
      onLogout={handleLogout}
      onUpdateUser={handleUpdateUser}
    >
      {dashboardView === 'compare' ? (
        <CompareAgreements />
      ) : dashboardView === 'chat' ? (
        <ChatArea 
          user={user}
          chats={chats} 
          setChats={setChats} 
          activeChatId={activeChatId} 
          setActiveChatId={setActiveChatId} 
          usageCount={usageCount}
          setUsageCount={setUsageCount}
          onNavigate={setDashboardView}
        />
      ) : dashboardView === 'files' ? (
        <WorkspaceFiles user={user} onNavigate={setDashboardView} />
      ) : dashboardView === 'summary' ? (
        <AgreementSummary />
      ) : dashboardView === 'create' ? (
        <CreateAgreement user={user} onNavigate={setDashboardView} />
      ) : dashboardView === 'drafting' ? (
        <DraftingStudio user={user} onNavigate={setDashboardView} />
      ) : dashboardView === 'cgpay' ? (
        (user?.email === 'nknitishsingh94@gmail.com' || user?.app_metadata?.role === 'admin') ? (
          <CGPayStudio user={user} />
        ) : (
          <DashboardOverview usageCount={usageCount} user={user} onNavigate={setDashboardView} onUpdateUser={handleUpdateUser} />
        )
      ) : dashboardView === 'settings' ? (
        <Settings user={user} onUpdateUser={handleUpdateUser} onLogout={handleLogout} />
      ) : (
        <DashboardOverview usageCount={usageCount} user={user} onNavigate={setDashboardView} onUpdateUser={handleUpdateUser} />
      )}
    </DashboardLayout>
  )
}

export default App
