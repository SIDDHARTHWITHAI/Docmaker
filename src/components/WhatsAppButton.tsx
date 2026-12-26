import { MessageCircle } from 'lucide-react';
import { buildWhatsAppHref } from '../lib/firebase';

interface WhatsAppButtonProps {
  whatsappNumber: string;
  message: string;
  label?: string;
  onFallbackClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  ariaLabel?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'px-3.5 py-2 text-xs gap-1.5',
  md: 'px-5 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-sm gap-2',
};

export function WhatsAppButton({
  whatsappNumber,
  message,
  label = 'WhatsApp',
  size = 'md',
  className = '',
  ariaLabel,
}: WhatsAppButtonProps) {
  const href = buildWhatsAppHref(whatsappNumber, message);
  const baseClass = `inline-flex items-center justify-center font-semibold text-white bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 rounded-lg shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${SIZE_CLASSES[size]} ${className}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel || label}
      className={baseClass}
    >
      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
