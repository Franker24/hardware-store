import { FaWhatsapp } from 'react-icons/fa6';

interface WhatsAppIconProps {
  size?: number;
  className?: string;
}

export function WhatsAppIcon({ size, className = 'w-4 h-4' }: WhatsAppIconProps) {
  return (
    <FaWhatsapp
      size={size}
      className={size ? className : className}
      aria-hidden="true"
    />
  );
}
