export interface AccessTokenData {
  accessToken: string
}

export interface LoginInput {
  email: string
  password: string
  platform: string
}

export interface SessionUser {
  id: string
  email: string
  firstName: string
  lastName: string
  photoUrl: string
  role: 'user' | 'admin'
}

export interface LoginData {
  authToken: string | null
  refreshToken: string | null
  user: SessionUser
}

export interface RefreshData {
  authToken: string
  refreshToken: string
}

export interface UploadedFile {
  id: string
  url: string
  fullUrl: string
}
