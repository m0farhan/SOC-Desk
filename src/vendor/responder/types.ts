/** The few types Responder's parsers need, cut down from its types.ts. The parser files beside this one are unchanged copies. */
export type IocType = 'ip' | 'domain' | 'hash' | 'url' | 'email'

export interface Ioc {
  type: IocType
  value: string
  note?: string
}

export interface Task {
  id: string
  title: string
  key: string
  iocs: Ioc[]
  subtasks: Task[]
}
