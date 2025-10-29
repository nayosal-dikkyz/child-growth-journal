"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/components/firebase-auth-provider";
import {
  Camera,
  Heart,
  Calendar,
  Star,
  Baby,
  BookOpen,
  Shield,
  Smartphone
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Redirect if authenticated
  useEffect(() => {
    if (user && !loading) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  // If authenticated, don't show the home page
  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="text-center py-12 sm:py-16 relative px-4">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <ThemeToggle />
        </div>

        <div className="flex flex-col items-center justify-center gap-4 mb-8">
          <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-pink-100 to-blue-100 dark:from-pink-900/20 dark:to-blue-900/20 rounded-full mb-4">
            <Baby className="w-10 h-10 text-pink-600 dark:text-pink-400" />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-pink-600 via-purple-500 to-blue-500 bg-clip-text text-transparent">
            Child Growth Journal
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
            Document your child's precious moments, milestones, and growth journey with photos and videos
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/sign-up">
            <Button size="lg" className="w-full sm:w-auto">
              Get Started
            </Button>
          </Link>
          <Link href="/sign-in">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Sign In
            </Button>
          </Link>
        </div>
      </div>

      <main className="container mx-auto px-4 sm:px-6 pb-12 sm:pb-8 max-w-5xl">
        {/* Features Overview */}
        <div className="text-center mb-8">
          <div className="text-4xl sm:text-5xl mb-2">👶</div>
          <div className="font-bold text-lg sm:text-xl mb-2">Capture Every Precious Moment</div>
          <div className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
            A beautiful and simple way to document your child's growth journey with photos, videos, and memories.
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {/* Photo & Video Upload */}
          <Card className="p-4 sm:p-6 bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/10 dark:to-rose-900/10 border-pink-200/50 dark:border-pink-700/30">
            <div className="flex items-center gap-3 mb-3">
              <Camera className="w-6 h-6 text-pink-600 dark:text-pink-400" />
              <h3 className="font-semibold text-lg">Photos & Videos</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Upload multiple photos at once</li>
              <li>• Support for video files</li>
              <li>• Cloud storage with Firebase</li>
              <li>• Beautiful gallery view</li>
            </ul>
          </Card>

          {/* Daily Journal */}
          <Card className="p-4 sm:p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 border-blue-200/50 dark:border-blue-700/30">
            <div className="flex items-center gap-3 mb-3">
              <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              <h3 className="font-semibold text-lg">Daily Journal</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Write daily notes</li>
              <li>• Track milestones</li>
              <li>• Document special moments</li>
              <li>• Search through memories</li>
            </ul>
          </Card>

          {/* Timeline View */}
          <Card className="p-4 sm:p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 border-purple-200/50 dark:border-purple-700/30">
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              <h3 className="font-semibold text-lg">Timeline View</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Chronological organization</li>
              <li>• Easy navigation</li>
              <li>• Date-based entries</li>
              <li>• Memory timeline</li>
            </ul>
          </Card>

          {/* Secure Storage */}
          <Card className="p-4 sm:p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 border-green-200/50 dark:border-green-700/30">
            <div className="flex items-center gap-3 mb-3">
              <Shield className="w-6 h-6 text-green-600 dark:text-green-400" />
              <h3 className="font-semibold text-lg">Secure & Private</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Private family memories</li>
              <li>• Secure authentication</li>
              <li>• Data encryption</li>
              <li>• GDPR compliant</li>
            </ul>
          </Card>

          {/* Mobile Friendly */}
          <Card className="p-4 sm:p-6 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/10 dark:to-red-900/10 border-orange-200/50 dark:border-orange-700/30">
            <div className="flex items-center gap-3 mb-3">
              <Smartphone className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              <h3 className="font-semibold text-lg">Mobile Friendly</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Works on all devices</li>
              <li>• Responsive design</li>
              <li>• Touch-friendly interface</li>
              <li>• On-the-go access</li>
            </ul>
          </Card>

          {/* Free Forever */}
          <Card className="p-4 sm:p-6 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/10 dark:to-purple-900/10 border-indigo-200/50 dark:border-indigo-700/30">
            <div className="flex items-center gap-3 mb-3">
              <Heart className="w-6 h-6 text-red-500" />
              <h3 className="font-semibold text-lg">Always Free</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• No subscription fees</li>
              <li>• Unlimited entries</li>
              <li>• Generous storage</li>
              <li>• Built with love</li>
            </ul>
          </Card>
        </div>

        {/* Getting Started */}
        <Card className="p-6 bg-gradient-to-r from-pink-50 to-blue-50 dark:from-pink-900/10 dark:to-blue-900/10">
          <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Start Your Journey Today
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Simple Steps</h4>
              <div className="space-y-2 text-sm">
                <div>1. Create your free account</div>
                <div>2. Start your first journal entry</div>
                <div>3. Upload photos and videos</div>
                <div>4. Build a beautiful memory collection</div>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <Link href="/sign-up">
                <Button size="lg" className="w-full">
                  Start Your Journal
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
