import { initializeApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDoURYtQnVH-d4fslzmsfruOu_DSkyXRZw",
  authDomain: "evangelism-bot-auth.firebaseapp.com",
  projectId: "evangelism-bot-auth",
  storageBucket: "evangelism-bot-auth.firebasestorage.app",
  messagingSenderId: "431613716650",
  appId: "1:431613716650:web:21942f561ea4d2bcae08d3",
  measurementId: "G-3S6LQHW3GH"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, RecaptchaVerifier, signInWithPhoneNumber, googleProvider, signInWithPopup };