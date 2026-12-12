export type Entry = { saved: boolean; actions: string[]; revision: number }
export type Notebook = Record<string, Entry>
export type Activity = { seq: number; action: string; active: number; occurred: string }
export type HistoryPage = { events: Activity[]; more: boolean }
export const blank: Entry = { saved: false, actions: [], revision: 0 }
export const research = 'Save for Research'
