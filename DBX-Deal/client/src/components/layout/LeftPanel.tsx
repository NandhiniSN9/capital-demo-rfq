import { DocumentLibrary } from '../documents/DocumentLibrary';
import { ConversationHistory } from '../chat/ConversationHistory';

export function LeftPanel() {
  return (
    <div className="flex h-full flex-col bg-slate-950 border-r border-slate-800/50">
      <div className="flex-1 overflow-y-auto">
        <DocumentLibrary />
        <ConversationHistory />
      </div>
    </div>
  );
}
