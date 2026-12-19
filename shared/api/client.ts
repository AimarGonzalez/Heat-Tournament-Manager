import type {
  ApiResponse,
  GetHomeResponse,
  GetMyRegistrationRequest,
  GetMyRegistrationResponse,
  GetSessionResponse,
  PingResponse,
  RegisterRequest,
  RegisterResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
} from './contract'

export interface ApiClient {
  ping(): Promise<ApiResponse<PingResponse>>
  getHome(): Promise<ApiResponse<GetHomeResponse>>
  getSession(): Promise<ApiResponse<GetSessionResponse>>
  updateProfile(request: UpdateProfileRequest): Promise<ApiResponse<UpdateProfileResponse>>
  register(request: RegisterRequest): Promise<ApiResponse<RegisterResponse>>
  getMyRegistration(
    request: GetMyRegistrationRequest,
  ): Promise<ApiResponse<GetMyRegistrationResponse>>
}
