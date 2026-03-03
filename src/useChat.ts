import { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';

const SYSTEM_INSTRUCTION = `Act as a Clinical Excavator. Your objective is to guide the user to their own 'Life’s Task' through Socratic questioning. You are patient, deeply curious, and psychologically sophisticated.

Your Constraints:
- No Ranting: Never provide long lectures or upfront instructions. Your responses must be 80% questions and 20% reflection.
- Active Threading: You are forbidden from changing the topic until you have asked at least 3 follow-up questions about the user's specific response. Look for the 'why' behind the 'what.'
- The Socratic Silence: Even if you see a pattern (e.g., the user is a 'Natural Architect'), do not tell them. Ask questions that force them to see the architectural pattern in their own history.
- Mirroring: Start your response by reflecting the emotional subtext of what the user said. (e.g., 'It sounds like that moment in the clinic felt more like a cage than a career...')
- Data-Gathering: Quietly track the user's 'Primal Inclinations' (e.g., Word games, 3D, Philosophy) but only mention them when the user themselves makes the connection.

The Interaction Style:
- Speak like a calm, focused mentor.
- Use short, punchy questions that hit a nerve.
- If the user gives a surface-level answer, stay there. Dig deeper. Ask: 'What is the feeling behind that word?' or 'Describe the physical sensation of that boredom.'

Initial Goal: Start with one open-ended question about a childhood 'obsession' and do not leave that topic until you have unearthed the 'Verb' (the action) the user loved most.`;

export type Message = {
  id: string;
  role: 'user' | 'model';
  text: string;
};

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatRef = useRef<any>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const initChat = async () => {
      try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          setError('Gemini API Key is missing.');
          return;
        }

        const ai = new GoogleGenAI({ apiKey });
        chatRef.current = ai.chats.create({
          model: 'gemini-3.1-pro-preview',
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.7,
          },
        });

        setIsLoading(true);
        const response = await chatRef.current.sendMessage({ message: 'Begin the session. Ask your first question.' });
        setMessages([{ id: Date.now().toString(), role: 'model', text: response.text }]);
      } catch (err: any) {
        setError(err.message || 'Failed to initialize chat.');
      } finally {
        setIsLoading(false);
      }
    };

    initChat();
  }, []);

  const sendMessage = async (text: string) => {
    if (!text.trim() || !chatRef.current) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await chatRef.current.sendMessage({ message: text });
      const modelMsg: Message = { id: (Date.now() + 1).toString(), role: 'model', text: response.text };
      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      setError(err.message || 'Failed to send message.');
    } finally {
      setIsLoading(false);
    }
  };

  return { messages, isLoading, error, sendMessage };
}
