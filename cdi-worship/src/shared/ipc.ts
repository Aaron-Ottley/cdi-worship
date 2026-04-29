/**
 * IPC channel definitions — single source of truth for all main↔renderer messaging.
 * Both main process and renderer import from here; prevents string-literal typos
 * and gives TypeScript autocomplete on every IPC call.
 *
 * Pattern inspired by FreeShow's typed IPC (rebuilt for React + electron-vite).
 */

/** Operator → Main: fire-and-forget commands. */
export enum ToMain {
  SLIDE_CHANGE = 'SLIDE_CHANGE',
  SLIDE_BLANK = 'SLIDE_BLANK',
  SLIDE_LOGO = 'SLIDE_LOGO',
  SETLIST_LOAD = 'SETLIST_LOAD',
  MEDIA_SET = 'MEDIA_SET',
  WINDOW_CONFIDENCE_TOGGLE = 'WINDOW_CONFIDENCE_TOGGLE',
  APP_QUIT = 'APP_QUIT'
}

/** Main → Audience/Confidence: display update broadcasts. */
export enum ToDisplay {
  DISPLAY_UPDATE = 'DISPLAY_UPDATE',
  DISPLAY_BLANK = 'DISPLAY_BLANK',
  DISPLAY_LOGO = 'DISPLAY_LOGO'
}

/** Operator → Main → response: request/response queries. */
export enum QueryMain {
  SCREENS_LIST = 'SCREENS_LIST',
  SETTINGS_GET = 'SETTINGS_GET',
  PING = 'PING'
}

/** Window identification — passed via URL hash to the renderer. */
export type WindowKind = 'operator' | 'audience' | 'confidence'

/** Display state shape — what's currently on the audience screen. */
export type DisplayStatus =
  | 'blank'
  | 'logo'
  | 'live-lyrics'
  | 'live-scripture'
  | 'live-slide'
  | 'live-announcement'

export interface DisplayState {
  status: DisplayStatus
  content: LyricsContent | ScriptureContent | SlideContent | null
  background: BackgroundState | null
  transition: TransitionConfig
  ccli: string | null
}

export interface LyricsContent {
  type: 'lyrics'
  songTitle: string
  sectionLabel: string
  lines: string[]
}

export interface ScriptureContent {
  type: 'scripture'
  reference: string
  translation: string
  verses: { number: number; text: string }[]
}

export interface SlideContent {
  type: 'slide'
  title?: string
  body: string
  scriptureRef?: string
}

export interface BackgroundState {
  kind: 'solid' | 'image' | 'video'
  src?: string
  color?: string
}

export interface TransitionConfig {
  type: 'fade' | 'slide' | 'cut'
  durationMs: number
}
