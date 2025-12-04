import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Bot, User, Sparkles, Mic, MicOff, 
  Pill, Droplets, Activity, AlertTriangle, Loader2
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const suggestedQuestions = [
  { icon: Pill, text: 'What are the side effects of my medications?' },
  { icon: Droplets, text: 'How much water should I drink daily?' },
  { icon: Activity, text: 'What does my blood pressure reading mean?' },
  { icon: AlertTriangle, text: 'Can I take my medications together?' },
];

// Mock AI responses based on keywords
const generateResponse = (message: string, state: any): string => {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('water') || lowerMessage.includes('hydration') || lowerMessage.includes('drink')) {
    const progress = Math.round((state.todayHydration / state.hydrationGoal.dailyGoalMl) * 100);
    return `Great question about hydration! 💧

**Your Current Status:**
- Today's intake: ${(state.todayHydration / 1000).toFixed(1)}L
- Daily goal: ${(state.hydrationGoal.dailyGoalMl / 1000).toFixed(1)}L
- Progress: ${progress}%

**Recommendations:**
- Adults typically need 2-3 liters of water daily
- Increase intake during hot weather or exercise
- Spread water consumption throughout the day
- Watch for signs of dehydration: dark urine, fatigue, headaches

${progress < 50 ? "⚠️ You're behind on your water goal today. Try to drink more water!" : "✅ Great job staying hydrated!"}`;
  }

  if (lowerMessage.includes('medication') || lowerMessage.includes('medicine') || lowerMessage.includes('pill') || lowerMessage.includes('dose')) {
    const activeMeds = state.medications.filter((m: any) => m.isActive);
    return `Here's information about your medications: 💊

**Active Medications (${activeMeds.length}):**
${activeMeds.length > 0 
  ? activeMeds.map((m: any) => `- ${m.name} (${m.dosage})`).join('\n')
  : 'No active medications'}

**General Tips:**
- Always take medications at the same time each day
- Don't skip doses without consulting your doctor
- Store medications properly (away from heat/moisture)
- Keep a record of any side effects

**Important:** For specific medical advice about your medications, please consult your healthcare provider.`;
  }

  if (lowerMessage.includes('blood pressure') || lowerMessage.includes('bp')) {
    const recentBP = state.vitalsLogs.filter((v: any) => v.type === 'blood_pressure').slice(-1)[0];
    return `Let me explain blood pressure: ❤️

**Understanding Blood Pressure:**
- **Normal:** Less than 120/80 mmHg
- **Elevated:** 120-129/less than 80 mmHg
- **High (Stage 1):** 130-139/80-89 mmHg
- **High (Stage 2):** 140+/90+ mmHg

${recentBP 
  ? `**Your Recent Reading:** ${recentBP.value}/${recentBP.secondaryValue} mmHg
${recentBP.value < 120 && recentBP.secondaryValue < 80 
    ? "✅ Your blood pressure appears to be in the normal range!"
    : "⚠️ Your reading may be elevated. Consider monitoring regularly and consulting your doctor."}`
  : "📊 No recent blood pressure readings found. Consider logging your BP regularly."}

**Tips for Healthy BP:**
- Reduce sodium intake
- Exercise regularly
- Manage stress
- Limit alcohol and caffeine`;
  }

  if (lowerMessage.includes('side effect') || lowerMessage.includes('interaction')) {
    return `Regarding medication side effects and interactions: ⚠️

**Important Safety Information:**

1. **Common Side Effects:**
   - Most medications can cause mild side effects
   - Common ones include: nausea, dizziness, headache, fatigue
   - These often improve as your body adjusts

2. **Drug Interactions:**
   - Always inform your doctor about ALL medications you take
   - This includes over-the-counter drugs and supplements
   - Some foods can also interact with medications

3. **When to Seek Help:**
   - Severe allergic reactions (difficulty breathing, swelling)
   - Unusual bleeding or bruising
   - Severe or persistent side effects

**⚠️ Disclaimer:** This is general information only. For specific concerns about YOUR medications, please consult your doctor or pharmacist.`;
  }

  if (lowerMessage.includes('sleep') || lowerMessage.includes('insomnia')) {
    return `Let's talk about sleep and health: 😴

**Recommended Sleep Duration:**
- Adults: 7-9 hours per night
- Teens: 8-10 hours
- Children: 9-12 hours

**Tips for Better Sleep:**
- Maintain a consistent sleep schedule
- Avoid screens 30 minutes before bed
- Keep your bedroom cool and dark
- Limit caffeine after noon
- Exercise regularly (but not close to bedtime)

**Sleep and Medications:**
- Some medications can affect sleep quality
- Take stimulating medications earlier in the day
- Discuss sleep issues with your doctor

Would you like to log your sleep in the Wellness section?`;
  }

  // Default response
  return `Thanks for your question! 🤖

I'm your AI health assistant, here to help you understand:
- 💊 Your medications and potential interactions
- 💧 Hydration goals and tracking
- ❤️ Vitals like blood pressure and heart rate
- 🏥 General health and wellness tips

**Please Note:** While I can provide general health information, I'm not a substitute for professional medical advice. Always consult your healthcare provider for personalized guidance.

What would you like to know more about?`;
};

export default function AIChat() {
  const { state } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hello! 👋 I'm your AI health assistant. I can help you understand your medications, track your health goals, and provide general wellness guidance.

**Here are some things I can help with:**
- Explain your medications and potential side effects
- Help you understand your vital signs
- Provide hydration and wellness tips
- Answer general health questions

How can I assist you today?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI thinking time
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000));

    const response = generateResponse(input, state);
    
    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: response,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setIsTyping(false);
  };

  const handleSuggestedQuestion = (question: string) => {
    setInput(question);
  };

  return (
    <PageContainer
      header={
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl gradient-primary">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">AI Health Assistant</h1>
            <p className="text-xs text-muted-foreground">Powered by AI</p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col h-[calc(100vh-200px)]">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pb-4">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn(
                  'flex gap-3',
                  message.role === 'user' ? 'flex-row-reverse' : ''
                )}
              >
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'gradient-primary text-primary-foreground'
                  )}
                >
                  {message.role === 'user' ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-4 py-3',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-tr-md'
                      : 'bg-card shadow-card rounded-tl-md'
                  )}
                >
                  <div 
                    className={cn(
                      'text-sm whitespace-pre-wrap',
                      message.role === 'assistant' && 'prose prose-sm dark:prose-invert max-w-none'
                    )}
                  >
                    {message.content.split('\n').map((line, i) => {
                      if (line.startsWith('**') && line.endsWith('**')) {
                        return <p key={i} className="font-semibold mt-2 mb-1">{line.replace(/\*\*/g, '')}</p>;
                      }
                      if (line.startsWith('- ')) {
                        return <p key={i} className="ml-2">{line}</p>;
                      }
                      return <p key={i}>{line}</p>;
                    })}
                  </div>
                  <p className={cn(
                    'text-[10px] mt-1 opacity-60',
                    message.role === 'user' ? 'text-right' : ''
                  )}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center">
                <Bot className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="bg-card shadow-card rounded-2xl rounded-tl-md px-4 py-3">
                <div className="flex gap-1">
                  <motion.span
                    className="w-2 h-2 bg-muted-foreground rounded-full"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                  />
                  <motion.span
                    className="w-2 h-2 bg-muted-foreground rounded-full"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                  />
                  <motion.span
                    className="w-2 h-2 bg-muted-foreground rounded-full"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        {messages.length <= 2 && (
          <div className="pb-4">
            <p className="text-xs text-muted-foreground mb-2 px-1">Suggested questions:</p>
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
              {suggestedQuestions.map((q, i) => {
                const Icon = q.icon;
                return (
                  <button
                    key={i}
                    onClick={() => handleSuggestedQuestion(q.text)}
                    className="flex items-center gap-2 px-3 py-2 bg-card rounded-xl shadow-card text-sm whitespace-nowrap hover:shadow-soft transition-all"
                  >
                    <Icon className="h-4 w-4 text-primary" />
                    <span className="text-foreground">{q.text.slice(0, 30)}...</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="flex gap-2 pt-2 border-t border-border">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Ask about your health..."
            className="rounded-xl"
            disabled={isTyping}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="gradient-primary shadow-button rounded-xl"
          >
            {isTyping ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>

        {/* Disclaimer */}
        <p className="text-[10px] text-center text-muted-foreground mt-2">
          AI responses are for informational purposes only. Consult a healthcare provider for medical advice.
        </p>
      </div>
    </PageContainer>
  );
}
