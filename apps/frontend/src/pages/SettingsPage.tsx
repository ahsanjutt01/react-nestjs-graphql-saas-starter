import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeading } from '@/components/shared/PageHeading';
import { appConfig } from '@/config/app';
export function SettingsPage() {
  return <div className="mx-auto w-full max-w-[1440px] space-y-6 p-4 sm:p-6"><PageHeading title="Workspace settings" description="The foundation for your next project." />
    <Card><CardHeader><CardTitle>Appearance</CardTitle><CardDescription>Use the palette button in the toolbar to choose a theme.</CardDescription></CardHeader><CardContent className="text-sm text-muted-foreground">Theme and sidebar pin preferences are saved in this browser.</CardContent></Card>
    <Card><CardHeader><CardTitle>{appConfig.name}</CardTitle><CardDescription>{appConfig.description}</CardDescription></CardHeader><CardContent className="text-sm text-muted-foreground">Version {appConfig.version} · Local starter workspace</CardContent></Card>
  </div>;
}
