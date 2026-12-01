import { BrowserRouter, Route, Routes } from "react-router";
import TabLayout from "./components/layout/TabLayout";
import AlleyDetailPage from "./pages/AlleyDetailPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import MyPage from "./pages/MyPage";
import NotFoundPage from "./pages/NotFoundPage";
import ResultsPage from "./pages/ResultsPage";
import SavedPage from "./pages/SavedPage";
import SearchPage from "./pages/SearchPage";
import SurveyPage from "./pages/SurveyPage";
import { ROUTE_PATHS } from "./routes/paths";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 하단 탭바 있는 화면 */}
        <Route element={<TabLayout />}>
          <Route path={ROUTE_PATHS.home} element={<HomePage />} />
          <Route path={ROUTE_PATHS.results} element={<ResultsPage />} />
          <Route path={ROUTE_PATHS.resultDetail} element={<ResultsPage />} />
          <Route path={ROUTE_PATHS.saved} element={<SavedPage />} />
          <Route path={ROUTE_PATHS.my} element={<MyPage />} />
        </Route>

        {/* 하단 탭바 없는 화면 */}
        <Route path={ROUTE_PATHS.survey} element={<SurveyPage />} />
        <Route path={ROUTE_PATHS.alleyDetail} element={<AlleyDetailPage />} />
        <Route path={ROUTE_PATHS.login} element={<LoginPage />} />
        <Route path={ROUTE_PATHS.search} element={<SearchPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
