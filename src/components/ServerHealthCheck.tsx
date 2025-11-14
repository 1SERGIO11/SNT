import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CheckCircle2, XCircle, Loader2, RefreshCw } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function ServerHealthCheck() {
  const [status, setStatus] = useState<'checking' | 'healthy' | 'error' | 'idle'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [responseData, setResponseData] = useState<any>(null);

  const checkHealth = async () => {
    setStatus('checking');
    setErrorMessage('');
    setResponseData(null);

    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/health`;
      console.log('=== DIAGNOSTICS: Checking server health ===');
      console.log('URL:', url);
      console.log('Project ID:', projectId);
      console.log('Anon Key:', publicAnonKey.substring(0, 30) + '...');
      
      const startTime = Date.now();
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });
      const endTime = Date.now();
      const duration = endTime - startTime;

      console.log('Response status:', response.status);
      console.log('Response time:', duration + 'ms');
      
      if (response.ok) {
        const data = await response.json();
        console.log('✓ Response data:', data);
        setResponseData({ ...data, responseTime: duration + 'ms' });
        setStatus('healthy');
      } else {
        const errorText = await response.text();
        console.error('✗ Server responded with error:', response.status, errorText);
        setErrorMessage(`HTTP ${response.status}: ${errorText}`);
        setStatus('error');
      }
    } catch (error) {
      console.error('✗ Failed to connect to server:', error);
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error message:', errorMsg);
      console.error('Error stack:', error instanceof Error ? error.stack : 'N/A');
      
      // More detailed error message
      let detailedError = `Ошибка подключения: ${errorMsg}`;
      if (errorMsg.includes('Failed to fetch')) {
        detailedError += '\n\nВозможные причины:\n- Edge Function не развернута\n- Неправильное имя функции\n- Проблемы с CORS\n- Блокировка на уровне сети';
      }
      
      setErrorMessage(detailedError);
      setStatus('error');
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Проверка сервера</CardTitle>
            <CardDescription>Статус подключения к Edge Function</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={checkHealth}
            disabled={status === 'checking'}
          >
            {status === 'checking' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="text-sm">Статус:</div>
          {status === 'checking' && (
            <Badge variant="secondary" className="gap-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              Проверка...
            </Badge>
          )}
          {status === 'healthy' && (
            <Badge variant="default" className="gap-2 bg-green-600">
              <CheckCircle2 className="w-3 h-3" />
              Сервер работает
            </Badge>
          )}
          {status === 'error' && (
            <Badge variant="destructive" className="gap-2">
              <XCircle className="w-3 h-3" />
              Ошибка подключения
            </Badge>
          )}
          {status === 'idle' && (
            <Badge variant="outline">Ожидание</Badge>
          )}
        </div>

        {status === 'healthy' && responseData && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-800 mb-2">✓ Сервер успешно развернут и отвечает на запросы</p>
            <pre className="text-xs bg-white p-2 rounded border overflow-auto">
              {JSON.stringify(responseData, null, 2)}
            </pre>
          </div>
        )}

        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800 mb-2">✗ Не удается подключиться к серверу</p>
            <p className="text-xs text-red-700 mb-2">{errorMessage}</p>
            <div className="text-xs text-red-600 space-y-1">
              <p>Возможные причины:</p>
              <ul className="list-disc list-inside pl-2 space-y-1">
                <li>Edge Function не развернута в Supabase Dashboard</li>
                <li>Функция развернута с неправильным именем (должна быть "make-server-6765bfa0")</li>
                <li>Проблемы с сетевым подключением</li>
              </ul>
              <p className="mt-2">
                <a 
                  href="https://supabase.com/dashboard/project/wyueeiwxxnrjldlbsxhp/functions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  → Открыть Edge Functions в Supabase Dashboard
                </a>
              </p>
            </div>
          </div>
        )}

        <div className="text-xs text-gray-500 space-y-1">
          <p><strong>Endpoint:</strong> /make-server-6765bfa0/health</p>
          <p><strong>Project ID:</strong> {projectId}</p>
          <p><strong>Anon Key:</strong> {publicAnonKey.substring(0, 20)}...</p>
        </div>
      </CardContent>
    </Card>
  );
}
