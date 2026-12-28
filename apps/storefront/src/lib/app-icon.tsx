/** Ícone do app: a gota da marca sobre o fundo claro. Desenhado aqui porque o gerador de PNG não lê variáveis CSS. */
export function DropIcon({ side, color, background }: { side: number; color: string; background: string }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background }}>
      <svg width={side * 0.48} height={side * 0.64} viewBox="0 0 48 64">
        <path d="M24 1C24 1 46 25 46 41A22 22 0 0 1 2 41C2 25 24 1 24 1Z" fill={color} />
        <path d="M24 1 14 31 24 24 34 31Z" fill="#ffffff" opacity={0.34} />
        <path d="M17 46 11 59A22 22 0 0 0 37 59L31 46Z" fill="#7d1433" opacity={0.36} />
        <path d="M24 24 34 31 31 46H17L14 31Z" fill="#ffffff" opacity={0.5} />
      </svg>
    </div>
  )
}
