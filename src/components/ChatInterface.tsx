import { useState, useRef, useEffect, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { Message, ImageAttachment, ParcelRecord } from '../types';
import {
  Send,
  Image as ImageIcon,
  Loader2,
  Sprout,
  MapPin,
  MessageSquarePlus,
} from 'lucide-react';
import { MessageBubble } from './MessageBubble';
import { toViewMessages } from '../utils/sessionMessages';
import { sendChatMessage, getChatSession, runImageTurn, listParcels } from '../api';
import type { ChatResult } from '../api';
import { ApiClientError, friendlyMessageKey } from '../api/client';
import VoiceRecorder from './VoiceRecorder';
import { Button, Skeleton } from './ui';
import { validateImageFile } from '../utils/imageValidation';

interface Props {
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  // Reports each send; `true` means a brand-new session was created by this message
  // (the sidebar should refresh its list only then).
  onMessageSent?: (createdNew: boolean) => void;
  onOpenSidebar?: () => void;
  // Deletes the CURRENT session (whole-chat deletion is the only backend-supported delete).
  // Used by the message contextual-menu dialog: single-message deletion is not available in
  // the backend API, so the dialog offers this supported action instead.
  onDeleteChat?: () => Promise<void> | void;
}

// Backend messages carry no id and use ISO timestamps; the UI model needs a stable React
// key. The index-based id is a rendering key only — no backend message fields are fabricated.

export const ChatInterface = ({
  activeChatId,
  setActiveChatId,
  onMessageSent,
  onOpenSidebar,
  onDeleteChat,
}: Props) => {
  const { t } = useTranslation();
  const { user, language } = useAuth();
  const { status: locStatus, details } = useLocation();
  const placeName = details?.displayName ?? null;

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<ImageAttachment | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeletingChat, setIsDeletingChat] = useState(false);
  // Real send stages backing the loader copy: upload → analyze (image only) → processing.
  const [sendStage, setSendStage] = useState<'idle' | 'uploading' | 'analyzing' | 'processing'>('idle');
  // Optional "which parcel is this about" selector (contract §4.1). Offered only when the farmer
  // has more than one parcel; '' = not specified (the backend resolves from the profile).
  const [parcels, setParcels] = useState<ParcelRecord[]>([]);
  const [selectedParcelId, setSelectedParcelId] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Hard double-submit guard (state updates are async — a ref is synchronous).
  const submittingRef = useRef(false);
  // Mirrors the latest composer image so the unmount cleanup releases its object URL.
  const selectedImageRef = useRef<ImageAttachment | null>(null);
  // Monotonic id per history load: only the newest request may write message state, so a
  // slow old session fetch can never overwrite the session the user just switched to.
  const historyRequestId = useRef(0);
  // Latest active session, readable inside async send/flows after re-renders.
  const activeChatIdRef = useRef(activeChatId);
  const mountedRef = useRef(true);

  // ✅ AUTO SCROLL ONLY MESSAGE AREA
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  // Cleanup on unmount so async tasks of a departed component never write React state.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Keep the cleanup ref in sync with the latest composer image.
  useEffect(() => {
    selectedImageRef.current = selectedImage;
  }, [selectedImage]);

  // Revoke any composer object URL that would outlive the chat UI. URLs held by rendered
  // message bubbles are still in use (the message displays the user's chosen image), so
  // they are intentionally left alive.
  useEffect(() => {
    return () => {
      if (selectedImageRef.current) {
        URL.revokeObjectURL(selectedImageRef.current.previewUrl);
      }
    };
  }, []);

  useEffect(() => setInput(''), [activeChatId]);

  // Parcels for the selector. Best-effort: on any failure the selector is simply not shown and
  // chat works exactly as before (parcelId is optional).
  useEffect(() => {
    let active = true;
    listParcels()
      .then((list) => {
        if (active) setParcels(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        // selector stays hidden
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const id = ++historyRequestId.current;
    setHistoryError(null);
    if (!activeChatId) {
      setMessages([]);
      setIsLoadingHistory(false);
      return;
    }

    // Switching sessions resets the body immediately: the previous session's bubbles must
    // never linger under the new session label. A failed load leaves the error state visible
    // (see the catch below) rather than silently showing an empty body.
    setMessages([]);
    setIsLoadingHistory(true);

    (async () => {
      try {
        // Routed through the authenticated client so the Backend access token is attached.
        const session = await getChatSession(activeChatId);
        if (historyRequestId.current !== id) return; // user switched sessions meanwhile
        setMessages(toViewMessages(session.messages));
      } catch (err) {
        if (historyRequestId.current !== id) return; // stale failure for a superseded request
        if (err instanceof ApiClientError && (err.status === 401 || err.status === 429)) {
          return; // 401 → auth layer routes to login; 429 silent here is acceptable as the
          // request is retried on next session switch, and the rate-limit toasts apply to
          // user-initiated actions.
        }
        if (err instanceof ApiClientError && err.status === 404) {
          // Session unavailable (deleted/unowned): safe empty state, no raw details.
          setMessages([]);
          return;
        }
        // Network/server failure: user-visible, existing friendly error.
        setHistoryError('serverError');
      } finally {
        if (historyRequestId.current === id) setIsLoadingHistory(false);
      }
    })();
  }, [activeChatId]);

  const removeImage = () => {
    if (selectedImage) URL.revokeObjectURL(selectedImage.previewUrl);
    setSelectedImage(null);
    setAttachError(null);
  };

  // Honest, backend-mirroring client-side guard. Browser `file.type` alone is unreliable
  // (empty MIME on valid uploads, misleading MIME on renamed files). We accept anything that
  // either sniffs as JPEG/PNG/WebP OR the browser identifies as an image (`image/*`), under
  // the same 5 MB cap — the backend re-verifies the real bytes and rejects non-images with a
  // clear processing error, so no valid image is ever blocked here on MIME/extension alone.
  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file for a new turn
    if (!file) return;
    try {
      const { type } = await validateImageFile(file);
      if (selectedImage) URL.revokeObjectURL(selectedImage.previewUrl);
      setAttachError(null);
      setSelectedImage({
        file,
        previewUrl: URL.createObjectURL(file),
        detectedType: type,
      });
    } catch (err) {
      if (err && typeof err === 'object' && 'key' in err && err.key) {
        setAttachError(err.key as 'imageTooLarge' | 'unsupportedImage');
        return;
      }
      setAttachError('unsupportedImage');
    }
  };

  const handleSend = async () => {
    if (submittingRef.current) return;
    const text = input.trim();
    if (!text && !selectedImage) return;

    const hasImage = Boolean(selectedImage);
    // The session this turn is being sent to — the user may switch away while the request is
    // in flight, and appended bubbles must never land in a session they were not for.
    const sessionIdAtSend = activeChatId;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      timestamp: new Date(),
      text: text || undefined,
      image: selectedImage || undefined,
    };

    // Text-only keeps its existing behavior (input clears immediately). For an image turn the
    // composer keeps the image + text until the backend accepted the flow, so a failure leaves
    // enough UI state to retry and the user always sees exactly what was attempted.
    if (!hasImage) setInput('');
    setAttachError(null);
    setMessages(prev => [...prev, userMessage]);

    submittingRef.current = true;
    setIsProcessing(true);
    setSendStage(hasImage ? 'uploading' : 'processing');

    try {
      let res: ChatResult;
      if (hasImage && selectedImage) {
        // E3 image turn: upload first (presign → S3 PUT → complete), then send the message
        // with the returned uploadId. runImageTurn guarantees /chat is only reachable after
        // a completed upload — a failed presign/PUT/complete never reaches it.
        const turn = await runImageTurn({
          file: selectedImage.file,
          message: text,
          fallbackMessage: t('imageOnlyPrompt'),
          language,
          chatId: sessionIdAtSend,
          onUploaded: () => setSendStage('analyzing'),
        });
        if (!turn.ok) {
          // A failure belongs to the session it was sent in: if the component is gone or the
          // user switched sessions, abandon the composer error instead of surfacing it in the
          // new context. (finally below still releases the busy flags.) Keep the image + text
          // in the composer so the user can retry. Friendly keys only — raw server errors,
          // S3/Gemini details and stack traces are never shown.
          if (!mountedRef.current || sessionIdAtSend !== activeChatIdRef.current) return;
          const errKey =
            turn.failure.status === 413
              ? 'imageTooLarge'
              : turn.failure.phase === 'upload'
                ? 'imageUploadFailed' // presign/PUT/complete rejected — the image was not accepted
                : turn.failure.status >= 500
                  ? 'aiServiceUnavailable' // /chat AI analysis failed (bounded timeout / provider); image is still stored
                  : friendlyMessageKey(turn.failure.status); // 4xx other than 413
          setAttachError(errKey);
          return;
        }
        res = turn.data;
      } else {
        res = await sendChatMessage(text, language, sessionIdAtSend, undefined, {
          parcelId: selectedParcelId || null,
        });
      }

      // The turn was accepted/completed. If the component unmounted or the user switched
      // sessions mid-flight, abandon ALL UI updates for this turn (the backend already
      // persisted it to the original session — history reloads it correctly).
      if (!mountedRef.current || sessionIdAtSend !== activeChatIdRef.current) return;

      // Success: the turn was accepted/completed — release composer state now.
      setInput('');
      setSelectedImage(null);
      setSendStage('idle');

      const createdNew = !sessionIdAtSend && Boolean(res.chatId);
      if (createdNew) {
        setActiveChatId(res.chatId);
      }

      setMessages(prev => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          text: res.response || t('noResponse'),
          sender: 'ai',
          timestamp: new Date(),
          // Present only when the backend ran the image path (res.image); undefined for
          // text-only turns, so no empty/fake diagnosis card is ever rendered.
          diagnosis: res.image,
          // Knowledge documents the answer was grounded in (text path only; may be empty).
          sources: Array.isArray(res.sources) ? res.sources : undefined,
        },
      ]);

      onMessageSent?.(createdNew);
    } catch {
      // Text-only failure behavior (image turns resolve through runImageTurn above and never
      // reach this catch). A failure belongs to the session it was sent in: if the component
      // is gone or the user switched sessions, abandon the composer error instead of
      // surfacing it in the new context. (finally below still releases the busy flags.)
      if (!mountedRef.current || sessionIdAtSend !== activeChatIdRef.current) return;
      if (hasImage) {
        // Keep the image + text in the composer so the user can retry. Friendly keys only.
        const errKey = 'imageUploadFailed';
        setAttachError(errKey);
      } else {
        // Preserve the existing text-only failure behavior exactly.
        setMessages(prev => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            text: t('serverError'),
            sender: 'ai',
            timestamp: new Date(),
          },
        ]);
      }
    } finally {
      submittingRef.current = false;
      setIsProcessing(false);
      setSendStage('idle');
    }
  };

  // Whole-chat deletion (the only delete the backend supports). Also closes the dialog on
  // success — the parent resets activeChatId, which clears this component's history.
  const handleDeleteChat = async (): Promise<void> => {
    if (isDeletingChat) return;
    setIsDeletingChat(true);
    try {
      await onDeleteChat?.();
    } finally {
      setIsDeletingChat(false);
      setShowDeleteDialog(false);
    }
  };

  // Time-of-day greeting (premium entry into the assistant).
  const displayName =
    user?.name?.trim() || user?.email?.split('@')[0]?.trim() || 'Vivasayi';
  const hour = new Date().getHours();
  const greetKey =
    hour < 12 ? 'goodMorning' : hour < 17 ? 'goodAfternoon' : 'goodEvening';

  const suggestionKeys = ['cropSuggestions', 'pestControl', 'fertilizerQuestion', 'weather'];

  const canSend = Boolean(input.trim()) || Boolean(selectedImage);

  return (
    <div data-testid="chat-surface" className="flex h-full min-h-0 flex-col overflow-hidden bg-surface-muted">
      {/* WORKSPACE HEADER (slim: hamburger + context). Its content shares the conversation
          column's max-width and gutters (the same values as the message list and composer), so the
          header, messages and composer sit on one axis instead of the header hugging the pane edge. */}
      <header data-testid="chat-header" className="flex shrink-0 items-center border-b border-surface-border bg-surface">
        <div data-testid="chat-header-content" className="mx-auto flex h-12 w-full max-w-3xl items-center gap-2 px-3 sm:px-4">
          <button
            onClick={onOpenSidebar}
            aria-label={t('openSidebar')}
            title={t('openSidebar')}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-sunken lg:hidden"
          >
            <MessageSquarePlus className="h-5 w-5" />
          </button>
          <div className="flex min-w-0 items-center gap-2">
            <Sprout className="h-5 w-5 shrink-0 text-brand-600" />
            <h2 className="truncate text-sm font-semibold text-ink">
              {activeChatId ? t('chat') : t('appTitle')}
            </h2>
          </div>
        </div>
      </header>

      {/* CHAT BODY */}
      <main data-testid="chat-scroll" className="min-h-0 flex-1 overflow-y-auto">
        <div data-testid="chat-column" className="mx-auto flex min-h-full max-w-3xl flex-col space-y-3 px-3 py-4 sm:px-4">
          {messages.map((m, i) => (
            <MessageBubble
              key={`${m.id}-${i}`}
              message={m}
              onRequestDelete={activeChatId ? () => setShowDeleteDialog(true) : undefined}
            />
          ))}

          {messages.length === 0 && !isLoadingHistory && !isProcessing && !historyError && (
            <div
              data-testid="chat-welcome"
              className="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center"
            >
              <div aria-hidden="true" className="relative mb-5 flex h-24 w-24 items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-brand-50" />
                <span className="absolute inset-3 rounded-full bg-brand-100/70" />
                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg ring-1 ring-inset ring-white/20">
                  <Sprout className="h-7 w-7 text-white" />
                </span>
              </div>

              <h3 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {t(greetKey, { name: displayName })}
              </h3>
              <p className="mt-1.5 text-sm text-ink-subtle sm:text-base">
                {t('askVivasayi')}
              </p>

              {placeName && locStatus === 'granted' && (
                <div
                  title={t('placeContext', { place: placeName })}
                  className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {t('placeContext', { place: placeName })}
                  </span>
                </div>
              )}

              <div
                data-testid="chat-suggestions"
                className="mt-6 flex max-w-xl flex-wrap items-center justify-center gap-2.5"
              >
                {suggestionKeys.map((key) => (
                  <button
                    key={key}
                    onClick={() => setInput(t(key))}
                    disabled={isProcessing}
                    className="rounded-full border border-brand-200 bg-surface px-4 py-2 text-sm font-medium text-ink shadow-sm transition-colors hover:border-brand-400 hover:bg-brand-50 hover:text-brand-800 focus-visible:border-brand-400"
                  >
                    {t(key)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isLoadingHistory && (
            <div role="status" aria-busy="true" className="space-y-5 px-1">
              <span className="sr-only">{t('loadingMessages')}</span>
              <div className="ml-auto w-3/5 max-w-sm">
                <Skeleton className="h-12 w-full rounded-2xl rounded-tr-sm bg-brand-100" />
              </div>
              <div className="flex gap-2.5">
                <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
                <div className="w-4/5 max-w-lg space-y-2 rounded-2xl rounded-tl-sm border border-surface-border bg-white p-3.5">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-11/12" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
              <div className="ml-auto w-2/5 max-w-xs">
                <Skeleton className="h-10 w-full rounded-2xl rounded-tr-sm bg-brand-100" />
              </div>
            </div>
          )}

          {historyError && (
            <MessageBubble
              message={{
                id: 'history-error',
                sender: 'ai',
                timestamp: new Date(),
                text: t(historyError),
              }}
            />
          )}

          {isProcessing && (
            <div className="flex items-center gap-2 px-2 text-sm text-ink-subtle">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>
                {sendStage === 'uploading'
                  ? t('uploadingImage')
                  : sendStage === 'analyzing'
                    ? t('analyzingImage')
                    : t('processing')}
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* COMPOSER (premium single bar) */}
      <footer className="shrink-0 border-t border-surface-border bg-surface px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 sm:px-4 sm:py-3">
        <div data-testid="chat-composer-content" className="mx-auto max-w-3xl">
          {attachError && (
            <p
              role="alert"
              className="mb-2 rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-sm text-danger-solid"
            >
              {t(attachError)}
            </p>
          )}

          {selectedImage && (
            <div className="mb-2 flex items-end gap-2">
              <div className="relative w-fit max-w-full">
                <img
                  src={selectedImage.previewUrl}
                  alt={t('attachImage')}
                  className="max-h-36 max-w-[140px] rounded-xl border object-cover shadow-sm"
                />
                <button
                  onClick={removeImage}
                  disabled={isProcessing}
                  aria-label={t('removeImage')}
                  title={t('removeImage')}
                  className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-sm text-white shadow hover:bg-danger-solid disabled:opacity-50"
                >
                  <span className="leading-none">×</span>
                </button>
              </div>
              <div className="flex shrink-0 flex-col gap-1 pb-1 text-2xs text-ink-subtle">
                <span className="rounded-full border border-brand-200 bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">
                  {selectedImage.detectedType ? selectedImage.detectedType.toUpperCase() : 'IMG'}
                </span>
                <span>
                  {selectedImage.file.size >= 1024 * 1024
                    ? `${(selectedImage.file.size / (1024 * 1024)).toFixed(1)} MB`
                    : `${Math.max(1, Math.round(selectedImage.file.size / 1024))} KB`}
                </span>
              </div>
            </div>
          )}

          {parcels.length > 1 && (
            <label className="mb-2 flex items-center gap-2 text-xs text-ink-muted">
              <span className="shrink-0 font-semibold">{t('chatParcelLabel')}</span>
              <select
                value={selectedParcelId}
                onChange={(e) => setSelectedParcelId(e.target.value)}
                disabled={isProcessing}
                className="min-w-0 flex-1 rounded-lg border border-surface-border bg-surface px-2 py-1 text-xs text-ink outline-none focus:border-brand-400"
              >
                <option value="">{t('chatParcelAny')}</option>
                {parcels.map((parcel) => (
                  <option key={parcel.parcelId} value={parcel.parcelId}>
                    {parcel.crop ? `${parcel.name} · ${parcel.crop}` : parcel.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="flex items-center gap-1.5 rounded-2xl border border-surface-border bg-surface py-1 pl-1.5 pr-1.5 shadow-sm transition-shadow focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100">
            <VoiceRecorder onResult={setInput} />

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              aria-label={t('attachImage')}
              title={t('attachImage')}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ImageIcon className="h-5 w-5" />
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
            />

            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder={t('typeMessage')}
              aria-label={t('typeMessage')}
              className="min-w-0 flex-1 bg-transparent px-1 py-2 text-[15px] leading-relaxed text-ink outline-none placeholder:text-ink-subtle sm:text-base"
            />

            <Button
              size="icon"
              onClick={handleSend}
              disabled={!canSend}
              loading={isProcessing}
              aria-label={t('send')}
              title={t('send')}
            >
              <Send aria-hidden="true" className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </footer>

      {/* MESSAGE-DELETE DIALOG — honest capability note. The backend has no single-message
          deletion (messages carry no ids), so the dialog explains that and routes the user to
          the supported whole-chat delete. Raw capabilities are never fabricated. */}
      {showDeleteDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => {
            if (!isDeletingChat) setShowDeleteDialog(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-msg-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-surface-sunken bg-surface p-5 shadow-2xl sm:p-6"
          >
            <h3 id="delete-msg-title" className="text-base font-bold text-ink sm:text-lg">
              {t('messageDeleteUnsupportedTitle')}
            </h3>
            <p className="mt-2 text-sm text-ink-muted">{t('messageDeleteUnsupportedBody')}</p>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                onClick={() => setShowDeleteDialog(false)}
                disabled={isDeletingChat}
                className="rounded-xl border border-surface-border px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted disabled:opacity-60"
              >
                {t('cancel')}
              </button>
              <button
                onClick={() => void handleDeleteChat()}
                disabled={isDeletingChat}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-danger-solid px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-800 disabled:opacity-60"
              >
                {isDeletingChat && <Loader2 className="h-4 w-4 animate-spin" />}
                {t('deleteThisChat')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};