export type AreaKind = "DISTRICT" | "LOCAL";

export interface Area {
  id: string;
  kind: AreaKind;
  name: string;
  districtCode: string;
  districtName: string;
  alleyCount: number;
}

export interface SearchableArea extends Area {
  keywords?: string[];
}

export interface RecommendedArea {
  area: Area;
  highlights: string;
}
