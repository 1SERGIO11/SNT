import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Loader2, RefreshCw } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { useAuth } from '../contexts/AuthContext';

export function DataDiagnostics() {
  const { accessToken } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [newsData, setNewsData] = useState<any>(null);
  const [announcementsData, setAnnouncementsData] = useState<any>(null);
  const [messagesData, setMessagesData] = useState<any>(null);

  const testEndpoint = async (endpoint: string, needsAuth: boolean) => {
    try {
      const headers: any = {
        'Authorization': `Bearer ${publicAnonKey}`,
      };
      
      if (needsAuth && accessToken) {
        headers['x-user-token'] = accessToken;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0${endpoint}`,
        { headers }
      );

      const data = await response.json();
      
      return {
        status: response.status,
        ok: response.ok,
        data: data,
        raw: JSON.stringify(data, null, 2)
      };
    } catch (error) {
      return {
        status: 0,
        ok: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        raw: null
      };
    }
  };

  const runDiagnostics = async () => {
    setIsLoading(true);
    
    console.log('=== RUNNING DATA DIAGNOSTICS ===');
    
    const [news, announcements, messages] = await Promise.all([
      testEndpoint('/news', false),
      testEndpoint('/announcements', false),
      testEndpoint('/messages', true)
    ]);
    
    console.log('News result:', news);
    console.log('Announcements result:', announcements);
    console.log('Messages result:', messages);
    
    setNewsData(news);
    setAnnouncementsData(announcements);
    setMessagesData(messages);
    
    setIsLoading(false);
  };

  const renderResult = (title: string, data: any) => {
    if (!data) return null;

    return (
      <div className="space-y-2">
        <h3 className="text-sm">{title}</h3>
        <div className={`p-3 rounded-lg border ${data.ok ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-sm ${data.ok ? 'text-green-700' : 'text-red-700'}`}>
              Status: {data.status} {data.ok ? '✅' : '❌'}
            </span>
          </div>
          
          {data.error ? (
            <p className="text-sm text-red-700">Error: {data.error}</p>
          ) : (
            <div>
              <p className="text-sm text-gray-700 mb-2">
                Получено элементов: {
                  data.data?.news?.length || 
                  data.data?.announcements?.length || 
                  data.data?.messages?.length || 
                  0
                }
              </p>
              <details className="text-xs">
                <summary className="cursor-pointer text-blue-600 hover:text-blue-700">
                  Показать JSON
                </summary>
                <pre className="mt-2 p-2 bg-white rounded border overflow-x-auto">
                  {data.raw}
                </pre>
              </details>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Диагностика загрузки данных</CardTitle>
          <Button
            onClick={runDiagnostics}
            disabled={isLoading}
            size="sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Проверка...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Запустить тест
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!newsData && !announcementsData && !messagesData ? (
          <p className="text-sm text-gray-600">
            Нажмите "Запустить тест" чтобы проверить загрузку данных с сервера
          </p>
        ) : (
          <div className="space-y-4">
            {renderResult('Новости (/news)', newsData)}
            {renderResult('Объявления (/announcements)', announcementsData)}
            {renderResult('Сообщения (/messages)', messagesData)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
