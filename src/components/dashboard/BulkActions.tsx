import { Button } from '@/components/ui/button';

export default function BulkActions() {
  return (
    <div className="flex items-center space-x-2">
      <Button variant="outline" size="sm">Approve Selected</Button>
      <Button variant="destructive" size="sm">Reject Selected</Button>
      <Button variant="secondary" size="sm">Delete Selected</Button>
    </div>
  );
}
