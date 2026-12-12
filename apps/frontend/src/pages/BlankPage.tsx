import { File } from 'lucide-react';
import { PageHeading } from '@/components/shared/PageHeading';
import { Card, CardContent } from '@/components/ui/card';
export function BlankPage() {
  return <div className="mx-auto w-full max-w-[1440px] space-y-6 p-4 sm:p-6"><PageHeading title="Blank page" description="A place for your first feature." /><Card className="border-dashed"><CardContent className="flex min-h-72 flex-col items-center justify-center gap-3 text-center"><File className="size-8 text-muted-foreground" /><p className="font-medium">Ready for your next idea</p><p className="text-sm text-muted-foreground">Build your screen here using the shared components.</p></CardContent></Card></div>;
}
