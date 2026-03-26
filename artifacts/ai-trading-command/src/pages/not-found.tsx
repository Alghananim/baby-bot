import { Layout } from "@/components/layout/Layout";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <AlertCircle className="w-16 h-16 text-destructive mb-4" />
        <h1 className="text-4xl font-display font-bold text-white mb-2">404 - Module Not Found</h1>
        <p className="text-muted-foreground mb-8">This command center module does not exist or has been restricted.</p>
        <Link 
          href="/" 
          className="px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-medium transition-colors"
        >
          Return to Command Center
        </Link>
      </div>
    </Layout>
  );
}
