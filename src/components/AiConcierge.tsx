import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, Loader2, RefreshCw } from "lucide-react";
import { ChatMessage } from "../types";

export default function AiConcierge() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Olá! Sou o *Baruchy Concierge*, seu assistente pessoal de luxo. 🌿✨\n\nComo posso ajudar você hoje? Fique à vontade para perguntar sobre nossas cabanas exclusivas, opcionais gourmet, horário de check-in, o que levar para as noites em Camisão ou recomendações de passeios pela maravilhosa região de Aquidauana e o Morro do Paxixi!",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  // Alert guest on initial load with a small animation pulse
  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => {
        setUnreadCount(1);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleOpenToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) setUnreadCount(0);
  };

  const sendMessage = async (contentStr: string) => {
    if (!contentStr.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      role: "user",
      content: contentStr,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      // Build message payload format expected by our Express server
      // { role: 'user' | 'assistant', content: string }
      const serverHistory = [...messages, userMsg].map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: serverHistory }),
      });

      if (!response.ok) {
        throw new Error("Não foi possível conectar ao servidor.");
      }

      const data = await response.json();

      const assistantMsg: ChatMessage = {
        id: Math.random().toString(36).substring(2, 9),
        role: "assistant",
        content: data.content || "Desculpe, tive um contratempo para processar sua resposta. Como posso ajudar de outra forma?",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: Math.random().toString(36).substring(2, 9),
        role: "assistant",
        content: "Peço desculpas, mas o serviço de inteligência artificial está temporariamente offline. Você pode tirar todas as suas dúvidas diretamente com nossa equipe no WhatsApp clicando no botão no topo da página!",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const starterPills = [
    "Aceita pets? 🐾",
    "Qual o valor do Chalé 1?",
    "Como funciona a lareira? 🔥",
    "O que levar para Camisão? 🎒",
    "O café da manhã está incluso?",
  ];

  // Simple Markdown helper to format bold text in assistant responses
  const renderMessageContent = (text: string) => {
    return text.split("\n").map((line, lineIdx) => {
      // Support simple bullet points
      const isBullet = line.startsWith("- ") || line.startsWith("* ");
      const processedLine = line.replace(/^[-*]\s+/, "");

      // Match bold pattern **text** or *text*
      const parts = processedLine.split(/(\*\*|__|\*|_)/);
      let isBold = false;

      const formattedParts = parts.map((part, partIdx) => {
        if (part === "**" || part === "__" || part === "*" || part === "_") {
          isBold = !isBold;
          return null;
        }
        return isBold ? <strong key={partIdx} className="font-semibold text-amber-500">{part}</strong> : part;
      });

      if (isBullet) {
        return (
          <li key={lineIdx} className="ml-4 list-disc pl-1 mb-1">
            {formattedParts}
          </li>
        );
      }

      return (
        <p key={lineIdx} className={line.trim() === "" ? "h-2" : "mb-2"}>
          {formattedParts}
        </p>
      );
    });
  };

  return (
    <div className="fixed bottom-12 right-6 z-50 font-sans" id="whatsapp-float-widget">
      {/* Floating WhatsApp Action Button */}
      <a
        href="https://wa.me/5567991330660?text=Ol%C3%A1!%20Gostaria%20de%20mais%20informa%C3%A7%C3%B5es%20sobre%20reservas%20no%20Baruchy%20Chal%C3%A9s."
        target="_blank"
        rel="noopener noreferrer"
        className="relative w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer group"
        id="whatsapp-float-button"
        aria-label="Falar no WhatsApp do Baruchy Chalés"
      >
        <svg className="w-7 h-7 fill-current text-white group-hover:scale-105 transition-transform" viewBox="0 0 24 24">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
        </svg>

        {/* Online status indicator */}
        <span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-300 border-2 border-black" />


        {/* Tooltip on hover */}
        <span className="absolute right-full mr-3 bg-neutral-900 text-white text-xs font-medium px-3 py-1.5 rounded-xl shadow-xl border border-white/10 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Falar no WhatsApp
        </span>
      </a>
    </div>
  );
}
