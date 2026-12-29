const paths = {
  arrow: 'M4 12h15M13 6l6 6-6 6',
  back: 'M20 12H5M11 6l-6 6 6 6',
  palette: 'M12 3a9 9 0 000 18c1.4 0 2-.9 2-1.9 0-1.3-1-1.6-1-2.7 0-.9.7-1.4 1.6-1.4H17a4 4 0 004-4c0-4.4-4-8-9-8zM7.5 12.5v.01M9.5 8v.01M14.5 7.5v.01',
  check: 'M5 12.5l4.5 4.5L19 7.5',
}
export const Icon = ({ name }: { name: keyof typeof paths }) => (
  <svg className="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
)
