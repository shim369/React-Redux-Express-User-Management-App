const STORAGE_KEY = "textSize";

export const TEXT_SIZES = [
  { id: "small", label: "Small", root: 14, sample: 20, previewName: 14, previewDetail: 12 },
  { id: "medium", label: "Medium", root: 16, sample: 26, previewName: 16, previewDetail: 14 },
  { id: "large", label: "Large", root: 20, sample: 32, previewName: 20, previewDetail: 17 },
] as const;

export type TextSize = (typeof TEXT_SIZES)[number];
export type TextSizeId = TextSize["id"];

export const findTextSize = (id: string | null): TextSize =>
  TEXT_SIZES.find((size) => size.id === id) ?? TEXT_SIZES[1];

export const loadTextSize = (): TextSize => findTextSize(localStorage.getItem(STORAGE_KEY));

/** Every font size in the app is in rem, so changing the root size scales all of them. */
export const applyTextSize = (size: TextSize) => {
  document.documentElement.style.fontSize = `${size.root}px`;
};

export const saveTextSize = (id: TextSizeId) => {
  localStorage.setItem(STORAGE_KEY, id);
  applyTextSize(findTextSize(id));
};
