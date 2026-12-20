const paths = {
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  upRight: 'M6 18 18 6M8 6h10v10',
  download: 'M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4',
  search: 'M21 21l-4.5-4.5M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  screen: 'M3 4h18v13H3zm5 17h8m-4-4v4',
  box: 'm12 2 9 5v10l-9 5-9-5V7zm-9 5 9 5 9-5m-9 5v10',
  left: 'M20 12H5m6 6-6-6 6-6',
  spark: 'M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z',
} as const;

export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
