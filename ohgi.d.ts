export type OhgiId = string | number;
export type OhgiMark = "flag" | "decided" | "rejected";

export interface OhgiNode {
  id?: OhgiId;
  name?: string;
  label?: string;
  value?: number;
  img?: string;
  href?: string;
  note?: string;
  children?: OhgiNode[];
  [key: string]: unknown;
}

export interface OhgiRow {
  id: OhgiId;
  parent?: OhgiId | null;
  name?: string;
  label?: string;
  value?: number | string | null;
  img?: string;
  href?: string;
  note?: string;
  [key: string]: unknown;
}

export interface KeifuNode {
  id: OhgiId;
  name?: string;
  label?: string;
  img?: string;
  href?: string;
  note?: string;
  meta?: { note?: string; [key: string]: unknown };
  [key: string]: unknown;
}

export interface KeifuEdge {
  from: OhgiId;
  to: OhgiId;
  qty?: number | string | null;
  [key: string]: unknown;
}

export interface KeifuData {
  nodes: KeifuNode[];
  edges: KeifuEdge[];
}

export interface OhgiSegment {
  node: OhgiNode;
  name: string;
  depth: number;
  a0: number;
  a1: number;
  branch: number;
  weight: number;
  share: number;
}

export interface OhgiLayout {
  segments: OhgiSegment[];
  total: number;
  depth: number;
}

export interface OhgiOptions {
  size?: number;
  palette?: string[];
  monochrome?: boolean;
  legend?: boolean;
  fontSize?: number;
  mode?: "fan" | "icicle";
  orientation?: "horizontal" | "vertical";
  width?: number;
  height?: number;
  bandHeight?: number;
  diff?: OhgiNode;
  marks?: Record<string, OhgiMark>;
  onMark?: (key: string, mark: OhgiMark | null, marks: Record<string, OhgiMark>) => void;
  onFocus?: (node: OhgiNode) => void;
  /** UI words; Japanese by default, override any subset. */
  strings?: Partial<OhgiStrings>;
}

export interface OhgiStrings {
  breakdown: string;
  back: string;
  backLabel: string;
  backShort: string;
  openNode: string;
  quickOpen: string;
  close: string;
  quickThumb: string;
  added: string;
  removed: string;
  diffSummary: string;
  removedPrev: string;
  changedNow: string;
  markButton: string;
  markCycle: string;
  markCurrent: string;
  markNone: string;
  markTitle: string;
  markTitleCurrent: string;
  decisions: string;
  exportCSV: string;
  exportJSON: string;
  markWords: Record<OhgiMark, string>;
}

export interface OhgiHandle {
  focus(node: OhgiNode): void;
  back(): void;
  toSVG(): string;
  destroy(): void;
  /** Layout snapshot taken at render time. */
  layout: OhgiLayout;
}

export interface OhgiDiffSummary {
  added: number;
  removed: number;
  changed: number;
}

export interface OhgiDecisionRow {
  key: string;
  name: string;
  path: string;
  mark: OhgiMark;
  share: number;
}

export interface OhgiApi {
  render(target: Element, data: OhgiNode, options?: OhgiOptions): OhgiHandle;
  layout(root: OhgiNode): OhgiLayout;
  fromKeifu(data: KeifuData): OhgiNode;
  fromEdges(
    nodes: KeifuNode[] | Record<string, Partial<KeifuNode>>,
    edges: Array<KeifuEdge | [OhgiId, OhgiId, number?]>,
    rootId?: OhgiId
  ): OhgiNode;
  fromRows(rows: OhgiRow[]): OhgiNode;
  fromCSV(text: string): OhgiNode;
  diffTrees(a: OhgiNode, b: OhgiNode): { tree: OhgiNode; summary: OhgiDiffSummary };
  decisionList(tree: OhgiNode, marks?: Record<string, OhgiMark>): OhgiDecisionRow[];
  marksToCSV(rows: OhgiDecisionRow[]): string;
  version: string;
}

declare const Ohgi: OhgiApi;
export default Ohgi;
