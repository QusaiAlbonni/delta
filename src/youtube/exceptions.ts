export class InvalidUrlException extends Error {
  message: string = 'Invalid Url: Could not extract relavent data.';
}
export class VideoNotFoundException extends Error {
  message: string = 'Video not found.';
}
