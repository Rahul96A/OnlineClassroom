import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GraduationCap, BookOpen, ClipboardCheck, MessageSquare } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between mx-auto px-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">DROANA Classroom</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
            Your Complete
            <span className="text-primary"> Online Classroom</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Manage courses, conduct live classes, create examinations, and
            communicate with students — all in one powerful platform.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg">Start Teaching</Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline">Join as Student</Button>
            </Link>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: GraduationCap,
                title: "Virtual Classroom",
                description: "Interactive whiteboard, real-time collaboration, and shared content viewing.",
              },
              {
                icon: BookOpen,
                title: "Course Management",
                description: "Create courses, manage enrollments, and organize academic materials.",
              },
              {
                icon: ClipboardCheck,
                title: "Online Examinations",
                description: "Advanced test engine with auto-grading, timer management, and question pools.",
              },
              {
                icon: MessageSquare,
                title: "Messaging",
                description: "Real-time messaging, bulletin boards, and threaded discussions.",
              },
            ].map((feature) => (
              <div key={feature.title} className="rounded-lg border p-6">
                <feature.icon className="h-10 w-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          DROANA Classroom &copy; {new Date().getFullYear()}. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
