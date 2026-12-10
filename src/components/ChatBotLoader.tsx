import { lazy, Suspense, useState } from 'react';
import { MessageCircle } from 'lucide-react';

const ChatBot = lazy(() => import('./ChatBot'));

function ChatLauncher({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Open chat assistant"
      aria-expanded={false}
      className="fixed bottom-6 right-6 z-[1000] flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/20 bg-black text-white shadow-2xl transition-all duration-300 hover:bg-gray-900 animate-glow-pulse"
    >
      <MessageCircle aria-hidden="true" className="h-6 w-6" />
    </button>
  );
}

export default function ChatBotLoader() {
  const [requested, setRequested] = useState(false);

  if (!requested) return <ChatLauncher onOpen={() => setRequested(true)} />;

  return (
    <Suspense fallback={<ChatLauncher onOpen={() => setRequested(true)} />}>
      <ChatBot initiallyOpen />
    </Suspense>
  );
}
