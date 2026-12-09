# Smart QR Attendance System Flowchart

The Redux store dispatches user actions to sagas. Sagas call the service layer, which reads and writes the authenticated student's data in Supabase. Results return through Redux state to the screens.

```mermaid
flowchart LR
  subgraph UI[React Native screens and components]
    Login[Login and registration]
    Dashboard[Dashboard and profile]
    Scanner[QR scanner]
    History[Attendance history]
    Result[Attendance result]
  end

  subgraph Redux[Redux state]
    AuthAction[Auth actions]
    AttendanceAction[Attendance actions]
    AuthState[Auth state: profile, loading, error]
    AttendanceState[Attendance state: records, stats, loading, error]
  end

  subgraph Sagas[Redux-Saga]
    AuthSaga[Auth saga]
    AttendanceSaga[Attendance saga]
  end

  subgraph Services[Service layer]
    AuthService[auth-service.ts]
    AttendanceService[attendance-service.ts]
  end

  Supabase[(Supabase Auth and database)]

  Login -->|login / register| AuthAction
  Dashboard -->|profile update / logout| AuthAction
  Scanner -->|create attendance| AttendanceAction
  History -->|fetch / edit / delete / clear| AttendanceAction

  AuthAction --> AuthSaga
  AttendanceAction --> AttendanceSaga
  AuthSaga --> AuthService
  AttendanceSaga --> AttendanceService
  AuthService --> Supabase
  AttendanceService --> Supabase

  Supabase -->|profile or auth result| AuthService
  Supabase -->|records or mutation result| AttendanceService
  AuthService --> AuthSaga
  AttendanceService --> AttendanceSaga
  AuthSaga -->|put success / failure| AuthState
  AttendanceSaga -->|put success / failure| AttendanceState
  AuthState --> Login
  AuthState --> Dashboard
  AttendanceState --> Dashboard
  AttendanceState --> History
  AttendanceState --> Result
```
