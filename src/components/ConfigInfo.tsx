import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { useState } from 'react';

export function ConfigInfo() {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const healthUrl = `https://${projectId}.supabase.co/functions/v1/make-server-6765bfa0/health`;
  const dashboardUrl = `https://supabase.com/dashboard/project/${projectId}`;
  const functionsUrl = `${dashboardUrl}/functions`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Конфигурация проекта</CardTitle>
        <CardDescription>Информация о подключении к Supabase</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Project ID */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm">Project ID:</span>
            <Badge variant="outline">{projectId}</Badge>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-between"
            onClick={() => copyToClipboard(projectId, 'projectId')}
          >
            <span className="text-xs font-mono truncate">{projectId}</span>
            {copiedField === 'projectId' ? (
              <Check className="w-3 h-3 ml-2 flex-shrink-0 text-green-600" />
            ) : (
              <Copy className="w-3 h-3 ml-2 flex-shrink-0" />
            )}
          </Button>
        </div>

        {/* Anon Key */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm">Anon Key:</span>
            <Badge variant="outline">Public</Badge>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-between"
            onClick={() => copyToClipboard(publicAnonKey, 'anonKey')}
          >
            <span className="text-xs font-mono truncate">{publicAnonKey.substring(0, 40)}...</span>
            {copiedField === 'anonKey' ? (
              <Check className="w-3 h-3 ml-2 flex-shrink-0 text-green-600" />
            ) : (
              <Copy className="w-3 h-3 ml-2 flex-shrink-0" />
            )}
          </Button>
        </div>

        {/* Base URL */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm">Base URL:</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-between"
            onClick={() => copyToClipboard(`https://${projectId}.supabase.co`, 'baseUrl')}
          >
            <span className="text-xs font-mono truncate">https://{projectId}.supabase.co</span>
            {copiedField === 'baseUrl' ? (
              <Check className="w-3 h-3 ml-2 flex-shrink-0 text-green-600" />
            ) : (
              <Copy className="w-3 h-3 ml-2 flex-shrink-0" />
            )}
          </Button>
        </div>

        {/* Function Name */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm">Function Name:</span>
            <Badge variant="secondary">make-server-6765bfa0</Badge>
          </div>
        </div>

        {/* Health Endpoint */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm">Health Endpoint:</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-between"
            onClick={() => copyToClipboard(healthUrl, 'healthUrl')}
          >
            <span className="text-xs font-mono truncate">{healthUrl}</span>
            {copiedField === 'healthUrl' ? (
              <Check className="w-3 h-3 ml-2 flex-shrink-0 text-green-600" />
            ) : (
              <Copy className="w-3 h-3 ml-2 flex-shrink-0" />
            )}
          </Button>
        </div>

        {/* Quick Links */}
        <div className="pt-4 border-t space-y-2">
          <p className="text-sm mb-2">Быстрые ссылки:</p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="justify-start"
              onClick={() => window.open(dashboardUrl, '_blank')}
            >
              <ExternalLink className="w-3 h-3 mr-2" />
              Dashboard
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="justify-start"
              onClick={() => window.open(functionsUrl, '_blank')}
            >
              <ExternalLink className="w-3 h-3 mr-2" />
              Functions
            </Button>
          </div>
        </div>

        {/* cURL Example */}
        <div className="pt-4 border-t space-y-2">
          <p className="text-sm mb-2">Тест через cURL:</p>
          <div className="bg-gray-900 text-gray-100 p-3 rounded text-xs font-mono overflow-x-auto">
            <code>
              curl -H "Authorization: Bearer {publicAnonKey.substring(0, 30)}..." \<br />
              &nbsp;&nbsp;{healthUrl}
            </code>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => copyToClipboard(`curl -H "Authorization: Bearer ${publicAnonKey}" ${healthUrl}`, 'curl')}
          >
            {copiedField === 'curl' ? (
              <>
                <Check className="w-3 h-3 mr-2 text-green-600" />
                Скопировано!
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 mr-2" />
                Копировать полную команду
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
