import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, User, Mail, Linkedin, Facebook, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface QuestionOption {
  id: string;
  question: string;
  answer: string;
}

const predefinedQuestions: QuestionOption[] = [
  {
    id: '1',
    question: 'Tell me about John Ashley\'s background',
    answer: 'John Ashley Villanueva holds a Bachelors degree in Information Technology (2021-2025) and is a skilled full-stack developer proficient in React, TypeScript, and Node.js. With strong analytical abilities and adaptability in fast-paced environments, he excels at building innovative solutions that merge technical expertise with real-world problem-solving.'
  },
{
  id: '2',
  question: "What are John Ashley's main skills?",
  answer: `John Ashley is a **full-stack developer** with expertise in:

- **Frontend Development**: HTML, CSS, JavaScript, React, Bootstrap  
- **Backend Development**: PHP, Laravel, Python  
- **Database Management**: MySQL  

Additional technical skills include:

- Version control with Git  
- AI prompt engineering  
- Technical support  

He maintains a strong focus on **web development best practices** while continuously expanding his skill set.`
},


{
  id: '3',
  question: 'What kind of projects has John Ashley worked on?',
  answer: `John Ashley has delivered full-stack solutions across diverse industries:

**Web Developer – AIA Philippines** (Aug–Nov 2024)  
• Enhanced company websites using HTML/CSS, JavaScript, PHP, and Laravel  
• Improved UX and backend functionality  
• Built SDA Management System with member tracking features

**Web Developer – T-Mobelli Kitchens** (Aug–Nov 2024)  
• Developed automated inventory and purchase order system using Laravel  
• Streamlined operations with costing and PO features  
• Deployed system for internal use

**Capstone Project – Integrated Management System** (2024–2025)  
• Built with React, Laravel, and MySQL  
• Implemented real-time analytics, role-based access, and workflow automation  
• Integrated inventory, transfers, and returns management


Each project showcases his ability to combine technical precision with user-focused design.`
},

{
  id: '4',
  question: 'How can I contact John Ashley?',
  answer: `  You can reach out to **John Ashley** through any of the following channels:

  - [villanuevajohn519@gmail.com](mailto:villanuevajohn519@gmail.com)
  - [linkedin.com/in/john-ashley-villanueva-29b607265](https://www.linkedin.com/in/john-ashley-villanueva-29b607265)
  - [facebook.com/AZHLEEH](https://www.facebook.com/AZHLEEH)
  - [github.com/Ashlipogi](https://github.com/Ashlipogi)

You can also reach out via this website — go to **Contact** and fill out the **Send Message** form.

John Ashley is always open to discussing **new opportunities** and **collaborative projects**.`
},


  {
    id: '5',
    question: 'What makes John Ashley unique as a developer?',
    answer: 'John Ashley combines technical expertise with creative problem-solving and excellent communication skills. The ability to translate complex technical concepts into user-friendly solutions, along with a passion for continuous learning and mentoring others, sets John Ashley apart as a frontend enthusiast and backend beginner.'
  },
  {
    id: '6',
    question: 'What are John Ashley\'s career goals?',
    answer: 'John Ashley aims to continue growing as a full-stack developer while exploring emerging technologies like AI/ML integration and cloud-native architectures. The goal is to lead innovative projects that make a positive impact while building strong, collaborative teams in the web development field.'
  }
];

const ThinkingDots = () => (
  <span className="flex gap-1 items-center h-5">
    <span className="animate-bounce" style={{ animationDelay: '0s' }}>.</span>
    <span className="animate-bounce" style={{ animationDelay: '.2s' }}>.</span>
    <span className="animate-bounce" style={{ animationDelay: '.4s' }}>.</span>
  </span>
);

const ChatBot = () => {
  const [hasAskedQuestion, setHasAskedQuestion] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      text: "Hi! I'm John Ashley's AI Assistant. I can answer questions about John Ashley's background, skills, and experience. Choose a question below to get started!",
      isUser: false,
      timestamp: new Date()
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    // Use requestAnimationFrame to ensure DOM is updated
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end'
      });
    });
  };

  const scrollToMessage = (messageId: string) => {
    // Scroll to specific message
    requestAnimationFrame(() => {
      const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
      if (messageElement) {
        messageElement.scrollIntoView({ 
          behavior: 'smooth',
          block: 'center'
        });
      } else {
        // Fallback to bottom if message not found
        scrollToBottom();
      }
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleQuestionClick = (question: QuestionOption) => {
    setHasAskedQuestion(true);

    const userMessageId = Date.now().toString();
    const thinkingMessageId = (Date.now() + 1).toString();
    const botMessageId = (Date.now() + 2).toString();

    const userMessage: Message = {
      id: userMessageId,
      text: question.question,
      isUser: true,
      timestamp: new Date()
    };

    // Instead of text, use a flag for thinking message
    const thinkingMessage: Message = {
      id: thinkingMessageId,
      text: "__thinking__", // special marker
      isUser: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage, thinkingMessage]);

    // Scroll to the user's question after a brief delay to ensure DOM update
    setTimeout(() => {
      scrollToMessage(userMessageId);
    }, 100);

    // After 5 seconds, replace "Thinking..." with the actual answer
    setTimeout(() => {
      setMessages(prev => {
        const filtered = prev.filter(msg => msg.id !== thinkingMessageId);
        return [
          ...filtered,
          {
            id: botMessageId,
            text: question.answer,
            isUser: false,
            timestamp: new Date()
          }
        ];
      });
      scrollToMessage(botMessageId);
    }, 5000);
  };

  const clearChat = () => {
    setHasAskedQuestion(false);
    setMessages([
      {
        id: '0',
        text: "Hi! I'm John Ashley's AI Assistant. I can answer questions about John Ashley's background, skills, and experience. Choose a question below to get started!",
        isUser: false,
        timestamp: new Date()
      }
    ]);
  };

  return (
    <>
      {/* Toggle Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close chat assistant' : 'Open chat assistant'}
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
          <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-3 border-b border-gray-200 bg-white p-3">
            <div className="flex min-w-0 items-center gap-2">
              <img
                src="imgs/Layer.png"
                alt=""
                className="h-8 w-8 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <CardTitle className="truncate text-base font-semibold text-gray-800">
                  Ash AI Assistant
                </CardTitle>
                <p className="text-xs text-gray-500">Ask me about John Ashley</p>
              </div>
            </div>
            <Button
              onClick={clearChat}
              variant="ghost"
              size="sm"
              className="shrink-0 text-gray-600 hover:bg-gray-100 hover:text-gray-800"
            >
              Clear
            </Button>
          </CardHeader>

          <CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
            {/* Messages (scrollable) */}
            <ScrollArea 
              ref={scrollAreaRef}
              className="min-h-0 flex-1 p-0"
            >
              <div className="space-y-3 p-3">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    data-message-id={message.id}
                    className={`flex ${message.isUser ? 'justify-end' : 'justify-start'} transition-all duration-300`}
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
                            className="h-6 w-6 shrink-0 object-contain"
                          />
                        )}
                        {message.isUser && <User className="mt-0.5 h-4 w-4 flex-shrink-0" />}
                        <div className="min-w-0 flex-1">
                          <div className="break-words text-sm leading-relaxed whitespace-pre-line">
                            {message.text === "__thinking__" ? (
                              <span className="flex items-center">
                                Thinking <ThinkingDots />
                              </span>
                            ) : (
                              <ReactMarkdown
                                components={{
                                  p: ({ children }) => (
                                    <p className="mb-2 last:mb-0">{children}</p>
                                  ),
                                  ul: ({ children }) => (
                                    <ul className="my-2 list-disc space-y-2 pl-4">{children}</ul>
                                  ),
                                  li: ({ children }) => (
                                    <li className="pl-1">{children}</li>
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
                                        target={href?.startsWith('mailto:') ? undefined : '_blank'}
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 break-words text-blue-700 underline"
                                      >
                                        {Icon && <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />}
                                        {children}
                                      </a>
                                    );
                                  },
                                }}
                              >
                                {message.text}
                              </ReactMarkdown>
                            )}
                          </div>
                          <span className="mt-1 block text-xs opacity-70">
                            {message.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Question suggestions */}
            <div className="shrink-0 border-t border-gray-200 bg-gray-50/80 p-3">
              <p className="mb-2 text-xs font-semibold text-gray-600">Suggested questions</p>
              <ScrollArea className="h-32">
                <div className="space-y-2 pr-3">
                  {predefinedQuestions.map((question) => (
                    <Button
                      key={question.id}
                      onClick={() => handleQuestionClick(question)}
                      variant="outline"
                      size="sm"
                      className="h-auto min-h-9 w-full justify-start whitespace-normal break-words border-gray-200 bg-white px-3 py-2 text-left text-xs leading-snug transition-colors hover:border-gray-400 hover:bg-gray-100 hover:text-gray-900"
                    >
                      {question.question}
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default ChatBot;