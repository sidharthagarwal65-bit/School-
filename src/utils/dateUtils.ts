export function getCurrentFormattedDate(customDate?: Date): string {
  const d = customDate || new Date();
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return d.toLocaleDateString('en-US', options);
}

export function getShortDate(customDate?: Date): string {
  const d = customDate || new Date();
  return d.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getCurrentTime(customDate?: Date): string {
  const d = customDate || new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
