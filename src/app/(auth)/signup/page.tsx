
"use client"

import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useState } from "react"
import { Eye, EyeOff, Loader2, Globe } from "lucide-react"
import { GoogleBrandIcon } from "@/components/social-icons"
import { useRouter } from "next/navigation"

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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Terminal } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { auth, db } from "@/lib/firebase"
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup, UserCredential, sendEmailVerification } from "firebase/auth"
import { doc, setDoc, getDoc } from "firebase/firestore";
import { useLanguage } from "@/components/language-provider"
import { FirebaseError } from "firebase/app"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { countries } from "@/lib/countries"


const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  confirmPassword: z.string(),
  country: z.string().min(2, { message: "Please select a country."}),
  terms: z.boolean().refine(val => val === true, { message: "You must accept the terms and conditions." }),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

interface Content {
    createAccount: string;
    enterInfo: string;
    signupFailed: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    countryLabel: string;
    acceptTerms: string;
    termsDescription: string;
    createAccountButton: string;
    alreadyHaveAccount: string;
    login: string;
    emailInUse: string;
    invalidEmail: string;
    operationNotAllowed: string;
    weakPassword: string;
    unexpectedError: string;
    accountCreated: string;
    signedUpSuccess: string;
    verificationTitle: string;
    verificationDesc: string;
    googleSignup: string;
}

const content: Record<string, Content> = {
    de: {
        createAccount: "Konto erstellen",
        enterInfo: "Geben Sie Ihre Informationen ein, um ein Konto zu erstellen",
        signupFailed: "Registrierung fehlgeschlagen",
        nameLabel: "Name",
        namePlaceholder: "Ihr Name",
        emailLabel: "Email",
        emailPlaceholder: "m@example.com",
        passwordLabel: "Passwort",
        confirmPasswordLabel: "Passwort bestätigen",
        countryLabel: "Land",
        acceptTerms: "Akzeptieren Sie die Allgemeinen Geschäftsbedingungen",
        termsDescription: "Sie stimmen unseren Nutzungsbedingungen und Datenschutzrichtlinien zu.",
        createAccountButton: "Konto erstellen",
        alreadyHaveAccount: "Haben Sie bereits ein Konto?",
        login: "Anmelden",
        emailInUse: "Diese E-Mail-Adresse wird bereits verwendet.",
        invalidEmail: "Die E-Mail-Adresse ist ungültig.",
        operationNotAllowed: "E-Mail/Passwort-Konten sind nicht aktiviert.",
        weakPassword: "Das Passwort ist zu schwach.",
        unexpectedError: "Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es erneut.",
        accountCreated: "Konto erstellt!",
        signedUpSuccess: "Sie haben sich erfolgreich registriert.",
        verificationTitle: "Bitte bestätigen Sie Ihre E-Mail-Adresse",
        verificationDesc: "Wir haben Ihnen eine Bestätigungs-E-Mail geschickt. Bitte überprüfen Sie auch Ihren Spam-Ordner, um sicherzustellen, dass Sie sie erhalten haben. Dies ist ein wichtiger Sicherheitsschritt, um Ihr Konto zu schützen.",
        googleSignup: "Mit Google anmelden",
    },
    en: {
        createAccount: "Create an Account",
        enterInfo: "Enter your information to create an account",
        signupFailed: "Signup Failed",
        nameLabel: "Name",
        namePlaceholder: "Your Name",
        emailLabel: "Email",
        emailPlaceholder: "m@example.com",
        passwordLabel: "Password",
        confirmPasswordLabel: "Confirm Password",
        countryLabel: "Country",
        acceptTerms: "Accept terms and conditions",
        termsDescription: "You agree to our Terms of Service and Privacy Policy.",
        createAccountButton: "Create an account",
        alreadyHaveAccount: "Already have an account?",
        login: "Login",
        emailInUse: "This email address is already in use.",
        invalidEmail: "The email address is not valid.",
        operationNotAllowed: "Email/password accounts are not enabled.",
        weakPassword: "The password is too weak.",
        unexpectedError: "An unexpected error occurred. Please try again.",
        accountCreated: "Account Created!",
        signedUpSuccess: "You have been successfully signed up.",
        verificationTitle: "Please Verify Your Email",
        verificationDesc: "We've sent a verification link to your email. Please also check your spam folder to ensure you've received it. This is an important security step to confirm your account.",
        googleSignup: "Sign up with Google",
    }
};

const handleUserCreation = async (
    userCred: UserCredential,
    extraData: { name?: string; country?: string; provider?: string; language?: string }
) => {
    const user = userCred.user;
    const userDocRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
        const provider = extraData.provider || userCred.providerId || "password";
        await setDoc(userDocRef, {
            email: user.email,
            displayName: extraData.name || user.displayName,
            country: extraData.country || null,
            provider,
            createdAt: new Date(),
        });
        if (extraData.name && user.displayName !== extraData.name) {
            await updateProfile(user, { displayName: extraData.name });
        }
        // Best-effort server-side trigger for welcome + admin signup email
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
                    language: extraData.language === 'de' ? 'de' : 'en',
                }),
            }).catch(() => {});
        } catch {
            // Do not block signup if email trigger fails
        }
    }
};


export default function SignupPage() {
  const { language } = useLanguage();
  const c: Content = content[language as keyof typeof content] || content.de;

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      country: "",
      terms: false,
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setError(null)
    setLoading(true)
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      
      await handleUserCreation(userCredential, {
        name: values.name,
        country: values.country,
        provider: "password",
        language,
      });
      
      if (values.country !== 'ET') { // Do not send for Ethiopia
          await sendEmailVerification(userCredential.user);
           toast({
                title: c.verificationTitle,
                description: c.verificationDesc,
                duration: 10000,
            });
      } else {
         toast({
            title: c.accountCreated,
            description: c.signedUpSuccess,
        });
      }
      
      router.push("/");

    } catch (err) { 
      if (err instanceof FirebaseError) {
       switch (err.code) {
        case "auth/email-already-in-use":
          setError(c.emailInUse);
          break;
        case "auth/invalid-email":
          setError(c.invalidEmail);
          break;
        case "auth/operation-not-allowed":
          setError(c.operationNotAllowed);
          break;
        case "auth/weak-password":
          setError(c.weakPassword);
          break;
        default:
          setError(c.unexpectedError);
          console.error(err);
          break;
        }
      } else if (err instanceof Error) { 
        setError(err.message || c.unexpectedError);
        console.error(err);
      } else {
        setError(c.unexpectedError);
        console.error(err);
      }
    }
    finally {
      setLoading(false)
    }
  }

  const handleGoogleSignup = async () => {
    setGoogleLoading(true);
    setError(null);
    const provider = new GoogleAuthProvider();
    try {
      const userCredential = await signInWithPopup(auth, provider);
      await handleUserCreation(userCredential, {
        country: form.getValues('country'),
        provider: "google.com",
        language,
      });
       toast({
        title: c.accountCreated,
        description: c.signedUpSuccess,
      })
      router.push("/");
    } catch (err) { 
       if (err instanceof Error) {
            setError(err.message);
       } else {
            setError(c.unexpectedError);
       }
       console.error(err);
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardHeader className="p-4 pb-2 sm:p-5 sm:pb-2.5">
        <CardTitle className="text-xl sm:text-2xl text-center">{c.createAccount}</CardTitle>
        <CardDescription className="text-center text-xs sm:text-sm leading-snug">
          {c.enterInfo}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 pt-1.5 sm:p-5 sm:pt-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-2.5">
             {error && (
                <Alert variant="destructive" className="py-2">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle className="text-xs sm:text-sm">{c.signupFailed}</AlertTitle>
                    <AlertDescription className="text-xs">{error}</AlertDescription>
                </Alert>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs sm:text-sm">{c.nameLabel}</FormLabel>
                    <FormControl>
                      <Input placeholder={c.namePlaceholder} {...field} className="h-9" />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                    <FormItem className="space-y-1">
                    <FormLabel className="text-xs sm:text-sm">{c.countryLabel}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger className="h-9">
                            <SelectValue placeholder="Select a country" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {countries.map(country => (
                                <SelectItem key={country.code} value={country.code}>{country.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage className="text-xs" />
                    </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs sm:text-sm">{c.emailLabel}</FormLabel>
                  <FormControl>
                    <Input placeholder={c.emailPlaceholder} {...field} className="h-9" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs sm:text-sm">{c.passwordLabel}</FormLabel>
                      <div className="relative">
                        <FormControl>
                           <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            {...field}
                            className="h-9 pr-9"
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </Button>
                      </div>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs sm:text-sm">{c.confirmPasswordLabel}</FormLabel>
                      <div className="relative">
                         <FormControl>
                          <Input
                              type={showConfirmPassword ? "text" : "password"}
                              placeholder="••••••••"
                              {...field}
                              className="h-9 pr-9"
                          />
                         </FormControl>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </Button>
                      </div>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>
            <FormField
                control={form.control}
                name="terms"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-2.5 space-y-0 rounded-md border p-2.5">
                        <FormControl>
                            <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                            />
                        </FormControl>
                        <div className="space-y-0.5 leading-snug">
                            <FormLabel className="text-xs sm:text-sm">
                                {c.acceptTerms}
                            </FormLabel>
                            <FormDescription className="text-xs">
                                <span>{c.termsDescription}</span>
                            </FormDescription>
                             <FormMessage className="text-xs" />
                        </div>
                    </FormItem>
                )}
            />
            <Button type="submit" className="w-full h-9 mt-1" disabled={loading || googleLoading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {c.createAccountButton}
            </Button>
          </form>
        </Form>
        <div className="relative my-2.5">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">OR</span>
          </div>
        </div>
        <Button variant="outline" className="w-full h-9" onClick={handleGoogleSignup} disabled={loading || googleLoading}>
           {googleLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
           ) : (
             <GoogleBrandIcon className="mr-2 h-4 w-4 shrink-0" />
           )}
          {c.googleSignup}
        </Button>
        <div className="mt-2.5 text-center text-xs sm:text-sm">
          {c.alreadyHaveAccount}{" "}
          <Link href="/login" className="underline">
            {c.login}
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

    