import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { createContext, useEffect, useState } from "react";
import { auth, db } from "../services/FirebaseConfig";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let stopProfile = () => {};

    const stopAuth = onAuthStateChanged(auth, (account) => {
      stopProfile();
      stopProfile = () => {};
      setLoading(false);

      if (!account) {
        setUser(null);
        return;
      }

      setUser({ uid: account.uid, email: account.email, name: "" });
      // Listen instead of reading once: during sign up the profile is written
      // just after the account is created.
      stopProfile = onSnapshot(
        doc(db, "users", account.uid),
        (profile) => {
          if (profile.exists()) {
            setUser({
              uid: account.uid,
              email: account.email,
              name: profile.data().name,
            });
          }
        },
        (error) => console.error("Could not load profile:", error.message)
      );
    });

    return () => {
      stopProfile();
      stopAuth();
    };
  }, []);

  return (
    <UserContext.Provider value={{ user, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;
