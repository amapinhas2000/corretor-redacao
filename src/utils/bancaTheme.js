export const BANCA_THEME = {
  ENEM: {
    corHex: '#2563EB',
    cardAtivo:
      'border-[#2563EB] bg-[#EFF6FF]/75 ring-1 ring-[#2563EB]/20 shadow-sm dark:border-blue-500 dark:bg-blue-500/10 dark:ring-blue-500/25',
    iconBoxAtivo: 'bg-[#2563EB] text-white dark:bg-blue-500',
    iconBoxInativo: 'bg-blue-50 text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-400',
    badge: 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/80 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/30',
    chipAtivo: 'border-[#2563EB] bg-[#2563EB] text-white dark:border-blue-500 dark:bg-blue-500',
    check: 'bg-[#2563EB] text-white dark:bg-blue-500',
    textoDestaque: 'text-[#2563EB] dark:text-blue-400',
  },
  UNESPAR: {
    corHex: '#059669',
    cardAtivo:
      'border-[#059669] bg-emerald-50/75 ring-1 ring-[#059669]/20 shadow-sm dark:border-emerald-500 dark:bg-emerald-500/10 dark:ring-emerald-500/25',
    iconBoxAtivo: 'bg-[#059669] text-white dark:bg-emerald-500',
    iconBoxInativo: 'bg-emerald-50 text-[#059669] dark:bg-emerald-500/15 dark:text-emerald-400',
    badge: 'bg-emerald-50 text-[#059669] ring-1 ring-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
    chipAtivo: 'border-[#059669] bg-[#059669] text-white dark:border-emerald-500 dark:bg-emerald-500',
    check: 'bg-[#059669] text-white dark:bg-emerald-500',
    textoDestaque: 'text-[#059669] dark:text-emerald-400',
  },
  UEM: {
    corHex: '#D97706',
    cardAtivo:
      'border-[#D97706] bg-amber-50/75 ring-1 ring-[#D97706]/20 shadow-sm dark:border-amber-500 dark:bg-amber-500/10 dark:ring-amber-500/25',
    iconBoxAtivo: 'bg-[#D97706] text-white dark:bg-amber-500',
    iconBoxInativo: 'bg-amber-50 text-[#D97706] dark:bg-amber-500/15 dark:text-amber-400',
    badge: 'bg-amber-50 text-[#D97706] ring-1 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
    chipAtivo: 'border-[#D97706] bg-[#D97706] text-white dark:border-amber-500 dark:bg-amber-500',
    check: 'bg-[#D97706] text-white dark:bg-amber-500',
    textoDestaque: 'text-[#D97706] dark:text-amber-400',
  },
};

export function getBancaTheme(bancaId) {
  return BANCA_THEME[bancaId] || BANCA_THEME.ENEM;
}
