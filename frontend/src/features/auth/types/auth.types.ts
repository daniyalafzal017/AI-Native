export interface UserDTO {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
}

export interface UsersResponse {
  users: UserDTO[];
  activeUser: UserDTO;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthUserResponse {
  user: UserDTO;
}
