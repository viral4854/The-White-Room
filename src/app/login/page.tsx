import { redirect } from "next/navigation";
import { signIn, auth } from "@/auth";
import { AuthError } from "next-auth";
import Link from "next/link";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await auth();
  if (session) {
    redirect("/");
  }
  
  const resolvedParams = await searchParams;
  const error = resolvedParams?.error;

  return (
    <div className="w-full max-w-md p-8 flex flex-col items-center">
      <h1 className="text-3xl font-extrabold tracking-tighter uppercase mb-8 border-b-4 border-black pb-2 w-full text-center">
        INITIALIZE PROTOCOL
      </h1>
      
      {error && (
        <div className="w-full p-4 mb-6 bg-black text-white font-bold text-center text-sm uppercase tracking-widest">
          {error === "CredentialsSignin" ? "ACCESS DENIED: INVALID IDENTITY" : "SYSTEM ERROR: AUTHENTICATION FAILED"}
        </div>
      )}

      <form
        action={async (formData) => {
          "use server";
          try {
            await signIn("credentials", formData);
          } catch (err) {
            if (err instanceof AuthError) {
              if (err.type === "CredentialsSignin") {
                redirect("/login?error=CredentialsSignin");
              }
              redirect("/login?error=Unknown");
            }
            throw err;
          }
        }}
        className="w-full flex flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            Identity [Username]
          </label>
          <input
            name="username"
            type="text"
            required
            className="clinical-input p-4 w-full"
            placeholder="ENTER IDENTITY"
          />
        </div>
        
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            Key [Password]
          </label>
          <input
            name="password"
            type="password"
            required
            className="clinical-input p-4 w-full"
            placeholder="ENTER KEY"
          />
        </div>

        <button
          type="submit"
          className="mt-4 p-4 clinical-btn w-full"
        >
          EXECUTE LOGIN
        </button>
      </form>
      
      <div className="mt-8 pt-8 border-t border-gray-200 w-full text-center">
        <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">
          NO EXISTING PROTOCOL? <br/>
          <Link href="/register" className="text-black hover:underline mt-2 inline-block">CREATE NEW PROFILE</Link>
        </p>
      </div>
    </div>
  );
}
