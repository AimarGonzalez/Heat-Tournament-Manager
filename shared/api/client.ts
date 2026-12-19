import type {
  ApiResponse,
  RemoveAvatarRequest,
  RemoveAvatarResponse,
  UploadAvatarRequest,
  UploadAvatarResponse,
  AssignTablesRequest,
  EmptyTablesRequest,
  CloseChampionshipRequest,
  CloseChampionshipResponse,
  GenerateDebugChampionshipRequest,
  GenerateDebugChampionshipResponse,
  AdminRegisterRequest,
  AdminRegistrationResponse,
  GetAdminOverviewRequest,
  GetAdminOverviewResponse,
  GetChampionshipRequest,
  GetChampionshipResponse,
  GetHistoryRequest,
  GetHistoryResponse,
  GetTrophyRoomRequest,
  RemoveRegistrationRequest,
  RemoveRegistrationResponse,
  SetPaidRequest,
  GetTrophyRoomResponse,
  LiveResponse,
  MovePlayerRequest,
  SaveRaceCardsRequest,
  SaveRaceResultsRequest,
  SetPlayerCategoryRequest,
  SetPlayerCategoryResponse,
  SetTableCountRequest,
  StartChampionshipRequest,
  GetHomeResponse,
  GetMyRegistrationRequest,
  GetMyRegistrationResponse,
  GetSessionResponse,
  PingResponse,
  RegisterRequest,
  RegisterResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
  ValidateRequest,
} from './contract'

export interface ApiClient {
  ping(): Promise<ApiResponse<PingResponse>>
  getHome(): Promise<ApiResponse<GetHomeResponse>>
  getSession(): Promise<ApiResponse<GetSessionResponse>>
  updateProfile(request: UpdateProfileRequest): Promise<ApiResponse<UpdateProfileResponse>>
  uploadAvatar(request: UploadAvatarRequest): Promise<ApiResponse<UploadAvatarResponse>>
  removeAvatar(request: RemoveAvatarRequest): Promise<ApiResponse<RemoveAvatarResponse>>
  register(request: RegisterRequest): Promise<ApiResponse<RegisterResponse>>
  getMyRegistration(
    request: GetMyRegistrationRequest,
  ): Promise<ApiResponse<GetMyRegistrationResponse>>
  startChampionship(request: StartChampionshipRequest): Promise<ApiResponse<LiveResponse>>
  setTableCount(request: SetTableCountRequest): Promise<ApiResponse<LiveResponse>>
  assignTables(request: AssignTablesRequest): Promise<ApiResponse<LiveResponse>>
  emptyTables(request: EmptyTablesRequest): Promise<ApiResponse<LiveResponse>>
  movePlayer(request: MovePlayerRequest): Promise<ApiResponse<LiveResponse>>
  setPlayerCategory(
    request: SetPlayerCategoryRequest,
  ): Promise<ApiResponse<SetPlayerCategoryResponse>>
  saveRaceResults(request: SaveRaceResultsRequest): Promise<ApiResponse<LiveResponse>>
  generateDebugChampionship(
    request: GenerateDebugChampionshipRequest,
  ): Promise<ApiResponse<GenerateDebugChampionshipResponse>>
  saveRaceCards(request: SaveRaceCardsRequest): Promise<ApiResponse<LiveResponse>>
  validate(request: ValidateRequest): Promise<ApiResponse<LiveResponse>>
  closeChampionship(
    request: CloseChampionshipRequest,
  ): Promise<ApiResponse<CloseChampionshipResponse>>
  getTrophyRoom(request: GetTrophyRoomRequest): Promise<ApiResponse<GetTrophyRoomResponse>>
  getHistory(request: GetHistoryRequest): Promise<ApiResponse<GetHistoryResponse>>
  getChampionship(request: GetChampionshipRequest): Promise<ApiResponse<GetChampionshipResponse>>
  getAdminOverview(
    request: GetAdminOverviewRequest,
  ): Promise<ApiResponse<GetAdminOverviewResponse>>
  setPaid(request: SetPaidRequest): Promise<ApiResponse<AdminRegistrationResponse>>
  adminRegister(request: AdminRegisterRequest): Promise<ApiResponse<AdminRegistrationResponse>>
  removeRegistration(
    request: RemoveRegistrationRequest,
  ): Promise<ApiResponse<RemoveRegistrationResponse>>
}
