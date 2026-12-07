import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Zap,
  Compass,
  Paperclip,
  BookmarkPlus,
  Check,
  Sparkles,
  Bot,
  User,
  Trash2,
  GitBranch,
  KeyRound,
} from 'lucide-react';
import { ChatMessage, Course, TutorMode } from '../types';
import { MathText } from './MathText';
import { ACCENT_PALETTES } from './theme';

interface TutorPanelProps {
  course: Course;
  messages: ChatMessage[];
  mode: TutorMode;
  isGenerating: boolean;
  isOnlineReady: boolean;
  activeSectionId: string;
  onChangeMode: (mode: TutorMode) => void;
  onSendMessage: (question: string) => void;
  onClearChat: () => void;
  onCiteClick: (sectionId: string) => void;
  onJumpPrereq: (conceptId: string, sectionId?: string) => void;
  onSaveAnswerAsCard: (message: ChatMessage, previousQuestion: string) => void;
  onOpenSettings?: () => void;
}

export const TutorPanel: React.FC<TutorPanelProps> = ({
  course,
  messages,
  mode,
  isGenerating,
  isOnlineReady,
  activeSectionId,
  onChangeMode,
  onSendMessage,
  onClearChat,
  onCiteClick,
  onJumpPrereq,
  onSaveAnswerAsCard,
  onOpenSettings,
}) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const palette = ACCENT_PALETTES[course.accent] || ACCENT_PALETTES.sky;

  const activeSection =
    course.sections.find((s) => s.id === activeSectionId) || course.sections[0];

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages.length, isGenerating, messages[messages.length - 1]?.content]);

  const quickPrompts = [
    `用大白话讲透「${activeSection?.title || course.title}」`,
    '这一讲期末最容易踩哪些坑？',
    '给我举个考场高频例题并拆解思路',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isGenerating) return;
    onSendMessage(trimmed);
    setInput('');
  };

  return (
    <div className="animate-fade-up mx-auto flex h-[640px] w-full max-w-4xl flex-col overflow-hidden rounded-[30px] border border-slate-200/70 bg-white shadow-lg shadow-sky-900/5">
      {/* Slim Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
        <div className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onChangeMode('direct')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition ${
              mode === 'direct' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>考前直给</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('socratic')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition ${
              mode === 'socratic' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Compass className="h-3.5 w-3.5 text-teal-500" />
            <span>启发反问</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {!isOnlineReady && onOpenSettings ? (
            <button
              type="button"
              onClick={onOpenSettings}
              title="当前为离线演示模式，仅覆盖本课内置考点；点击配置免费 AI Key 解锁任意提问"
              className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50/90 px-2.5 py-1 text-[11px] font-bold text-sky-700 transition-colors hover:bg-sky-100"
            >
              <KeyRound className="h-3 w-3" />
              <span>离线仅限本课 {course.concepts.length} 考点 · 配 Key 解锁</span>
            </button>
          ) : (
            <span className="hidden text-xs text-slate-400 sm:inline">
              {mode === 'direct' ? '直接讲口诀与避坑重点' : '一步步反问引导你自己想通'}
            </span>
          )}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearChat}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>清空</span>
            </button>
          )}
        </div>
      </div>

      {/* Chat Stage */}
      <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-7">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br ${palette.gradient} text-white shadow-lg`}
            >
              <Sparkles className="h-7 w-7" />
            </div>
            <h4 className="mt-4 text-xl font-black text-slate-900">
              哪里卡壳了？直接问我
            </h4>
            <p className="mt-1.5 max-w-sm text-xs text-slate-500">
              回答严格紧扣《{course.title}》课件内容，点击出处标签会自动展开原课件高亮定位。
            </p>

            <div className="mt-6 flex max-w-md flex-col gap-2 sm:w-full">
              {quickPrompts.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSendMessage(q)}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-left text-xs font-bold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
                >
                  💬 {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            const prevUserMsg =
              !isUser && idx > 0 && messages[idx - 1].role === 'user'
                ? messages[idx - 1].content
                : `${course.title} 核心答疑`;

            return (
              <div
                key={msg.id}
                className={`animate-fade-up flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    isUser
                      ? 'bg-slate-900 text-white'
                      : `bg-gradient-to-br ${palette.gradient} text-white`
                  }`}
                >
                  {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                <div className={`max-w-[85%] space-y-2 ${isUser ? 'text-right' : ''}`}>
                  <div
                    className={`rounded-3xl px-4 py-3 text-sm ${
                      isUser
                        ? `bg-gradient-to-r ${palette.gradient} text-white`
                        : 'bg-slate-50/90 text-slate-800'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-line text-left leading-relaxed font-semibold">{msg.content}</p>
                    ) : (
                      <MathText text={msg.content || '正在结合课件整理思路…'} />
                    )}
                  </div>

                  {!isUser && msg.content && (
                    <div className="flex flex-wrap items-center gap-2 px-1">
                      {msg.isFallbackNotice ? (
                        onOpenSettings && !isOnlineReady && (
                          <button
                            type="button"
                            onClick={onOpenSettings}
                            className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-3 py-1 text-[11px] font-bold text-white shadow-2xs transition-colors hover:from-sky-600 hover:to-indigo-600"
                          >
                            <KeyRound className="h-3 w-3" />
                            <span>去右上角配置 AI Key 解锁自由提问</span>
                          </button>
                        )
                      ) : (
                        <>
                          {msg.citedSectionId && msg.citedSectionTitle && (
                            <button
                              type="button"
                              onClick={() => onCiteClick(msg.citedSectionId!)}
                              className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700 hover:bg-sky-100"
                            >
                              <Paperclip className="h-3 w-3" />
                              <span>定位原文：{msg.citedSectionTitle}</span>
                            </button>
                          )}

                          {msg.relatedConceptId && (
                            <button
                              type="button"
                              onClick={() => onJumpPrereq(msg.relatedConceptId!, msg.citedSectionId)}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                            >
                              <GitBranch className="h-3 w-3" />
                              <span>拆前置</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={msg.savedAsCard}
                            onClick={() => onSaveAnswerAsCard(msg, prevUserMsg)}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                              msg.savedAsCard
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                            }`}
                          >
                            {msg.savedAsCard ? (
                              <>
                                <Check className="h-3 w-3" />
                                <span>已存闪卡</span>
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="h-3 w-3" />
                                <span>转闪卡</span>
                              </>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {!isUser &&
                    idx === messages.length - 1 &&
                    !isGenerating &&
                    msg.suggestedFollowUps &&
                    msg.suggestedFollowUps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.suggestedFollowUps.slice(0, 2).map((f, fIdx) => (
                          <button
                            key={fIdx}
                            type="button"
                            onClick={() => onSendMessage(f)}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-sky-300 hover:text-sky-700"
                          >
                            ↪ {f}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Dock */}
      <form onSubmit={handleSubmit} className="border-t border-slate-100 bg-white px-4 py-3.5">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入看不懂的定理、公式或题型…"
            className="flex-1 rounded-full border border-slate-200 bg-slate-50/70 px-5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
          />
          <button
            type="submit"
            disabled={isGenerating || !input.trim()}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold shadow-sm transition active:scale-95 disabled:opacity-45 ${palette.button}`}
          >
            <Send className="h-4 w-4" />
            <span>发送</span>
          </button>
        </div>
      </form>
    </div>
  );
};
