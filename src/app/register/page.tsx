import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import Link from "next/link";

export default async function RegisterPage() {
  const session = await auth();
  if (session) {
    redirect("/");
  }

  async function registerUser(formData: FormData) {
    "use server";
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    if (!username || !password) return;

    const existingUser = await prisma.user.findUnique({
      where: { username }
    });

    if (existingUser) {
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        progress: {
          create: {
            currentPhase: 1,
            days: {
              create: Array.from({ length: 14 }).map((_, i) => ({
                dayNumber: i + 1,
                tasks: {
                  create: [
                    { title: "Fixed Sleep and Wake" },
                    { title: "No Phone During Work Focus Block", evalType: "SCORE" },
                    { title: "Deep Work (2 hrs)" },
                    { title: "No Negotiation" }
                  ]
                }
              }))
            }
          }
        }
      }
    });

    redirect("/login");
  }

  return (
    <div className="w-full max-w-md p-8 flex flex-col items-center">
      <h1 className="text-3xl font-extrabold tracking-tighter uppercase mb-8 border-b-4 border-black pb-2 w-full text-center">
        ESTABLISH PROTOCOL
      </h1>
      <form action={registerUser} className="w-full flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            New Identity [Username]
          </label>
          <input
            name="username"
            type="text"
            required
            className="clinical-input p-4 w-full"
            placeholder="ENTER NEW IDENTITY"
          />
        </div>
        
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            New Key [Password]
          </label>
          <input
            name="password"
            type="password"
            required
            className="clinical-input p-4 w-full"
            placeholder="ENTER NEW KEY"
          />
        </div>

        <button
          type="submit"
          className="mt-4 p-4 clinical-btn w-full"
        >
          CONFIRM INITIALIZATION
        </button>
      </form>
      
      <div className="mt-8 pt-8 border-t border-gray-200 w-full text-center">
        <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">
          PROTOCOL ALREADY EXISTS? <br/>
          <Link href="/login" className="text-black hover:underline mt-2 inline-block">AUTHENTICATE HERE</Link>
        </p>
      </div>
    </div>
  );
}
