import { useState, type FormEvent } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { PageHeading } from '@/components/shared/PageHeading';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

type ExampleRow = { name: string; category: string; status: string };
const rows: ExampleRow[] = [
  { name: 'Navigation shell', category: 'Layout', status: 'Ready' },
  { name: 'Theme presets', category: 'Appearance', status: 'Ready' },
  { name: 'Shared table', category: 'Data display', status: 'Ready' },
];
const columns: ColumnDef<ExampleRow>[] = [
  { accessorKey: 'name', header: 'Component' },
  { accessorKey: 'category', header: 'Category' },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant="secondary">{row.original.status}</Badge> },
];
export function ComponentsPage() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [enabled, setEnabled] = useState(true);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    toast.success(`Hello, ${name.trim()}!`);
    setOpen(false);
  }
  return <div className="mx-auto w-full max-w-[1440px] space-y-6 p-4 sm:p-6">
    <PageHeading title="Component examples" description="Use these shared controls to build consistent screens." />
    <Tabs defaultValue="controls"><TabsList><TabsTrigger value="controls">Controls</TabsTrigger><TabsTrigger value="table">Table</TabsTrigger></TabsList>
      <TabsContent value="controls" className="mt-4 space-y-4">
        <Card><CardHeader><CardTitle>Buttons & feedback</CardTitle><CardDescription>Try the dialog and toast examples.</CardDescription></CardHeader><CardContent className="flex flex-wrap gap-3">
          <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button>Open example dialog</Button></DialogTrigger><DialogContent><form onSubmit={submit} className="space-y-4"><DialogHeader><DialogTitle>Example dialog</DialogTitle><DialogDescription>A local UI example. Enter any name to preview feedback.</DialogDescription></DialogHeader><div className="space-y-2"><Label htmlFor="example-name">Name</Label><Input id="example-name" value={name} onChange={event => setName(event.target.value)} placeholder="Your name" required /></div><DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={!name.trim()}>Show greeting</Button></DialogFooter></form></DialogContent></Dialog>
          <Button variant="outline" onClick={() => toast.info('Your shared components are ready.')}>Show toast</Button><Button variant="secondary">Secondary</Button><Button variant="ghost">Ghost</Button>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Inputs & toggles</CardTitle><CardDescription>Local examples for future forms.</CardDescription></CardHeader><CardContent className="max-w-lg space-y-5"><div className="space-y-2"><Label htmlFor="sample-input">Example input</Label><Input id="sample-input" placeholder="Start typing…" /></div><div className="flex items-center gap-3"><Switch id="sample-switch" checked={enabled} onCheckedChange={setEnabled} /><Label htmlFor="sample-switch">Example option {enabled ? 'enabled' : 'disabled'}</Label></div></CardContent></Card>
      </TabsContent>
      <TabsContent value="table" className="mt-4"><DataTable columns={columns} data={rows} /></TabsContent>
    </Tabs>
  </div>;
}
