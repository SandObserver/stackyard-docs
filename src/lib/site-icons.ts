const files = import.meta.glob<string>('../assets/icons/**/*.{svg,webp,png}', {
  eager: true,
  query: '?no-inline',
  import: 'default',
});

export const iconUrl = (name: string): string => {
  const url = files[`../assets/icons/${name}`];
  if (!url) throw new Error(`Missing icon: ${name}`);
  return url;
};
