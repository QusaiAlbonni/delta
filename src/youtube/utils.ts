export const ytUrlRegex = /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([0-9A-Za-z_-]{11})(?:[&?]\S*)?$/;

export function extractVideoId(url: string): string | null {
  const regex = ytUrlRegex;
  const match = url.match(regex);
  return match ? match[1]! : null;
}
