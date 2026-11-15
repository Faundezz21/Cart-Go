'use client';

// boton que pide confirmacion antes de enviar el formulario
export default function ConfirmButton({ message, className, title, children }: { message: string; className?: string; title?: string; children: React.ReactNode }) {
  return (
    <button className={className} type="submit" title={title} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
