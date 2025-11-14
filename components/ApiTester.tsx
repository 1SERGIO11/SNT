import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Loader2, Play, CheckCircle2, XCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { useAuth } from '../contexts/AuthContext';

interface TestResult {
  endpoint: string;
  status: 'idle' | 'running' | 'success' | 'error';
  statusCode?: number;
  response?: any;
  error?: string;
  duration?: number;
}

export function ApiTester() {
  const { accessToken } = useAuth();
  const [results, setResults] = useState<Record<string, TestResult>>({
    health: { endpoint: '/health', status: 'idle' },
    messages: { endpoint: '/messages (GET)', status: 'idle' },
  });

  const updateResult = (key: string, update: Partial<TestResult>) => {
    setResults(prev => ({
      ...prev,
      [key]: { ...prev[key], ...update }
    }));
  };

  const testHealth = async () => {
    updateResult('health', { status: 'running' });
    const startTime = Date.now();
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/health`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      
      const duration = Date.now() - startTime;
      
      if (response.ok) {
        const data = await response.json();
        updateResult('health', {
          status: 'success',
          statusCode: response.status,
          response: data,
          duration
        });
      } else {
        const errorText = await response.text();
        updateResult('health', {
          status: 'error',
          statusCode: response.status,
          error: errorText,
          duration
        });
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      updateResult('health', {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        duration
      });
    }
  };

  const testGetMessages = async () => {
    if (!accessToken) {
      updateResult('messages', {
        status: 'error',
        error: 'Требуется авторизация. Войдите в систему для тестирования этого endpoint.'
      });
      return;
    }

    updateResult('messages', { status: 'running' });
    const startTime = Date.now();
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/messages`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'x-user-token': accessToken
          }
        }
      );
      
      const duration = Date.now() - startTime;
      
      if (response.ok) {
        const data = await response.json();
        updateResult('messages', {
          status: 'success',
          statusCode: response.status,
          response: data,
          duration
        });
      } else {
        const errorText = await response.text();
        updateResult('messages', {
          status: 'error',
          statusCode: response.status,
          error: errorText,
          duration
        });
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      updateResult('messages', {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        duration
      });
    }
  };

  const testAll = async () => {
    await testHealth();
    if (accessToken) {
      await testGetMessages();
    }
  };

  const renderResult = (result: TestResult) => {
    const statusIcon = {
      idle: null,
      running: <Loader2 className="w-4 h-4 animate-spin text-blue-600" />,
      success: <CheckCircle2 className="w-4 h-4 text-green-600" />,
      error: <XCircle className="w-4 h-4 text-red-600" />
    }[result.status];

    const statusColor = {
      idle: 'secondary',
      running: 'default',
      success: 'default',
      error: 'destructive'
    }[result.status] as 'secondary' | 'default' | 'destructive';

    return (
      <div className="border rounded-lg p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {statusIcon}
            <span className="text-sm">{result.endpoint}</span>
          </div>
          {result.statusCode && (
            <Badge variant={statusColor}>
              HTTP {result.statusCode}
            </Badge>
          )}
        </div>

        {result.duration && (
          <div className="text-xs text-gray-500">
            Время отклика: {result.duration}ms
          </div>
        )}

        {result.status === 'success' && result.response && (
          <div className="bg-green-50 border border-green-200 rounded p-2">
            <pre className="text-xs overflow-auto max-h-32">
              {JSON.stringify(result.response, null, 2)}
            </pre>
          </div>
        )}

        {result.status === 'error' && result.error && (
          <div className="bg-red-50 border border-red-200 rounded p-2">
            <p className="text-xs text-red-700">{result.error}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Тестирование API</CardTitle>
            <CardDescription>Проверка всех endpoints</CardDescription>
          </div>
          <Button
            size="sm"
            onClick={testAll}
            disabled={Object.values(results).some(r => r.status === 'running')}
          >
            {Object.values(results).some(r => r.status === 'running') ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Play className="w-4 h-4 mr-2" />
            )}
            Тест всех
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!accessToken && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-sm text-yellow-800">
              ⚠️ Войдите в систему для тестирования protected endpoints
            </p>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={testHealth}
              disabled={results.health.status === 'running'}
            >
              {results.health.status === 'running' ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Play className="w-3 h-3" />
              )}
            </Button>
            <div className="flex-1">
              {renderResult(results.health)}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={testGetMessages}
              disabled={results.messages.status === 'running' || !accessToken}
            >
              {results.messages.status === 'running' ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Play className="w-3 h-3" />
              )}
            </Button>
            <div className="flex-1">
              {renderResult(results.messages)}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t">
          <p className="text-xs text-gray-500">
            💡 Используйте эти тесты для проверки работоспособности каждого endpoint отдельно
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
