export type DIARY = {
  diaryId: string;
  userId: string;
  contents: string;
  preview: string;
  private: boolean;
  tags: string;
  date: string;
  updated: string;
};

export type DIARY_PARAMS = {
  userId: string;
  diary: DIARY;
  imageAction?: [any];
};