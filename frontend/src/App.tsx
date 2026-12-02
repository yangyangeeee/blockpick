import { BrowserRouter, Route, Routes } from "react-router";
import TabLayout from "./components/layout/TabLayout";
import AuthProvider from "./contexts/AuthProvider";
import LoginPromptProvider from "./contexts/LoginPromptProvider";
import SavedAlleysProvider from "./contexts/SavedAlleysProvider";
import ToastProvider from "./contexts/ToastProvider";
import AlleyDetailPage from "./pages/alley/AlleyDetailPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import HistoryPage from "./pages/recommend/HistoryPage";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/auth/LoginPage";
import MyPage from "./pages/my/MyPage";
import NotFoundPage from "./pages/NotFoundPage";
import PasswordChangePage from "./pages/my/PasswordChangePage";
import ProfileEditPage from "./pages/my/ProfileEditPage";
import RankingPage from "./pages/home/RankingPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import ResultsPage from "./pages/recommend/ResultsPage";
import SavedPage from "./pages/saved/SavedPage";
import SearchPage from "./pages/search/SearchPage";
import SettingsPage from "./pages/my/SettingsPage";
import SignupCompletePage from "./pages/auth/SignupCompletePage";
import SpacePage from "./pages/space/SpacePage";
import SpacePickerPage from "./pages/space/SpacePickerPage";
import SignupPage from "./pages/auth/SignupPage";
import SurveyPage from "./pages/recommend/SurveyPage";
import RequireAuth from "./routes/RequireAuth";
import { ROUTE_PATHS } from "./routes/paths";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastProvider>
          <LoginPromptProvider>
            <SavedAlleysProvider>
              <Routes>
                {/* 하단 탭바 있는 화면 */}
                <Route element={<TabLayout />}>
                  <Route path={ROUTE_PATHS.home} element={<HomePage />} />
                  <Route path={ROUTE_PATHS.results} element={<ResultsPage />} />
                  <Route
                    path={ROUTE_PATHS.resultDetail}
                    element={<ResultsPage />}
                  />
                  <Route path={ROUTE_PATHS.saved} element={<SavedPage />} />
                  <Route element={<RequireAuth />}>
                    <Route path={ROUTE_PATHS.my} element={<MyPage />} />
                  </Route>
                </Route>

                {/* 하단 탭바 없는 화면 */}
                <Route path={ROUTE_PATHS.survey} element={<SurveyPage />} />
                <Route
                  path={ROUTE_PATHS.alleyDetail}
                  element={<AlleyDetailPage />}
                />
                <Route path={ROUTE_PATHS.login} element={<LoginPage />} />
                <Route path={ROUTE_PATHS.signup} element={<SignupPage />} />
                <Route
                  path={ROUTE_PATHS.forgotPassword}
                  element={<ForgotPasswordPage />}
                />
                <Route
                  path={ROUTE_PATHS.resetPassword}
                  element={<ResetPasswordPage />}
                />
                <Route
                  path={ROUTE_PATHS.signupComplete}
                  element={<SignupCompletePage />}
                />
                <Route path={ROUTE_PATHS.search} element={<SearchPage />} />
                <Route path={ROUTE_PATHS.ranking} element={<RankingPage />} />
                <Route path={ROUTE_PATHS.space} element={<SpacePickerPage />} />
                <Route path={ROUTE_PATHS.spaceDetail} element={<SpacePage />} />
                <Route element={<RequireAuth />}>
                  <Route path={ROUTE_PATHS.history} element={<HistoryPage />} />
                  <Route
                    path={ROUTE_PATHS.settings}
                    element={<SettingsPage />}
                  />
                  <Route
                    path={ROUTE_PATHS.settingsProfile}
                    element={<ProfileEditPage />}
                  />
                  <Route
                    path={ROUTE_PATHS.settingsPassword}
                    element={<PasswordChangePage />}
                  />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </SavedAlleysProvider>
          </LoginPromptProvider>
        </ToastProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
