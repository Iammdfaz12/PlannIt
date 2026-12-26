import { BrowserRouter, Route, Routes } from "react-router-dom";
import { GuestRoute, PrivateRoute } from "./components/RouteGuards";
import { ForgotPassword } from "./pages/ForgotPasswordPage";
import { SignIn } from "./pages/SignInPage";
import { SignUp } from "./pages/SignUp";
import { TaskManagementPage } from "./pages/task_management_page";

function App() {
  return (
    <div className="bg-background min-h-screen h-full">
      <BrowserRouter>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
          </Route>
          <Route element={<PrivateRoute />}>
            <Route path="/task_management" element={<TaskManagementPage />} />
          </Route>
          <Route path="/forgot_password" element={<ForgotPassword />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
