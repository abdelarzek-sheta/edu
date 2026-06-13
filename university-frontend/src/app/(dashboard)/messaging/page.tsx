import { MessageSquare } from 'lucide-react';
import { Card, EmptyState } from '@/components/ui/card';

export default function MessagingIndexPage() {
  return (
    <Card className="h-full flex items-center justify-center">
      <EmptyState
        icon={<MessageSquare className="h-10 w-10" />}
        title="Select a conversation"
        description="Choose a conversation from the list to start messaging."
      />
    </Card>
  );
}
