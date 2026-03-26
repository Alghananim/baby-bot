import { Layout } from "@/components/layout/Layout";
import { useGetLearningReview } from "@workspace/api-client-react";
import { MOCK_LEARNING } from "@/lib/mock-data";
import { GraduationCap, Zap, TrendingUp } from "lucide-react";

export default function LearningReview() {
  const { data = MOCK_LEARNING } = useGetLearningReview({ query: { initialData: MOCK_LEARNING } });

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">Learning & Meta-Adaptation</h1>
        <p className="text-muted-foreground">ARIA's continuous self-improvement and pattern recognition engine.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-primary" /> Recent Lessons
            </h3>
            <div className="space-y-4">
              {data.recentLessons.map(lesson => (
                <div key={lesson.id} className="bg-black/30 p-4 rounded-2xl border border-white/5">
                  <p className="text-sm text-white/90 leading-relaxed font-medium">"{lesson.lesson}"</p>
                  <div className="mt-3 flex justify-between items-center text-xs text-muted-foreground">
                    <span>Impact: <span className="text-warning capitalize">{lesson.impact}</span></span>
                    <span className="font-mono">{new Date(lesson.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" /> Current Focus Areas
            </h3>
            <ul className="space-y-2 list-disc list-inside px-4 text-white/80">
              {data.improvementAreas?.map((area, i) => (
                <li key={i} className="text-sm leading-relaxed">{area}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl h-fit">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" /> Synthesized Patterns
          </h3>
          <div className="space-y-4">
            {data.patternRecognitions?.map((pattern, i) => (
              <div key={i} className="border-b border-white/5 pb-4 last:border-0 last:pb-0">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-sm font-medium text-white">{pattern.pattern}</p>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20">
                    {pattern.confidence}% Conf
                  </span>
                </div>
                <div className="flex gap-4 text-xs text-muted-foreground">
                  <span>Occurrences: {pattern.occurrences}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
