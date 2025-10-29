
"use client"

import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useState, useEffect } from "react"
import { Eye, EyeOff, Loader2, Terminal, KeyRound } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import { auth, db } from "@/lib/firebase"
import { signInWithEmailAndPassword, sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup, UserCredential, updateProfile, verifyPasswordResetCode, confirmPasswordReset } from "firebase/auth"
import { useLanguage } from "@/components/language-provider"
import { doc, setDoc, getDoc } from "firebase/firestore";
import { FirebaseError } from "firebase/app"

const loginFormSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
})

const resetPasswordFormSchema = z.object({
    newPassword: z.string().min(6, { message: "Password must be at least 6 characters." }),
    confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});


interface Content {
  title: string;
  description: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  forgotPassword: string;
  loginButton: string;
  noAccount: string;
  signUp: string;
  loginFailed: string;
  userNotFound: string;
  wrongPassword: string;
  invalidCredential: string;
  unexpectedError: string;
  passwordResetSent: string;
  checkInbox: string;
  enterEmailForReset: string;
  error: string;
  noUserFound: string;
  invalidEmail: string;
  failedToSendResetEmail: string;
  loginSuccess: string;
  welcomeBack: string;
  googleLogin: string;
  resetPasswordTitle: string;
  resetPasswordDescription: string;
  newPasswordLabel: string;
  confirmPasswordLabel: string;
  resetPasswordButton: string;
  passwordResetSuccess: string;
  passwordResetSuccessDesc: string;
  invalidLinkTitle: string;
  invalidLinkDesc: string;
}

const content: Record<string, Content> = {
  de: {
    title: "Anmelden bei Nejat Digital",
    description: "Geben Sie Ihre E-Mail-Adresse unten ein, um sich bei Ihrem Konto anzumelden",
    emailLabel: "Email",
    emailPlaceholder: "m@example.com",
    passwordLabel: "Passwort",
    forgotPassword: "Haben Sie Ihr Passwort vergessen?",
    loginButton: "Anmelden",
    noAccount: "Sie haben noch kein Konto?",
    signUp: "Registrieren",
    loginFailed: "Anmeldung fehlgeschlagen",
    userNotFound: "Kein Konto mit dieser E-Mail-Adresse gefunden.",
    wrongPassword: "Falsches Passwort. Bitte versuchen Sie es erneut.",
    invalidCredential: "Ungültige Anmeldeinformationen. Bitte überprüfen Sie Ihre E-Mail-Adresse und Ihr Passwort.",
    unexpectedError: "Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es erneut.",
    passwordResetSent: "E-Mail zum Zurücksetzen des Passworts gesendet",
    checkInbox: "Bitte überprüfen Sie Ihren Posteingang (und den Spam-Ordner), um Ihr Passwort zurückzusetzen.",
    enterEmailForReset: "Bitte geben Sie Ihre E-Mail-Adresse ein, um das Passwort zurückzusetzen.",
    error: "Fehler",
    noUserFound: "Kein Benutzer mit dieser E-Mail-Adresse gefunden.",
    invalidEmail: "Die eingegebene E-Mail-Adresse ist ungültig. Bitte überprüfen Sie sie.",
    failedToSendResetEmail: "Das Senden der E-Mail zum Zurücksetzen des Passworts ist fehlgeschlagen. Bitte versuchen Sie es später erneut.",
    loginSuccess: "Anmeldung erfolgreich",
    welcomeBack: "Willkommen zurück!",
    googleLogin: "Mit Google anmelden",
    resetPasswordTitle: "Passwort zurücksetzen",
    resetPasswordDescription: "Geben Sie Ihr neues Passwort ein.",
    newPasswordLabel: "Neues Passwort",
    confirmPasswordLabel: "Passwort bestätigen",
    resetPasswordButton: "Passwort speichern",
    passwordResetSuccess: "Passwort zurückgesetzt!",
    passwordResetSuccessDesc: "Sie können sich jetzt mit Ihrem neuen Passwort anmelden.",
    invalidLinkTitle: "Ungültiger Link",
    invalidLinkDesc: "Der Link zum Zurücksetzen des Passworts ist ungültig oder abgelaufen. Bitte fordern Sie einen neuen an."
  },
  en: {
    title: "Login to Nejat Digital",
    description: "Enter your email below to login to your account",
    emailLabel: "Email",
    emailPlaceholder: "m@example.com",
    passwordLabel: "Password",
    forgotPassword: "Forgot your password?",
    loginButton: "Login",
    noAccount: "Don't have an account?",
    signUp: "Sign up",
    loginFailed: "Login Failed",
    userNotFound: "No account found with this email address.",
    wrongPassword: "Incorrect password. Please try again.",
    invalidCredential: "Invalid credentials. Please check your email and password.",
    unexpectedError: "An unexpected error occurred. Please try again.",
    passwordResetSent: "Password Reset Email Sent",
    checkInbox: "Please check your inbox (and spam folder) to reset your password.",
    enterEmailForReset: "Please enter your email to reset password.",
    error: "Error",
    noUserFound: "No user found with this email address.",
    invalidEmail: "The email address provided is invalid. Please check it.",
    failedToSendResetEmail: "Failed to send password reset email. Please try again later.",
    loginSuccess: "Login Successful",
    welcomeBack: "Welcome back!",
    googleLogin: "Sign in with Google",
    resetPasswordTitle: "Reset Password",
    resetPasswordDescription: "Enter your new password below.",
    newPasswordLabel: "New Password",
    confirmPasswordLabel: "Confirm Password",
    resetPasswordButton: "Save New Password",
    passwordResetSuccess: "Password Reset!",
    passwordResetSuccessDesc: "You can now log in with your new password.",
    invalidLinkTitle: "Invalid Link",
    invalidLinkDesc: "The password reset link is invalid or has expired. Please request a new one."
  },
}

const handleUserCreation = async (userCred: UserCredential, name?: string) => {
    const user = userCred.user;
    const userDocRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
        await setDoc(userDocRef, {
            email: user.email,
            displayName: name || user.displayName,
            createdAt: new Date(),
        });
        if (name && user.displayName !== name) {
            await updateProfile(user, { displayName: name });
        }
    }
};


export default function LoginPage() {
  const { language } = useLanguage();
  const c: Content = content[language as keyof typeof content] || content.de;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  // State for UI mode: 'login', 'resetPassword'
  const [uiMode, setUiMode] = useState<'login' | 'resetPassword'>('login');
  const [oobCode, setOobCode] = useState<string | null>(null);

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  // Check for password reset link on component mount
  useEffect(() => {
    const mode = searchParams.get('mode');
    const code = searchParams.get('oobCode');

    if (mode === 'resetPassword' && code) {
      setLoading(true);
      verifyPasswordResetCode(auth, code)
        .then((email) => {
          setOobCode(code);
          setUiMode('resetPassword');
          // Pre-fill email in login form for when they are done
          loginForm.setValue('email', email);
        })
        .catch((err) => {
          console.error(err);
          toast({
            variant: "destructive",
            title: c.invalidLinkTitle,
            description: c.invalidLinkDesc,
          });
        })
        .finally(() => {
            setLoading(false);
            // Clean the URL
            router.replace('/login');
        });
    }
  }, [searchParams, c, toast, router]);
  
  const loginForm = useForm<z.infer<typeof loginFormSchema>>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  })
  
  const resetForm = useForm<z.infer<typeof resetPasswordFormSchema>>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });


  async function onLoginSubmit(values: z.infer<typeof loginFormSchema>) {
    setError(null)
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, values.email, values.password)
      toast({ title: c.loginSuccess, description: c.welcomeBack, })
      router.push("/")
    } catch (err) {
      if (err instanceof FirebaseError) {
        switch (err.code) {
          case "auth/user-not-found":
          case "auth/invalid-email": setError(c.userNotFound); break;
          case "auth/wrong-password": setError(c.wrongPassword); break;
          case "auth/invalid-credential": setError(c.invalidCredential); break;
          default: setError(c.unexpectedError); console.error(err); break;
        }
      } else if (err instanceof Error) {
         setError(err.message || c.unexpectedError);
      } else {
         setError(c.unexpectedError);
      }
    } finally {
      setLoading(false)
    }
  }

  async function onResetSubmit(values: z.infer<typeof resetPasswordFormSchema>) {
    if (!oobCode) return;
    setLoading(true);
    setError(null);
    try {
        await confirmPasswordReset(auth, oobCode, values.newPassword);
        toast({
            title: c.passwordResetSuccess,
            description: c.passwordResetSuccessDesc,
        });
        setUiMode('login');
        setOobCode(null);
        resetForm.reset();
    } catch(err) {
        console.error(err);
        if (err instanceof FirebaseError) {
            setError(c.invalidLinkDesc)
        } else {
            setError(c.unexpectedError);
        }
    } finally {
        setLoading(false);
    }
  }

  async function handlePasswordReset() {
    const email = loginForm.getValues("email");
    if (!email) {
      loginForm.setError("email", { type: "manual", message: c.enterEmailForReset });
      return;
    }
    const actionCodeSettings = { url: `${window.location.origin}/login`, handleCodeInApp: true };
    try {
        await sendPasswordResetEmail(auth, email, actionCodeSettings);
        toast({ title: c.passwordResetSent, description: c.checkInbox, });
    } catch (err) {
        let description = c.failedToSendResetEmail;
        if (err instanceof FirebaseError) {
            if (err.code === 'auth/user-not-found') description = c.noUserFound;
            else if (err.code === 'auth/invalid-email') description = c.invalidEmail;
        }
        toast({ variant: "destructive", title: c.error, description });
    }
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError(null);
    const provider = new GoogleAuthProvider();
    try {
      const userCredential = await signInWithPopup(auth, provider);
      await handleUserCreation(userCredential);
       toast({ title: c.loginSuccess, description: c.welcomeBack, })
      router.push("/");
    } catch (err) {
       if (err instanceof Error) { setError(err.message); } 
       else { setError(c.unexpectedError); }
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-sm">
      {uiMode === 'resetPassword' ? (
           <>
              <CardHeader>
                  <KeyRound className="mx-auto h-12 w-12 text-primary" />
                  <CardTitle className="text-2xl text-center">{c.resetPasswordTitle}</CardTitle>
                  <CardDescription className="text-center">{c.resetPasswordDescription}</CardDescription>
              </CardHeader>
              <CardContent>
                  <Form {...resetForm}>
                      <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="grid gap-4">
                           {error && (<Alert variant="destructive"><Terminal className="h-4 w-4" /><AlertTitle>Error</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>)}
                           <FormField
                              control={resetForm.control}
                              name="newPassword"
                              render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{c.newPasswordLabel}</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Input type={showPassword ? "text" : "password"} placeholder="••••••••" {...field} />
                                      <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                      </Button>
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={resetForm.control}
                              name="confirmPassword"
                              render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{c.confirmPasswordLabel}</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Input type={showConfirmPassword ? "text" : "password"} placeholder="••••••••" {...field} />
                                      <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                      </Button>
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <Button type="submit" className="w-full" disabled={loading}>
                              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                              {c.resetPasswordButton}
                            </Button>
                      </form>
                  </Form>
              </CardContent>
           </>
      ) : (
          <>
            <CardHeader>
                <div className="flex justify-center mb-4"></div>
                <CardTitle className="text-2xl text-center">{c.title}</CardTitle>
                <CardDescription className="text-center">{c.description}</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...loginForm}>
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="grid gap-4">
                    {error && (<Alert variant="destructive"><Terminal className="h-4 w-4" /><AlertTitle>{c.loginFailed}</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>)}
                    <FormField control={loginForm.control} name="email" render={({ field }) => ( <FormItem> <FormLabel>{c.emailLabel}</FormLabel> <FormControl> <Input placeholder={c.emailPlaceholder} {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center justify-between">
                            <span>{c.passwordLabel}</span>
                            <Button
                              type="button"
                              variant="link"
                              className="h-auto p-0 text-sm"
                              onClick={handlePasswordReset}
                            >
                              {c.forgotPassword}
                            </Button>
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                {...field}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={loading || googleLoading}> {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {c.loginButton} </Button>
                    <div className="relative my-2"> <div className="absolute inset-0 flex items-center"> <span className="w-full border-t" /> </div> <div className="relative flex justify-center text-xs uppercase"> <span className="bg-card px-2 text-muted-foreground">OR</span> </div> </div>
                    <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={loading || googleLoading}>
                    {googleLoading ? ( <Loader2 className="mr-2 h-4 w-4 animate-spin" /> ) : ( <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48"> <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" /> <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" /> <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" /> <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.991,35.548,44,29.891,44,24C44,22.659,43.862,21.35,43.611,20.083z" /> </svg> )} {c.googleLogin}
                    </Button>
                </form>
                </Form>
                <div className="mt-4 text-center text-sm"> {c.noAccount}{" "} <Link href="/signup" className="underline"> {c.signUp} </Link> </div>
            </CardContent>
          </>
      )}
    </Card>
  )
}

    