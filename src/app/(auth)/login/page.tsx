
"use client"

import Link from "next/link"
import { useSearchParams, useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import * as z from "zod"
import { useState, useEffect, Suspense, useMemo } from "react"
import { Eye, EyeOff, Loader2, Terminal, Mail } from "lucide-react"
import { GoogleBrandIcon } from "@/components/social-icons"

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
import { auth } from "@/lib/firebase"
import { signInWithEmailAndPassword, sendPasswordResetEmail, verifyPasswordResetCode, confirmPasswordReset, UserCredential, GoogleAuthProvider, signInWithPopup } from "firebase/auth"
import { useLanguage } from "@/components/language-provider"
import { FirebaseError } from "firebase/app"
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
})

const passwordResetSchema = z.object({
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

const content = {
    de: {
        loginTitle: "Willkommen zurück",
        loginDescription: "Geben Sie Ihre E-Mail-Adresse und Ihr Passwort ein, um sich anzumelden.",
        emailLabel: "E-Mail",
        passwordLabel: "Passwort",
        forgotPassword: "Passwort vergessen?",
        loginButton: "Anmelden",
        googleLogin: "Mit Google anmelden",
        noAccount: "Sie haben noch kein Konto?",
        signup: "Registrieren",
        loginFailed: "Anmeldung fehlgeschlagen",
        invalidCredentials: "Ungültige E-Mail-Adresse oder falsches Passwort.",
        unexpectedError: "Ein unerwarteter Fehler ist aufgetreten.",
        passwordResetEmailSent: "E-Mail zum Zurücksetzen des Passworts gesendet!",
        passwordResetEmailSentDesc: "Bitte überprüfen Sie Ihren Posteingang und Ihren Spam-Ordner, um Ihr Passwort zurückzusetzen.",
        passwordResetFailed: "Fehler beim Zurücksetzen des Passworts",
        resetPasswordTitle: "Passwort zurücksetzen",
        resetPasswordDescription: "Geben Sie Ihr neues Passwort ein.",
        newPasswordLabel: "Neues Passwort",
        confirmNewPasswordLabel: "Neues Passwort bestätigen",
        resetPasswordButton: "Passwort zurücksetzen",
        passwordResetSuccess: "Passwort erfolgreich zurückgesetzt!",
        passwordResetSuccessDesc: "Sie können sich jetzt mit Ihrem neuen Passwort anmelden.",
        invalidActionCode: "Ungültiger oder abgelaufener Link. Bitte fordern Sie einen neuen an.",
        forgotPasswordTitle: "Passwort vergessen",
        forgotPasswordDesc: "Geben Sie Ihre E-Mail-Adresse ein, um einen Link zum Zurücksetzen zu erhalten.",
        sendResetLink: "Link zum Zurücksetzen senden",
        backToLogin: "Zurück zum Login",
        authError: "Authentifizierungsfehler",
        invalidEmailError: "Die angegebene E-Mail-Adresse ist ungültig.",
        userNotFoundError: "Für diese E-Mail-Adresse wurde kein Benutzer gefunden.",
    },
    en: {
        loginTitle: "Welcome Back",
        loginDescription: "Enter your email and password to sign in.",
        emailLabel: "Email",
        passwordLabel: "Password",
        forgotPassword: "Forgot your password?",
        loginButton: "Sign In",
        googleLogin: "Sign in with Google",
        noAccount: "Don't have an account?",
        signup: "Sign up",
        loginFailed: "Login Failed",
        invalidCredentials: "Invalid email or password.",
        unexpectedError: "An unexpected error occurred.",
        passwordResetEmailSent: "Password reset email sent!",
        passwordResetEmailSentDesc: "Please check your inbox and spam folder to reset your password.",
        passwordResetFailed: "Password Reset Failed",
        resetPasswordTitle: "Reset Your Password",
        resetPasswordDescription: "Enter your new password below.",
        newPasswordLabel: "New Password",
        confirmNewPasswordLabel: "Confirm New Password",
        resetPasswordButton: "Reset Password",
        passwordResetSuccess: "Password successfully reset!",
        passwordResetSuccessDesc: "You can now log in with your new password.",
        invalidActionCode: "Invalid or expired link. Please request a new one.",
        forgotPasswordTitle: "Forgot Password",
        forgotPasswordDesc: "Enter your email address to receive a reset link.",
        sendResetLink: "Send Reset Link",
        backToLogin: "Back to Login",
        authError: "Authentication Error",
        invalidEmailError: "The email address provided is not valid.",
        userNotFoundError: "No user was found with this email address.",
    }
}

const getSafeRedirectPath = (raw: string | null): string => {
    if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) {
        return '/';
    }
    return raw;
};

const handleGoogleLogin = async (
    router: ReturnType<typeof useRouter>,
    c: any,
    toast: any,
    redirectTo: string = "/",
    language: string = "en"
) => {
    const provider = new GoogleAuthProvider();
    try {
        const userCred: UserCredential = await signInWithPopup(auth, provider);
        const user = userCred.user;
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        
        // WICHTIG: Erstelle das Dokument nur, wenn es noch nicht existiert (Neuanmeldung)
        if (!userDoc.exists()) {
            console.log("Google Login: Erstelle neues Benutzerdokument für", user.email);
            await setDoc(userDocRef, {
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL,
                provider: "google.com",
                createdAt: serverTimestamp(),
            });
            try {
                const idToken = await user.getIdToken();
                void fetch('/api/mail/trigger', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${idToken}`,
                    },
                    body: JSON.stringify({
                        event: 'signup_welcome',
                        language: language === 'de' ? 'de' : 'en',
                    }),
                }).catch(() => {});
            } catch {
                // Do not block Google login if email trigger fails
            }
        }
        router.push(redirectTo);
    } catch (err) {
        console.error("Google Login Error:", err);
        toast({
            variant: "destructive",
            title: c.loginFailed,
            description: (err as Error).message || c.unexpectedError
        });
    }
};


function LoginBody() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const { language } = useLanguage();
    const c = content[language];

    const mode = searchParams.get('mode');
    const oobCode = searchParams.get('oobCode');
    const redirectTo = getSafeRedirectPath(searchParams.get('redirect'));

    const view = useMemo(() => {
        if (mode === 'resetPassword' && oobCode) return 'resetPassword';
        if (mode === 'forgotPassword') return 'forgotPassword';
        return 'login';
    }, [mode, oobCode]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [verifyingCode, setVerifyingCode] = useState(view === 'resetPassword');
    const [resetEmail, setResetEmail] = useState<string | null>(null);
    const [actionCode, setActionCode] = useState<string | null>(oobCode);
    
    const [showPassword, setShowPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const loginForm = useForm<z.infer<typeof loginSchema>>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });

    const resetForm = useForm<z.infer<typeof passwordResetSchema>>({
        resolver: zodResolver(passwordResetSchema),
        defaultValues: { password: "", confirmPassword: "" },
    });

    useEffect(() => {
        if (view === 'resetPassword' && actionCode) {
            verifyPasswordResetCode(auth, actionCode)
                .then(email => {
                    setResetEmail(email);
                    loginForm.setValue('email', email); // Pre-fill email for user convenience
                })
                .catch(err => {
                    console.error(err);
                    setError(c.invalidActionCode);
                    router.replace('/login');
                })
                .finally(() => setVerifyingCode(false));
        }
    }, [view, actionCode, c.invalidActionCode, router, loginForm]);

    async function onLoginSubmit(values: z.infer<typeof loginSchema>) {
        setError(null);
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, values.email, values.password);
            router.push(redirectTo);
        } catch (err) {
            if (err instanceof FirebaseError) {
                switch (err.code) {
                    case "auth/user-not-found":
                    case "auth/wrong-password":
                    case "auth/invalid-credential":
                        setError(c.invalidCredentials);
                        break;
                    default:
                        setError(c.unexpectedError);
                }
            } else {
                 setError(c.unexpectedError);
            }
        } finally {
            setLoading(false);
        }
    }
    
    async function onResetSubmit(values: z.infer<typeof passwordResetSchema>) {
        if (!actionCode) return;
        setError(null);
        setLoading(true);
        try {
            await confirmPasswordReset(auth, actionCode, values.password);
            toast({
                title: c.passwordResetSuccess,
                description: c.passwordResetSuccessDesc,
            });
            router.replace('/login'); 
        } catch (err) {
            if (err instanceof FirebaseError) {
                 setError(c.invalidActionCode);
            } else {
                setError(c.unexpectedError);
            }
        } finally {
            setLoading(false);
        }
    }

    const handlePasswordResetRequest = async () => {
        const email = loginForm.getValues('email');
        const emailValidation = z.string().email().safeParse(email);
        if (!emailValidation.success) {
            loginForm.setError('email', { type: 'manual', message: c.invalidEmailError });
            return;
        }

        setLoading(true);
        setError(null);
        try {
            await sendPasswordResetEmail(auth, email);
            toast({
                title: c.passwordResetEmailSent,
                description: c.passwordResetEmailSentDesc,
            });
            router.replace('/login');
        } catch (err) {
             if (err instanceof FirebaseError) {
                 switch (err.code) {
                     case 'auth/invalid-email':
                         setError(c.invalidEmailError);
                         break;
                     case 'auth/user-not-found':
                         setError(c.userNotFoundError);
                         break;
                     default:
                         setError(c.unexpectedError);
                         break;
                 }
             } else {
                 setError(c.unexpectedError);
             }
        } finally {
            setLoading(false);
        }
    };
    
    if (verifyingCode) {
        return <Loader2 className="h-8 w-8 animate-spin" />;
    }

    if (view === 'forgotPassword') {
        return (
             <Card className="mx-auto w-full max-w-sm">
                <CardHeader className="p-4 pb-2 sm:p-5 sm:pb-3">
                    <CardTitle className="text-xl sm:text-2xl">{c.forgotPasswordTitle}</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">{c.forgotPasswordDesc}</CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-2 sm:p-5 sm:pt-2">
                    <Form {...loginForm}>
                        <form onSubmit={(e) => { e.preventDefault(); handlePasswordResetRequest(); }} className="space-y-3">
                            {error && <Alert variant="destructive"><Terminal className="h-4 w-4" /><AlertTitle>{c.passwordResetFailed}</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
                            <FormField
                                control={loginForm.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{c.emailLabel}</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input placeholder="m@example.com" {...field} className="pl-9" />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" className="w-full" disabled={loading}>{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{c.sendResetLink}</Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        )
    }

    if(view === 'resetPassword') {
        return (
            <Card className="mx-auto w-full max-w-sm">
                <CardHeader className="p-4 pb-2 sm:p-5 sm:pb-3">
                    <CardTitle className="text-xl sm:text-2xl">{c.resetPasswordTitle}</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">{c.resetPasswordDescription}</CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-2 sm:p-5 sm:pt-2">
                    <Form {...resetForm}>
                        <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-3">
                            {error && <Alert variant="destructive"><Terminal className="h-4 w-4" /><AlertTitle>{c.passwordResetFailed}</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
                             <p className="text-sm text-muted-foreground">Resetting password for: <strong>{resetEmail}</strong></p>
                            <FormField
                                control={resetForm.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{c.newPasswordLabel}</FormLabel>
                                        <div className="relative">
                                            <FormControl>
                                                <Input type={showNewPassword ? "text" : "password"} {...field} />
                                            </FormControl>
                                            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground" onClick={() => setShowNewPassword(!showNewPassword)}>{showNewPassword ? <EyeOff/> : <Eye/>}</Button>
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={resetForm.control}
                                name="confirmPassword"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{c.confirmNewPasswordLabel}</FormLabel>
                                        <div className="relative">
                                            <FormControl>
                                                <Input type={showConfirmPassword ? "text" : "password"} {...field} />
                                            </FormControl>
                                            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>{showConfirmPassword ? <EyeOff/> : <Eye/>}</Button>
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" className="w-full" disabled={loading}>{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{c.resetPasswordButton}</Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <Card className="mx-auto w-full max-w-sm">
            <CardHeader className="p-4 pb-2 sm:p-5 sm:pb-3">
                <CardTitle className="text-xl sm:text-2xl">{c.loginTitle}</CardTitle>
                <CardDescription className="text-xs sm:text-sm leading-snug">{c.loginDescription}</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-2 sm:p-5 sm:pt-2">
                <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-3">
                        {error && <Alert variant="destructive" className="py-2.5"><Terminal className="h-4 w-4" /><AlertTitle>{c.loginFailed}</AlertTitle><AlertDescription className="text-xs">{error}</AlertDescription></Alert>}
                        <FormField
                            control={loginForm.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>{c.emailLabel}</FormLabel>
                                    <FormControl><Input placeholder="m@example.com" {...field} className="h-9 sm:h-10" /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={loginForm.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <div className="flex items-center">
                                      <FormLabel>{c.passwordLabel}</FormLabel>
                                      <Link href="/login?mode=forgotPassword" className="ml-auto inline-block text-xs sm:text-sm underline">
                                         {c.forgotPassword}
                                      </Link>
                                    </div>
                                    <div className="relative">
                                        <FormControl>
                                            <Input type={showPassword ? "text" : "password"} {...field} className="h-9 sm:h-10 pr-10" />
                                        </FormControl>
                                        <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff/> : <Eye/>}</Button>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full h-9 sm:h-10" disabled={loading}>{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{c.loginButton}</Button>
                    </form>
                </Form>
                 <div className="relative my-3">
                    <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">OR</span></div>
                </div>
                 <Button variant="outline" className="w-full h-9 sm:h-10" onClick={() => handleGoogleLogin(router, c, toast, redirectTo, language)}>
                    <GoogleBrandIcon className="mr-2 h-4 w-4 shrink-0" />
                    {c.googleLogin}
                </Button>
                <div className="mt-3 text-center text-xs sm:text-sm">
                    {c.noAccount}{" "}
                    <Link href="/signup" className="underline">{c.signup}</Link>
                </div>
            </CardContent>
        </Card>
    )
}


export default function LoginPage() {
    return (
        <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin" />}>
            <LoginBody />
        </Suspense>
    )
}
