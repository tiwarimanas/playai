import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, CheckSquare, Calendar as CalendarIcon, FileText, Send, Plus, Trash2, X, MoreVertical, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { ChatMessage, SidebarTab, Todo, Note, CalendarEvent } from '../types';
import { generateId, formatTime } from '../utils';

interface SidebarProps {
  isOpen: boolean;
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
  onClose: () => void;
  // Chat Props
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isChatLoading: boolean;
  // Todo Props
  todos: Todo[];
  onAddTodo: (text: string) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  // Notes Props
  note: string;
  onUpdateNote: (text: string) => void;
  // Calendar Props
  events: CalendarEvent[];
  // Context
  currentTime: number;
  onOpenSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  activeTab,
  setActiveTab,
  onClose,
  chatMessages,
  onSendMessage,
  isChatLoading,
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  note,
  onUpdateNote,
  events,
  currentTime,
  onOpenSettings
}) => {
  const [inputMessage, setInputMessage] = useState('');
  const [newTodo, setNewTodo] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Calendar State
  const [calendarDate, setCalendarDate] = useState(new Date());

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeTab]);

  const handleSendChat = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputMessage.trim() || isChatLoading) return;
    onSendMessage(inputMessage);
    setInputMessage('');
  };

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    onAddTodo(newTodo);
    setNewTodo('');
  };

  // Calendar Logic
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1));
  };

  const renderCalendarGrid = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const today = new Date();
    
    const days = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-8 w-8" />);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
      const hasEvent = events.some(e => e.date.getDate() === day && e.date.getMonth() === month && e.date.getFullYear() === year);
      
      days.push(
        <div key={day} className="flex flex-col items-center justify-center h-8 w-8 relative">
          <div className={`h-8 w-8 flex items-center justify-center rounded-full text-xs font-medium transition-all ${
            isToday 
              ? 'bg-md-primary text-md-on-primary' 
              : 'text-md-on-surface hover:bg-md-surface-container-highest cursor-pointer'
          }`}>
            {day}
          </div>
          {hasEvent && !isToday && (
            <div className="absolute bottom-0.5 w-1 h-1 bg-md-tertiary rounded-full"></div>
          )}
        </div>
      );
    }
    return days;
  };

  const TabButton = ({ id, icon: Icon, label }: { id: SidebarTab; icon: any; label: string }) => {
    const isActive = activeTab === id;
    return (
      <button
        onClick={() => setActiveTab(id)}
        className={`flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all duration-200 gap-1 group relative overflow-hidden`}
      >
        <div className={`
          relative z-10 w-12 h-8 flex items-center justify-center rounded-full transition-colors duration-300
          ${isActive ? 'bg-md-secondary-container text-md-on-secondary-container' : 'text-md-on-surface-variant group-hover:bg-md-surface-container-highest'}
        `}>
          <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
        </div>
        <span className={`text-[10px] font-medium transition-colors ${isActive ? 'text-md-on-surface' : 'text-md-on-surface-variant'}`}>
          {label}
        </span>
      </button>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="h-full w-[360px] bg-md-surface-container rounded-r-[28px] shadow-md-3 border-r border-md-outline-variant/20 flex flex-col relative z-20">
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 pb-2">
         <h2 className="text-xl font-medium text-md-on-surface pl-2">Assistant</h2>
         <div className="flex gap-1">
           <button 
            onClick={onOpenSettings}
            className="p-2 text-md-on-surface-variant hover:bg-md-surface-container-highest rounded-full transition-colors"
            title="API Settings"
           >
             <Settings size={20} />
           </button>
           <button onClick={onClose} className="p-2 text-md-on-surface-variant hover:bg-md-surface-container-highest rounded-full transition-colors">
            <X size={24} />
          </button>
         </div>
      </div>

      {/* Tabs */}
      <div className="flex justify-between px-2 pb-2 border-b border-md-outline-variant/20">
        <TabButton id="chat" icon={MessageSquare} label="Chat" />
        <TabButton id="todo" icon={CheckSquare} label="Tasks" />
        <TabButton id="notes" icon={FileText} label="Notes" />
        <TabButton id="calendar" icon={CalendarIcon} label="Plan" />
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4">
        
        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="flex flex-col h-full">
            <div className="flex-1 space-y-4 mb-4">
               {chatMessages.length === 0 && (
                 <div className="flex flex-col items-center justify-center h-full text-center p-6 opacity-60">
                   <div className="w-16 h-16 bg-md-secondary-container rounded-2xl flex items-center justify-center mb-4 text-md-on-secondary-container">
                     <MessageSquare size={32} />
                   </div>
                   <p className="text-md-on-surface font-medium">Ask about the video</p>
                   <p className="text-sm text-md-on-surface-variant mt-2">I can analyze the current frame and answer your questions using tables and math.</p>
                 </div>
               )}
               {chatMessages.map((msg) => (
                 <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                   <div className={`max-w-[95%] px-4 py-3 text-sm shadow-sm ${
                     msg.role === 'user' 
                       ? 'bg-md-primary text-md-on-primary rounded-2xl rounded-tr-none' 
                       : 'bg-md-surface-container-highest text-md-on-surface rounded-2xl rounded-tl-none w-full'
                   }`}>
                     {msg.role === 'user' ? (
                       <div>{msg.text}</div>
                     ) : (
                       <ReactMarkdown 
                          remarkPlugins={[remarkGfm]} 
                          rehypePlugins={[rehypeKatex]}
                          className="markdown-content"
                       >
                         {msg.text}
                       </ReactMarkdown>
                     )}
                   </div>
                   {msg.timestamp && (
                     <span className="text-[10px] text-md-on-surface-variant mt-1.5 px-1">{msg.timestamp}</span>
                   )}
                 </div>
               ))}
               {isChatLoading && (
                 <div className="flex items-start">
                   <div className="bg-md-surface-container-highest px-4 py-3 rounded-2xl rounded-tl-none text-sm text-md-on-surface flex items-center gap-2">
                     <div className="w-2 h-2 bg-md-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                     <div className="w-2 h-2 bg-md-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                     <div className="w-2 h-2 bg-md-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                   </div>
                 </div>
               )}
               <div ref={chatEndRef} />
            </div>
            
            <form onSubmit={handleSendChat} className="relative mt-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask a question..."
                className="w-full bg-md-surface-container-high text-md-on-surface border-none rounded-full pl-5 pr-12 py-3.5 focus:ring-2 focus:ring-md-primary focus:outline-none placeholder:text-md-on-surface-variant/70 shadow-md-1 transition-shadow"
              />
              <button
                type="submit"
                disabled={isChatLoading || !inputMessage.trim()}
                className="absolute right-2 top-1.5 p-2 bg-md-primary text-md-on-primary rounded-full hover:bg-md-primary/90 disabled:opacity-50 disabled:bg-md-surface-container-highest disabled:text-md-on-surface-variant transition-all shadow-sm"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        )}

        {/* Todo Tab */}
        {activeTab === 'todo' && (
          <div className="flex flex-col h-full">
            <h3 className="text-title-medium font-medium mb-4 text-md-on-surface">Tasks</h3>
            
            <form onSubmit={handleAddTodo} className="flex gap-2 mb-6">
              <div className="flex-1 bg-md-surface-container-high rounded-full flex items-center px-4 border border-transparent focus-within:border-md-primary focus-within:ring-1 focus-within:ring-md-primary transition-all">
                <input
                  type="text"
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  placeholder="New task..."
                  className="flex-1 bg-transparent border-none text-md-on-surface focus:outline-none py-3 text-sm placeholder:text-md-on-surface-variant"
                />
              </div>
              <button type="submit" className="bg-md-tertiary-container text-md-on-tertiary-container hover:brightness-110 p-3 rounded-full transition-colors shadow-md-1">
                <Plus size={24} />
              </button>
            </form>

            <div className="space-y-3">
              {todos.map(todo => (
                <div key={todo.id} className="group bg-md-surface-container-high p-3 rounded-xl border border-transparent hover:border-md-outline/20 transition-all flex items-center gap-3">
                  <button
                    onClick={() => onToggleTodo(todo.id)}
                    className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                      todo.completed 
                        ? 'bg-md-primary border-md-primary' 
                        : 'border-md-on-surface-variant hover:border-md-primary'
                    }`}
                  >
                    {todo.completed && <CheckSquare size={14} className="text-md-on-primary" />}
                  </button>
                  <span className={`flex-1 text-sm transition-colors ${todo.completed ? 'text-md-on-surface-variant line-through' : 'text-md-on-surface'}`}>
                    {todo.text}
                  </span>
                  <button
                    onClick={() => onDeleteTodo(todo.id)}
                    className="text-md-error hover:bg-md-error-container hover:text-md-on-error-container p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {todos.length === 0 && (
                <div className="text-center text-md-on-surface-variant mt-10">
                   <div className="inline-block p-4 bg-md-surface-container-highest rounded-full mb-3 opacity-50">
                     <CheckSquare size={32} />
                   </div>
                   <p>No tasks yet</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <div className="flex flex-col h-full">
             <div className="flex justify-between items-center mb-4">
               <h3 className="text-title-medium font-medium text-md-on-surface">Notepad</h3>
               <span className="text-xs text-md-primary font-medium px-2 py-1 bg-md-primary-container text-md-on-primary-container rounded-md">Saved</span>
             </div>
             <div className="flex-1 bg-md-surface-container-high rounded-2xl p-1 relative group focus-within:ring-2 focus-within:ring-md-primary/50 transition-all">
               <textarea
                 className="w-full h-full bg-transparent border-none rounded-xl p-4 text-sm text-md-on-surface focus:outline-none resize-none leading-relaxed font-sans placeholder:text-md-on-surface-variant/50"
                 placeholder="Start typing your notes..."
                 value={note}
                 onChange={(e) => onUpdateNote(e.target.value)}
               />
               <div className="absolute bottom-4 right-4 text-md-on-surface-variant/30 pointer-events-none">
                  <FileText size={20} />
               </div>
             </div>
          </div>
        )}

        {/* Calendar Tab - Enhanced */}
        {activeTab === 'calendar' && (
          <div className="flex flex-col h-full">
            <h3 className="text-title-medium font-medium mb-4 text-md-on-surface">Schedule</h3>
            
            {/* Calendar Widget */}
            <div className="bg-md-surface-container-high rounded-2xl p-4 mb-6 shadow-md-1">
              {/* Calendar Header */}
              <div className="flex items-center justify-between mb-4">
                <button onClick={handlePrevMonth} className="p-1 hover:bg-md-surface-container rounded-full text-md-on-surface-variant hover:text-md-on-surface">
                  <ChevronLeft size={20} />
                </button>
                <div className="font-medium text-md-on-surface">
                  {calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </div>
                <button onClick={handleNextMonth} className="p-1 hover:bg-md-surface-container rounded-full text-md-on-surface-variant hover:text-md-on-surface">
                  <ChevronRight size={20} />
                </button>
              </div>
              
              {/* Days Header */}
              <div className="grid grid-cols-7 text-center mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                  <div key={day} className="text-[10px] font-medium text-md-on-surface-variant uppercase tracking-wide">
                    {day}
                  </div>
                ))}
              </div>
              
              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-y-2">
                {renderCalendarGrid()}
              </div>
            </div>
            
            <div className="space-y-1 flex-1 overflow-y-auto">
              <h4 className="text-xs font-bold text-md-primary px-2 mb-2 uppercase tracking-wider">Events</h4>
              {events.map(event => (
                 <div key={event.id} className="flex gap-4 items-center bg-md-surface-container-high/50 p-3 rounded-xl hover:bg-md-surface-container-high transition-colors border border-transparent hover:border-md-outline/10">
                    <div className="flex flex-col items-center justify-center w-10 h-10 bg-md-surface-container rounded-lg border border-md-outline-variant/30 text-md-primary">
                       <span className="text-sm font-bold leading-none">{event.date.getDate()}</span>
                       <span className="text-[8px] font-bold uppercase mt-0.5">{event.date.toLocaleString('default', { month: 'short' })}</span>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-md-on-surface">{event.title}</div>
                      <div className="text-xs text-md-on-surface-variant">{event.time}</div>
                    </div>
                 </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Sidebar;