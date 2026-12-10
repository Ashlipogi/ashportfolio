
import { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  User,
  Mail,
  Linkedin,
  Facebook,
  Github,
  Send,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface ChatRequestMessage {
  role: 'user' | 'model';
  text: string;
}

interface ChatResponse {
  answer?: unknown;
  error?: unknown;
}

const suggestedQuestions = [
  "Tell me about John Ashley's background",
  "What are John Ashley's main skills?",
  "What kind of projects has John Ashley worked on?",
  "How can I contact John Ashley?",
  "What makes John Ashley unique as a developer?",
  "What are John Ashley's career goals?",
];

const welcomeMessage: Message = {
  id: '0',
  text: "Hi! I'm John Ashley's AI Assistant. I can answer questions about his background, skills, projects, and experience. What would you like to know?",
  isUser: false,
  timestamp: new Date(),
};

const ThinkingDots = () => (
  <span className="flex h-5 items-center gap-1">
    <span className="animate-bounce">.</span>
    <span
      className="animate-bounce"
      style={{ animationDelay: '.2s' }}
    >
      .
    </span>
    <span
      className="animate-bounce"
      style={{ animationDelay: '.4s' }}
    >
      .
    </span>
  </span>
);

const ChatBot = ({ initiallyOpen = false }: { initiallyOpen?: boolean }) => {
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  const [isLoading, setIsLoading] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    welcomeMessage,
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const requestInFlightRef = useRef(false);

  // Automatically scroll to the latest message.
  useEffect(() => {
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
      });
    });
  }, [messages, isLoading]);

  // Send message to Gemini through the backend.
  const sendMessage = async (text: string) => {
    const trimmedText = text.trim();

    if (!trimmedText || requestInFlightRef.current) return;
    if (trimmedText.length > 1000) return;
    requestInFlightRef.current = true;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      text: trimmedText,
      isUser: true,
      timestamp: new Date(),
    };

    // Get previous conversation history.
    // Exclude the welcome message and keep the latest messages.
    const conversation: ChatRequestMessage[] = [
      ...messages
        .filter((message) => message.id !== '0')
        .slice(-18)
        .map((message) => ({
          role: message.isUser ? 'user' as const : 'model' as const,
          text: message.text,
        })),

      {
        role: 'user',
        text: trimmedText,
      },
    ];

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: conversation,
        }),
      });

      const responseText = await response.text();
      let data: ChatResponse = {};

      if (responseText.trim()) {
        try {
          const parsedData: unknown = JSON.parse(responseText);

          if (
            typeof parsedData === 'object' &&
            parsedData !== null &&
            !Array.isArray(parsedData)
          ) {
            data = parsedData as ChatResponse;
          }
        } catch {
          // Handle empty or non-JSON API responses below.
        }
      }

      if (!response.ok) {
        const errorCode = typeof data.error === 'string' ? data.error : '';
        if (response.status === 429 || errorCode === 'rate_limited') {
          throw new Error('You have sent several messages recently. Please wait a few minutes and try again.');
        }
        if (errorCode === 'invalid_request' || response.status === 400) {
          throw new Error('That message could not be sent. Please shorten it and try again.');
        }
        throw new Error('The assistant is temporarily unavailable. Please try again shortly.');
      }

      if (typeof data.answer !== 'string' || !data.answer.trim()) {
        throw new Error('The assistant is temporarily unavailable. Please try again shortly.');
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        text: data.answer,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);

    } catch (error) {
      const userFacingError = error instanceof TypeError
        ? 'Unable to connect right now. Check your connection and try again.'
        : error instanceof Error
          ? error.message
          : 'The assistant is temporarily unavailable. Please try again shortly.';

      const errorMessage: Message = {
        id: crypto.randomUUID(),
        text: userFacingError,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((previous) => [
        ...previous,
        errorMessage,
      ]);

    } finally {
      requestInFlightRef.current = false;
      setIsLoading(false);
    }
  };

  // Handle suggested questions.
  const handleQuestionClick = (question: string) => {
    sendMessage(question);
  };

  // Clear conversation.
  const clearChat = () => {
    if (isLoading) return;

    setMessages([
      {
        ...welcomeMessage,
        timestamp: new Date(),
      },
    ]);

    setInput('');
  };

  // Handle message submission.
  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={
          isOpen ? 'Close chat assistant' : 'Open chat assistant'
        }
        aria-expanded={isOpen}
        className="fixed bottom-6 right-6 z-[1000] h-14 w-14 rounded-full border-2 border-white/20 bg-black text-white shadow-2xl transition-all duration-300 hover:bg-gray-900 animate-glow-pulse"
        size="icon"
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </Button>

      {/* Chat Window */}
      {isOpen && (
        <Card
          role="dialog"
          aria-label="Ash AI Assistant"
          className="fixed bottom-24 right-4 z-[1000] flex h-[30rem] max-h-[calc(100dvh-7rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden border border-gray-200 bg-white/95 shadow-2xl backdrop-blur-lg animate-in slide-in-from-bottom-5 duration-300 sm:right-6"
        >
          {/* Header */}
          <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-3 border-b border-gray-200 bg-white p-3">

            <div className="flex min-w-0 items-center gap-2">
              <img
                src="imgs/Layer.png"
                alt="Ash AI"
                width="32"
                height="32"
                className="h-8 w-8 shrink-0 object-contain"
              />

              <div className="min-w-0">
                <CardTitle className="truncate text-base font-semibold text-gray-800">
                  Ash AI Assistant
                </CardTitle>

                <p className="text-xs text-gray-500">
                  Powered by Gemini AI
                </p>
              </div>
            </div>

            <Button
              onClick={clearChat}
              variant="ghost"
              size="sm"
              disabled={isLoading}
              className="shrink-0 text-gray-600 hover:bg-gray-100 hover:text-gray-800"
            >
              Clear
            </Button>

          </CardHeader>

          <CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">

            {/* Messages */}
            <ScrollArea className="min-h-0 flex-1 p-0">

              <div className="space-y-3 p-3">

                {messages.map((message) => (

                  <div
                    key={message.id}
                    data-message-id={message.id}
                    className={`flex ${
                      message.isUser
                        ? 'justify-end'
                        : 'justify-start'
                    } transition-all duration-300`}
                  >

                    <div
                      className={`max-w-[88%] rounded-xl p-3 shadow-sm ${
                        message.isUser
                          ? 'bg-black text-white'
                          : 'border border-gray-200 bg-gray-100 text-gray-800'
                      }`}
                    >

                      <div className="flex min-w-0 items-start gap-2">

                        {!message.isUser && (
                          <img
                            src="imgs/Layer.png"
                            alt=""
                            width="24"
                            height="24"
                            className="h-6 w-6 shrink-0 object-contain"
                          />
                        )}

                        {message.isUser && (
                          <User className="mt-0.5 h-4 w-4 flex-shrink-0" />
                        )}

                        <div className="min-w-0 flex-1">

                          <div className="break-words text-sm leading-relaxed">

                            <ReactMarkdown
                              components={{
                                p: ({ children }) => (
                                  <p className="mb-2 last:mb-0">
                                    {children}
                                  </p>
                                ),

                                ul: ({ children }) => (
                                  <ul className="my-2 list-disc space-y-2 pl-4">
                                    {children}
                                  </ul>
                                ),

                                ol: ({ children }) => (
                                  <ol className="my-2 list-decimal space-y-2 pl-4">
                                    {children}
                                  </ol>
                                ),

                                li: ({ children }) => (
                                  <li className="pl-1">
                                    {children}
                                  </li>
                                ),

                                a: ({ href, children }) => {
                                  const Icon = href?.startsWith('mailto:')
                                    ? Mail
                                    : href?.includes('linkedin.com')
                                      ? Linkedin
                                      : href?.includes('facebook.com')
                                        ? Facebook
                                        : href?.includes('github.com')
                                          ? Github
                                          : null;

                                  return (
                                    <a
                                      href={href}
                                      target={
                                        href?.startsWith('mailto:')
                                          ? undefined
                                          : '_blank'
                                      }
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 break-words text-blue-700 underline"
                                    >
                                      {Icon && (
                                        <Icon
                                          aria-hidden="true"
                                          className="h-4 w-4 shrink-0"
                                        />
                                      )}

                                      {children}
                                    </a>
                                  );
                                },
                              }}
                            >
                              {message.text}
                            </ReactMarkdown>

                          </div>

                          <span className="mt-1 block text-xs opacity-70">
                            {message.timestamp.toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>

                        </div>
                      </div>
                    </div>
                  </div>

                ))}

                {/* Thinking Indicator */}
                {isLoading && (
                  <div className="flex justify-start">

                    <div className="flex max-w-[88%] items-center gap-2 rounded-xl border border-gray-200 bg-gray-100 p-3 text-gray-800">

                      <img
                        src="imgs/Layer.png"
                        alt=""
                        width="24"
                        height="24"
                        className="h-6 w-6 shrink-0 object-contain"
                      />

                      <div className="flex items-center text-sm">
                        Thinking
                        <ThinkingDots />
                      </div>

                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />

              </div>
            </ScrollArea>

            {/* Suggested Questions */}
            {messages.length === 1 && (
              <div className="shrink-0 border-t border-gray-200 bg-gray-50/80 p-3">

                <p className="mb-2 text-xs font-semibold text-gray-600">
                  Suggested questions
                </p>

                <ScrollArea className="h-32">

                  <div className="space-y-2 pr-3">

                    {suggestedQuestions.map((question) => (

                      <Button
                        key={question}
                        onClick={() => handleQuestionClick(question)}
                        variant="outline"
                        size="sm"
                        disabled={isLoading}
                        className="h-auto min-h-9 w-full justify-start whitespace-normal break-words border-gray-200 bg-white px-3 py-2 text-left text-xs leading-snug transition-colors hover:border-gray-400 hover:bg-gray-100 hover:text-gray-900"
                      >
                        {question}
                      </Button>

                    ))}

                  </div>
                </ScrollArea>
              </div>
            )}

            {/* Message Input */}
            <form
              onSubmit={handleSubmit}
              className="flex shrink-0 items-center gap-2 border-t border-gray-200 bg-white p-3"
            >

              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask me anything..."
                disabled={isLoading}
                maxLength={1000}
                className="h-10 min-w-0 flex-1 rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm text-gray-800 outline-none transition focus:border-gray-500 focus:ring-1 focus:ring-gray-300 disabled:opacity-50"
              />

              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="h-10 w-10 shrink-0 bg-black text-white hover:bg-gray-800"
              >
                <Send className="h-4 w-4" />
              </Button>

            </form>

          </CardContent>
        </Card>
      )}
    </>
  );
};

export default ChatBot;
