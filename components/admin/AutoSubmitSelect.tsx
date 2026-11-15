'use client';

// selector que envia su formulario al cambiar
export default function AutoSubmitSelect({ name, defaultValue, disabled, children }: { name: string; defaultValue: string; disabled?: boolean; children: React.ReactNode }) {
  return (
    <select name={name} defaultValue={defaultValue} disabled={disabled} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
      {children}
    </select>
  );
}
