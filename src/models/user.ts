export type USER = {
  user_id?: string,
  email?: string;
  username?: string;
  nickname: string;
  description: string;
  private: boolean;
  login_type?: string;
  is_image_exist?: boolean;
  signed_image?: string;
  blocked_at?: string;
}