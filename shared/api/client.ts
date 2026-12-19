import type {
  ApiResponse,
  AssignTablesRequest,
  EmptyTablesRequest,
  GenerateDebugChampionshipRequest,
  GenerateDebugChampionshipResponse,
  LiveResponse,
  MovePlayerRequest,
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
}
