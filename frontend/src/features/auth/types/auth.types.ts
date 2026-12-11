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
