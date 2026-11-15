import React, { useState, useEffect } from "react";
import { Share2, Copy, Check, X } from "lucide-react";
import { getSocialShareLinks, copyToClipboard, triggerNativeShare } from "../utils/shareUtils";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  url: string;
  imageUrl?: string;
  onCopiedToast?: (message: string) => void;
}

export default function ShareModal({
  isOpen,
  onClose,
  title,
  description,
  url,
  imageUrl,
  onCopiedToast,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [supportsNativeShare, setSupportsNativeShare] = useState(false);

  useEffect(() => {
    if (typeof navigator !== "undefined" && !!navigator.share) {
      setSupportsNativeShare(true);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setCopied(false);
    }
  }, [isOpen, url]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shareText = description || "Confira este curso prático na plataforma CursaQi!";
  const shareLinks = getSocialShareLinks({
    title,
    text: shareText,
    url,
  });

  const handleCopy = async () => {
    const success = await copyToClipboard(url);
    if (success) {
      setCopied(true);
      if (onCopiedToast) {
        onCopiedToast("Link copiado para a área de transferência!");
      }
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    const shared = await triggerNativeShare({
      title,
      text: shareText,
      url,
    });
    if (shared) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 font-sans"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0a2540] border-b border-slate-800 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0d9488] text-white flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <h3 id="share-modal-title" className="font-display font-bold text-base text-white">
              Partilhar Curso
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-slate-800 hover:bg-rose-700 text-white rounded-xl transition-colors cursor-pointer"
            aria-label="Fechar janela"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 space-y-5">
          {/* Preview Card */}
          <div className="flex items-start gap-3.5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            {imageUrl && (
              <img
                src={imageUrl}
                alt={title}
                className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                referrerPolicy="no-referrer"
              />
            )}
            <div className="min-w-0 flex-1">
              <h4 className="font-display font-bold text-sm text-[#0a2540] truncate">
                {title}
              </h4>
              {description && (
                <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-snug">
                  {description}
                </p>
              )}
            </div>
          </div>

          {/* Social Network Buttons */}
          <div>
            <span className="text-xs font-bold text-slate-700 block mb-2.5">
              Partilhar nas redes sociais
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-center">
              <a
                href={shareLinks.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold transition-colors"
              >
                WhatsApp
              </a>
              <a
                href={shareLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-[#0a2540] text-[#0a2540] hover:text-white border border-slate-200 text-xs font-bold transition-colors"
              >
                Facebook
              </a>
              <a
                href={shareLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-[#0a2540] text-[#0a2540] hover:text-white border border-slate-200 text-xs font-bold transition-colors"
              >
                LinkedIn
              </a>
              <a
                href={shareLinks.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-[#0a2540] text-[#0a2540] hover:text-white border border-slate-200 text-xs font-bold transition-colors"
              >
                Telegram
              </a>
              <a
                href={shareLinks.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-[#0a2540] text-[#0a2540] hover:text-white border border-slate-200 text-xs font-bold transition-colors col-span-2 sm:col-span-1"
              >
                X / Twitter
              </a>
            </div>
          </div>

          {/* Copy Link Section */}
          <div className="pt-2 border-t border-slate-200">
            <label className="text-xs font-bold text-slate-700 block mb-2">
              Link direto
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={url}
                className="flex-1 px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-800 select-all focus:outline-none focus:border-[#0a2540]"
                onClick={(e) => (e.target as HTMLInputElement).select()}
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0 ${
                  copied
                    ? "bg-emerald-600 text-white"
                    : "bg-[#0a2540] hover:bg-[#163a5f] text-white"
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copiado" : "Copiar"}</span>
              </button>
            </div>
          </div>

          {supportsNativeShare && (
            <button
              onClick={handleNativeShare}
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[#0a2540] text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Partilhar no dispositivo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
