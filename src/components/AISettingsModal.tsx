import React, { useState } from 'react';
import {
  X,
  Cpu,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Download,
  Upload,
  RotateCcw,
  ExternalLink,
  RefreshCw,
  Search,
} from 'lucide-react';
import { AIConfig, AIProviderId } from '../types';
import type { UpstreamModelItem } from '../services/aiService';

export interface ProviderPresetOption {
  id: AIProviderId;
  name: string;
  badge: string;
  baseUrl: string;
  defaultModel: string;
  modelChoices?: string[];
  freeModelChoices?: boolean;
  modelChoicesLabel?: string;
  hint: string;
  keyUrl?: string;
  keyGuide?: string;
}

interface AISettingsModalProps {
  open: boolean;
  config: AIConfig;
  presets: ProviderPresetOption[];
  onClose: () => void;
  onSaveConfig: (config: AIConfig) => void;
  onTestConnection: (config: AIConfig) => Promise<{ ok: boolean; message: string; latencyMs?: number }>;
  onFetchModels?: (config: AIConfig) => Promise<{ ok: boolean; models: UpstreamModelItem[]; message: string }>;
  onExportBackup: () => void;
  onImportBackup: (json: string) => void;
  onResetPresets: () => void;
}

export const AISettingsModal: React.FC<AISettingsModalProps> = ({
  open,
  config,
  presets,
  onClose,
  onSaveConfig,
  onTestConnection,
  onFetchModels,
  onExportBackup,
  onImportBackup,
  onResetPresets,
}) => {
  const [draft, setDraft] = useState<AIConfig>(config);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [modelFetchError, setModelFetchError] = useState<string | null>(null);
  const [fetchedModelsMap, setFetchedModelsMap] = useState<Partial<Record<AIProviderId, UpstreamModelItem[]>>>({});
  const [modelSearch, setModelSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'free' | 'paid'>('all');
  const backupInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (open) {
      const seededKeys = { ...(config.providerKeys ?? {}) };
      if (config.provider !== 'offline' && config.apiKey.trim() && !seededKeys[config.provider]) {
        seededKeys[config.provider] = config.apiKey;
      }
      setDraft({
        ...config,
        apiKey: config.provider === 'offline' ? '' : (seededKeys[config.provider] ?? ''),
        providerKeys: seededKeys,
        providerConfigs: { ...(config.providerConfigs ?? {}) },
      });
      setTestResult(null);
      setModelFetchError(null);
      setModelSearch('');
      setTierFilter('all');
    }
  }, [open, config]);

  if (!open) return null;

  const activePreset = presets.find((p) => p.id === draft.provider);
  const currentFetchedModels = fetchedModelsMap[draft.provider] ?? [];
  const searchedModels = modelSearch.trim()
    ? currentFetchedModels.filter((m) => m.id.toLowerCase().includes(modelSearch.trim().toLowerCase()))
    : currentFetchedModels;
  const freeModels = searchedModels.filter((m) => m.tier === 'free');
  const paidModels = searchedModels.filter((m) => m.tier === 'paid');
  const totalFreeCount = currentFetchedModels.filter((m) => m.tier === 'free').length;
  const totalPaidCount = currentFetchedModels.length - totalFreeCount;

  const applyModelChoice = (modelName: string) => {
    setDraft((prev) => ({
      ...prev,
      model: modelName,
      providerConfigs:
        prev.provider === 'offline'
          ? prev.providerConfigs
          : {
              ...(prev.providerConfigs ?? {}),
              [prev.provider]: { ...(prev.providerConfigs?.[prev.provider] ?? {}), model: modelName },
            },
    }));
    setTestResult(null);
  };

  const handleFetchModels = async () => {
    if (!onFetchModels || fetchingModels) return;
    setFetchingModels(true);
    setModelFetchError(null);
    setModelSearch('');
    setTierFilter('all');
    try {
      const res = await onFetchModels(draft);
      if (res.ok && res.models.length > 0) {
        const providerAtFetch = draft.provider;
        setFetchedModelsMap((prev) => ({ ...prev, [providerAtFetch]: res.models }));
        if (!draft.model.trim()) {
          applyModelChoice(res.models[0].id);
        }
      } else {
        setModelFetchError(res.message);
      }
    } catch {
      setModelFetchError('拉取上游模型失败，请检查 Base URL 与 API Key 后重试。');
    } finally {
      setFetchingModels(false);
    }
  };

  const handleSelectProvider = (providerId: AIProviderId) => {
    setTestResult(null);
    setModelFetchError(null);
    setModelSearch('');
    setTierFilter('all');
    setDraft((prev) => {
      const nextKeys = { ...(prev.providerKeys ?? {}) };
      const nextConfigs = { ...(prev.providerConfigs ?? {}) };
      if (prev.provider !== 'offline') {
        nextKeys[prev.provider] = prev.apiKey;
        nextConfigs[prev.provider] = { baseUrl: prev.baseUrl, model: prev.model };
      }
      if (providerId === 'offline') {
        return {
          ...prev,
          provider: 'offline',
          apiKey: '',
          providerKeys: nextKeys,
          providerConfigs: nextConfigs,
        };
      }
      const found = presets.find((p) => p.id === providerId);
      const savedProviderCfg = nextConfigs[providerId];
      return {
        ...prev,
        provider: providerId,
        apiKey: nextKeys[providerId] ?? '',
        baseUrl: savedProviderCfg?.baseUrl || found?.baseUrl || '',
        model: savedProviderCfg?.model || found?.defaultModel || '',
        providerKeys: nextKeys,
        providerConfigs: nextConfigs,
      };
    });
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await onTestConnection(draft);
      setTestResult({
        ok: res.ok,
        message: res.latencyMs ? `${res.message}（${res.latencyMs}ms）` : res.message,
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const nextKeys = { ...(draft.providerKeys ?? {}) };
    const nextConfigs = { ...(draft.providerConfigs ?? {}) };
    if (draft.provider !== 'offline') {
      nextKeys[draft.provider] = draft.apiKey;
      nextConfigs[draft.provider] = { baseUrl: draft.baseUrl, model: draft.model };
    }
    onSaveConfig({
      ...draft,
      providerKeys: nextKeys,
      providerConfigs: nextConfigs,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="AI 引擎与本地数据设置"
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-sky-50 via-white to-emerald-50 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-sm">
              <Cpu className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-extrabold text-slate-900">AI 引擎与本地数据设置</h3>
              <p className="text-xs text-slate-500">
                支持零配置离线完整演示，也可一键接入国内免费/低价大模型 API
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭设置弹窗"
            className="shrink-0 rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Provider Grid */}
          <div className="space-y-2.5">
            <label className="text-xs font-extrabold text-slate-700">选择推理引擎模式</label>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleSelectProvider('offline')}
                className={`rounded-2xl border p-3.5 text-left transition ${
                  draft.provider === 'offline'
                    ? 'border-sky-500 bg-sky-50/80 ring-2 ring-sky-200'
                    : 'border-slate-200 bg-white hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-900">⚡ 离线零门槛演示模式</span>
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-700">
                    0 元免 Key
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  无需 API Key，内置本地课件检索、双模式问答与全闭环交互
                </p>
              </button>

              {presets.map((p) => {
                const hasSavedKey =
                  p.id !== 'offline' &&
                  Boolean(
                    (draft.provider === p.id ? draft.apiKey : draft.providerKeys?.[p.id])?.trim()
                  );
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectProvider(p.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      draft.provider === p.id
                        ? 'border-emerald-500 bg-emerald-50/75 ring-2 ring-emerald-200'
                        : 'border-slate-200 bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-slate-900">{p.name}</span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {hasSavedKey && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                            已配 Key
                          </span>
                        )}
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          {p.badge}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{p.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* API Key & Endpoint Details */}
          {draft.provider !== 'offline' && (
            <div className="animate-fade-up space-y-3.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/35 p-4">
              {activePreset && (activePreset.keyUrl || activePreset.keyGuide) && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/70 bg-white/90 px-3.5 py-2.5">
                  <p className="text-xs leading-relaxed text-slate-600">
                    <span className="font-extrabold text-emerald-800">怎么获取 Key：</span>
                    {activePreset.keyGuide}
                  </p>
                  {activePreset.keyUrl && (
                    <a
                      href={activePreset.keyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-600"
                    >
                      <span>去 {activePreset.name} 官网领取</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <KeyRound className="h-3.5 w-3.5 text-emerald-600" />
                    <span>API Key</span>
                  </label>
                  <span className="text-[11px] text-slate-400">下方地址与模型已自动填好，一般无需修改</span>
                </div>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={draft.apiKey}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        apiKey: val,
                        providerKeys:
                          prev.provider === 'offline'
                            ? prev.providerKeys
                            : { ...(prev.providerKeys ?? {}), [prev.provider]: val },
                      }));
                    }}
                    placeholder={`粘贴 ${activePreset?.name ?? '当前平台'} 专属 API Key（各平台独立保存，不互串）`}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-3.5 text-xs text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((prev) => !prev)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Base URL</label>
                  <input
                    type="text"
                    value={draft.baseUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        baseUrl: val,
                        providerConfigs:
                          prev.provider === 'offline'
                            ? prev.providerConfigs
                            : {
                                ...(prev.providerConfigs ?? {}),
                                [prev.provider]: { ...(prev.providerConfigs?.[prev.provider] ?? {}), baseUrl: val },
                              },
                      }));
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-slate-700">模型名称（Model）</label>
                    {onFetchModels && (
                      <button
                        type="button"
                        disabled={fetchingModels || !draft.apiKey.trim() || !draft.baseUrl.trim()}
                        onClick={() => void handleFetchModels()}
                        title="根据当前 API Key 和 Base URL 自动拉取上游可用模型列表"
                        className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {fetchingModels ? (
                          <>
                            <Loader2 className="h-3 w-3 animate-spin" />
                            <span>拉取中…</span>
                          </>
                        ) : (
                          <>
                            <RefreshCw className="h-3 w-3" />
                            <span>拉取上游模型</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={draft.model}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        model: val,
                        providerConfigs:
                          prev.provider === 'offline'
                            ? prev.providerConfigs
                            : {
                                ...(prev.providerConfigs ?? {}),
                                [prev.provider]: { ...(prev.providerConfigs?.[prev.provider] ?? {}), model: val },
                              },
                      }));
                    }}
                    placeholder="可直接输入，或点击右上角「拉取上游模型」点选"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-400"
                  />
                  {activePreset?.modelChoices && activePreset.modelChoices.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                        {activePreset.freeModelChoices ? (
                          <>
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                            <span className="text-emerald-700">
                              {activePreset.modelChoicesLabel ?? '默认免费模型（0 元免 Token）'}
                            </span>
                          </>
                        ) : (
                          <span>{activePreset.modelChoicesLabel ?? '常用推荐模型'}</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activePreset.modelChoices.map((m) => {
                          const isSelected = draft.model === m;
                          const isDefault = m === activePreset.defaultModel;
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => applyModelChoice(m)}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                                isSelected
                                  ? 'bg-emerald-500 text-white shadow-2xs'
                                  : activePreset.freeModelChoices
                                    ? 'border border-emerald-200/90 bg-emerald-50/75 text-emerald-800 hover:border-emerald-400 hover:bg-emerald-100/75'
                                    : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700'
                              }`}
                            >
                              <span>{m}</span>
                              {isDefault && (
                                <span
                                  className={`rounded-full px-1.5 py-0.2 text-[9px] font-extrabold ${
                                    isSelected
                                      ? 'bg-white/25 text-white'
                                      : activePreset.freeModelChoices
                                        ? 'bg-emerald-200/80 text-emerald-900'
                                        : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {activePreset.freeModelChoices ? '默认免费' : '默认'}
                                </span>
                              )}
                              {!isDefault && activePreset.freeModelChoices && (
                                <span
                                  className={`rounded-full px-1.5 py-0.2 text-[9px] font-bold ${
                                    isSelected
                                      ? 'bg-white/20 text-white'
                                      : 'bg-white text-emerald-700'
                                  }`}
                                >
                                  免费
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {modelFetchError && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>{modelFetchError}</span>
                </div>
              )}

              {currentFetchedModels.length > 0 && (
                <div className="animate-fade-up space-y-2.5 rounded-xl border border-sky-200/80 bg-white p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setTierFilter('all')}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                          tierFilter === 'all'
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        全部 ({currentFetchedModels.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setTierFilter('free')}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                          tierFilter === 'free'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        免费 ({totalFreeCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setTierFilter('paid')}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                          tierFilter === 'paid'
                            ? 'bg-amber-600 text-white'
                            : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        按 Token 计费 ({totalPaidCount})
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {currentFetchedModels.length > 8 && (
                        <div className="relative">
                          <Search className="pointer-events-none absolute top-1/2 left-2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            value={modelSearch}
                            onChange={(e) => setModelSearch(e.target.value)}
                            placeholder="筛选模型…"
                            className="w-32 rounded-lg border border-slate-200 bg-slate-50 py-1 pr-2 pl-6 text-[11px] text-slate-700 outline-none focus:border-sky-400 focus:bg-white"
                          />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setFetchedModelsMap((prev) => ({ ...prev, [draft.provider]: [] }))
                        }
                        className="text-[11px] font-semibold text-slate-400 hover:text-slate-600"
                      >
                        收起
                      </button>
                    </div>
                  </div>

                  <div className="max-h-48 space-y-2.5 overflow-y-auto pr-1">
                    {/* Group 1: Free Models */}
                    {(tierFilter === 'all' || tierFilter === 'free') && (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-700">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          <span>免费模型（0 元免 Token · {freeModels.length} 个）</span>
                        </div>
                        {freeModels.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {freeModels.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                title={m.tierNote}
                                onClick={() => applyModelChoice(m.id)}
                                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                                  draft.model === m.id
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:border-emerald-400 hover:bg-emerald-100/80'
                                }`}
                              >
                                <span>{m.id}</span>
                                <span
                                  className={`rounded px-1 py-0.2 text-[9px] font-bold ${
                                    draft.model === m.id
                                      ? 'bg-white/20 text-white'
                                      : 'bg-emerald-200/70 text-emerald-800'
                                  }`}
                                >
                                  免费
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="pl-3.5 text-[11px] text-slate-400">
                            {modelSearch.trim()
                              ? `没有匹配「${modelSearch}」的免费模型`
                              : '该接口列表中暂无明确标注长期免费的模型（如有官方免费节点也可在上方快捷标签点选）。'}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Group 2: Token-Billed Models */}
                    {(tierFilter === 'all' || tierFilter === 'paid') && (
                      <div className="space-y-1.5 border-t border-slate-100 pt-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-800">
                          <span className="h-2 w-2 rounded-full bg-amber-500" />
                          <span>按 Token 计费模型（消耗余额/赠额 · {paidModels.length} 个）</span>
                        </div>
                        {paidModels.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {paidModels.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                title={m.tierNote}
                                onClick={() => applyModelChoice(m.id)}
                                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                                  draft.model === m.id
                                    ? 'border-amber-600 bg-amber-600 text-white'
                                    : 'border-amber-200/80 bg-amber-50/45 text-slate-800 hover:border-amber-400 hover:bg-amber-50'
                                }`}
                              >
                                <span>{m.id}</span>
                                <span
                                  className={`rounded px-1 py-0.2 text-[9px] font-bold ${
                                    draft.model === m.id
                                      ? 'bg-white/20 text-white'
                                      : 'bg-amber-200/70 text-amber-900'
                                  }`}
                                >
                                  Token
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="pl-3.5 text-[11px] text-slate-400">
                            {modelSearch.trim() ? `没有匹配「${modelSearch}」的计费模型` : '暂无按 Token 计费模型'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <p className="border-t border-slate-100 pt-1.5 text-[10px] text-slate-400">
                    注：免费与计费分组依据平台公开规则及接口定价字段自动识别，具体扣费与新人赠额请以对应平台控制台为准。
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  纯浏览器本地直连，Key 绝不上传第三方服务器
                </span>

                <button
                  type="button"
                  disabled={testing || !draft.apiKey.trim()}
                  onClick={handleTest}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                >
                  {testing ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>测试连通中…</span>
                    </>
                  ) : (
                    <span>测试连通性</span>
                  )}
                </button>
              </div>

              {testResult && (
                <div
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                    testResult.ok
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {testResult.ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}
            </div>
          )}

          {/* Data Backup & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-3">
            <span className="text-xs font-bold text-slate-600">本地学习进度管理</span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-sky-50 hover:text-sky-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>导出备份</span>
              </button>
              <button
                type="button"
                onClick={() => backupInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-teal-50 hover:text-teal-700"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>导入恢复</span>
              </button>
              <input
                ref={backupInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const text = await file.text();
                  onImportBackup(text);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={onResetPresets}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>重置演示进度</span>
              </button>
            </div>
          </div>

          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/75 px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold whitespace-nowrap text-slate-600 hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="submit"
              className="shrink-0 rounded-2xl bg-gradient-to-r from-sky-500 to-teal-500 px-6 py-2 text-sm font-bold whitespace-nowrap text-white shadow-md shadow-sky-500/20 hover:from-sky-600 hover:to-teal-600"
            >
              保存设置
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
