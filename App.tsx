import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Button } from './components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './components/ui/dialog';
import { Toaster } from './components/ui/sonner';
import { NewsSection } from './components/NewsSection';
import { AnnouncementsSection } from './components/AnnouncementsSection';
import { MessengerSection } from './components/MessengerSection';
import { SettingsSection } from './components/SettingsSection';
import { AdminGuide } from './components/AdminGuide';
import { ServerHealthCheck } from './components/ServerHealthCheck';
import { ConfigInfo } from './components/ConfigInfo';
import { ApiTester } from './components/ApiTester';
import { DataDiagnostics } from './components/DataDiagnostics';
import { AuthForm } from './components/AuthForm';
import { WelcomeBanner } from './components/WelcomeBanner';
import { ThemeToggle } from './components/ThemeToggle';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { Home, Newspaper, Megaphone, MessageSquare, LogOut, Loader2, Settings, User, Wrench, Shield } from 'lucide-react';

function AppContent() {
  const { user, loading, signOut, isAdmin } = useAuth();
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-colors">
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors">
        <div className="max-w-7xl mx-auto px-4 py-4 md:py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-green-600 dark:bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors">
                <Home className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-green-800 dark:text-green-400 transition-colors">СНТ "Сады Корсаково"</h1>
                <p className="text-gray-600 dark:text-gray-400 hidden md:block transition-colors">Садоводческое некоммерческое товарищество</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              {user ? (
                <div className="flex items-center gap-2 md:gap-4">
                  <div className="text-right hidden md:block">
                    <p className="text-sm text-gray-900 dark:text-gray-100 transition-colors">{user.user_metadata.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 transition-colors">{user.email}</p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={signOut}
                    className="flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden md:inline">Выйти</span>
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => setAuthDialogOpen(true)}
                  className="bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600"
                  size="sm"
                >
                  <User className="w-4 h-4 md:mr-2" />
                  <span className="hidden md:inline">Войти</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <WelcomeBanner />
        <Tabs defaultValue="news" className="w-full">
          <TabsList className={`grid w-full mb-6 md:mb-8 ${user ? (isAdmin ? 'grid-cols-6' : 'grid-cols-4') : 'grid-cols-3'}`}>
            <TabsTrigger value="news" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <Newspaper className="w-4 h-4" />
              <span className="hidden sm:inline">Новости</span>
            </TabsTrigger>
            <TabsTrigger value="announcements" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <Megaphone className="w-4 h-4" />
              <span className="hidden sm:inline">Объявления</span>
            </TabsTrigger>
            <TabsTrigger value="messenger" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">Чат</span>
            </TabsTrigger>
            {user && (
              <TabsTrigger value="settings" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">Настройки</span>
              </TabsTrigger>
            )}
            {isAdmin && (
              <>
                <TabsTrigger value="admin" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
                  <Shield className="w-4 h-4" />
                  <span className="hidden sm:inline">Админ</span>
                </TabsTrigger>
                <TabsTrigger value="diagnostics" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
                  <Wrench className="w-4 h-4" />
                  <span className="hidden sm:inline">Диагностика</span>
                </TabsTrigger>
              </>
            )}
          </TabsList>

          <TabsContent value="news">
            <NewsSection />
          </TabsContent>

          <TabsContent value="announcements">
            <AnnouncementsSection />
          </TabsContent>

          <TabsContent value="messenger">
            <MessengerSection />
          </TabsContent>

          {user && (
            <TabsContent value="settings">
              <SettingsSection />
            </TabsContent>
          )}

          {isAdmin && (
            <>
              <TabsContent value="admin">
                <AdminGuide />
              </TabsContent>
              
              <TabsContent value="diagnostics">
            <div className="space-y-6">
              <div>
                <h2 className="text-gray-900 mb-2">Диагностика сервера</h2>
                <p className="text-gray-600">Проверка подключения к Edge Function и серверным сервисам</p>
              </div>
              
              <DataDiagnostics />
              
              <div className="grid gap-6 md:grid-cols-2">
                <ServerHealthCheck />
                <ConfigInfo />
              </div>

              <ApiTester />

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-sm mb-2">💡 Важно понимать:</h3>
                <ul className="text-sm text-blue-900 space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>Если при открытии URL в браузере вы видите ошибку 401 - <strong>это нормально!</strong> Edge Functions требуют заголовок авторизации.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>Зелёный статус выше означает, что сервер работает правильно с правильными заголовками.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>Если статус красный - Edge Function не развернута. Используйте кнопку "Functions" справа для развертывания.</span>
                  </li>
                </ul>
              </div>
            </div>
          </TabsContent>
            </>
          )}
        </Tabs>
      </main>

      {/* Auth Dialog for non-authenticated users */}
      <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Вход в систему</DialogTitle>
            <DialogDescription>
              Войдите или зарегистрируйтесь для доступа ко всем функциям
            </DialogDescription>
          </DialogHeader>
          <AuthForm onSuccess={() => setAuthDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
        <Toaster position="top-right" />
      </AuthProvider>
    </ThemeProvider>
  );
}
