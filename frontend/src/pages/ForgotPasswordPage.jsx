import { sendPasswordResetEmail } from "firebase/auth";
import { useState } from "react";
import { Link } from "react-router-dom";
import { auth } from "../services/FirebaseConfig";

const RESET_ERRORS = {
  "auth/user-not-found": "No account found with this email.",
  "auth/invalid-email": "Please enter a valid email address.",
};

export const ForgotPassword = () => {
  const [resetEmail, setResetEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSent, setIsSent] = useState(false);

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSent(false);

    if (!resetEmail) {
      setErrorMessage("Please enter your email.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setIsSent(true);
    } catch (error) {
      console.error("Password reset error:", error.message);
      setErrorMessage(
        RESET_ERRORS[error.code] ||
          "An error occurred. Please try again later."
      );
    }
  };

  return (
    <div className="bg-background min-h-screen flex flex-col justify-center items-center gap-9 px-7 py-8">
      <div className="flex flex-col items-center gap-2.5">
        <h1 className="text-text-color font-bold text-3xl">PlannIt</h1>
        <p className="text-text-color text-lg font-medium">
          Reset your password
        </p>
      </div>
      <form
        onSubmit={handleForgotPassword}
        noValidate
        className="w-full max-w-md flex flex-col items-center gap-6 bg-white py-14 rounded-2xl"
      >
        <input
          type="email"
          name="resetEmail"
          placeholder="Email"
          aria-label="Email"
          autoComplete="email"
          value={resetEmail}
          onChange={(event) => setResetEmail(event.target.value)}
          className="border-2 w-3/4 py-1.5 px-2 rounded-2xl focus:outline-2 focus:border-none focus:outline-[#2FE6CC]"
        />
        <button
          type="submit"
          className="bg-[#2FE6CC] w-2/4 cursor-pointer font-bold hover:text-[#2FE6CC] hover:bg-transparent hover:outline-[#2FE6CC] py-2 px-7 rounded-2xl outline-2 transition-all duration-500"
        >
          Send Reset Link
        </button>
        {errorMessage && (
          <span role="alert" className="text-red-600 text-[12px] font-medium">
            {errorMessage}
          </span>
        )}
        {isSent && (
          <span
            role="status"
            className="text-green-700 text-[12px] font-medium px-6 text-center"
          >
            Password reset email sent! Check your inbox or spam folder.
          </span>
        )}
        <Link to="/" className="text-[#2FE6CC] font-medium underline">
          Back to Sign In
        </Link>
      </form>
    </div>
  );
};
